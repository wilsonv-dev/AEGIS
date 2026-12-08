// En desarrollo, Vite reenvía /api al backend local (ver vite.config.js).
// En producción, VITE_API_URL indica la dirección pública del backend.
const BASE = (import.meta.env.VITE_API_URL ?? '').replace(/\/+$/, '')

async function enviar(ruta, cuerpo) {
  const r = await fetch(`${BASE}${ruta}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(cuerpo),
  })
  if (!r.ok) throw new Error(`Error del servidor (${r.status})`)
  return r.json()
}

export function evaluar(respuestas) {
  return enviar('/api/evaluar', { respuestas })
}

export function interpretar(texto) {
  return enviar('/api/interpretar', { texto })
}
