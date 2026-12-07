export async function evaluar(respuestas) {
  const r = await fetch('/api/evaluar', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ respuestas }),
  })
  if (!r.ok) throw new Error(`Error del servidor (${r.status})`)
  return r.json()
}


export async function interpretar(texto) {
  const r = await fetch('/api/interpretar', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ texto }),
  })
  if (!r.ok) throw new Error(`Error del servidor (${r.status})`)
  return r.json()
}
