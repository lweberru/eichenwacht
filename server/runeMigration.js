import { runeFits, runes } from '../client/enchanting.js'
import { gear } from '../client/gear.js'
export { socketKey } from '../client/runeSockets.js'

// Dry-run and rehearsal only until the five combat slots go live together.
// The old save tracks one engraving per base key, not one per stacked item.
export function legacyGrant(p) {
  const valid = Object.entries(p.enchants || {}).filter(
    ([key, id]) =>
      Object.hasOwn(gear, key) && typeof id === 'string' && Object.hasOwn(runes, id) && runeFits(key, id),
  )
  return { dust: valid.length * 50, voucher: valid.length > 0 }
}
export function convertEngravings(p) {
  if (p.runeVersion >= 1) return
  const { dust, voucher } = legacyGrant(p)
  if (voucher) {
    p.runeDust = (p.runeDust || 0) + dust
    p.runeGift = { rare: true, freeInsert: true, letterDust: dust }
  }
  delete p.enchants
  p.runeVersion = 1
}
