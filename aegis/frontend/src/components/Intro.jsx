import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { ArrowRight, ChevronLeft, Pause, Play, Phone, SkipForward } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import Avatar from './Avatar'

// Una nueva clave permite mostrar la intro renovada a quienes vieron la anterior.
const CLAVE = 'aegis_intro_vista_v4'

export function introVista() {
  try {
    return localStorage.getItem(CLAVE) === '1'
  } catch {
    return false
  }
}

function marcarVista() {
  try {
    localStorage.setItem(CLAVE, '1')
  } catch {
    // La intro también funciona si el almacenamiento no está disponible.
  }
}

const MENSAJES = [
  {
    titulo: '¡Hola! Soy AEGIS.',
    texto: 'Soy tu asistente de orientación inicial en emergencias médicas. Estoy aquí para ayudarte a identificar señales de alerta.',
    duracion: 10000,
  },
  {
    titulo: '¿Cómo puedo ayudarte?',
    texto: 'Cuéntame con tus palabras qué está pasando, por ejemplo «me duele mucho la cabeza». Entenderé el motivo y lo que ya me dijiste, y solo te preguntaré lo que falta. Al final te oriento sobre el nivel de riesgo.',
    duracion: 12000,
  },
  {
    titulo: 'Usarme es muy sencillo.',
    texto: 'Escribe lo que pasa o, si prefieres, responde preguntas. Luego toca la opción que mejor lo describa: Sí, No o No sé, el motivo o qué tan fuerte es el dolor. Si tienes dudas, elige No sé.',
    duracion: 11000,
  },
  {
    titulo: 'Tu seguridad es lo primero.',
    texto: 'No soy un médico ni reemplazo la atención profesional. Si hay peligro inmediato, llama al 123 sin esperar a que termine el cuestionario.',
    duracion: 12000,
  },
  {
    titulo: '¡Empecemos!',
    texto: 'Ya sabes cómo usarme. Puedes volver a ver esta introducción desde el botón Ver intro. Estoy listo para orientarte.',
    duracion: 10000,
  },
]

export default function Intro({ onTerminar }) {
  const reducir = useReducedMotion()
  const [paso, setPaso] = useState(0)
  const [pausado, setPausado] = useState(false)
  const mensaje = MENSAJES[paso]
  const ultimo = paso === MENSAJES.length - 1

  const terminar = useCallback(() => {
    marcarVista()
    onTerminar()
  }, [onTerminar])

  const siguiente = useCallback(() => {
    if (ultimo) terminar()
    else setPaso((actual) => Math.min(actual + 1, MENSAJES.length - 1))
  }, [ultimo, terminar])

  useEffect(() => {
    if (pausado) return undefined
    const reloj = window.setTimeout(siguiente, mensaje.duracion)
    return () => window.clearTimeout(reloj)
  }, [paso, pausado, mensaje.duracion, siguiente])

  useEffect(() => {
    function tecla(e) {
      if (e.key === 'Escape') terminar()
    }
    window.addEventListener('keydown', tecla)
    return () => window.removeEventListener('keydown', tecla)
  }, [terminar])

  return (
    <motion.div
      className="fixed inset-0 z-40 overflow-y-auto bg-[#070a10]/95 backdrop-blur-xl"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: reducir ? 0 : 0.3 }}
      role="dialog"
      aria-modal="true"
      aria-label="Introducción a AEGIS"
    >
      <div className="mx-auto flex min-h-full w-full max-w-6xl flex-col px-5 pb-28 pt-5 sm:px-10 lg:pb-10">
        <header className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-lg font-extrabold tracking-[.25em] text-emerald-200">AEGIS</p>
            <p className="text-xs text-slate-400">Orientación inicial en emergencias</p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={terminar}
              autoFocus
              className="flex items-center gap-2 rounded-xl border border-white/15 px-4 py-2.5 text-sm font-medium text-slate-200 hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
            >
              Omitir intro <SkipForward className="h-4 w-4" />
            </button>
            <a href="tel:123" className="pulso-123 hidden items-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-red-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white lg:flex">
              <Phone className="h-4 w-4" /> Llamar al 123
            </a>
          </div>
        </header>

        <main className="flex flex-1 flex-col items-center justify-center py-8 sm:py-12">
          <div className="grid w-full max-w-4xl items-end gap-7 md:grid-cols-[250px_minmax(0,1fr)] md:gap-9">
            <div className="order-2 flex flex-col items-center md:order-1 md:pb-4">
              <Avatar tamano={210} hablar={paso + 1} />
              <p className="mt-3 text-sm font-bold tracking-[.25em] text-emerald-200">AEGIS</p>
              <p className="mt-1 text-xs text-slate-400">Tu asistente virtual</p>
            </div>

            <div className="relative order-1 rounded-3xl border border-emerald-300/25 bg-[#111c28] p-5 shadow-2xl shadow-emerald-950/30 sm:p-8 md:order-2 md:mb-14">
              <div aria-hidden="true" className="absolute -bottom-[9px] left-1/2 h-4 w-4 -translate-x-1/2 rotate-45 border-b border-r border-emerald-300/25 bg-[#111c28] md:-left-[9px] md:bottom-10 md:translate-x-0 md:border-r-0 md:border-l" />
              <div className="mb-4 flex items-center justify-between gap-3 text-xs font-semibold uppercase tracking-widest text-emerald-300">
                <span>AEGIS te habla</span>
                <span>{paso + 1} / {MENSAJES.length}</span>
              </div>

              <div aria-live="polite" aria-atomic="true" className="min-h-[155px] sm:min-h-[180px]">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={paso}
                    initial={reducir ? false : { opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={reducir ? { opacity: 1 } : { opacity: 0, y: -8 }}
                    transition={{ duration: reducir ? 0 : 0.2 }}
                  >
                    <h1 className="text-2xl font-extrabold leading-tight text-white sm:text-3xl">{mensaje.titulo}</h1>
                    <p className="mt-4 text-base leading-relaxed text-slate-200 sm:text-lg">{mensaje.texto}</p>
                  </motion.div>
                </AnimatePresence>
              </div>

              <div className="mt-5 flex gap-1.5" aria-hidden="true">
                {MENSAJES.map((_, i) => (
                  <span key={i} className={`h-1.5 flex-1 rounded-full ${i <= paso ? 'bg-emerald-400' : 'bg-white/10'}`} />
                ))}
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <button type="button" disabled={paso === 0} onClick={() => setPaso((actual) => Math.max(0, actual - 1))} aria-label="Mensaje anterior" className="grid h-10 w-10 place-items-center rounded-xl border border-white/15 text-slate-200 hover:bg-white/10 disabled:opacity-30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400">
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <button type="button" onClick={() => setPausado((actual) => !actual)} className="flex h-10 items-center gap-2 rounded-xl border border-white/15 px-3 text-sm text-slate-200 hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400">
                    {pausado ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
                    {pausado ? 'Reanudar' : 'Pausar'}
                  </button>
                </div>
                <button type="button" onClick={siguiente} className="flex min-h-10 items-center justify-center gap-2 rounded-xl bg-emerald-400 px-4 py-2.5 text-sm font-bold text-slate-950 hover:bg-emerald-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white">
                  {ultimo ? 'Comenzar' : 'Siguiente'} <ArrowRight className="h-4 w-4" />
                </button>
              </div>
              <p className="mt-4 text-xs text-slate-400">{pausado ? 'Avance automático en pausa.' : 'Los mensajes avanzan automáticamente. Puedes pausarlos o saltar la introducción.'}</p>
            </div>
          </div>
        </main>
      </div>
    </motion.div>
  )
}
