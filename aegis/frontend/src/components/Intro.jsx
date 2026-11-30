import { motion, useReducedMotion } from 'framer-motion'
import { ArrowRight, Brain, MessageCircleQuestion, Phone, ShieldAlert } from 'lucide-react'
import { useEffect } from 'react'
import Avatar from './Avatar'

const CLAVE = 'aegis_intro_vista'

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
    /* localStorage no disponible (modo privado, etc.): se ignora */
  }
}

const PUNTOS = [
  {
    icono: MessageCircleQuestion,
    color: 'text-sky-300 bg-sky-400/15 ring-sky-400/30',
    titulo: '¿Qué es AEGIS?',
    texto: 'Un asistente que te hace preguntas sencillas y te orienta durante una emergencia médica.',
  },
  {
    icono: Brain,
    color: 'text-violet-300 bg-violet-400/15 ring-violet-400/30',
    titulo: '¿Cómo funciona?',
    texto: 'Respondes Sí, No o No sé. AEGIS analiza tus respuestas y te dice qué tan grave es la situación.',
  },
  {
    icono: ShieldAlert,
    color: 'text-red-300 bg-red-500/15 ring-red-500/30',
    titulo: 'Aviso importante',
    texto: 'No reemplaza a un profesional de la salud. Ante cualquier peligro, llama al 123.',
  },
]

export default function Intro({ onTerminar }) {
  const reducir = useReducedMotion()

  function terminar() {
    marcarVista()
    onTerminar()
  }

  useEffect(() => {
    function tecla(e) {
      if (e.key === 'Escape') terminar()
    }
    window.addEventListener('keydown', tecla)
    return () => window.removeEventListener('keydown', tecla)
  })

  return (
    <motion.div
      className="fixed inset-0 z-40 overflow-y-auto bg-[#070a10]/95 backdrop-blur-xl"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.35 }}
      role="dialog"
      aria-modal="true"
      aria-label="Introducción a AEGIS"
    >
      <div className="absolute right-4 top-4 hidden lg:block">
        <a
          href="tel:123"
          className="pulso-123 flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-sm font-bold text-white hover:bg-red-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
        >
          <Phone className="h-4 w-4" /> Llamar al 123
        </a>
      </div>

      <div className="mx-auto flex min-h-full max-w-4xl flex-col items-center justify-center px-6 pb-32 pt-12 text-center lg:pb-12">
        <motion.div
          initial={reducir ? { opacity: 0 } : { scale: 0.4, opacity: 0, filter: 'brightness(2.2) blur(8px)' }}
          animate={{ scale: 1, opacity: 1, filter: 'brightness(1) blur(0px)' }}
          transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
        >
          <Avatar tamano={120} />
        </motion.div>

        <motion.h1
          className="mt-5 bg-gradient-to-r from-sky-200 via-white to-emerald-200 bg-clip-text text-5xl font-extrabold tracking-[.3em] text-transparent"
          initial={{ opacity: 0, y: 12, letterSpacing: '0.6em' }}
          animate={{ opacity: 1, y: 0, letterSpacing: '0.3em' }}
          transition={{ delay: 0.3, duration: 0.9, ease: 'easeOut' }}
        >
          AEGIS
        </motion.h1>
        <motion.p
          className="mt-3 text-lg text-slate-300"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.7, duration: 0.6 }}
        >
          Orientación inicial en emergencias
        </motion.p>

        <div className="mt-10 grid w-full gap-4 sm:grid-cols-3">
          {PUNTOS.map(({ icono: Icono, color, titulo, texto }, i) => (
            <motion.div
              key={titulo}
              className="rounded-2xl border border-white/10 bg-white/[.04] p-5 text-left backdrop-blur-xl sm:text-center"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.9 + i * 0.15, duration: 0.45, ease: 'easeOut' }}
            >
              <div className="flex items-center gap-4 sm:flex-col sm:gap-3">
                <div className={`grid h-12 w-12 shrink-0 place-items-center rounded-2xl ring-1 ${color}`}>
                  <Icono className="h-6 w-6" />
                </div>
                <h2 className="text-lg font-bold text-white">{titulo}</h2>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-slate-300">{texto}</p>
            </motion.div>
          ))}
        </div>

        <motion.button
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.4, duration: 0.4 }}
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
          onClick={terminar}
          autoFocus
          className="mt-10 flex h-14 w-full max-w-sm items-center justify-center gap-2 rounded-xl bg-sky-400 text-lg font-bold text-slate-950 shadow-lg shadow-sky-500/30 hover:bg-sky-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
        >
          Comenzar <ArrowRight className="h-5 w-5" />
        </motion.button>
      </div>
    </motion.div>
  )
}
