export const numbers = Array.from({length:51}, (_,i)=>100+i)
export const key = 'navidad-2026'

export function read() {
  const saved = JSON.parse(localStorage.getItem(key) ?? '[]')
  if (!Array.isArray(saved) || !saved.every(n=>numbers.includes(n))) throw Error('Datos inválidos')
  return [...new Set(saved)]
}

export function update(reset=false) {
  const used = reset ? [] : read()
  const available = numbers.filter(n=>!used.includes(n))
  if (!reset && available.length) {
    // Descarta el resto para que todos los índices sean equiprobables.
    const size = available.length
    const limit = Math.floor(2**32 / size) * size
    let x
    do { x = crypto.getRandomValues(new Uint32Array(1))[0] } while (x >= limit)
    used.push(available[x % size])
  }
  localStorage.setItem(key, JSON.stringify(used))
  return used
}
