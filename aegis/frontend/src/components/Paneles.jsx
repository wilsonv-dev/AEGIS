import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { Brain, Check, ChevronDown, Copy, MessageSquareText, ShieldAlert, ShieldCheck, TriangleAlert } from 'lucide-react'
import { useState } from 'react'

// Solo presentación: colores e íconos para lo que decide Prolog.
export const RIESGO = {
  alto: { texto: 'Riesgo alto', luz: '#ef4444', icono: ShieldAlert, chip: 'bg-red-500/15 text-red-200 ring-red-500/40', iconoColor: 'text-red-300 bg-red-500/15 ring-red-500/40' },
  medio: { texto: 'Riesgo medio', luz: '#f59e0b', icono: TriangleAlert, chip: 'bg-amber-400/15 text-amber-100 ring-amber-400/40', iconoColor: 'text-amber-200 bg-amber-400/15 ring-amber-400/40' },
  bajo: { texto: 'Riesgo bajo', luz: '#10b981', icono: ShieldCheck, chip: 'bg-emerald-500/15 text-emerald-100 ring-emerald-500/40', iconoColor: 'text-emerald-200 bg-emerald-500/15 ring-emerald-500/40' },
}

export const tarjeta = 'rounded-2xl border border-white/10 bg-white/[.04] shadow-xl shadow-black/20 backdrop-blur-xl'

/* ---------------- Semáforo ---------------- */

export function Semaforo({ riesgo }) {
  const reducir = useReducedMotion()
  const orden = ['alto', 'medio', 'bajo']
  return (
    <div className={`${tarjeta} p-5`}>
      <p className="mb-4 text-xs font-semibold uppercase tracking-[.2em] text-slate-400">Semáforo de riesgo</p>
      <div className="flex items-center gap-5">
        <div className="flex flex-col gap-3 rounded-2xl bg-black/50 p-3 ring-1 ring-white/10">
          {orden.map((r) => {
            const activo = r === riesgo
            const pulsar = activo && r === 'alto' && !reducir
            return (
              <motion.div
                key={r}
                className="h-11 w-11 rounded-full"
                initial={false}
                animate={{
                  backgroundColor: RIESGO[r].luz,
                  opacity: activo ? 1 : 0.14,
                  scale: pulsar ? [1, 1.1, 1] : activo ? 1 : 0.88,
                  boxShadow: activo
                    ? pulsar
                      ? [`0 0 14px 2px ${RIESGO[r].luz}99`, `0 0 34px 10px ${RIESGO[r].luz}cc`, `0 0 14px 2px ${RIESGO[r].luz}99`]
                      : `0 0 26px 6px ${RIESGO[r].luz}88`
                    : '0 0 0 0 rgba(0,0,0,0)',
                }}
                transition={
                  pulsar
                    ? { duration: 1, repeat: Infinity, ease: 'easeInOut', opacity: { duration: 0.6 } }
                    : { duration: 0.7, ease: 'easeOut' }
                }
              />
            )
          })}
        </div>
        <div aria-live="polite">
          <AnimatePresence mode="wait">
            <motion.p
              key={riesgo}
              className="text-2xl font-bold"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.25 }}
            >
              {riesgo ? RIESGO[riesgo].texto : '—'}
            </motion.p>
          </AnimatePresence>
          <p className="mt-1 text-xs text-slate-400">Calculado por Prolog tras cada respuesta.</p>
        </div>
      </div>
    </div>
  )
}

/* ---------------- Razonamiento de Prolog ---------------- */

export function Razonamiento({ estado, interpretacion }) {
  const [abierto, setAbierto] = useState(true)
  const senales = estado?.senales ?? []

  return (
    <div className={tarjeta}>
      <button
        onClick={() => setAbierto(!abierto)}
        className="flex w-full items-center justify-between rounded-2xl p-5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
        aria-expanded={abierto}
      >
        <span className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[.2em] text-slate-400">
          <Brain className="h-4 w-4 text-violet-300" /> Razonamiento de Prolog
        </span>
        <motion.span animate={{ rotate: abierto ? 180 : 0 }} className="text-slate-400">
          <ChevronDown className="h-4 w-4" />
        </motion.span>
      </button>

      <AnimatePresence initial={false}>
        {abierto && (
          <motion.div
            key="contenido"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: 'easeInOut' }}
            className="overflow-hidden"
          >
            <div className="space-y-3 px-5 pb-5">
              {interpretacion && <FrasesReconocidas interpretacion={interpretacion} />}
              <p className="text-xs font-semibold text-slate-300">Señales activas</p>
              {senales.length === 0 ? (
                <p className="text-sm text-slate-400">Ninguna señal activa por ahora.</p>
              ) : (
                <AnimatePresence>
                  {senales.map((s, i) => (
                    <TarjetaSenal key={s.id} s={s} i={i} />
                  ))}
                </AnimatePresence>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

function FrasesReconocidas({ interpretacion }) {
  const { motivo, detectados } = interpretacion
  return (
    <div className="rounded-xl bg-black/30 p-3 ring-1 ring-white/5">
      <p className="flex items-center gap-1.5 text-xs font-semibold text-slate-300">
        <MessageSquareText className="h-3.5 w-3.5 text-sky-300" /> Frases reconocidas
      </p>
      {detectados.length === 0 ? (
        <p className="mt-2 text-xs text-slate-400">
          {motivo ? 'Solo se reconoció el motivo.' : 'No se reconoció ninguna frase.'}
        </p>
      ) : (
        <ul className="mt-2 space-y-1.5">
          {detectados.map((d, i) => (
            <motion.li
              key={d.pregunta}
              initial={{ opacity: 0, x: 12 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.08 }}
              className="text-xs text-slate-300"
            >
              <span className="font-semibold text-sky-200">«{d.frase}»</span>
              <span className="text-slate-500"> → </span>
              {d.texto_pregunta} <span className="font-semibold text-white">= {d.texto_respuesta}</span>
            </motion.li>
          ))}
        </ul>
      )}
      <p className="mt-2 text-xs text-slate-400">
        Motivo detectado: <span className="font-semibold text-slate-200">{motivo ? motivo.texto : 'ninguno'}</span>
      </p>
    </div>
  )
}

function TarjetaSenal({ s, i }) {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, x: 16 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -16 }}
      transition={{ delay: i * 0.12, duration: 0.3 }}
      className="rounded-xl bg-black/30 p-3 ring-1 ring-white/5"
    >
      <div className="flex items-start justify-between gap-2">
        <p className="text-sm font-semibold text-white">{s.nombre}</p>
        <span className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-semibold uppercase ring-1 ${RIESGO[s.nivel]?.chip}`}>{s.nivel}</span>
      </div>
      <p className="mt-2 text-[11px] font-semibold uppercase tracking-wider text-slate-500">Explicación</p>
      <ul className="mt-1 space-y-1">
        {s.porque.map((p) => (
          <li key={p.id} className="flex justify-between gap-3 text-xs text-slate-300">
            <span>{p.pregunta}</span>
            <span className="shrink-0 text-right font-semibold text-slate-100">{p.texto_respuesta}</span>
          </li>
        ))}
      </ul>
    </motion.div>
  )
}

/* ---------------- Resumen ---------------- */

function textoResumen(estado, historial, textoUsuario) {
  return [
    'AEGIS - Resumen para el operador del 123',
    ...(textoUsuario ? [`Lo que contó el usuario: "${textoUsuario}"`] : []),
    `Riesgo: ${RIESGO[estado.riesgo].texto}`,
    `Motivo de consulta: ${estado.motivo ? estado.motivo.texto : 'Sin elegir todavía'}`,
    '',
    'Señales detectadas:',
    ...(estado.senales.length ? estado.senales.map((s) => `- ${s.nombre} (${s.nivel})`) : ['- Ninguna']),
    '',
    'Respuestas:',
    ...(historial.length ? historial.map((h) => `- ${h.texto} ${h.textoRespuesta}`) : ['- Sin respuestas todavía']),
    '',
    `Recomendación: ${estado.recomendacion}`,
  ].join('\n')
}

export function Resumen({ estado, historial, textoUsuario, onCerrar }) {
  const [copiado, setCopiado] = useState(false)
  const r = RIESGO[estado.riesgo]
  const Icono = r.icono

  async function copiar() {
    const texto = textoResumen(estado, historial, textoUsuario)
    let ok = false
    try {
      await navigator.clipboard.writeText(texto)
      ok = true
    } catch {
      // Alternativa para navegadores sin permiso de portapapeles o sin HTTPS.
      const area = document.createElement('textarea')
      area.value = texto
      area.setAttribute('readonly', '')
      area.style.position = 'fixed'
      area.style.opacity = '0'
      document.body.appendChild(area)
      area.select()
      try {
        ok = document.execCommand('copy')
      } catch {
        ok = false
      }
      area.remove()
    }
    if (ok) {
      setCopiado(true)
      setTimeout(() => setCopiado(false), 2000)
    }
  }

  return (
    <motion.div
      className={`${tarjeta} mt-4 p-5 sm:p-6`}
      initial={{ opacity: 0, y: 24, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ type: 'spring', stiffness: 220, damping: 24 }}
    >
      <div className="flex items-start gap-4">
        <motion.div
          className={`grid h-16 w-16 shrink-0 place-items-center rounded-2xl ring-1 ${r.iconoColor}`}
          initial={{ scale: 0.5, rotate: -15 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: 'spring', stiffness: 300, damping: 15, delay: 0.15 }}
        >
          <Icono className="h-9 w-9" />
        </motion.div>
        <div className="flex-1">
          <p className="text-xs font-semibold uppercase tracking-[.2em] text-slate-400">{estado.terminado ? 'Resumen final' : 'Resumen parcial'}</p>
          <p className="mt-1 text-2xl font-bold">{r.texto}</p>
        </div>
        {onCerrar && (
          <button onClick={onCerrar} className="rounded-lg p-1 text-slate-400 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400" aria-label="Cerrar resumen">
            ✕
          </button>
        )}
      </div>

      <p className="mt-4 text-base leading-relaxed text-white">{estado.recomendacion}</p>

      {textoUsuario && (
        <>
          <h3 className="mt-5 text-xs font-semibold uppercase tracking-[.2em] text-slate-400">Lo que contó el usuario</h3>
          <p className="mt-2 rounded-xl bg-black/30 px-3 py-2 text-sm italic text-slate-200 ring-1 ring-white/5">«{textoUsuario}»</p>
        </>
      )}

      <h3 className="mt-5 text-xs font-semibold uppercase tracking-[.2em] text-slate-400">Motivo de consulta</h3>
      <p className="mt-2 text-sm">{estado.motivo ? estado.motivo.texto : <span className="text-slate-400">Sin elegir todavía.</span>}</p>

      <h3 className="mt-5 text-xs font-semibold uppercase tracking-[.2em] text-slate-400">Señales</h3>
      {estado.senales.length ? (
        <ul className="mt-2 space-y-1 text-sm">
          {estado.senales.map((s) => (
            <li key={s.id} className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full" style={{ backgroundColor: RIESGO[s.nivel]?.luz }} /> {s.nombre}
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-2 text-sm text-slate-400">Ninguna.</p>
      )}

      <h3 className="mt-5 text-xs font-semibold uppercase tracking-[.2em] text-slate-400">Respuestas</h3>
      {historial.length ? (
        <ul className="mt-2 divide-y divide-white/5 text-sm">
          {historial.map((h) => (
            <li key={h.id} className="flex justify-between gap-4 py-1.5">
              <span className="text-slate-300">
                {h.texto}
                {h.delTexto && <span className="ml-2 rounded bg-sky-400/15 px-1.5 py-0.5 text-[10px] font-semibold uppercase text-sky-200">del texto</span>}
              </span>
              <span className="shrink-0 text-right font-semibold">{h.textoRespuesta}</span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-2 text-sm text-slate-400">Sin respuestas todavía.</p>
      )}

      <motion.button
        onClick={copiar}
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.97 }}
        className={`mt-5 flex h-12 w-full items-center justify-center overflow-hidden rounded-xl font-semibold text-slate-950 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white ${copiado ? 'bg-emerald-400' : 'bg-sky-400 hover:bg-sky-300'}`}
      >
        <AnimatePresence mode="wait" initial={false}>
          {copiado ? (
            <motion.span key="ok" className="flex items-center gap-2" initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -20, opacity: 0 }}>
              Copiado <Check className="h-5 w-5" strokeWidth={3} aria-label="✓" />
            </motion.span>
          ) : (
            <motion.span key="copiar" className="flex items-center gap-2" initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -20, opacity: 0 }}>
              <Copy className="h-5 w-5" /> Copiar resumen para el operador
            </motion.span>
          )}
        </AnimatePresence>
      </motion.button>
      <span className="sr-only" aria-live="polite">{copiado ? 'Resumen copiado' : ''}</span>
    </motion.div>
  )
}
