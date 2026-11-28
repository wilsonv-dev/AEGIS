import { useEffect, useRef, useState } from 'react'
import { evaluar, obtenerReglas } from './api'

// Solo etiquetas de presentación. Ninguna decisión se toma aquí:
// riesgo, señales, corte y recomendación vienen de Prolog (/api/evaluar).
const ETIQUETA = { si: 'Sí', no: 'No', no_se: 'No sé' }
const RIESGO = {
  alto: { texto: 'Riesgo alto', color: 'bg-red-500', glow: 'shadow-[0_0_28px_6px_rgba(239,68,68,.55)]', chip: 'bg-red-500/15 text-red-300 ring-red-500/40' },
  medio: { texto: 'Riesgo medio', color: 'bg-amber-400', glow: 'shadow-[0_0_28px_6px_rgba(251,191,36,.5)]', chip: 'bg-amber-400/15 text-amber-200 ring-amber-400/40' },
  bajo: { texto: 'Riesgo bajo', color: 'bg-emerald-500', glow: 'shadow-[0_0_28px_6px_rgba(16,185,129,.5)]', chip: 'bg-emerald-500/15 text-emerald-200 ring-emerald-500/40' },
}

export default function App() {
  const [respuestas, setRespuestas] = useState({})
  const [mensajes, setMensajes] = useState([])
  const [estado, setEstado] = useState(null)
  const [cargando, setCargando] = useState(false)
  const [error, setError] = useState(null)
  const [verResumen, setVerResumen] = useState(false)
  const finRef = useRef(null)

  async function consultar(nuevas, previos) {
    setCargando(true)
    setError(null)
    try {
      const res = await evaluar(nuevas)
      setEstado(res)
      const extra = []
      if (res.detener) extra.push({ tipo: 'alerta' })
      else if (res.siguiente_pregunta) extra.push({ tipo: 'pregunta', ...res.siguiente_pregunta })
      else extra.push({ tipo: 'fin' })
      setMensajes([...previos, ...extra])
      if (res.terminado) setVerResumen(true)
    } catch (e) {
      setError(e.message)
      setMensajes(previos)
    } finally {
      setCargando(false)
    }
  }

  function nuevaConsulta() {
    setRespuestas({})
    setEstado(null)
    setVerResumen(false)
    setMensajes([])
    consultar({}, [{ tipo: 'bienvenida' }])
  }

  useEffect(() => {
    nuevaConsulta()
  }, [])
  useEffect(() => {
    finRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
  }, [mensajes, cargando, verResumen])

  function responder(valor) {
    const p = estado?.siguiente_pregunta
    if (!p || cargando || estado.terminado) return
    const nuevas = { ...respuestas, [p.id]: valor }
    setRespuestas(nuevas)
    consultar(nuevas, [...mensajes, { tipo: 'respuesta', id: p.id, texto: p.texto, valor }])
  }

  const historial = mensajes.filter((m) => m.tipo === 'respuesta')
  const puedeResponder = estado && !estado.terminado && estado.siguiente_pregunta && !cargando

  return (
    <div className="min-h-full flex flex-col">
      <Encabezado onLlamar={() => setVerResumen(true)} />

      <main className="mx-auto w-full max-w-6xl flex-1 grid gap-6 px-4 pb-32 pt-6 lg:grid-cols-[1fr_340px] lg:pb-10">
        <section className="flex min-h-[60vh] flex-col rounded-2xl border border-white/5 bg-white/[.02]">
          <Progreso estado={estado} />
          <div className="flex-1 space-y-3 overflow-y-auto p-4 sm:p-6">
            {mensajes.map((m, i) => <Mensaje key={i} m={m} />)}
            {cargando && <Escribiendo />}
            {error && (
              <div className="entrar rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-200">
                No se pudo hablar con el motor: {error}. ¿Está corriendo el backend?
              </div>
            )}
            {verResumen && estado && <Resumen estado={estado} historial={historial} onCerrar={estado.terminado ? null : () => setVerResumen(false)} />}
            <div ref={finRef} />
          </div>

          <div className="border-t border-white/5 p-4">
            {puedeResponder ? (
              <div className="grid grid-cols-3 gap-2 sm:gap-3">
                {estado.siguiente_pregunta.opciones.map((op) => (
                  <button
                    key={op}
                    onClick={() => responder(op)}
                    className={`rounded-xl px-3 py-3.5 text-base font-semibold transition active:scale-[.97] focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 ${
                      op === 'si' ? 'bg-sky-500 text-slate-950 hover:bg-sky-400'
                      : op === 'no' ? 'bg-slate-700 text-white hover:bg-slate-600'
                      : 'bg-transparent text-slate-200 ring-1 ring-slate-600 hover:bg-white/5'
                    }`}
                  >
                    {ETIQUETA[op] ?? op}
                  </button>
                ))}
              </div>
            ) : (
              <button
                onClick={nuevaConsulta}
                disabled={cargando}
                className="w-full rounded-xl bg-white/10 py-3.5 font-semibold text-white transition hover:bg-white/15 disabled:opacity-50"
              >
                Nueva consulta
              </button>
            )}
          </div>
        </section>

        <aside className="space-y-6 lg:sticky lg:top-20 lg:self-start">
          <Semaforo riesgo={estado?.riesgo} />
          <Razonamiento estado={estado} />
          {puedeResponder && (
            <button onClick={nuevaConsulta} className="w-full rounded-xl py-2.5 text-sm text-slate-400 ring-1 ring-white/10 hover:bg-white/5 hover:text-slate-200">
              Nueva consulta
            </button>
          )}
        </aside>
      </main>

      <BotonLlamar onLlamar={() => setVerResumen(true)} />
    </div>
  )
}

function Encabezado({ onLlamar }) {
  return (
    <header className="sticky top-0 z-20 border-b border-white/5 bg-[#0b0f14]/85 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
        <div className="flex items-center gap-3">
          <div className="grid h-9 w-9 place-items-center rounded-lg bg-gradient-to-br from-sky-400 to-indigo-500 font-black text-slate-950">A</div>
          <div>
            <h1 className="text-lg font-bold tracking-[.2em]">AEGIS</h1>
            <p className="text-xs text-slate-400">Orientación inicial. No reemplaza a profesionales de la salud.</p>
          </div>
        </div>
        <a
          href="tel:123"
          onClick={onLlamar}
          className="hidden items-center gap-2 rounded-xl bg-red-600 px-5 py-2.5 font-bold text-white shadow-lg shadow-red-900/40 transition hover:bg-red-500 lg:flex"
        >
          <Telefono /> Llamar al 123
        </a>
      </div>
    </header>
  )
}

function BotonLlamar({ onLlamar }) {
  return (
    <a
      href="tel:123"
      onClick={onLlamar}
      className="fixed inset-x-4 bottom-4 z-30 flex items-center justify-center gap-2 rounded-2xl bg-red-600 py-4 text-lg font-bold text-white shadow-2xl shadow-red-900/60 transition hover:bg-red-500 active:scale-[.98] lg:hidden"
    >
      <Telefono /> Llamar al 123
    </a>
  )
}

function Telefono() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor" aria-hidden="true">
      <path d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1L6.6 10.8Z" />
    </svg>
  )
}

function Progreso({ estado }) {
  const p = estado?.progreso
  const pct = !p ? 0 : estado.terminado ? 100 : Math.round((p.respondidas / Math.max(p.total, 1)) * 100)
  return (
    <div className="border-b border-white/5 px-4 py-3 sm:px-6">
      {estado && (
        <div className="mb-2 flex items-center gap-2 lg:hidden">
          <span className={`h-3 w-3 rounded-full transition-all duration-700 ${RIESGO[estado.riesgo].color} ${RIESGO[estado.riesgo].glow}`} />
          <span className="text-sm font-semibold">{RIESGO[estado.riesgo].texto}</span>
        </div>
      )}
      <div className="mb-1.5 flex justify-between text-xs text-slate-400">
        <span>Progreso del cuestionario</span>
        <span>{p ? `${p.respondidas} / ${estado.terminado ? p.respondidas : p.total}` : '—'}</span>
      </div>
      <div className="h-1.5 overflow-hidden rounded-full bg-white/5">
        <div className="h-full rounded-full bg-sky-400 transition-all duration-500 ease-out" style={{ width: `${pct}%` }} />
      </div>
    </div>
  )
}

function Mensaje({ m }) {
  if (m.tipo === 'respuesta')
    return (
      <div className="entrar flex justify-end">
        <div className="max-w-[80%] rounded-2xl rounded-br-md bg-sky-500 px-4 py-2.5 font-medium text-slate-950">{ETIQUETA[m.valor]}</div>
      </div>
    )
  if (m.tipo === 'alerta')
    return (
      <div className="entrar rounded-2xl border-2 border-red-500 bg-red-600/15 p-5 text-center sm:p-7" role="alert">
        <p className="text-xs font-bold uppercase tracking-[.25em] text-red-300">Riesgo alto detectado</p>
        <p className="mt-2 text-3xl font-black text-white sm:text-4xl">Llama al 123 ahora</p>
        <p className="mt-2 text-sm text-red-100/80">Se detuvieron las preguntas. Mantén la calma y no dejes sola a la persona.</p>
        <a href="tel:123" className="mt-4 inline-flex items-center gap-2 rounded-xl bg-red-600 px-6 py-3 font-bold text-white hover:bg-red-500">
          <Telefono /> Llamar al 123
        </a>
      </div>
    )
  const texto =
    m.tipo === 'bienvenida' ? 'Hola, soy AEGIS. Te haré preguntas cortas sobre la persona que necesita ayuda. Responde con Sí, No o No sé.'
    : m.tipo === 'fin' ? 'Terminamos el cuestionario. Abajo tienes el resumen.'
    : m.texto
  return (
    <div className="entrar flex gap-2.5">
      <div className="mt-1 grid h-7 w-7 shrink-0 place-items-center rounded-full bg-gradient-to-br from-sky-400 to-indigo-500 text-xs font-black text-slate-950">A</div>
      <div className={`max-w-[80%] rounded-2xl rounded-tl-md bg-slate-800/80 px-4 py-2.5 ${m.tipo === 'pregunta' ? 'text-base font-medium text-white' : 'text-sm text-slate-300'}`}>
        {texto}
      </div>
    </div>
  )
}

function Escribiendo() {
  return (
    <div className="flex gap-2.5 pl-9">
      <div className="flex gap-1 rounded-2xl bg-slate-800/80 px-4 py-3">
        {[0, 1, 2].map((i) => <span key={i} className="punto h-1.5 w-1.5 rounded-full bg-slate-300" style={{ animationDelay: `${i * 0.15}s` }} />)}
      </div>
    </div>
  )
}

function Semaforo({ riesgo }) {
  const orden = ['alto', 'medio', 'bajo']
  return (
    <div className="rounded-2xl border border-white/5 bg-white/[.02] p-5">
      <p className="mb-4 text-xs font-semibold uppercase tracking-[.2em] text-slate-400">Semáforo de riesgo</p>
      <div className="flex items-center gap-5">
        <div className="flex flex-col gap-3 rounded-2xl bg-black/60 p-3 ring-1 ring-white/10">
          {orden.map((r) => {
            const activo = r === riesgo
            return (
              <div
                key={r}
                className={`h-11 w-11 rounded-full transition-all duration-700 ease-out ${RIESGO[r].color} ${activo ? `opacity-100 scale-100 ${RIESGO[r].glow}` : 'opacity-15 scale-90'}`}
              />
            )
          })}
        </div>
        <div>
          <p className="text-2xl font-bold transition-colors duration-500">{riesgo ? RIESGO[riesgo].texto : '—'}</p>
          <p className="mt-1 text-xs text-slate-400">Calculado por Prolog tras cada respuesta.</p>
        </div>
      </div>
    </div>
  )
}

function Razonamiento({ estado }) {
  const [abierto, setAbierto] = useState(true)
  const [reglas, setReglas] = useState(null)
  const [errorReglas, setErrorReglas] = useState(null)
  const senales = estado?.senales ?? []

  async function verReglas() {
    if (reglas) return setReglas(null)
    try { setReglas(await obtenerReglas()) } catch (e) { setErrorReglas(e.message) }
  }

  return (
    <div className="rounded-2xl border border-white/5 bg-white/[.02]">
      <button onClick={() => setAbierto(!abierto)} className="flex w-full items-center justify-between p-5 text-left" aria-expanded={abierto}>
        <span className="text-xs font-semibold uppercase tracking-[.2em] text-slate-400">Razonamiento de Prolog</span>
        <span className={`text-slate-400 transition-transform ${abierto ? 'rotate-180' : ''}`}>▾</span>
      </button>
      {abierto && (
        <div className="space-y-3 px-5 pb-5">
          {senales.length === 0 ? (
            <p className="text-sm text-slate-400">Ninguna señal activa por ahora.</p>
          ) : (
            senales.map((s) => <TarjetaSenal key={s.id} s={s} />)
          )}
          <button onClick={verReglas} className="w-full rounded-lg py-2 text-sm font-medium text-sky-300 ring-1 ring-sky-400/30 hover:bg-sky-400/10">
            {reglas ? 'Ocultar reglas' : 'Ver reglas'}
          </button>
          {errorReglas && <p className="text-xs text-red-300">{errorReglas}</p>}
          {reglas && (
            <pre className="max-h-96 overflow-auto rounded-lg bg-black/60 p-3 font-mono text-[11px] leading-relaxed text-emerald-200 ring-1 ring-white/10">
              <code>{reglas}</code>
            </pre>
          )}
        </div>
      )}
    </div>
  )
}

function TarjetaSenal({ s }) {
  return (
    <div className="entrar rounded-xl bg-black/30 p-3 ring-1 ring-white/5">
      <div className="flex items-start justify-between gap-2">
        <p className="text-sm font-semibold text-white">{s.nombre}</p>
        <span className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-semibold uppercase ring-1 ${RIESGO[s.nivel]?.chip}`}>{s.nivel}</span>
      </div>
      <p className="mt-0.5 font-mono text-[11px] text-slate-500">senal({s.id})</p>
      <ul className="mt-2 space-y-1">
        {s.porque.map((p) => (
          <li key={p.id} className="flex justify-between gap-3 text-xs text-slate-300">
            <span>{p.pregunta}</span>
            <span className="shrink-0 font-semibold text-slate-100">{ETIQUETA[p.respuesta]}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

function textoResumen(estado, historial) {
  const lineas = [
    'AEGIS - Resumen para el operador del 123',
    `Riesgo: ${estado.riesgo.toUpperCase()}`,
    '',
    'Señales detectadas:',
    ...(estado.senales.length ? estado.senales.map((s) => `- ${s.nombre} (${s.nivel})`) : ['- Ninguna']),
    '',
    'Respuestas:',
    ...(historial.length ? historial.map((h) => `- ${h.texto} ${ETIQUETA[h.valor]}`) : ['- Sin respuestas todavía']),
    '',
    `Recomendación: ${estado.recomendacion}`,
  ]
  return lineas.join('\n')
}

function Resumen({ estado, historial, onCerrar }) {
  const [copiado, setCopiado] = useState(false)
  const r = RIESGO[estado.riesgo]

  async function copiar() {
    await navigator.clipboard.writeText(textoResumen(estado, historial))
    setCopiado(true)
    setTimeout(() => setCopiado(false), 2000)
  }

  return (
    <div className="entrar mt-4 rounded-2xl border border-white/10 bg-slate-900 p-5 sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[.2em] text-slate-400">{estado.terminado ? 'Resumen final' : 'Resumen parcial'}</p>
          <span className={`mt-2 inline-block rounded-full px-3 py-1 text-sm font-bold ring-1 ${r.chip}`}>{r.texto}</span>
        </div>
        {onCerrar && <button onClick={onCerrar} className="text-sm text-slate-400 hover:text-white" aria-label="Cerrar resumen">✕</button>}
      </div>

      <p className="mt-4 text-base leading-relaxed text-white">{estado.recomendacion}</p>

      <h3 className="mt-5 text-xs font-semibold uppercase tracking-[.2em] text-slate-400">Señales</h3>
      {estado.senales.length ? (
        <ul className="mt-2 space-y-1 text-sm">
          {estado.senales.map((s) => (
            <li key={s.id} className="flex items-center gap-2">
              <span className={`h-2 w-2 rounded-full ${RIESGO[s.nivel]?.color}`} /> {s.nombre}
            </li>
          ))}
        </ul>
      ) : <p className="mt-2 text-sm text-slate-400">Ninguna.</p>}

      <h3 className="mt-5 text-xs font-semibold uppercase tracking-[.2em] text-slate-400">Respuestas</h3>
      {historial.length ? (
        <ul className="mt-2 divide-y divide-white/5 text-sm">
          {historial.map((h) => (
            <li key={h.id} className="flex justify-between gap-4 py-1.5">
              <span className="text-slate-300">{h.texto}</span>
              <span className="shrink-0 font-semibold">{ETIQUETA[h.valor]}</span>
            </li>
          ))}
        </ul>
      ) : <p className="mt-2 text-sm text-slate-400">Sin respuestas todavía.</p>}

      <button onClick={copiar} className="mt-5 w-full rounded-xl bg-sky-500 py-3 font-semibold text-slate-950 transition hover:bg-sky-400">
        {copiado ? '¡Copiado!' : 'Copiar resumen para el operador'}
      </button>
    </div>
  )
}
