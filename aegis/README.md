# AEGIS v1

Asistente académico de **orientación inicial en emergencias médicas**.
No diagnostica ni reemplaza a profesionales de la salud ni al 123.

Prolog es el motor de razonamiento: decide qué pregunta sigue y con qué opciones,
el riesgo, la recomendación, el corte del cuestionario y la explicación. Python solo traduce y la web solo muestra.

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

## Flujo del cuestionario

Todo el flujo lo decide Prolog (`siguiente_pregunta/2` con `aplica/1`):

0. **Texto libre (opcional):** al iniciar, el usuario cuenta con sus palabras qué
   pasa ("me duele mucho la cabeza"). Prolog (`interpretar/3`) detecta el motivo y
   las respuestas que ya dio; el frontend las suma a `respuestas` y Prolog ya no
   las vuelve a preguntar. Si no se reconoce el motivo, se elige en las tarjetas.
   También se puede saltar con "Prefiero responder preguntas".
1. **Preguntas de alarma, para todos:** si la persona responde, si respira
   normalmente (solo si no responde), si le cuesta mucho respirar y si tiene un
   sangrado abundante. Si aparece riesgo alto aquí, el cuestionario se corta.
2. **Motivo de consulta:** la persona elige uno de 12 motivos (dolor de cabeza,
   herida, fiebre, etc.).
3. **Preguntas del motivo:** solo salen las que tienen `pertenece(Pregunta, Motivo)`
   con el motivo elegido, más sus preguntas de seguimiento (`depende/2`).

## API

### `POST /api/evaluar`

Sin estado: el frontend envía todas las respuestas en cada petición.

```json
{ "respuestas": { "responde": "si", "dificultad_grave": "no", "sangrado_abundante": "no", "motivo": "herida" } }
```

Respuesta:

```json
{
  "siguiente_pregunta": {
    "id": "golpe_cabeza",
    "texto": "¿Se golpeó la cabeza?",
    "opciones": [
      { "valor": "si", "texto": "Sí" },
      { "valor": "no", "texto": "No" },
      { "valor": "no_se", "texto": "No sé" }
    ]
  },
  "riesgo": "bajo",
  "detener": false,
  "llamar_123": false,
  "recomendacion": "No se detectan señales de peligro. ...",
  "senales": [
    { "id": "...", "nombre": "...", "nivel": "alto | medio | bajo",
      "porque": [ { "id": "motivo", "pregunta": "¿Cuál es el motivo principal de la consulta?",
                    "respuesta": "herida", "texto_respuesta": "Herida, golpe o caída" } ] }
  ],
  "motivo": { "valor": "herida", "texto": "Herida, golpe o caída" },
  "terminado": false,
  "progreso": { "respondidas": 4, "total": 10 }
}
```

- `opciones` sale de `opciones(P, L)` en Prolog: una lista de objetos
  `{ valor, texto }`. La mayoría de preguntas usan Sí / No / No sé; `motivo` tiene
  12 opciones y `dolor_intensidad` tiene `leve`, `moderado` e `intenso`.
- `motivo` es el motivo elegido, o `null` si todavía no hay.
- `porque` lista las respuestas que activaron cada señal; `texto_respuesta` es el
  texto de la opción elegida.
- `progreso.total` cuenta las preguntas que aplican según `aplica/1`, así que
  crece cuando se elige el motivo.

Cada respuesta se valida con `valor_valido(P, V)` de Prolog: la pregunta debe
existir y el valor debe estar entre sus opciones (por ejemplo, `motivo = si` o
`responde = leve` no son válidos). Si no, responde 422.

### `POST /api/interpretar`

Lee el texto libre del usuario. Todo el reconocimiento lo hace Prolog con
`interpretar(Texto, Motivo, Detectados)`: pasa el texto a minúsculas y sin tildes,
lo parte en cláusulas (comas, punto, " y ", " pero "), busca frases conocidas
(`frase_motivo/2`, `frase_respuesta/3`) ignorando las negadas con "no", "sin" o
"nunca", y si hay varios motivos elige el más grave.

```json
{ "texto": "me duele mucho la cabeza" }
```

El texto debe tener entre 1 y 500 caracteres; si no, responde 422.

```json
{
  "motivo": { "valor": "dolor_cabeza", "texto": "Dolor de cabeza" },
  "detectados": [
    { "pregunta": "dolor_intensidad", "texto_pregunta": "¿Qué tan fuerte es el dolor?",
      "valor": "intenso", "texto_respuesta": "Muy fuerte", "frase": "duele mucho" }
  ]
}
```

Si no se reconoce ningún motivo, `motivo` es `null`. Los textos de pregunta y de
opción salen de `pregunta/2` y `opciones/2`. Para seguir, el frontend envía a
`/api/evaluar` el motivo (`motivo: valor`) y cada respuesta detectada junto con
las demás.

### `GET /api/reglas`

Devuelve el texto (`listing`) de `señal/1`, `riesgo/1`, `debe_llamar_123/0`,
`detener_cuestionario/0` y `explicar/2`. No se muestra en la interfaz; sirve
para revisar las reglas.

## Despliegue

El frontend se publica en **GitHub Pages** y el backend (Python + SWI-Prolog)
en **Render** con Docker. GitHub Pages solo sirve archivos estáticos, por eso
el backend va aparte.

### 1. Backend en Render

1. Crear una cuenta en [render.com](https://render.com) y conectarla con GitHub.
2. **New → Blueprint** → elegir este repositorio. Render lee `render.yaml`
   (en la raíz) y construye `aegis/backend/Dockerfile`.
3. Al terminar, copiar la dirección del servicio, por ejemplo
   `https://aegis-backend.onrender.com`. Comprobar que
   `https://…onrender.com/api/reglas` responde.

La variable `AEGIS_ORIGENES` (en `render.yaml`) indica qué sitios pueden llamar
al backend; por defecto `https://wilsonv-dev.github.io`. Si el frontend se
publica en otro dominio, hay que agregarlo ahí (separado por comas).

> En el plan gratuito el servicio se duerme tras 15 minutos sin uso; la primera
> consulta después puede tardar cerca de un minuto.

Para probar la imagen en local:

```bash
cd aegis/backend
docker build -t aegis-backend .
docker run --rm -p 8010:8000 aegis-backend
```

### 2. Frontend en GitHub Pages

1. En GitHub: **Settings → Pages → Source: GitHub Actions**.
2. **Settings → Secrets and variables → Actions → Variables → New repository
   variable**: `AEGIS_API_URL` = la dirección del backend (sin `/` al final).
3. Hacer `git push` a `main` (o ejecutar el flujo *Publicar frontend* desde la
   pestaña **Actions**). El sitio queda en
   `https://wilsonv-dev.github.io/AEGIS/`.

El flujo está en `.github/workflows/pages.yml`: instala dependencias, construye
con `VITE_BASE=/AEGIS/` y `VITE_API_URL` y publica `aegis/frontend/dist`.

## Notas

- En cada petición el backend ejecuta `reiniciar`, hace `assertz(respuesta(Id, Valor))`
  por cada respuesta (pasando los valores como parámetros, nunca armando texto),
  consulta a Prolog y vuelve a ejecutar `reiniciar`. Un `threading.Lock` protege
  la base global.
- Las pruebas recorren el flujo real de cada uno de los 12 motivos y comprueban
  que siempre termina con 11 preguntas o menos.

## Interfaz

- Intro en la que el avatar explica el flujo (se puede omitir; se recuerda en
  `localStorage` y se vuelve a ver con el botón "Ver intro" del encabezado).
- Los botones de respuesta se crean a partir de `opciones`. El motivo se muestra
  como una cuadrícula de tarjetas con íconos y la intensidad del dolor como una
  escala de color (verde, amarillo, naranja) con el texto siempre escrito.
- Cuando hay motivo, aparece la etiqueta "Motivo: …" y se incluye en el resumen.
- El panel "Razonamiento de Prolog" muestra las frases reconocidas en el texto y
  qué respuesta anotó cada una; el resumen incluye el texto que escribió el usuario.
- Avatar original en SVG con estados: reposo, pensando, hablando y alerta; su
  color sigue el riesgo que devuelve Prolog.
- Animaciones con `framer-motion` e íconos de `lucide-react`. Si el sistema tiene
  activado "reducir movimiento" (`prefers-reduced-motion`), se desactivan.
- Las claves del JSON van sin tilde (`senales`, `porque`); todo el texto visible
  está en español con tildes y ñ.
