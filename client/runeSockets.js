import { gear } from './gear.js'
import { runeItems, fee } from './runeLore.js'

// The key identifies a stack of identical configurations. Never accept raw
// keys in the forge protocol or turn arbitrary input into catalog entries.
export function socketKey(item, stone) {
  if (typeof item !== 'string' || typeof stone !== 'string' || !Object.hasOwn(gear, item)) return
  const key = item + '~' + stone
  if (gear[key]?.plain === item && gear[key]?.stone === stone) return key
}

export function socketParts(key) {
  if (typeof key !== 'string') return
  const [item, stone] = key.split('~')
  if (socketKey(item, stone) === key) return { item, stone }
}

// Shared quotation for the workshop and server.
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
  const free = inserting && p.runeGift?.freeInsert && p.runeGift.choice === stone
  const [gold, dust] = free ? [0, 0] : fee(action, runeItems[stone].tier, p.skills)
  return { key, bag, gold, dust, free: !!free }
}

export function betaTier(p) {
  return p.betaLevel === 50 ? 2 : p.betaLevel === 75 ? 3 : undefined
}

export function socketPlan(p, shop, action, item, stone) {
  const r = typeof stone === 'string' && runeItems[stone]
  if (!r || r.tier > shop.limit) return
  if (action === 'beta') {
    if (r.tier !== betaTier(p) || (p.betaRuneClaims?.[r.slot] || 0) >= p.betaLevel) return
    const [setGold, setDust] = fee('insert', r.tier, p.skills)
    const [takeGold, takeDust] = fee('extract', r.tier, p.skills)
    const credit = { gold: setGold + takeGold, dust: setDust + takeDust }
    return { gold: 0, dust: 0, credit, affordable: true, bag: { ...p.bag, [stone]: (p.bag[stone] || 0) + 1 } }
  }
  if (action === 'gift') {
    if (!p.runeGift?.rare || r.tier !== 2) return
    return { gold: 0, dust: 0, affordable: true, bag: { ...p.bag, [stone]: (p.bag[stone] || 0) + 1 } }
  }
  if (action === 'insert' && p.lockedRunes?.includes(stone)) return
  const plan = simulateSocket(p, item, stone, action)
  if (!plan) return
  const inserting = action === 'insert'
  const from = inserting ? item : plan.key
  const to = inserting ? plan.key : item
  return { ...plan, from, to, affordable: (p.bag.gold || 0) >= plan.gold && (p.runeDust || 0) >= plan.dust }
}
