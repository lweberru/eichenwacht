import { gear } from '../client/gear.js'

// A marker belongs to a stack, never to a particular copy of the gear.
// A delayed click on an older drop must not dismiss a newer one.
export function markDrop(p, item, amount) {
  if (p.automated || item === 'gold' || !(amount > 0) || !(p.bag[item] > 0)) return
  const drops = p.newLoot ??= {}
  const old = drops[item]
  const count = p.bag[item]
  const extra = old && count - amount >= old.count ? old.added : 0
  p.lootSerial = (p.lootSerial || 0) + 1
  drops[item] = { rev:p.lootSerial, count, added:amount+extra }
  if (gear[item] && p.equipment?.[gear[item].place] === item) drops[item].worn = true
}

export function forgetDrop(p, item) {
  if (!p.newLoot || !Object.hasOwn(p.newLoot,item)) return
  delete p.newLoot[item]
  if (!Object.keys(p.newLoot).length) delete p.newLoot
}

export function inspectDrop(p, item, rev) {
  if (typeof item === 'string' && Number.isSafeInteger(rev) && p.newLoot?.[item]?.rev === rev)
    forgetDrop(p,item)
}

// Also cover inventory changes outside the normal action path, e.g. spells,
// crafting or applying a saved loadout. Only walk unread stacks.
export function checkDrops(p) {
  if (!p.newLoot) return
  for (const item in p.newLoot) {
    const mark = p.newLoot[item]
    const count = p.bag[item] || 0
    if (count < mark.count || (gear[item] && p.equipment?.[gear[item].place] === item && !mark.worn))
      forgetDrop(p,item)
    else mark.count = count
  }
}
