"""Conexión con el motor de razonamiento en Prolog (SWI-Prolog vía janus-swi).

Toda decisión (riesgo, recomendación, señales, qué pregunta sigue, qué valores
son válidos y el corte del cuestionario) la toma Prolog. Este módulo solo
traduce entre Python y Prolog.
"""

from __future__ import annotations

import threading
from pathlib import Path

import janus_swi as janus

BASE = Path(__file__).resolve().parent / "prolog" / "base_conocimiento.pl"

# La base de hechos respuesta/2 es global: un solo hilo a la vez.
_lock = threading.Lock()
janus.consult(str(BASE).replace("\\", "/"))


class RespuestaInvalida(ValueError):
    pass


def _cargar_catalogo() -> tuple[dict[str, str], dict[str, list[dict[str, str]]]]:
    """Textos de preguntas y opciones de cada una (hechos estáticos de Prolog)."""
    preguntas = {s["P"]: s["T"] for s in janus.query("pregunta(P, T)")}
    opciones = {
        pid: [
            {"valor": v, "texto": t}
            for v, t in janus.query_once("opciones(P, L)", {"P": pid})["L"]
        ]
        for pid in preguntas
    }
    return preguntas, opciones


with _lock:
    PREGUNTAS, OPCIONES = _cargar_catalogo()


def _texto_opcion(pid: str, valor: str) -> str:
    for op in OPCIONES.get(pid, []):
        if op["valor"] == valor:
            return op["texto"]
    return valor


def validar(respuestas: dict[str, str]) -> None:
    with _lock:
        for pid, valor in respuestas.items():
            if not isinstance(valor, str) or not janus.query_once(
                "valor_valido(P, V)", {"P": pid, "V": valor}
            )["truth"]:
                if pid not in PREGUNTAS:
                    raise RespuestaInvalida(f"Pregunta desconocida: {pid!r}")
                raise RespuestaInvalida(f"Valor inválido para {pid!r}: {valor!r}")


def _cargar(respuestas: dict[str, str]) -> None:
    janus.query_once("reiniciar")
    for pid, valor in respuestas.items():
        # Valores como parámetros, nunca concatenados en el texto de la consulta.
        janus.query_once("assertz(respuesta(Id, Valor))", {"Id": pid, "Valor": valor})


def _verdadero(meta: str) -> bool:
    return bool(janus.query_once(meta)["truth"])


def _explicacion(senal: str) -> list[dict[str, str]]:
    vistos: list[tuple[str, str]] = []
    for sol in janus.query("explicar(S, Rs)", {"S": senal}):
        for pid, valor in sol["Rs"]:
            if (pid, valor) not in vistos:
                vistos.append((pid, valor))
    return [
        {
            "id": pid,
            "pregunta": PREGUNTAS.get(pid, pid),
            "respuesta": valor,
            "texto_respuesta": _texto_opcion(pid, valor),
        }
        for pid, valor in vistos
    ]


def evaluar(respuestas: dict[str, str]) -> dict:
    validar(respuestas)
    with _lock:
        try:
            _cargar(respuestas)

            sig = janus.query_once("siguiente_pregunta(P, T)")
            siguiente = (
                {"id": sig["P"], "texto": sig["T"], "opciones": OPCIONES[sig["P"]]}
                if sig["truth"]
                else None
            )

            riesgo = janus.query_once("once(riesgo(R))")["R"]
            detener = _verdadero("detener_cuestionario")
            llamar = _verdadero("debe_llamar_123")
            recomendacion = janus.query_once("recomendacion(R, T)", {"R": riesgo})["T"]

            senales = []
            for s in janus.query_once("señales_activas(L)")["L"]:
                senales.append(
                    {
                        "id": s,
                        "nombre": janus.query_once("nombre(S, N)", {"S": s})["N"],
                        "nivel": janus.query_once("nivel(S, N)", {"S": s})["N"],
                        "porque": _explicacion(s),
                    }
                )

            m = janus.query_once("respuesta(motivo, M)")
            motivo = (
                {"valor": m["M"], "texto": _texto_opcion("motivo", m["M"])}
                if m["truth"]
                else None
            )

            total = janus.query_once(
                "aggregate_all(count, (pregunta(_P, _), once(aplica(_P))), N)"
            )["N"]
        finally:
            janus.query_once("reiniciar")

    return {
        "siguiente_pregunta": siguiente,
        "riesgo": riesgo,
        "detener": detener,
        "llamar_123": llamar,
        "recomendacion": recomendacion,
        "senales": senales,
        "motivo": motivo,
        "terminado": detener or siguiente is None,
        # Extra para la barra de progreso: preguntas que aplican según Prolog.
        "progreso": {"respondidas": len(respuestas), "total": total},
    }


def interpretar(texto: str) -> dict:
    """Pasa el texto libre a Prolog (interpretar/3) y devuelve lo que reconoció.

    Todo el reconocimiento (normalizar, partir en cláusulas, negaciones,
    frases y prioridad de motivos) lo hace Prolog.
    """
    with _lock:
        res = janus.query_once(
            "interpretar(T, M, _D), findall([_P, _V, _F], member(d(_P, _V, _F), _D), L)",
            {"T": texto},
        )
    if not res["truth"]:
        return {"motivo": None, "detectados": []}
    m = res["M"]
    return {
        "motivo": None if m == "ninguno" else {"valor": m, "texto": _texto_opcion("motivo", m)},
        "detectados": [
            {
                "pregunta": p,
                "texto_pregunta": PREGUNTAS.get(p, p),
                "valor": v,
                "texto_respuesta": _texto_opcion(p, v),
                "frase": f,
            }
            for p, v, f in res["L"]
        ],
    }


def reglas() -> str:
    with _lock:
        res = janus.query_once(
            "with_output_to(string(Txt),"
            " forall(member(_PI, [señal/1, riesgo/1, debe_llamar_123/0,"
            " detener_cuestionario/0, explicar/2]), listing(_PI)))"
        )
    return res["Txt"]
