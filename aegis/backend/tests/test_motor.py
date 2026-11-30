import sys
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

import motor  # noqa: E402
from main import app  # noqa: E402

client = TestClient(app)


def evaluar(respuestas):
    r = client.post("/api/evaluar", json={"respuestas": respuestas})
    assert r.status_code == 200, r.text
    return r.json()


def ids_senales(res):
    return [s["id"] for s in res["senales"]]


def test_1_no_responde_no_respira():
    res = evaluar({"responde": "no", "respira_normal": "no"})
    assert res["riesgo"] == "alto"
    assert res["detener"] is True
    assert res["terminado"] is True
    assert "paro_respiratorio" in ids_senales(res)


def test_2_no_responde_respira_no_se():
    res = evaluar({"responde": "no", "respira_normal": "no_se"})
    assert res["riesgo"] == "alto"
    porque = res["senales"][0]["porque"]
    assert {"id": "respira_normal", "pregunta": "¿Respira normalmente?", "respuesta": "no_se"} in porque


def test_3_cara_caida():
    res = evaluar({"cara_caida": "si"})
    assert res["riesgo"] == "alto"
    assert "posible_acv" in ids_senales(res)


def test_4_dolor_pecho_simple():
    res = evaluar({"dolor_pecho": "si", "dolor_irradiado": "no", "sudor_frio": "no"})
    assert res["riesgo"] == "medio"
    assert ids_senales(res) == ["dolor_pecho_simple"]
    assert res["llamar_123"] is True
    assert res["detener"] is False


def test_5_convulsion_breve():
    res = evaluar({"convulsion": "si", "convulsion_mas_5min": "no"})
    assert res["riesgo"] == "medio"
    assert "convulsion_breve" in ids_senales(res)


def test_6_todo_no():
    # Se recorre el flujo real pregunta a pregunta respondiendo "no" a todo.
    # Excepción: "responde" es una pregunta de polaridad inversa ("no" significa
    # que la persona está inconsciente), así que la respuesta segura es "si".
    respuestas = {}
    res = evaluar(respuestas)
    while not res["terminado"]:
        pid = res["siguiente_pregunta"]["id"]
        respuestas[pid] = "si" if pid == "responde" else "no"
        res = evaluar(respuestas)
    assert len(respuestas) > 5
    assert res["riesgo"] == "bajo"
    assert res["terminado"] is True
    assert res["siguiente_pregunta"] is None
    assert res["senales"] == []
    assert res["llamar_123"] is False


def test_7_respuestas_vacias():
    res = evaluar({})
    assert res["siguiente_pregunta"]["id"] == "responde"
    assert res["siguiente_pregunta"]["opciones"] == ["si", "no", "no_se"]
    assert res["terminado"] is False


@pytest.mark.parametrize("respuestas", [{"inventada": "si"}, {"responde": "tal_vez"}])
def test_validacion(respuestas):
    r = client.post("/api/evaluar", json={"respuestas": respuestas})
    assert r.status_code == 422


def test_reglas():
    r = client.get("/api/reglas")
    assert r.status_code == 200
    txt = r.json()["reglas"]
    for nombre in ("señal(", "riesgo(", "debe_llamar_123", "detener_cuestionario", "explicar("):
        assert nombre in txt


def test_reglas_sin_senal_antigua():
    txt = client.get("/api/reglas").json()["reglas"]
    assert "señal(paro_respiratorio)" in txt
    assert "senal(" not in txt
