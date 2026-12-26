import { gear } from './gear.js'
import { runeItems, fee } from './runeLore.js'

// The key identifies a stack of identical configurations. Never accept raw
// keys in the forge protocol or turn arbitrary input into catalog entries.
export function socketKey(item, stone) {
  if (typeof item !== 'string' || typeof stone !== 'string' || !Object.hasOwn(gear, item)) return
  const v = gear[item],
    r = runeItems[stone]
  if (!r || r.tier > v.tier + 1) return
  if ((v.damage ? 0 : ['weapon', 'armor', 'bracers', 'boots', 'amulet'].indexOf(v.place)) !== r.slot) return
  return item + '~' + stone
}

export function socketParts(key) {
  if (typeof key !== 'string') return
  const [item, stone] = key.split('~')
  if (socketKey(item, stone) === key) return { item, stone }
}

// Standalone simulation, used by the workshop before live socketing.
// Never mutate inventory, pay fees or change the current loadout here.
export function simulateSocket(p, item, stone, action = 'insert') {
  const key = socketKey(item, stone)
  if (!key || !['extract', 'insert'].includes(action)) return
  const inserting = action === 'insert'
  const from = inserting ? [item, stone] : [key]
  const to = inserting ? [key] : [item, stone]
  const bag = { ...p.bag }
  for (const id of from) {
    if (!Number.isSafeInteger(bag[id]) || bag[id] < 1) return
    bag[id]--
    if (!bag[id]) delete bag[id]
  }
  for (const id of to) bag[id] = (bag[id] || 0) + 1
  const [gold, dust] = fee(action, runeItems[stone].tier, p.skills)
  return { key, bag, gold, dust }
}
