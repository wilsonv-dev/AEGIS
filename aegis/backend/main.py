"""API de AEGIS. Sin estado: cada petición trae todas las respuestas."""

import os

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

import motor

app = FastAPI(title="AEGIS", version="1.0")

# Orígenes permitidos: los de desarrollo y, en producción, los de AEGIS_ORIGENES
# (separados por comas), por ejemplo https://usuario.github.io
ORIGENES_DESARROLLO = [
    f"http://{host}:{puerto}" for host in ("localhost", "127.0.0.1") for puerto in (5173, 5174, 5180)
]
ORIGENES_EXTRA = [o.strip().rstrip("/") for o in os.environ.get("AEGIS_ORIGENES", "").split(",") if o.strip()]

app.add_middleware(
    CORSMiddleware,
    allow_origins=ORIGENES_DESARROLLO + ORIGENES_EXTRA,
    allow_methods=["*"],
    allow_headers=["*"],
)


class TextoLibre(BaseModel):
    texto: str = Field(min_length=1, max_length=500)


class Evaluacion(BaseModel):
    respuestas: dict[str, str] = Field(default_factory=dict)


@app.post("/api/evaluar")
def evaluar(datos: Evaluacion):
    try:
        return motor.evaluar(datos.respuestas)
    except motor.RespuestaInvalida as e:
        raise HTTPException(status_code=422, detail=str(e))


@app.post("/api/interpretar")
def interpretar(datos: TextoLibre):
    return motor.interpretar(datos.texto)


@app.get("/api/reglas")
def reglas():
    return {"reglas": motor.reglas()}
