import { motion, useReducedMotion } from 'framer-motion'
import { useEffect, useId, useState } from 'react'

export const PALETA = {
  bajo: {
    base: '#10b981',
    claro: '#a7f3d0',
    brillo: 'rgba(16,185,129,.55)',
  },
  medio: {
    base: '#f59e0b',
    claro: '#fde68a',
    brillo: 'rgba(245,158,11,.55)',
  },
  alto: {
    base: '#ef4444',
    claro: '#fca5a5',
    brillo: 'rgba(239,68,68,.65)',
  },
}

const ESCUDO =
  'M60 8 C74 15 90 18 102 19 C106 22 107 26 107 31 C107 64 92 92 62 110 C61 111 59 111 58 110 C28 92 13 64 13 31 C13 26 14 22 18 19 C30 18 46 15 60 8 Z'

export default function Avatar({
  riesgo = 'bajo',
  estado = 'reposo',
  hablar = 0,
  hablandoActivo = false,
  tamano = 96,
  pausado = false,
  duracionHabla = 2600,
}) {
  const reducir = useReducedMotion()
  const id = useId().replace(/:/g, '')
  const [hablando, setHablando] = useState(false)

  const c = PALETA[riesgo] ?? PALETA.bajo
  const alerta = riesgo === 'alto' || estado === 'alerta'
  const preocupado = riesgo === 'medio' && !alerta
  const pensando = estado === 'pensando'

  const animar = !reducir && tamano >= 64
  const bocaActiva = (hablando || hablandoActivo) && !pausado && !pensando && animar

  // Movimiento de boca cuando aparece un nuevo mensaje.
  useEffect(() => {
    if (!hablar || pausado || pensando || !animar) {
      setHablando(false)
      return
    }

    setHablando(true)

    const reloj = setTimeout(() => {
      setHablando(false)
    }, duracionHabla)

    return () => clearTimeout(reloj)
  }, [hablar, pausado, pensando, animar, duracionHabla])

  const respiracion = !animar
    ? { scale: 1 }
    : alerta
      ? { scale: [1, 1.045, 1] }
      : pensando
        ? { scale: [1, 1.025, 1] }
        : { scale: [1, 1.035, 1] }

  return (
    <div
      className="relative shrink-0"
      style={{
        width: tamano,
        height: tamano,
      }}
      aria-hidden="true"
    >
      {/* Halo de iluminación */}
      <motion.div
        className="pointer-events-none absolute inset-[5%] rounded-full blur-xl"
        initial={false}
        animate={{
          backgroundColor: c.brillo,
          opacity: animar
            ? [0.35, 0.75, 0.35]
            : 0.4,
          scale: animar
            ? [0.95, 1.12, 0.95]
            : 1,
        }}
        transition={{
          backgroundColor: { duration: 0.6 },
          opacity: {
            duration: alerta ? 1.8 : 3,
            repeat: animar ? Infinity : 0,
          },
          scale: {
            duration: 3,
            repeat: animar ? Infinity : 0,
          },
        }}
      />

      {/* Anillo de análisis */}
      {pensando && (
        <motion.div
          className="pointer-events-none absolute -inset-[9%] rounded-full"
          style={{
            background: `conic-gradient(
              from 0deg,
              transparent 0deg,
              ${c.claro} 80deg,
              transparent 160deg,
              transparent 360deg
            )`,
            mask: 'radial-gradient(circle, transparent 61%, #000 63%, #000 69%, transparent 72%)',
            WebkitMask:
              'radial-gradient(circle, transparent 61%, #000 63%, #000 69%, transparent 72%)',
          }}
          initial={{ opacity: 0 }}
          animate={
            animar
              ? { opacity: 0.85, rotate: 360 }
              : { opacity: 0.7 }
          }
          transition={{
            rotate: {
              duration: 1.8,
              repeat: animar ? Infinity : 0,
              ease: 'linear',
            },
            opacity: { duration: 0.3 },
          }}
        />
      )}

      {/* Partículas alrededor del avatar */}
      {animar &&
        Array.from({ length: 6 }, (_, i) => {
          const angulo = (i / 6) * Math.PI * 2
          const x = 50 + Math.cos(angulo) * 51
          const y = 50 + Math.sin(angulo) * 51

          return (
            <motion.span
              key={i}
              className="pointer-events-none absolute rounded-full"
              style={{
                left: `${x}%`,
                top: `${y}%`,
                width: tamano >= 150 ? 5 : 3,
                height: tamano >= 150 ? 5 : 3,
                backgroundColor: c.claro,
                boxShadow: `0 0 9px ${c.base}`,
              }}
              animate={{
                x: [
                  0,
                  Math.cos(angulo) * 7,
                  0,
                ],
                y: [
                  0,
                  Math.sin(angulo) * 7,
                  0,
                ],
                opacity: [0.1, 0.65, 0.1],
                scale: [0.6, 1.2, 0.6],
              }}
              transition={{
                duration: pensando ? 1.8 : 3.8,
                repeat: Infinity,
                delay: i * 0.22,
                ease: 'easeInOut',
              }}
            />
          )
        })}

      {/* Movimiento corporal */}
      <motion.div
        className="relative h-full w-full"
        animate={
          bocaActiva
            ? { y: [0, -4, 0] }
            : { y: 0 }
        }
        transition={{
          duration: 0.9,
          repeat:
            bocaActiva
              ? Infinity
              : 0,
          ease: 'easeInOut',
        }}
      >
        <motion.svg
          viewBox="0 0 120 120"
          className="h-full w-full overflow-visible"
          animate={respiracion}
          transition={{
            duration: alerta ? 1.8 : 3.5,
            repeat: animar ? Infinity : 0,
            ease: 'easeInOut',
          }}
        >
          <defs>
            <linearGradient
              id={`g${id}`}
              x1="0%"
              y1="0%"
              x2="0%"
              y2="100%"
            >
              <motion.stop
                offset="0%"
                initial={false}
                animate={{ stopColor: c.claro }}
                transition={{ duration: 0.6 }}
              />

              <motion.stop
                offset="100%"
                initial={false}
                animate={{ stopColor: c.base }}
                transition={{ duration: 0.6 }}
              />
            </linearGradient>

            <radialGradient
              id={`r${id}`}
              cx="35%"
              cy="25%"
              r="70%"
            >
              <stop
                offset="0%"
                stopColor="#fff"
                stopOpacity=".45"
              />
              <stop
                offset="100%"
                stopColor="#fff"
                stopOpacity="0"
              />
            </radialGradient>
          </defs>

          {/* Cuerpo del escudo */}
          <path
            d={ESCUDO}
            fill={`url(#g${id})`}
            stroke="rgba(255,255,255,.45)"
            strokeWidth="1.8"
          />

          <path
            d={ESCUDO}
            fill={`url(#r${id})`}
          />

          {/* Cruz médica */}
          <g opacity=".96">
            <rect
              x="55"
              y="22"
              width="10"
              height="24"
              rx="4"
              fill="#fff"
            />
            <rect
              x="48"
              y="29"
              width="24"
              height="10"
              rx="4"
              fill="#fff"
            />
          </g>

          {/* Cejas expresivas */}
          {preocupado && (
            <g
              fill="none"
              stroke="#0b1220"
              strokeWidth="2.5"
              strokeLinecap="round"
            >
              <path d="M36 53 Q42 49 49 48" />
              <path d="M71 48 Q78 49 84 53" />
            </g>
          )}

          {alerta && (
            <g
              fill="none"
              stroke="#0b1220"
              strokeWidth="2.5"
              strokeLinecap="round"
            >
              <path d="M36 49 Q43 44 50 49" />
              <path d="M70 49 Q77 44 84 49" />
            </g>
          )}

          {/* Ojos y parpadeo */}
          <motion.g
            style={{
              transformBox: 'fill-box',
              transformOrigin: 'center',
            }}
            animate={
              animar
                ? { scaleY: [1, 1, 0.08, 1] }
                : { scaleY: 1 }
            }
            transition={{
              duration: pensando ? 2.8 : 4.5,
              times: [0, 0.93, 0.96, 1],
              repeat: animar ? Infinity : 0,
              ease: 'easeInOut',
            }}
          >
            <ellipse
              cx="44"
              cy="62"
              rx={alerta ? 7.5 : 6.5}
              ry={alerta ? 9.5 : 7.5}
              fill="#0b1220"
            />

            <ellipse
              cx="76"
              cy="62"
              rx={alerta ? 7.5 : 6.5}
              ry={alerta ? 9.5 : 7.5}
              fill="#0b1220"
            />

            <circle
              cx="46.5"
              cy="59"
              r="2.3"
              fill="#fff"
            />

            <circle
              cx="78.5"
              cy="59"
              r="2.3"
              fill="#fff"
            />
          </motion.g>

          {/* Mejillas */}
          <ellipse
            cx="33"
            cy="76"
            rx="6"
            ry="3.5"
            fill="#fff"
            opacity=".22"
          />

          <ellipse
            cx="87"
            cy="76"
            rx="6"
            ry="3.5"
            fill="#fff"
            opacity=".22"
          />

          {/* Boca expresiva */}
          {bocaActiva ? (
            <motion.ellipse
              cx="60"
              cy="82"
              fill="#0b1220"
              animate={{
                rx: [5, 9, 6, 8, 5],
                ry: [2, 6, 3, 7, 2],
              }}
              transition={{
                duration: 0.65,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
            />
          ) : alerta ? (
            // Expresión de alerta
            <ellipse
              cx="60"
              cy="82"
              rx="8"
              ry="9"
              fill="#0b1220"
            />
          ) : pensando ? (
            // Expresión de concentración
            <path
              d="M54 82 Q60 80 66 82"
              fill="none"
              stroke="#0b1220"
              strokeWidth="3.5"
              strokeLinecap="round"
            />
          ) : preocupado ? (
            // Expresión preocupada
            <path
              d="M49 85 Q60 72 71 85"
              fill="none"
              stroke="#0b1220"
              strokeWidth="3.5"
              strokeLinecap="round"
            />
          ) : (
            // Expresión tranquila
            <path
              d="M48 78 Q60 93 72 78"
              fill="none"
              stroke="#0b1220"
              strokeWidth="3.5"
              strokeLinecap="round"
            />
          )}
        </motion.svg>
      </motion.div>
    </div>
  )
}
