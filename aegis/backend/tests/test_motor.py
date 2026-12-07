import sys
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from main import app  # noqa: E402

client = TestClient(app)

ALARMAS_OK = {"responde": "si", "dificultad_grave": "no", "sangrado_abundante": "no"}
MOTIVOS = [
    "dificultad_respirar", "dolor_pecho", "dolor_cabeza", "neurologico",
    "herida", "quemadura", "fiebre", "digestivo", "alergia",
    "intoxicacion", "embarazo", "otro",
]


def evaluar(respuestas):
    r = client.post("/api/evaluar", json={"respuestas": respuestas})
    assert r.status_code == 200, r.text
    return r.json()


def ids_senales(res):
    return [s["id"] for s in res["senales"]]


def recorrer(respuestas_fijas, por_defecto="no", limite=40):
    """Sigue el flujo real que dicta Prolog, pregunta por pregunta."""
    respuestas = {}
    res = evaluar(respuestas)
    while not res["terminado"]:
        assert len(respuestas) < limite, "el cuestionario no termina"
        pid = res["siguiente_pregunta"]["id"]
        respuestas[pid] = respuestas_fijas.get(pid, por_defecto)
        res = evaluar(respuestas)
    return respuestas, res


def test_1_respuestas_vacias():
    res = evaluar({})
    p = res["siguiente_pregunta"]
    assert p["id"] == "responde"
    assert p["opciones"] == [
        {"valor": "si", "texto": "Sí"},
        {"valor": "no", "texto": "No"},
        {"valor": "no_se", "texto": "No sé"},
    ]
    assert res["motivo"] is None
    assert res["terminado"] is False


def test_2_no_responde_respira_no_se():
    res = evaluar({"responde": "no", "respira_normal": "no_se"})
    assert res["riesgo"] == "alto"
    assert res["detener"] is True
    assert res["terminado"] is True
    assert "paro_respiratorio" in ids_senales(res)


def test_3_sangrado_abundante():
    res = evaluar({"sangrado_abundante": "si"})
    assert res["riesgo"] == "alto"
    assert "sangrado_grave" in ids_senales(res)


def test_4_motivo_justo_despues_de_responde():
    # El motivo va justo después de "responde": así solo salen las alarmas
    # que tienen sentido para ese motivo.
    res = evaluar({"responde": "si"})
    p = res["siguiente_pregunta"]
    assert p["id"] == "motivo"
    assert len(p["opciones"]) == 12
    assert {o["valor"] for o in p["opciones"]} == set(MOTIVOS)


def test_4b_alarmas_despues_del_motivo():
    res = evaluar({"responde": "si", "motivo": "herida"})
    assert res["siguiente_pregunta"]["id"] == "dificultad_grave"
    res = evaluar({"responde": "si", "motivo": "herida", "dificultad_grave": "no"})
    assert res["siguiente_pregunta"]["id"] == "sangrado_abundante"


@pytest.mark.parametrize("motivo,pregunta_sangrado", [
    ("herida", True), ("embarazo", True), ("otro", True),
    ("dolor_cabeza", False), ("fiebre", False), ("quemadura", False),
])
def test_4c_sangrado_solo_en_algunos_motivos(motivo, pregunta_sangrado):
    vistas, _ = recorrer({"responde": "si", "motivo": motivo, "dolor_intensidad": "leve"})
    assert ("sangrado_abundante" in vistas) is pregunta_sangrado


def test_5_dolor_pecho_irradiado():
    res = evaluar({**ALARMAS_OK, "motivo": "dolor_pecho", "dolor_irradiado": "si"})
    assert res["riesgo"] == "alto"
    assert "dolor_pecho_alarma" in ids_senales(res)
    assert res["motivo"] == {"valor": "dolor_pecho", "texto": "Dolor en el pecho"}


def test_6_dolor_cabeza_intenso():
    _, res = recorrer({**ALARMAS_OK, "motivo": "dolor_cabeza", "dolor_intensidad": "intenso"})
    assert res["riesgo"] == "medio"
    assert "dolor_intenso" in ids_senales(res)


def test_7_quemadura_leve():
    _, res = recorrer({**ALARMAS_OK, "motivo": "quemadura"})
    assert res["riesgo"] == "bajo"
    assert "quemadura_leve" in ids_senales(res)
    senal = next(s for s in res["senales"] if s["id"] == "quemadura_leve")
    assert senal["nivel"] == "bajo"
    motivo = next(p for p in senal["porque"] if p["id"] == "motivo")
    assert motivo["texto_respuesta"] == "Quemadura"


def test_8_fiebre_alta_adulto_mayor():
    res = evaluar({
        **ALARMAS_OK, "motivo": "fiebre", "rigidez_cuello": "no",
        "fiebre_alta": "si", "adulto_mayor": "si",
    })
    assert res["riesgo"] == "alto"
    assert "fiebre_riesgo_edad" in ids_senales(res)


@pytest.mark.parametrize("motivo", MOTIVOS)
def test_9_cada_motivo_termina(motivo):
    respuestas, res = recorrer({"responde": "si", "motivo": motivo, "dolor_intensidad": "leve"})
    assert res["terminado"] is True
    assert len(respuestas) <= 11
    assert res["motivo"]["valor"] == motivo
    # Solo salen preguntas del motivo elegido (o las de alarma).
    assert "motivo" in respuestas


@pytest.mark.parametrize(
    "respuestas",
    [{"motivo": "si"}, {"responde": "leve"}, {"inventada": "si"}],
)
def test_10_validacion(respuestas):
    r = client.post("/api/evaluar", json={"respuestas": respuestas})
    assert r.status_code == 422


def test_11_reglas():
    r = client.get("/api/reglas")
    assert r.status_code == 200
    txt = r.json()["reglas"]
    for nombre in ("señal(", "riesgo(", "explicar("):
        assert nombre in txt


def test_texto_respuesta_en_explicacion():
    res = evaluar({**ALARMAS_OK, "motivo": "herida", "caida_altura": "si"})
    senal = next(s for s in res["senales"] if s["id"] == "trauma_fuerte")
    motivo = next(p for p in senal["porque"] if p["id"] == "motivo")
    assert motivo["texto_respuesta"] == "Herida, golpe o caída"


# ---------------- /api/interpretar (lenguaje natural en Prolog) ----------------

def interpretar(texto):
    r = client.post("/api/interpretar", json={"texto": texto})
    assert r.status_code == 200, r.text
    return r.json()


def detectados(res):
    return {(d["pregunta"], d["valor"]) for d in res["detectados"]}


def test_i1_duele_mucho_la_cabeza():
    res = interpretar("Me duele mucho la cabeza")
    assert res["motivo"] == {"valor": "dolor_cabeza", "texto": "Dolor de cabeza"}
    assert ("dolor_intensidad", "intenso") in detectados(res)
    d = res["detectados"][0]
    assert d["texto_pregunta"] == "¿Qué tan fuerte es el dolor?"
    assert d["texto_respuesta"] == "Muy fuerte"
    assert d["frase"] == "duele mucho"


def test_i2_corte_sangra_mucho():
    res = interpretar("Me corté la mano y sangra mucho")
    assert res["motivo"]["valor"] == "herida"
    assert ("sangrado_abundante", "si") in detectados(res)


def test_i3_negacion_y_pecho():
    res = interpretar("No me duele la cabeza, me duele el pecho y el brazo izquierdo")
    assert res["motivo"]["valor"] == "dolor_pecho"
    assert ("dolor_irradiado", "si") in detectados(res)


def test_i4_no_puede_respirar():
    res = interpretar("Mi papá no puede respirar")
    assert res["motivo"]["valor"] == "dificultad_respirar"
    assert ("dificultad_grave", "si") in detectados(res)


def test_i5_sin_motivo():
    # En primera persona solo se deduce que la persona responde; no hay motivo.
    res = interpretar("Me siento raro")
    assert res["motivo"] is None
    assert detectados(res) == {("responde", "si")}


def test_i5b_sin_motivo_otra_persona():
    res = interpretar("Mi papá se siente raro")
    assert res == {"motivo": None, "detectados": []}


def test_i5c_primera_persona_detecta_responde():
    res = interpretar("Tengo tos y fiebre")
    assert res["motivo"]["valor"] == "fiebre"
    assert ("responde", "si") in detectados(res)
    assert ("fiebre_tos", "si") in detectados(res)
    # Si habla de otra persona, no se asume que responde.
    assert ("responde", "si") not in detectados(interpretar("Mi hijo tiene fiebre"))


@pytest.mark.parametrize("texto", ["", "a" * 501])
def test_i6_longitud_invalida(texto):
    r = client.post("/api/interpretar", json={"texto": texto})
    assert r.status_code == 422


def test_i7_flujo_combinado_pecho_irradiado():
    res = interpretar("me duele el pecho y el brazo izquierdo")
    respuestas = {"motivo": res["motivo"]["valor"]}
    respuestas.update({d["pregunta"]: d["valor"] for d in res["detectados"]})
    ev = evaluar(respuestas)
    assert ev["riesgo"] == "alto"
    assert ev["detener"] is True


def test_i8_no_repite_lo_ya_dicho():
    res = interpretar("Me duele mucho la cabeza")
    respuestas = {"motivo": res["motivo"]["valor"]}
    respuestas.update({d["pregunta"]: d["valor"] for d in res["detectados"]})
    # Se sigue el flujo desde lo interpretado: no debe volver a preguntar
    # ni el motivo ni la intensidad del dolor.
    respuestas.update({"responde": "si", "dificultad_grave": "no", "sangrado_abundante": "no"})
    vistas = []
    ev = evaluar(respuestas)
    while not ev["terminado"]:
        pid = ev["siguiente_pregunta"]["id"]
        vistas.append(pid)
        respuestas[pid] = "no"
        ev = evaluar(respuestas)
    assert "motivo" not in vistas
    assert "dolor_intensidad" not in vistas
    assert ev["riesgo"] == "medio"
