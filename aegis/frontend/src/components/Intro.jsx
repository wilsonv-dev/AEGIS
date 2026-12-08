import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { ArrowRight, ChevronLeft, Pause, Play, Phone, SkipForward, Volume2, VolumeX } from 'lucide-react'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import Avatar from './Avatar'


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

const soportaVoz =
  typeof window !== 'undefined' &&
  'speechSynthesis' in window &&
  typeof SpeechSynthesisUtterance !== 'undefined'

const CLAVE_VOZ = 'aegis_voz'

// Cómo se pronuncian algunas palabras (solo cambia lo que se oye, no lo que se lee).
const PRONUNCIACION = [
  [/\bAEGIS\b/g, 'Égis'],
  [/\b123\b/g, 'uno, dos, tres'],
  [/[«»]/g, ''],
]

function textoHablado(m) {
  let t = `${m.titulo} ${m.texto}`
  for (const [patron, reemplazo] of PRONUNCIACION) t = t.replace(patron, reemplazo)
  return t
}

// Frase por frase: pausas más naturales y evita el corte de Chrome en textos largos.
function enFrases(texto) {
  return texto.split(/(?<=[.!?:])\s+/).map((f) => f.trim()).filter(Boolean)
}

// Las voces "naturales" (Edge: Salome, Dalia, Gonzalo…; Chrome: Google español) suenan
// mucho mejor que las clásicas. Se prefiere español de Colombia y luego de Latinoamérica.
function puntuarVoz(v) {
  const lang = (v.lang || '').toLowerCase().replace('_', '-')
  if (!lang.startsWith('es')) return -1
  const nombre = v.name.toLowerCase()
  let p = 0
  if (/natural|neural|premium|enhanced|mejorada/.test(nombre)) p += 50
  else if (/online|google/.test(nombre)) p += 30
  p += { 'es-co': 20, 'es-mx': 16, 'es-us': 14, 'es-419': 14 }[lang] ?? (lang === 'es-es' ? 8 : 10)
  return p
}

function vocesEnEspanol(voces) {
  return voces.filter((v) => puntuarVoz(v) >= 0).sort((a, b) => puntuarVoz(b) - puntuarVoz(a))
}

function esNatural(v) {
  return /natural|neural|premium|enhanced|mejorada|online|google/i.test(v.name)
}

function nombreCorto(v) {
  return v.name
    .replace(/^(Microsoft|Google)\s+/, '')
    .replace(/\s+Online\s+\(Natural\)/i, '')
    .replace(/\s+-\s+Spanish\s*/i, ' ')
    .trim()
}

function leerVozGuardada() {
  try {
    return localStorage.getItem(CLAVE_VOZ)
  } catch {
    return null
  }
}

function guardarVoz(uri) {
  try {
    localStorage.setItem(CLAVE_VOZ, uri)
  } catch {
    // Si no se puede guardar, se elige la mejor voz cada vez.
  }
}

// Duración estimada al hablar (unos 430 ms por palabra) para el avance de respaldo.
function estimarMs(m) {
  return `${m.titulo} ${m.texto}`.split(/\s+/).length * 430
}

export default function Intro({ onTerminar }) {
  const reducir = useReducedMotion()
  const [paso, setPaso] = useState(0)
  const [pausado, setPausado] = useState(false)
  const [vozActiva, setVozActiva] = useState(soportaVoz)
  const [vozHablando, setVozHablando] = useState(false)
  const [audioBloqueado, setAudioBloqueado] = useState(false)
  const [voces, setVoces] = useState(() => (soportaVoz ? window.speechSynthesis.getVoices() : []))
  const [vocesListas, setVocesListas] = useState(() => voces.length > 0)
  const [vozId, setVozId] = useState(leerVozGuardada)

  const tokenRef = useRef(0) // cada locución nueva invalida las anteriores
  const temporizadorRef = useRef(null)
  const vigilanteRef = useRef(null)
  const colaRef = useRef({ paso: -1, frase: 0 })
  const locucionRef = useRef(null) // evita que el navegador descarte la locución en curso
  const pausadoRef = useRef(pausado)
  pausadoRef.current = pausado

  const mensaje = MENSAJES[paso]
  const ultimo = paso === MENSAJES.length - 1

  const opcionesVoz = useMemo(() => vocesEnEspanol(voces), [voces])
  const voz = opcionesVoz.find((v) => v.voiceURI === vozId) ?? opcionesVoz[0] ?? null
  const sinVozEspanol = soportaVoz && vocesListas && !voz
  const vozUsable = soportaVoz && vozActiva && !audioBloqueado

  const limpiarTemporizadores = useCallback(() => {
    window.clearTimeout(temporizadorRef.current)
    window.clearTimeout(vigilanteRef.current)
    temporizadorRef.current = null
    vigilanteRef.current = null
  }, [])

  // Calla sin olvidar en qué frase iba (para reanudar).
  const callarVoz = useCallback(() => {
    tokenRef.current++
    limpiarTemporizadores()
    setVozHablando(false)
    if (soportaVoz) window.speechSynthesis.cancel()
  }, [limpiarTemporizadores])

  const detenerVoz = useCallback(() => {
    callarVoz()
    colaRef.current = { paso: -1, frase: 0 }
  }, [callarVoz])

  const terminar = useCallback(() => {
    detenerVoz()
    marcarVista()
    onTerminar()
  }, [detenerVoz, onTerminar])

  const siguiente = useCallback(() => {
    if (ultimo) terminar()
    else setPaso((actual) => Math.min(actual + 1, MENSAJES.length - 1))
  }, [ultimo, terminar])

  // Las voces llegan de forma asíncrona; si no llegan en 1,5 s se sigue sin ellas.
  useEffect(() => {
    if (!soportaVoz) return undefined
    const actualizar = () => {
      const lista = window.speechSynthesis.getVoices()
      setVoces(lista)
      if (lista.length) setVocesListas(true)
    }
    actualizar()
    const espera = window.setTimeout(() => setVocesListas(true), 1500)
    window.speechSynthesis.addEventListener?.('voiceschanged', actualizar)
    return () => {
      window.clearTimeout(espera)
      window.speechSynthesis.removeEventListener?.('voiceschanged', actualizar)
    }
  }, [])

  // Habla el mensaje frase por frase, con una pausa corta entre frases.
  const hablarPaso = useCallback(
    (indice, desde = 0) => {
      if (!soportaVoz) return
      callarVoz()
      const token = tokenRef.current
      const frases = enFrases(textoHablado(MENSAJES[indice]))
      const natural = voz ? esNatural(voz) : false
      let inicio = false

      // Si el navegador no empieza a hablar (audio bloqueado sin aviso), no se queda esperando.
      vigilanteRef.current = window.setTimeout(() => {
        if (token === tokenRef.current && !inicio) {
          window.speechSynthesis.cancel()
          setAudioBloqueado(true)
        }
      }, 4000)

      const decir = (i) => {
        if (token !== tokenRef.current) return
        if (i >= frases.length) {
          setVozHablando(false)
          colaRef.current = { paso: -1, frase: 0 }
          if (!pausadoRef.current) temporizadorRef.current = window.setTimeout(siguiente, 700)
          return
        }
        colaRef.current = { paso: indice, frase: i }
        const u = new SpeechSynthesisUtterance(frases[i])
        // Sin voz en español instalada, el navegador usa su voz predeterminada con idioma español.
        if (voz) {
          u.voice = voz
          u.lang = voz.lang
        } else {
          u.lang = 'es-ES'
        }
        u.rate = natural ? 1 : 0.94
        u.pitch = 1
        u.volume = 1
        u.onstart = () => {
          if (token !== tokenRef.current) return
          inicio = true
          window.clearTimeout(vigilanteRef.current)
          setAudioBloqueado(false)
          setVozHablando(true)
        }
        u.onend = () => {
          if (token !== tokenRef.current) return
          temporizadorRef.current = window.setTimeout(() => decir(i + 1), 220)
        }
        u.onerror = (e) => {
          if (token !== tokenRef.current || e?.error === 'interrupted' || e?.error === 'canceled') return
          setVozHablando(false)
          if (e?.error === 'not-allowed') setAudioBloqueado(true)
          else temporizadorRef.current = window.setTimeout(() => decir(i + 1), 220)
        }
        locucionRef.current = u
        window.speechSynthesis.speak(u)
      }
      decir(desde)
    },
    [callarVoz, siguiente, voz],
  )

  useEffect(() => {
    if (!soportaVoz || !vozActiva || pausado || !vocesListas) {
      callarVoz()
      return undefined
    }
    hablarPaso(paso)
    return () => detenerVoz()
    // pausado se maneja en alternarPausa para poder reanudar en la misma frase
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paso, vozActiva, vocesListas, voz?.voiceURI])

  // Pausar calla la voz; reanudar sigue desde la frase en que iba.
  const alternarPausa = useCallback(() => {
    const proximo = !pausado
    setPausado(proximo)
    if (!soportaVoz || !vozActiva) return
    if (proximo) {
      callarVoz()
    } else {
      setAudioBloqueado(false)
      const { paso: pasoCola, frase } = colaRef.current
      hablarPaso(paso, pasoCola === paso ? frase : 0)
    }
  }, [callarVoz, hablarPaso, paso, pausado, vozActiva])

  const alternarVoz = useCallback(() => {
    if (!soportaVoz) return
    if (vozActiva && !audioBloqueado) {
      setVozActiva(false)
      detenerVoz()
      return
    }
    setAudioBloqueado(false)
    setVozActiva(true)
    if (!pausado) hablarPaso(paso) // dentro del clic: el navegador permite el audio
  }, [audioBloqueado, detenerVoz, hablarPaso, paso, pausado, vozActiva])

  const elegirVoz = useCallback((e) => {
    setVozId(e.target.value)
    guardarVoz(e.target.value)
    setAudioBloqueado(false)
  }, [])

  // Avance automático de respaldo: con voz, espera a que termine de hablar.
  useEffect(() => {
    if (pausado) return undefined
    const esperarMs = vozUsable ? Math.max(mensaje.duracion, estimarMs(mensaje)) + 8000 : mensaje.duracion
    const reloj = window.setTimeout(siguiente, esperarMs)
    return () => window.clearTimeout(reloj)
  }, [paso, pausado, mensaje, siguiente, vozUsable])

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
              <Avatar
                tamano={210}
                hablar={vozUsable ? 0 : paso + 1}
                hablandoActivo={vozHablando}
                pausado={pausado}
              />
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
                <div className="flex flex-wrap items-center gap-2">
                  <button type="button" disabled={paso === 0} onClick={() => setPaso((actual) => Math.max(0, actual - 1))} aria-label="Mensaje anterior" className="grid h-10 w-10 place-items-center rounded-xl border border-white/15 text-slate-200 hover:bg-white/10 disabled:opacity-30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400">
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <button type="button" onClick={alternarPausa} className="flex h-10 items-center gap-2 rounded-xl border border-white/15 px-3 text-sm text-slate-200 hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400">
                    {pausado ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
                    {pausado ? 'Reanudar' : 'Pausar'}
                  </button>
                  {soportaVoz && (
                    <button
                      type="button"
                      onClick={alternarVoz}
                      aria-pressed={vozActiva && !audioBloqueado}
                      className={`flex h-10 items-center gap-2 rounded-xl border px-3 text-sm transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 ${
                        audioBloqueado
                          ? 'border-emerald-400/60 bg-emerald-400/15 text-emerald-200 hover:bg-emerald-400/25'
                          : 'border-white/15 text-slate-200 hover:bg-white/10'
                      }`}
                    >
                      {vozActiva && !audioBloqueado ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
                      {audioBloqueado ? 'Activar voz' : vozActiva ? 'Silenciar' : 'Activar voz'}
                    </button>
                  )}
                  {opcionesVoz.length > 1 && vozActiva && (
                    <select
                      value={voz?.voiceURI ?? ''}
                      onChange={elegirVoz}
                      aria-label="Elegir voz"
                      className="h-10 max-w-[12rem] rounded-xl border border-white/15 bg-[#111c28] px-2 text-sm text-slate-200 hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
                    >
                      {opcionesVoz.map((v) => (
                        <option key={v.voiceURI} value={v.voiceURI}>
                          {nombreCorto(v)}
                        </option>
                      ))}
                    </select>
                  )}
                </div>
                <button type="button" onClick={siguiente} className="flex min-h-10 items-center justify-center gap-2 rounded-xl bg-emerald-400 px-4 py-2.5 text-sm font-bold text-slate-950 hover:bg-emerald-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white">
                  {ultimo ? 'Comenzar' : 'Siguiente'} <ArrowRight className="h-4 w-4" />
                </button>
              </div>
              <p className="mt-4 text-xs text-slate-400">
                {pausado
                  ? 'Avance automático en pausa.'
                  : audioBloqueado
                    ? 'El navegador bloqueó el audio automático. Pulsa «Activar voz» si quieres escucharlo.'
                    : sinVozEspanol && vozActiva
                      ? 'Tu navegador no tiene una voz en español instalada, así que uso su voz predeterminada. En Edge se escucha una voz natural en español.'
                    : 'Los mensajes avanzan automáticamente. Puedes pausarlos, silenciarlos o saltar la introducción.'}
              </p>
            </div>
          </div>
        </main>
      </div>
    </motion.div>
  )
}
