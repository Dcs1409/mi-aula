const KEY = 'mi-aula-v1'
export const initial = () => ({
  profiles: [
    { id: 'a', name: 'Peque 1', avatar: '🦊', level: 1, stars: 0, log: [] },
    { id: 'b', name: 'Peque 2', avatar: '🐼', level: 2, stars: 0, log: [] }
  ],
  trackingMode: 'testing',
  settings: { english: 'en-GB', rate: 0.85, voices: {} }
})
export function load() {
  try {
    const d = JSON.parse(localStorage.getItem(KEY))
    return d?.profiles?.length === 2 ? { ...d, trackingMode: d.trackingMode || 'testing' } : initial()
  } catch { return initial() }
}
export function save(d) { try { localStorage.setItem(KEY, JSON.stringify(d)) } catch { /* sin almacenamiento */ } }
export const today = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
// 3 estrellas sin fallos, 2 con pocos, 1 por terminar
export const starsFor = (mistakes, total) => mistakes === 0 ? 3 : mistakes <= Math.ceil(total / 2) ? 2 : 1
