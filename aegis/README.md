# AEGIS v1

Asistente académico de **orientación inicial en emergencias médicas**.
No diagnostica ni reemplaza a profesionales de la salud ni al 123.

Prolog es el motor de razonamiento: decide el riesgo, la recomendación, el corte
del cuestionario y la explicación. Python solo traduce y la web solo muestra.

```
aegis/
  backend/
    main.py              API FastAPI
    motor.py             puente Python–Prolog (janus-swi)
    prolog/base_conocimiento.pl
    tests/test_motor.py  pruebas con pytest
    requirements.txt
  frontend/              React + Vite + Tailwind
```

## Requisitos

- **SWI-Prolog 9.x o superior** — https://www.swi-prolog.org/download/stable
  En Windows, marca la opción de añadir `swipl` al PATH. Comprueba con `swipl --version`.
- **Python 3.11+**
- **Node.js 18+**

## 1. Backend

```bash
pip install -r backend/requirements.txt
cd backend
uvicorn main:app --reload
```

La API queda en http://127.0.0.1:8000 (documentación interactiva en `/docs`).

Si `janus-swi` no encuentra SWI-Prolog, define `SWI_HOME_DIR` con la carpeta de
instalación (por ejemplo `C:\Program Files\swipl`) y vuelve a instalarlo.

### Pruebas

```bash
cd backend
python -m pytest -q
```

## 2. Frontend

En otra terminal:

```bash
cd frontend
npm install
npm run dev
```

Abre http://localhost:5173. Vite redirige `/api` al backend en el puerto 8000
(ver `vite.config.js`); el backend además permite CORS desde `localhost:5173`.

## API

### `POST /api/evaluar`

Sin estado: el frontend envía todas las respuestas en cada petición.

```json
{ "respuestas": { "responde": "no", "respira_normal": "no_se" } }
```

Responde con `siguiente_pregunta`, `riesgo`, `detener`, `llamar_123`,
`recomendacion`, `senales` (con `porque`), `terminado` y `progreso`
(`respondidas` y `total` de preguntas que aplican según `aplica/1`).

Cada `Id` debe existir como `pregunta/2` y cada valor debe ser `si`, `no` o
`no_se`; si no, responde 422.

### `GET /api/reglas`

Devuelve el texto (`listing`) de `señal/1`, `riesgo/1`, `debe_llamar_123/0`,
`detener_cuestionario/0` y `explicar/2`.

## Notas

- En cada petición el backend ejecuta `reiniciar`, hace `assertz(respuesta(Id, Valor))`
  por cada respuesta (pasando los valores como parámetros, nunca armando texto) y
  consulta a Prolog. Un `threading.Lock` protege la base global.
- Prueba 6 ("todas las respuestas en no"): recorre el flujo real respondiendo
  "no" a todo, salvo `responde`, que es de polaridad inversa ("no" = la persona
  está inconsciente, lo que Prolog clasifica como riesgo alto). Ahí se responde "si".

## Interfaz

- Intro de bienvenida con tres diapositivas (se puede saltar; se recuerda en
  `localStorage` y se vuelve a ver con el botón "Ver intro" del encabezado).
- Avatar original en SVG con estados: reposo, pensando, hablando y alerta; su
  color sigue el riesgo que devuelve Prolog.
- Animaciones con `framer-motion` e íconos de `lucide-react`. Si el sistema tiene
  activado "reducir movimiento" (`prefers-reduced-motion`), se desactivan.
- Las claves del JSON van sin tilde (`senales`, `porque`); todo el texto visible
  está en español con tildes y ñ.
