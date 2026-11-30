"""Conexión con el motor de razonamiento en Prolog (SWI-Prolog vía janus-swi).

Toda decisión (riesgo, recomendación, señales, corte del cuestionario)
la toma Prolog. Este módulo solo traduce entre Python y Prolog.
"""

from __future__ import annotations

import threading
from pathlib import Path

import janus_swi as janus

BASE = Path(__file__).resolve().parent / "prolog" / "base_conocimiento.pl"
VALORES_VALIDOS = ("si", "no", "no_se")

# La base de hechos respuesta/2 es global: un solo hilo a la vez.
_lock = threading.Lock()
janus.consult(str(BASE).replace("\\", "/"))


class RespuestaInvalida(ValueError):
    pass


def _preguntas() -> dict[str, str]:
    return {s["P"]: s["T"] for s in janus.query("pregunta(P, T)")}


with _lock:
    PREGUNTAS: dict[str, str] = _preguntas()


def validar(respuestas: dict[str, str]) -> None:
    for pid, valor in respuestas.items():
        if pid not in PREGUNTAS:
            raise RespuestaInvalida(f"Pregunta desconocida: {pid!r}")
        if valor not in VALORES_VALIDOS:
            raise RespuestaInvalida(
                f"Valor inválido para {pid!r}: {valor!r}. Usa si, no o no_se."
            )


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
        {"id": pid, "pregunta": PREGUNTAS.get(pid, pid), "respuesta": valor}
        for pid, valor in vistos
    ]


def evaluar(respuestas: dict[str, str]) -> dict:
    validar(respuestas)
    with _lock:
        _cargar(respuestas)

        sig = janus.query_once("siguiente_pregunta(P, T)")
        siguiente = (
            {"id": sig["P"], "texto": sig["T"], "opciones": list(VALORES_VALIDOS)}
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

        total = janus.query_once(
            "aggregate_all(count, (pregunta(_P, _), once(aplica(_P))), N)"
        )["N"]

        janus.query_once("reiniciar")

    return {
        "siguiente_pregunta": siguiente,
        "riesgo": riesgo,
        "detener": detener,
        "llamar_123": llamar,
        "recomendacion": recomendacion,
        "senales": senales,
        "terminado": detener or siguiente is None,
        # Extra para la barra de progreso: preguntas que aplican según Prolog.
        "progreso": {"respondidas": len(respuestas), "total": total},
    }


def reglas() -> str:
    with _lock:
        res = janus.query_once(
            "with_output_to(string(Txt),"
            " forall(member(_PI, [señal/1, riesgo/1, debe_llamar_123/0,"
            " detener_cuestionario/0, explicar/2]), listing(_PI)))"
        )
    return res["Txt"]
