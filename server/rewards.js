import { markDrop } from './newLoot.js'
import { found } from './deeds.js'
import { isDiscovery } from '../client/discovery.js'
import { earned } from './practice.js'
import { rollScroll } from './magic.js'
import { gear, slots } from '../client/gear.js'
import { rates, martialRates, favored, focusChance, bossFocusChance, strongTypes, relicId, bosses } from '../client/finds.js'
import { weapons } from '../client/progression.js'
import { danger } from '../client/frontier.js'
import { depthAt, species } from '../client/depths.js'

const families = Object.keys(slots)
function bossPool(weapon) {
  switch (weapons[weapon]?.group) {
    case 'magic': return ['magic', 'cloak', 'amulet']
    case 'ranged': return [weapon, 'ring', 'bracers']
    case 'melee': return [weapon === 'wrestle' ? 'ring' : weapon, 'shield', 'armor']
  }
}

// Undefined preserves legacy worlds. Null gives the new rates without weapon bias.
export function treasure(bag, source, random = Math.random, type, weight = 1, weapon) {
  if (!(weight > 0)) return
  const martialBoss = source === 'boss' && weapon !== undefined
  const row = Array.isArray(source) ? source : martialBoss ? martialRates.boss : rates[source]
  // Scale every rarity equally, leaving the rest of the interval empty.
  let ticket = Math.floor((random() * 10000) / Math.min(1, weight))
  for (let tier = row.length; tier > 0; tier--) {
    ticket -= row[tier - 1]
    if (ticket >= 0) continue
    let id
    if (tier === 5) {
      if (!Object.hasOwn(bosses, type)) return
      id = relicId(type)
    } else {
      const personal = martialBoss && bossPool(weapon)
      const pool = personal && random() < bossFocusChance ? personal :
        favored[type] && random() < focusChance ? favored[type] : families
      id = slots[pool[Math.floor(random() * pool.length)]][tier]
    }
    bag[id] = (bag[id] || 0) + 1
    return gear[id]
  }
}

export function monsterSource(m, floor = depthAt(m)) {
  if (!species[m.type]?.dmg) return
  if (m.elite === 'boss') return 'boss'
  if (m.elite === 'champion') return 'champion'
  if (species[m.type]?.dungeonBoss) return 'vaultGuard'
  if (m.level === 1) return 'wild'
  if (m.type === 'warden') return floor?.vault ? 'vaultGuard' : 'warden'
  const grade = floor?.grade || m.grade
  const level = grade ? (grade <= 2 ? 3 : 4) : m.level || (m.eventId ? Math.max(3, danger(m)) : 2)
  if (strongTypes.includes(m.type)) return level >= 4 ? 'elite4' : level === 3 ? 'elite3' : 'elite'
  if (floor || grade) return grade > 1 ? 'dungeon' + grade : 'dungeon'
  return level > 1 ? 'wild' + level : 'wild'
}
export function monsterName(m) {
  const name = species[m.type]?.name || m.title || 'Teambeute'
  if (m.elite === 'boss') return (m.title || bosses[m.type]) + ' · ' + name
  return m.elite === 'champion' ? 'Champion · ' + name : name
}
// Shared resources are awarded only once, even when everyone rolls for equipment.
export function spoils(bag, m, floor = depthAt(m), random = Math.random) {
  const source = monsterSource(m, floor)
  if (!source) return
  if (m.level !== 1) {
    if (m.type === 'warden') bag.core = 1
    if (species[m.type]?.dungeonBoss) bag.core = 2
    const strong = strongTypes.includes(m.type)
    if (strong || m.type === 'warden' || species[m.type]?.dungeonBoss)
      rollScroll(bag, strong ? 'elite' : 'crown', random)
    if (strong && random() < 0.2) bag.core = 1
  }
  return source
}

// Called only for a newly earned reward. Trading, rejoining and recovering a
// player's bag must never announce its contents or create a second payout.
export function grant(game, p, items, from, log = from) {
  const entries = Object.entries(items)
  if (!entries.length) return
  for (const [id, n] of entries) {
    p.bag[id] = (p.bag[id] || 0) + n
    if (n > 0 && gear[id]?.tier >= 4) found(game,p,'legendary',id)
    earned(p,id,n)
    if (!game.arena) markDrop(p,id,n)
  }
  game.online.get(p.id)?.send({ pickup: { from, items }, log })
  for (const [id] of entries) {
    if (isDiscovery(id)) game.broadcast({ discovery: { player: p.name, item: id, from } })
  }
}
export function questReward(game, p, base, source, from) {
  const items = { ...base }
  if (source) treasure(items, source, game.lootRoll)
  grant(game, p, items, from)
}
