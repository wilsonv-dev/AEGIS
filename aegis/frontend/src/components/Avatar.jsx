import { motion, useReducedMotion } from 'framer-motion'
import { useId } from 'react'

// Colores de presentación por nivel de riesgo (el nivel lo decide Prolog).
export const PALETA = {
  bajo: { base: '#10b981', claro: '#6ee7b7', brillo: 'rgba(16,185,129,.55)' },
  medio: { base: '#f59e0b', claro: '#fde68a', brillo: 'rgba(245,158,11,.55)' },
  alto: { base: '#ef4444', claro: '#fca5a5', brillo: 'rgba(239,68,68,.65)' },
}

/**
 * Avatar original de AEGIS: un escudo redondeado con ojos y una cruz médica suave.
 * estado: 'reposo' | 'pensando' | 'alerta'
 * hablar: número que cambia cada vez que el asistente muestra una pregunta (dispara un rebote).
 */
export default function Avatar({ riesgo = 'bajo', estado = 'reposo', hablar = 0, tamano = 96 }) {
  const reducir = useReducedMotion()
  const id = useId().replace(/:/g, '')
  const c = PALETA[riesgo] ?? PALETA.bajo
  const alerta = estado === 'alerta'
  const pensando = estado === 'pensando'

  const respirar = reducir
    ? {}
    : alerta
      ? { scale: [1, 1.07, 1], transition: { duration: 0.9, repeat: Infinity, ease: 'easeInOut' } }
      : { scale: [1, 1.035, 1], transition: { duration: 3.4, repeat: Infinity, ease: 'easeInOut' } }

  return (
    <div className="relative shrink-0" style={{ width: tamano, height: tamano }} aria-hidden="true">
      {/* Halo de color según el riesgo */}
      <motion.div
        className="absolute inset-[8%] rounded-full blur-xl"
        animate={{ backgroundColor: c.brillo, opacity: alerta && !reducir ? [0.5, 1, 0.5] : 0.55 }}
        transition={{ backgroundColor: { duration: 0.8 }, opacity: { duration: 0.9, repeat: alerta ? Infinity : 0 } }}
      />

      {/* Brillo giratorio mientras Prolog piensa */}
      {pensando && (
        <motion.div
          className="absolute -inset-[6%] rounded-full"
          style={{
            background: `conic-gradient(from 0deg, transparent 0deg, ${c.claro} 70deg, transparent 140deg, transparent 360deg)`,
            mask: 'radial-gradient(circle, transparent 60%, #000 62%, #000 70%, transparent 72%)',
            WebkitMask: 'radial-gradient(circle, transparent 60%, #000 62%, #000 70%, transparent 72%)',
          }}
          initial={{ opacity: 0 }}
          animate={reducir ? { opacity: 1 } : { opacity: 1, rotate: 360 }}
          transition={{ rotate: { duration: 1.1, repeat: Infinity, ease: 'linear' }, opacity: { duration: 0.2 } }}
        />
      )}

      {/* Rebote al hablar */}
      <motion.div
        key={reducir ? 'fijo' : hablar}
        className="relative h-full w-full"
        initial={false}
        animate={reducir || hablar === 0 ? {} : { y: [0, -9, 0, -3, 0] }}
        transition={{ duration: 0.55, ease: 'easeOut' }}
      >
        <motion.svg viewBox="0 0 120 120" className="h-full w-full overflow-visible" animate={respirar}>
          <defs>
            <linearGradient id={`g${id}`} x1="0" y1="0" x2="0" y2="1">
              <motion.stop offset="0%" initial={false} animate={{ stopColor: c.claro }} transition={{ duration: 0.8 }} />
              <motion.stop offset="100%" initial={false} animate={{ stopColor: c.base }} transition={{ duration: 0.8 }} />
            </linearGradient>
            <radialGradient id={`r${id}`} cx="35%" cy="25%" r="60%">
              <stop offset="0%" stopColor="#fff" stopOpacity=".55" />
              <stop offset="100%" stopColor="#fff" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* Escudo redondeado */}
          <path
            d="M60 8 C74 15 90 18 102 19 C106 22 107 26 107 31 C107 64 92 92 62 110 C61 111 59 111 58 110 C28 92 13 64 13 31 C13 26 14 22 18 19 C30 18 46 15 60 8 Z"
            fill={`url(#g${id})`}
            stroke="rgba(255,255,255,.35)"
            strokeWidth="2"
          />
          <path
            d="M60 8 C74 15 90 18 102 19 C106 22 107 26 107 31 C107 64 92 92 62 110 C61 111 59 111 58 110 C28 92 13 64 13 31 C13 26 14 22 18 19 C30 18 46 15 60 8 Z"
            fill={`url(#r${id})`}
          />

          {/* Cruz médica suave */}
          <g opacity=".9">
            <rect x="55" y="22" width="10" height="24" rx="4" fill="#fff" />
            <rect x="48" y="29" width="24" height="10" rx="4" fill="#fff" />
          </g>

          {/* Ojos que parpadean */}
          <motion.g
            style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
            animate={reducir ? {} : { scaleY: [1, 1, 0.1, 1] }}
            transition={{ duration: 4.2, times: [0, 0.93, 0.96, 1], repeat: Infinity, ease: 'easeInOut' }}
          >
            <ellipse cx="44" cy="62" rx="6.5" ry={alerta ? 8.5 : 7.5} fill="#0b1220" />
            <ellipse cx="76" cy="62" rx="6.5" ry={alerta ? 8.5 : 7.5} fill="#0b1220" />
            <circle cx="46.5" cy="59" r="2.2" fill="#fff" />
            <circle cx="78.5" cy="59" r="2.2" fill="#fff" />
          </motion.g>

          {/* Mejillas */}
          <ellipse cx="34" cy="76" rx="6" ry="3.5" fill="#fff" opacity=".22" />
          <ellipse cx="86" cy="76" rx="6" ry="3.5" fill="#fff" opacity=".22" />

          {/* Boca: sonrisa en calma, "o" en alerta */}
          {alerta ? (
            <ellipse cx="60" cy="82" rx="5" ry="5.5" fill="#0b1220" />
          ) : (
            <path d="M50 79 Q60 88 70 79" fill="none" stroke="#0b1220" strokeWidth="3.5" strokeLinecap="round" />
          )}
        </motion.svg>
      </motion.div>
    </div>
  )
}
