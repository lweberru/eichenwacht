import { runeFits, runes } from '../client/enchanting.js'
import { gear } from '../client/gear.js'
import { runeItems } from '../client/runeLore.js'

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

// A socketed stack is identified by its base item AND the installed stone.
// Split one piece off the old stack. Identical configurations can stack again.
export function socketKey(item, stone) {
  const v = gear[item],
    r = runeItems[stone]
  if (!v || !r || r.tier > v.tier + 1) return
  if ((v.damage ? 0 : ['weapon', 'armor', 'bracers', 'boots', 'amulet'].indexOf(v.place)) !== r.slot) return
  return item + '~' + stone
}
