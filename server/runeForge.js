import { smiths, forgePlan, runeItems, runeNames, stoneId, favoredRunes } from '../client/runeLore.js'
import { dist } from '../client/world.js'
import { sight } from '../client/depths.js'
import { weapons } from '../client/progression.js'
import { combatTime } from '../client/survival.js'
import { perform } from './performance.js'

// Independent roll per eligible recipient. Cumulative upper boundaries by grade.
const small = [0.005, 1],
  medium = [0.02, 0.85, 1],
  large = [0.04, 0.65, 0.95, 1],
  elite = [0.08, 0, 0.8, 1]
const dungeon = [0.05, 0.6, 0.92, 1],
  guard = [0.5, 0, 0, 0.85, 1]
const chances = new Map(
  Object.entries({
    wild: small,
    wild2: medium,
    wild3: large,
    wild4: large,
    elite,
    elite3: elite,
    elite4: elite,
    dungeon,
    dungeon2: dungeon,
    dungeon3: dungeon,
    dungeon4: dungeon,
    dungeon5: dungeon,
    champion: [0.25, 0, 0.55, 0.95, 1],
    warden: guard,
    vaultGuard: guard,
    vault: [0.35, 0, 0, 0.9, 1],
    boss: [1, 0, 0, 0.75, 0.98, 1],
  }),
)
const kinds = Object.values(runeItems)
  .filter((s) => !s.tier)
  .map((s) => s.kind)
const schools = {
  melee: ['blood', 'split', 'iron', 'guardian', 'power', 'rage'],
  ranged: ['frost', 'storm', 'precision', 'hunt', 'wind', 'stamina'],
  magic: ['ember', 'mirror', 'focus', 'healing', 'mind', 'community'],
}
export function runeDrop(source, type, weight, weapon, random = Math.random) {
  const row = chances.get(source)
  if (!row || !(weight > 0) || random() >= row[0] * Math.min(1, weight)) return
  const roll = random()
  const tier = row.findIndex((limit, i) => i > 0 && roll < limit) - 1
  const preferred = source === 'boss' ? schools[weapons[weapon]?.group] : favoredRunes[type]
  const pool = preferred && random() < 0.5 ? preferred : kinds
  return stoneId(pool[Math.floor(random() * pool.length)], tier)
}

export function dustReward(source, weight, roll = Math.random) {
  if (!chances.has(source) || !(weight > 0)) return 0
  if (source === 'boss') return weight === 1 ? 5 : 0
  const rich = ['champion', 'warden', 'vaultGuard'].includes(source)
  return roll() < Math.min(1, weight) * (rich ? 0.5 : 0.05) ? (rich ? 3 : 1) : 0
}

export function forge(g, s, m) {
  const { p } = s
  const fail = (text) => g.note(p, text, 'bad')
  if (g.arena || !g.runecraft || p.hp <= 0 || p.death || s.match || p.trip || p.jail) return
  if (m.revision !== (p.forgeRevision || 0)) return fail('Prüfe deine Runenauswahl.')
  if (m.action === 'lock') {
    const id = m.item
    if (typeof id !== 'string' || !runeItems[id] || !p.bag[id]) return
    const locked = new Set(p.lockedRunes)
    if (locked.has(id)) locked.delete(id)
    else locked.add(id)
    p.lockedRunes = [...locked]
    p.forgeRevision = m.revision + 1
    return
  }
  const shop = smiths.find((o) => o.id === m.shop)
  if (
    !shop ||
    p.instance ||
    p.room ||
    p.boat ||
    combatTime(p, g.now) ||
    dist(p, shop) > 2.45 ||
    !sight(p, shop)
  )
    return fail('Besuche die Runenwerkstatt außerhalb des Kampfes.')
  if (g.trading.sessions.has(p.id)) return fail('Beende zuerst den Handel.')
  const plan = forgePlan(p, shop, m.action, m.inputs, m.output)
  if (!plan || !plan.affordable || m.confirmed !== true || plan.gold !== m.gold || plan.dust !== m.dust)
    return fail('Prüfe deine Runenauswahl.')
  for (const [id, n] of Object.entries(plan.spent)) {
    p.bag[id] -= n
    if (!p.bag[id]) delete p.bag[id]
  }
  if (plan.gold) p.bag.gold -= plan.gold
  p.runeDust = (p.runeDust || 0) - plan.dust
  p.forgeRevision = m.revision + 1
  if (plan.result) p.bag[plan.result] = (p.bag[plan.result] || 0) + 1
  perform(g, p, 'inscription')
  g.note(p, plan.result ? runeNames[plan.result] + ' · +1' : 'Runenstaub · +' + -plan.dust, 'gold')
}
