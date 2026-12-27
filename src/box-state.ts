export const sizes = [6, 12, 24]
export const wraps = ['Ballet', 'Jardin']
export const ribbons = ['Rosa', 'Manteiga', 'Pistache']
export interface Box {
  slots: number[]
  wrap: number
  ribbon: number
  note: string
  qty: number
}
export function createBox(size = 6): Box {
  return { slots: Array(size).fill(-1), wrap: 0, ribbon: 0, note: '', qty: 1 }
}
export function occupied(box: Box) {
  return box.slots.filter((i) => i !== -1)
}
export function resize(box: Box, size: number) {
  const keep = occupied(box)
  if (!sizes.includes(size) || keep.length > size) return false
  if (size > box.slots.length)
    box.slots.push(...Array(size - box.slots.length).fill(-1))
  else if (size < box.slots.length)
    box.slots = [...keep, ...Array(size - keep.length).fill(-1)]
  return true
}
export const validFlavor = (i: number) => Number.isInteger(i) && i >= 0 && i < 6
export function add(box: Box, i: number, pos = box.slots.indexOf(-1)) {
  if (!validFlavor(i) || box.slots[pos] !== -1) return false
  box.slots[pos] = i
  return true
}
export function remove(box: Box, pos: number) {
  if (!validFlavor(box.slots[pos])) return false
  box.slots[pos] = -1
  return true
}
export function swap(box: Box, a: number, b: number) {
  const s = box.slots
  if (!validFlavor(s[a]) || !Number.isInteger(b) || b < 0 || b >= s.length)
    return false
  ;[s[a], s[b]] = [s[b], s[a]]
  return true
}
export function readBag(raw: string | null): Box[] {
  try {
    const data = JSON.parse(raw ?? '[]')
    if (Array.isArray(data))
      return data.filter(
        (b) =>
          b &&
          Array.isArray(b.slots) &&
          sizes.includes(b.slots.length) &&
          b.slots.every(validFlavor) &&
          [0, 1].includes(b.wrap) &&
          [0, 1, 2].includes(b.ribbon) &&
          typeof b.note === 'string' &&
          b.note.length <= 140 &&
          Number.isSafeInteger(b.qty) &&
          b.qty > 0 &&
          b.qty <= 99,
      )
  } catch {}
  return []
}
export function total(items: Box[], prices: Record<number, number>) {
  return items.reduce((sum, b) => sum + b.qty * prices[b.slots.length], 0)
}
