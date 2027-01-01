// The same transient water context is used by authoritative movement and prediction.
// Never persist the lift state with the spell ice patches or share it across worlds.
const decks = new WeakMap()
export function bindCrossings(ice, crossings) {
  if (ice && crossings && decks.get(ice) !== crossings) decks.set(ice, crossings)
  return ice
}
export const along = (b,p) => (p.x-b.x)*b.s + (p.z-b.z)*b.c
export const gap = (b,p) => (p.z-b.z)*b.s - (p.x-b.x)*b.c
export function openDeck(p,ice) {
  return decks.get(ice)?.some(b => b.lift > 0 && Math.abs(along(b,p)) <= b.halfLen &&
    Math.abs(gap(b,p)) <= b.halfWid)
}
export function holdBoat(p,next,ice) {
  return decks.get(ice)?.some(b => {
    if (b.lift >= 1 || Math.abs(along(b,next)) > b.halfLen + 1) return false
    const d = Math.abs(gap(b,next))
    return d < b.halfWid + 3.4 && d < Math.abs(gap(b,p))
  })
}
