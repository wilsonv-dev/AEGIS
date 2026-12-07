import { motion } from 'framer-motion'
import {
  Baby, Bandage, Brain, Bug, CircleHelp, Flame, HeartPulse, Pill, Soup, Thermometer, Wind, Zap,
} from 'lucide-react'

// Solo presentación: las opciones (valor y texto) llegan de Prolog vía /api/evaluar.
// Aquí únicamente se elige un ícono o un color para mostrarlas.
const ICONO_MOTIVO = {
  dificultad_respirar: Wind,
  dolor_pecho: HeartPulse,
  dolor_cabeza: Brain,
  neurologico: Zap,
  herida: Bandage,
  quemadura: Flame,
  fiebre: Thermometer,
  intoxicacion: Pill,
  embarazo: Baby,
  alergia: Bug,
  digestivo: Soup,
  otro: CircleHelp,
}

const ESTILO_SI_NO = {
  si: 'bg-sky-400 text-slate-950 hover:bg-sky-300 shadow-lg shadow-sky-900/30',
  no: 'bg-slate-700 text-white hover:bg-slate-600',
  no_se: 'bg-white/5 text-slate-100 ring-1 ring-slate-500 hover:bg-white/10',
}
const ESTILO_GENERICO = 'bg-slate-700 text-white hover:bg-slate-600'

// Escala suave para la intensidad del dolor (el texto siempre va escrito).
const ESCALA_INTENSIDAD = [
  { borde: 'ring-emerald-400/60', fondo: 'bg-emerald-500/15 hover:bg-emerald-500/25', punto: 'bg-emerald-400', texto: 'text-emerald-100' },
  { borde: 'ring-amber-400/60', fondo: 'bg-amber-400/15 hover:bg-amber-400/25', punto: 'bg-amber-400', texto: 'text-amber-100' },
  { borde: 'ring-orange-500/70', fondo: 'bg-orange-500/20 hover:bg-orange-500/30', punto: 'bg-orange-500', texto: 'text-orange-100' },
]

const pulsar = (disabled) => ({
  whileHover: disabled ? undefined : { scale: 1.04, y: -2 },
  whileTap: disabled ? undefined : { scale: 0.94, y: 1 },
  transition: { type: 'spring', stiffness: 500, damping: 24 },
})

export default function Opciones({ pregunta, onElegir, disabled }) {
  if (!pregunta) return null
  if (pregunta.id === 'motivo') return <Motivos opciones={pregunta.opciones} onElegir={onElegir} disabled={disabled} />
  if (pregunta.id === 'dolor_intensidad') return <Intensidad opciones={pregunta.opciones} onElegir={onElegir} disabled={disabled} />

  const columnas = pregunta.opciones.length === 2 ? 'grid-cols-2' : 'grid-cols-3'
  return (
    <div className={`grid gap-2 sm:gap-3 ${columnas}`}>
      {pregunta.opciones.map((op) => (
        <motion.button
          key={op.valor}
          onClick={() => onElegir(op)}
          disabled={disabled}
          {...pulsar(disabled)}
          className={`rounded-xl px-3 py-3.5 text-base font-semibold transition-colors disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white ${ESTILO_SI_NO[op.valor] ?? ESTILO_GENERICO}`}
        >
          {op.texto}
        </motion.button>
      ))}
    </div>
  )
}

function Motivos({ opciones, onElegir, disabled }) {
  return (
    <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-3">
      {opciones.map((op, i) => {
        const Icono = ICONO_MOTIVO[op.valor] ?? CircleHelp
        return (
          <motion.button
            key={op.valor}
            onClick={() => onElegir(op)}
            disabled={disabled}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.03, type: 'spring', stiffness: 400, damping: 28 }}
            whileHover={disabled ? undefined : { scale: 1.03, y: -2 }}
            whileTap={disabled ? undefined : { scale: 0.96 }}
            className="flex min-h-[92px] flex-col items-center justify-center gap-2 rounded-2xl border border-white/10 bg-white/[.05] px-3 py-4 text-center text-sm font-semibold leading-snug text-white transition-colors hover:border-sky-400/50 hover:bg-sky-400/10 disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
          >
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-sky-400/15 text-sky-300 ring-1 ring-sky-400/30">
              <Icono className="h-5 w-5" />
            </span>
            {op.texto}
          </motion.button>
        )
      })}
    </div>
  )
}

function Intensidad({ opciones, onElegir, disabled }) {
  return (
    <div className="grid grid-cols-3 gap-2 sm:gap-3">
      {opciones.map((op, i) => {
        const e = ESCALA_INTENSIDAD[Math.min(i, ESCALA_INTENSIDAD.length - 1)]
        return (
          <motion.button
            key={op.valor}
            onClick={() => onElegir(op)}
            disabled={disabled}
            {...pulsar(disabled)}
            className={`flex flex-col items-center gap-2 rounded-xl px-3 py-3.5 font-semibold ring-1 transition-colors disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white ${e.borde} ${e.fondo} ${e.texto}`}
          >
            <span className="flex gap-1" aria-hidden="true">
              {[0, 1, 2].map((n) => (
                <span key={n} className={`h-2 w-4 rounded-full ${n <= i ? e.punto : 'bg-white/15'}`} />
              ))}
            </span>
            {op.texto}
          </motion.button>
        )
      })}
    </div>
  )
}
