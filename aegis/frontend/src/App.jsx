import { AnimatePresence, MotionConfig, motion, useReducedMotion } from 'framer-motion'
import { CirclePlay, ClipboardList, Phone, RotateCcw, SendHorizontal, Siren } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { evaluar, interpretar } from './api'
import Avatar from './components/Avatar'
import Intro, { introVista } from './components/Intro'
import Opciones from './components/Opciones'
import { RIESGO, Razonamiento, Resumen, Semaforo, tarjeta } from './components/Paneles'

// El frontend no decide nada: riesgo, señales, corte, qué pregunta sigue, sus
// opciones y lo que se entiende del texto libre vienen de Prolog.
const ESCRIBIENDO_MS = 600
const esperar = (ms) => new Promise((r) => setTimeout(r, ms))

export default function App() {
  const [verIntro, setVerIntro] = useState(() => !introVista())
  const [respuestas, setRespuestas] = useState({})
  const [mensajes, setMensajes] = useState([])
  const [estado, setEstado] = useState(null)
  const [cargando, setCargando] = useState(false)
  const [error, setError] = useState(null)
  const [verResumen, setVerResumen] = useState(false)
  const [hablar, setHablar] = useState(0)
  // 'texto': esperando que el usuario cuente qué pasa; 'preguntas': flujo normal.
  const [modo, setModo] = useState('texto')
  const [textoUsuario, setTextoUsuario] = useState('')
  const [interpretacion, setInterpretacion] = useState(null)
  const finRef = useRef(null)
  const consulta = useRef(0)

  async function consultar(nuevas, previos) {
    const id = ++consulta.current
    setCargando(true)
    setError(null)
    try {
      // "Escribiendo..." dura al menos 600 ms antes de cada mensaje del asistente.
      const [res] = await Promise.all([evaluar(nuevas), esperar(ESCRIBIENDO_MS)])
      if (id !== consulta.current) return
      setEstado(res)
      const extra = res.detener
        ? { tipo: 'alerta' }
        : res.siguiente_pregunta
          ? { tipo: 'pregunta', ...res.siguiente_pregunta }
          : { tipo: 'fin' }
      setMensajes([...previos, extra])
      setHablar((n) => n + 1)
      if (res.terminado) setVerResumen(true)
    } catch (e) {
      if (id !== consulta.current) return
      setError(e.message)
      setMensajes(previos)
    } finally {
      if (id === consulta.current) setCargando(false)
    }
  }

  function nuevaConsulta() {
    consulta.current++
    setCargando(false)
    setError(null)
    setRespuestas({})
    setEstado(null)
    setVerResumen(false)
    setModo('texto')
    setTextoUsuario('')
    setInterpretacion(null)
    setMensajes([{ tipo: 'bienvenida' }, { tipo: 'pedirTexto' }])
  }

  function prefieroPreguntas() {
    if (cargando) return
    setModo('preguntas')
    consultar({}, mensajes)
  }

  async function enviarTexto(texto) {
    if (cargando) return
    const id = ++consulta.current
    setModo('preguntas')
    setTextoUsuario(texto)
    const previos = [...mensajes, { tipo: 'textoLibre', texto }]
    setMensajes(previos)
    setCargando(true)
    setError(null)
    let res
    try {
      ;[res] = await Promise.all([interpretar(texto), esperar(ESCRIBIENDO_MS)])
    } catch (e) {
      if (id !== consulta.current) return
      setError(e.message)
      setModo('texto')
      setMensajes(mensajes)
      setCargando(false)
      return
    }
    if (id !== consulta.current) return
    setInterpretacion(res)
    const nuevas = {}
    if (res.motivo) nuevas.motivo = res.motivo.valor
    for (const d of res.detectados) nuevas[d.pregunta] = d.valor
    setRespuestas(nuevas)
    consultar(nuevas, [...previos, { tipo: 'entendido', ...res }])
  }

  useEffect(() => {
    nuevaConsulta()
  }, [])

  // Respuestas anotadas a partir del texto (motivo y frases reconocidas).
  const anotadas = interpretacion
    ? [
        ...(interpretacion.motivo
          ? [{ id: 'motivo', texto: '¿Cuál es el motivo principal de la consulta?', textoRespuesta: interpretacion.motivo.texto, delTexto: true }]
          : []),
        ...interpretacion.detectados.map((d) => ({ id: d.pregunta, texto: d.texto_pregunta, textoRespuesta: d.texto_respuesta, delTexto: true })),
      ]
    : []

  useEffect(() => {
    finRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
  }, [mensajes, cargando, verResumen])

  function responder(opcion) {
    const p = estado?.siguiente_pregunta
    if (!p || cargando || estado.terminado) return
    const nuevas = { ...respuestas, [p.id]: opcion.valor }
    setRespuestas(nuevas)
    const previos = [
      ...mensajes,
      { tipo: 'respuesta', id: p.id, texto: p.texto, valor: opcion.valor, textoRespuesta: opcion.texto },
    ]
    setMensajes(previos)
    consultar(nuevas, previos)
  }

  const historial = [...anotadas, ...mensajes.filter((m) => m.tipo === 'respuesta')]
  const puedeResponder = estado && !estado.terminado && estado.siguiente_pregunta && !cargando
  const riesgo = estado?.riesgo ?? 'bajo'
  const estadoAvatar = riesgo === 'alto' ? 'alerta' : cargando ? 'pensando' : 'reposo'

  return (
    <MotionConfig reducedMotion="user">
      <FondoAnimado />
      <div className="relative min-h-full flex flex-col">
        <Encabezado riesgo={riesgo} onLlamar={() => setVerResumen(true)} onIntro={() => setVerIntro(true)} />

        <main className="mx-auto grid w-full max-w-6xl flex-1 gap-6 px-4 pb-32 pt-6 lg:grid-cols-[1fr_340px] lg:pb-10">
          <section className={`${tarjeta} flex min-h-[60vh] flex-col`}>
            <CabeceraChat estado={estado} riesgo={riesgo} estadoAvatar={estadoAvatar} hablar={hablar} cargando={cargando} />

            <div className="flex-1 space-y-3 p-4 sm:p-6" aria-live="polite">
              <AnimatePresence initial={false}>
                {mensajes.map((m, i) => (
                  <Mensaje key={`${i}-${m.tipo}`} m={m} riesgo={riesgo} />
                ))}
                {cargando && <Escribiendo key="escribiendo" riesgo={riesgo} />}
              </AnimatePresence>
              {error && (
                <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-200" role="alert">
                  No se pudo hablar con el motor: {error}. ¿Está corriendo el backend?
                </div>
              )}
              {verResumen && estado && (
                <Resumen estado={estado} historial={historial} textoUsuario={textoUsuario} onCerrar={estado.terminado ? null : () => setVerResumen(false)} />
              )}
              <div ref={finRef} />
            </div>

            <div className="border-t border-white/10 p-4">
              {modo === 'texto' ? (
                <EntradaTexto onEnviar={enviarTexto} onPreguntas={prefieroPreguntas} disabled={cargando} />
              ) : puedeResponder || (cargando && !estado?.terminado) ? (
                <Opciones pregunta={estado?.siguiente_pregunta} onElegir={responder} disabled={!puedeResponder} />
              ) : (
                <motion.button
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={nuevaConsulta}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-white/10 py-3.5 font-semibold text-white ring-1 ring-white/10 hover:bg-white/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
                >
                  <RotateCcw className="h-4 w-4" /> Nueva consulta
                </motion.button>
              )}
            </div>
          </section>

          <aside className="space-y-6 lg:sticky lg:top-20 lg:max-h-[calc(100vh-6rem)] lg:self-start lg:overflow-y-auto lg:pb-2">
            <Semaforo riesgo={estado?.riesgo} />
            <Razonamiento estado={estado} interpretacion={interpretacion} />
            {(puedeResponder || modo === 'texto') && (
              <button
                onClick={nuevaConsulta}
                className="flex w-full items-center justify-center gap-2 rounded-xl py-2.5 text-sm text-slate-400 ring-1 ring-white/10 hover:bg-white/5 hover:text-slate-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
              >
                <RotateCcw className="h-4 w-4" /> Nueva consulta
              </button>
            )}
          </aside>
        </main>
      </div>

      <AnimatePresence>{verIntro && <Intro key="intro" onTerminar={() => setVerIntro(false)} />}</AnimatePresence>

      <BotonLlamarFlotante onLlamar={() => !verIntro && setVerResumen(true)} />
    </MotionConfig>
  )
}

function FondoAnimado() {
  return <div className="fondo-animado pointer-events-none fixed inset-0 -z-10" aria-hidden="true" />
}

function Encabezado({ riesgo, onLlamar, onIntro }) {
  return (
    <header className="sticky top-0 z-20 border-b border-white/10 bg-[#0b0f14]/60 backdrop-blur-xl">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
        <div className="flex min-w-0 items-center gap-3">
          <Avatar riesgo={riesgo} tamano={40} />
          <div className="min-w-0">
            <h1 className="text-lg font-extrabold tracking-[.25em]">AEGIS</h1>
            <p className="truncate text-xs text-slate-400 sm:whitespace-normal">Orientación inicial. No reemplaza a profesionales de la salud.</p>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <button
            onClick={onIntro}
            className="flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm text-slate-300 ring-1 ring-white/10 transition hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
            aria-label="Ver la introducción"
          >
            <CirclePlay className="h-4 w-4" /> <span className="hidden sm:inline">Ver intro</span>
          </button>
          <a
            href="tel:123"
            onClick={onLlamar}
            className="pulso-123 relative hidden items-center gap-2 rounded-xl bg-red-600 px-5 py-2.5 font-bold text-white transition hover:bg-red-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white lg:flex"
          >
            <Phone className="h-4 w-4" /> Llamar al 123
          </a>
        </div>
      </div>
    </header>
  )
}

// Siempre visible (también encima de la intro) y nunca bloqueado por animaciones.
function BotonLlamarFlotante({ onLlamar }) {
  return (
    <a
      href="tel:123"
      onClick={onLlamar}
      className="pulso-123 fixed inset-x-4 bottom-4 z-50 flex items-center justify-center gap-2 rounded-2xl bg-red-600 py-4 text-lg font-bold text-white transition-colors hover:bg-red-500 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-white lg:hidden"
    >
      <Phone className="h-5 w-5" /> Llamar al 123
    </a>
  )
}

function CabeceraChat({ estado, riesgo, estadoAvatar, hablar, cargando }) {
  const p = estado?.progreso
  const pct = !p ? 0 : estado.terminado ? 100 : Math.round((p.respondidas / Math.max(p.total, 1)) * 100)
  const leyenda = { alerta: 'Atención: riesgo alto', pensando: 'Prolog está analizando…', reposo: estado?.terminado ? 'Consulta terminada' : 'Te escucho' }

  return (
    <div className="border-b border-white/10 px-4 pb-4 pt-5 sm:px-6">
      <div className="flex items-center gap-4">
        <Avatar riesgo={riesgo} estado={estadoAvatar} hablar={hablar} tamano={84} />
        <div className="min-w-0 flex-1">
          <p className="text-lg font-bold">Asistente AEGIS</p>
          <AnimatePresence mode="wait">
            <motion.p
              key={estadoAvatar + (estado?.terminado ? 't' : '')}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              className={`text-sm ${estadoAvatar === 'alerta' ? 'font-semibold text-red-300' : 'text-slate-400'}`}
            >
              {leyenda[estadoAvatar]}
            </motion.p>
          </AnimatePresence>
          <div className="mt-2 flex flex-wrap gap-2">
          <AnimatePresence>
            {estado?.motivo && (
              <motion.span
                key={estado.motivo.valor}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="inline-flex items-center gap-1.5 rounded-full bg-sky-400/15 px-2.5 py-0.5 text-xs font-semibold text-sky-100 ring-1 ring-sky-400/40"
              >
                <ClipboardList className="h-3.5 w-3.5" /> Motivo: {estado.motivo.texto}
              </motion.span>
            )}
          </AnimatePresence>
          {estado && (
            <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 lg:hidden ${RIESGO[riesgo].chip}`}>
              <span className="h-2 w-2 rounded-full" style={{ backgroundColor: RIESGO[riesgo].luz }} /> {RIESGO[riesgo].texto}
            </span>
          )}
          </div>
        </div>
      </div>

      <div className="mt-4">
        <div className="mb-1.5 flex justify-between text-xs text-slate-400">
          <span>Progreso del cuestionario</span>
          <span>{p ? `${p.respondidas} / ${estado.terminado ? p.respondidas : p.total}` : '—'}</span>
        </div>
        <div
          className="h-2 overflow-hidden rounded-full bg-white/5"
          role="progressbar"
          aria-valuenow={pct}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Progreso del cuestionario"
        >
          <motion.div
            className="h-full rounded-full bg-gradient-to-r from-sky-400 to-indigo-400"
            initial={false}
            animate={{ width: `${pct}%` }}
            transition={{ type: 'spring', stiffness: 90, damping: 20 }}
          />
        </div>
      </div>
    </div>
  )
}

const entrada = {
  initial: { opacity: 0, y: 18 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, transition: { duration: 0.15 } },
  transition: { type: 'spring', stiffness: 380, damping: 30 },
}

function Mensaje({ m, riesgo }) {
  if (m.tipo === 'respuesta')
    return (
      <motion.div layout="position" {...entrada} className="flex justify-end">
        <div className="max-w-[80%] rounded-2xl rounded-br-md bg-sky-400 px-4 py-2.5 font-semibold text-slate-950 shadow-lg shadow-sky-900/30">
          {m.textoRespuesta}
        </div>
      </motion.div>
    )

  if (m.tipo === 'textoLibre')
    return (
      <motion.div layout="position" {...entrada} className="flex justify-end">
        <div className="max-w-[80%] whitespace-pre-wrap break-words rounded-2xl rounded-br-md bg-sky-400 px-4 py-2.5 font-medium text-slate-950 shadow-lg shadow-sky-900/30">
          {m.texto}
        </div>
      </motion.div>
    )

  if (m.tipo === 'entendido') return <Entendido m={m} riesgo={riesgo} />

  if (m.tipo === 'alerta') return <AlertaCorte />

  const texto =
    m.tipo === 'bienvenida'
      ? 'Hola, soy AEGIS. Voy a orientarte paso a paso y solo te preguntaré lo necesario.'
      : m.tipo === 'pedirTexto'
        ? 'Cuéntame qué está pasando. Por ejemplo: «me duele mucho la cabeza» o «me corté y sangra mucho».'
        : m.tipo === 'fin'
        ? 'Terminamos el cuestionario. Abajo tienes el resumen.'
        : m.texto
  return (
    <motion.div layout="position" {...entrada} className="flex items-end gap-2.5">
      <Avatar riesgo={riesgo} tamano={32} />
      <div
        className={`max-w-[80%] rounded-2xl rounded-bl-md border border-white/10 bg-slate-800/70 px-4 py-2.5 backdrop-blur ${
          m.tipo === 'pregunta' || m.tipo === 'pedirTexto' ? 'text-base font-medium text-white' : 'text-sm text-slate-300'
        }`}
      >
        {texto}
      </div>
    </motion.div>
  )
}

function Escribiendo({ riesgo }) {
  const reducir = useReducedMotion()
  return (
    <motion.div {...entrada} className="flex items-end gap-2.5" aria-label="El asistente está escribiendo">
      <Avatar riesgo={riesgo} tamano={32} estado="pensando" />
      <div className="flex items-center gap-1.5 rounded-2xl rounded-bl-md border border-white/10 bg-slate-800/70 px-4 py-3.5">
        {[0, 1, 2].map((i) => (
          <motion.span
            key={i}
            className="h-2 w-2 rounded-full bg-slate-300"
            animate={reducir ? { opacity: 0.6 } : { y: [0, -4, 0], opacity: [0.35, 1, 0.35] }}
            transition={{ duration: 0.9, repeat: Infinity, delay: i * 0.15 }}
          />
        ))}
        <span className="sr-only">Escribiendo…</span>
      </div>
    </motion.div>
  )
}

function AlertaCorte() {
  return (
    <motion.div
      role="alert"
      className="alerta-borde relative overflow-hidden rounded-2xl border-2 border-red-500 bg-red-600/15 p-5 text-center backdrop-blur sm:p-7"
      initial={{ opacity: 0, scale: 0.85, y: 20 }}
      animate={{ opacity: 1, scale: 1, y: 0, x: [0, 0, -9, 9, -6, 6, -3, 3, 0] }}
      transition={{
        default: { type: 'spring', stiffness: 260, damping: 18 },
        x: { duration: 0.9, times: [0, 0.35, 0.45, 0.55, 0.65, 0.75, 0.85, 0.92, 1] },
      }}
    >
      <Siren className="mx-auto h-10 w-10 text-red-300" />
      <p className="mt-2 text-xs font-bold uppercase tracking-[.25em] text-red-200">Atención · riesgo alto detectado</p>
      <p className="mt-2 text-3xl font-black text-white sm:text-4xl">Llama al 123 ahora</p>
      <p className="mt-2 text-sm text-red-100/85">Se detuvieron las preguntas. Mantén la calma y no dejes sola a la persona.</p>
      <a
        href="tel:123"
        className="mt-4 inline-flex items-center gap-2 rounded-xl bg-red-600 px-6 py-3 font-bold text-white transition hover:bg-red-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
      >
        <Phone className="h-5 w-5" /> Llamar al 123
      </a>
    </motion.div>
  )
}

// Convierte una pregunta y su respuesta (ambas de Prolog) en una frase corta:
// "¿Tiene tos o le cuesta respirar?" + Sí -> "tiene tos o le cuesta respirar".
function comoAfirmacion(d) {
  const base = d.texto_pregunta.replace(/^¿/, '').replace(/\?$/, '')
  const frase = base.charAt(0).toLowerCase() + base.slice(1)
  if (d.valor === 'si') return frase
  if (d.valor === 'no') return `no: ${frase}`
  if (d.valor === 'no_se') return `no sabe: ${frase}`
  return `${frase}: ${d.texto_respuesta.toLowerCase()}`
}

function Entendido({ m, riesgo }) {
  const esPaciente = m.detectados.some((d) => d.pregunta === 'responde' && d.valor === 'si')
  const anotados = m.detectados.filter((d) => d.pregunta !== 'responde')
  return (
    <motion.div layout="position" {...entrada} className="flex items-end gap-2.5">
      <Avatar riesgo={riesgo} tamano={32} />
      <div className="max-w-[80%] space-y-2 rounded-2xl rounded-bl-md border border-white/10 bg-slate-800/70 px-4 py-2.5 text-sm text-slate-200 backdrop-blur">
        {m.motivo ? (
          <p>
            Entendí que el motivo es <strong className="text-white">{m.motivo.texto}</strong>.
          </p>
        ) : (
          <p>No identifiqué el motivo. Elígelo de la lista cuando te lo pregunte.</p>
        )}
        {esPaciente && <p>Veo que eres tú quien tiene los síntomas.</p>}
        {anotados.length > 0 && (
          <div>
            <p>También anoté:</p>
            <ul className="mt-1 space-y-1">
              {anotados.map((d) => (
                <li key={d.pregunta} className="flex gap-2">
                  <span className="text-sky-300">•</span>
                  <span>
                    <strong className="font-semibold text-white">{comoAfirmacion(d)}</strong>{' '}
                    <span className="text-slate-400">(dijiste «{d.frase}»)</span>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </motion.div>
  )
}

const LIMITE_TEXTO = 500

function EntradaTexto({ onEnviar, onPreguntas, disabled }) {
  const [texto, setTexto] = useState('')
  const limpio = texto.trim()
  const puedeEnviar = limpio.length > 0 && !disabled

  function enviar(e) {
    e.preventDefault()
    if (puedeEnviar) onEnviar(limpio)
  }

  return (
    <form onSubmit={enviar} className="space-y-2.5">
      <div className="flex items-end gap-2">
        <label htmlFor="texto-libre" className="sr-only">
          Cuéntame qué está pasando
        </label>
        <input
          id="texto-libre"
          type="text"
          autoFocus
          autoComplete="off"
          maxLength={LIMITE_TEXTO}
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
          disabled={disabled}
          placeholder="Escribe aquí qué está pasando…"
          className="min-w-0 flex-1 rounded-xl border border-white/15 bg-black/30 px-4 py-3.5 text-base text-white placeholder:text-slate-500 focus:border-sky-400 focus:outline-none focus:ring-2 focus:ring-sky-400/40 disabled:opacity-50"
        />
        <motion.button
          type="submit"
          disabled={!puedeEnviar}
          whileHover={puedeEnviar ? { scale: 1.05 } : undefined}
          whileTap={puedeEnviar ? { scale: 0.94 } : undefined}
          className="flex h-[52px] items-center gap-2 rounded-xl bg-sky-400 px-4 font-semibold text-slate-950 transition-colors hover:bg-sky-300 disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
        >
          <SendHorizontal className="h-5 w-5" /> <span className="hidden sm:inline">Enviar</span>
        </motion.button>
      </div>
      <div className="flex items-center justify-between gap-3 text-xs">
        <button
          type="button"
          onClick={onPreguntas}
          disabled={disabled}
          className="rounded text-slate-400 underline decoration-slate-600 underline-offset-4 hover:text-white disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
        >
          Prefiero responder preguntas
        </button>
        <span className="text-slate-500" aria-hidden="true">
          {texto.length} / {LIMITE_TEXTO}
        </span>
      </div>
    </form>
  )
}
