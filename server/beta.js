import { refreshSkill } from '../client/recovery.js'
import { skills, spells } from '../client/world.js'
import { attributes, maxima } from '../client/progression.js'
import { gear, prepare, slots, worn } from '../client/gear.js'
import { arts } from '../client/martial.js'
import { combatTime } from '../client/survival.js'

// A permanent floor per character, independent of temporary admin profiles.
// Replays cannot replenish supplies. Only a higher tier can top them up.
export function betaStart(g, p, arg) {
  if (!g.martial || !['50', '75'].includes(arg)) return 'Nutze /beta 50 oder /beta 75.'
  const level = Number(arg)
  if (g.db.testProfiles?.[p.id]) return 'Beende zuerst das Testprofil.'
  if (level <= (p.betaLevel || 0)) return 'Diese Beta-Stufe ist bereits erreicht.'
  if (g.online.get(p.id)?.match || combatTime(p, g.now)) return 'Beta-Start erst nach Kampfende möglich.'

  for (const k of Object.keys(skills)) {
    if ((p.skills[k] || 0) >= level) continue
    p.skills[k] = level
    if (p.practice) delete p.practice[k]
    refreshSkill(p, k)
  }
  for (const k of Object.keys(attributes)) {
    if (p.stats[k] >= level) continue
    p.stats[k] = level
    p.training[k] = 0
  }
  const stock = (id, count) => { p.bag[id] = Math.max(p.bag[id] || 0, count) }
  for (const [id, spell] of Object.entries(spells)) {
    if (spell.level > level) continue
    if (!p.book.includes(id)) p.book.push(id)
    for (const k of Object.keys(spell.cost)) stock(k, level)
  }
  for (const [id, art] of Object.entries(arts)) {
    if (art.rank > level) continue
    if (!p.arts.includes(id)) p.arts.push(id)
    for (const k of Object.keys(art.cost)) stock(k, level)
  }
  for (const id of ['resin','shard','dew','herb','nettle','root','bell','lotus','ore','wood']) stock(id, level)
  stock('arrow', 4 * level)
  for (const k of ['bandage', 'potion', 'mana', 'energy']) stock(k, level / 5)

  // Keep the selected weapon type, stronger pieces and all old inventory.
  const tier = level === 50 ? 2 : 3
  for (const family of Object.values(slots)) {
    const item = gear[family[tier]]
    stock(item.id, 1)
    if (item.damage && item.slot !== p.weapon) continue
    if ((worn(p, item.place)?.tier ?? -1) < tier) prepare(p, item)
  }
  Object.assign(p, maxima(p))
  p.betaLevel = level
}
