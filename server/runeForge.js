import { wordPlan } from '../client/wordPlan.js'
import { runeWords } from '../client/runeWords.js'
import { socketPlan } from '../client/runeSockets.js'
import { gear } from '../client/gear.js'
import { clampGearEffects, transferDetails, updateLoadout } from './gearTransfer.js'
import { smiths, words, forgePlan, runeItems, runeNames, stoneId, favoredRunes } from '../client/runeLore.js'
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

// Apply only after the whole order has been re-priced and validated. No
// intermediate word is activated, discovered or allowed to clamp vitals.
function applyWord(g, p, plan) {
  const swaps = new Map()
  for (const step of plan.steps) {
    const { from, to, donor } = step
    p.bag = step.bag
    const place = gear[from].place
    const worn = p.equipment[place] === from
    // An identical spare must not take the wear or signature of the worn
    // unsocketed target when both end up in the same stack.
    transferDetails(p, p, from, 1, to, true, !donor || worn)
    if (worn) p.equipment[place] = to
    if (step.free) p.runeGift.freeInsert = false
    if (donor) swaps.set(from, to)
    else if (step.action === 'insert') swaps.set(plan.parts.find((q) => q.slot === step.slot).piece.id, to)
  }
  for (const [slot, id] of Object.entries(p.quick || {})) if (swaps.has(id)) p.quick[slot] = swaps.get(id)
  if (plan.gold) p.bag.gold -= plan.gold
  if (plan.dust) p.runeDust -= plan.dust
  p.preferredWord = plan.word.id
  p.forgeRevision = (p.forgeRevision || 0) + 1
  updateLoadout(p)
  g.rankedAt = 0
  if (plan.steps.length) perform(g, p, 'inscription')
  g.note(p, 'Runenwort · ' + plan.word.name, 'gold')
}

export function forge(g, s, m) {
  const { p } = s
  const fail = (text) => g.note(p, text, 'bad')
  if (g.arena || !g.runecraft || p.hp <= 0 || p.death || s.match || p.trip || p.jail) return
  if (m.revision !== (p.forgeRevision || 0)) return fail('Prüfe deine Runenauswahl.')
  if (m.action === 'applyWord') {
    if (
      p.runeTrial ||
      m.confirmed !== true ||
      !m.sources ||
      typeof m.sources !== 'object' ||
      combatTime(p, g.now) ||
      g.trading.sessions.has(p.id)
    )
      return fail('Prüfe deine Runenauswahl.')
    const shop = smiths.find((o) => o.id === m.shop)
    const plan = wordPlan(p, m.word, m.sources, shop)
    if (
      !plan?.canApply ||
      m.quote !== plan.order.quote ||
      m.gold !== plan.gold ||
      m.dust !== plan.dust ||
      Object.entries(plan.order.sources).some(([kind, id]) => m.sources[kind] !== id)
    )
      return fail('Prüfe deine Runenauswahl.')
    if (
      plan.steps.length &&
      (!shop || p.instance || p.room || p.boat || dist(p, shop) > 2.45 || !sight(p, shop))
    )
      return fail('Besuche die Runenwerkstatt außerhalb des Kampfes.')
    return applyWord(g, p, plan)
  }
  if (m.action === 'word' || m.action === 'tryWord') {
    if (combatTime(p, g.now) || g.trading.sessions.has(p.id)) return fail('Prüfe deine Runenauswahl.')
    const word = words.find((w) => w.id === m.word)
    if (!word) return
    if (m.action === 'tryWord') {
      if (!g.db.testProfiles?.[p.id] || !p.runeTrial || ![2, 3, 4].includes(m.tier)) return
      p.runeTrial = {}
      for (const kind of word.kinds) {
        const id = stoneId(kind, m.tier)
        p.runeTrial[runeItems[id].slot] = id
      }
    } else if (!runeWords(p).ready.some((w) => w.id === word.id)) return fail('Prüfe deine Runenauswahl.')
    if (p.runeTrial) p.trialWord = word.id
    else p.preferredWord = word.id
    p.forgeRevision = m.revision + 1
    clampGearEffects(p)
    return
  }
  if (m.action === 'trial') {
    // Only the admin's temporary profile can override a slot. No bag entries.
    if (!g.db.testProfiles?.[p.id] || !p.runeTrial || typeof m.stone !== 'string') return
    if (combatTime(p, g.now) || g.trading.sessions.has(p.id)) return fail('Prüfe deine Runenauswahl.')
    const r = runeItems[m.stone]
    if (m.stone === '') {
      p.runeTrial = {}
      delete p.trialWord
    } else if (!r) return
    else if (p.runeTrial[r.slot] === r.id) delete p.runeTrial[r.slot]
    else {
      if (r.boss)
        for (const [slot, id] of Object.entries(p.runeTrial)) {
          const old = runeItems[id]
          if (old?.boss) p.runeTrial[slot] = stoneId(old.kind, 4)
        }
      p.runeTrial[r.slot] = r.id
    }
    p.forgeRevision = m.revision + 1
    clampGearEffects(p)
    g.rankedAt = 0
    return
  }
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
  if (['gift', 'beta', 'insert', 'extract'].includes(m.action)) {
    if (m.action === 'beta' && g.db.testProfiles?.[p.id]) return fail('Beende zuerst das Testprofil.')
    const plan = socketPlan(p, shop, m.action, m.item, m.stone)
    if (!plan?.affordable || m.confirmed !== true || plan.gold !== m.gold || plan.dust !== m.dust)
      return fail('Prüfe deine Runenauswahl.')
    if (plan.gold) plan.bag.gold -= plan.gold
    p.bag = plan.bag
    p.runeDust = (p.runeDust || 0) - plan.dust
    p.forgeRevision = m.revision + 1
    if (m.action === 'beta') {
      p.betaRuneClaims ??= {}
      p.betaRuneClaims[runeItems[m.stone].slot] = p.betaLevel
      p.bag.gold = (p.bag.gold || 0) + plan.credit.gold
      p.runeDust += plan.credit.dust
    } else if (m.action === 'gift') {
      p.runeGift.rare = false
      p.runeGift.choice = m.stone
    } else {
      const { from, to } = plan
      if (plan.free) p.runeGift.freeInsert = false
      transferDetails(p, p, from, 1, to, true)
      const place = gear[from].place
      if (p.equipment[place] === from) p.equipment[place] = to
      for (const [slot, id] of Object.entries(p.quick || {})) if (id === from) p.quick[slot] = to
      updateLoadout(p)
      g.rankedAt = 0
    }
    perform(g, p, 'inscription')
    return g.note(p, (plan.to ? gear[plan.to].name : runeNames[m.stone]) + ' · +1', 'gold')
  }
  if (m.action === 'ritual' && g.db.testProfiles?.[p.id]) return fail('Beende zuerst das Testprofil.')
  const plan = forgePlan(p, shop, m.action, m.inputs, m.output)
  if (!plan || !plan.affordable || m.confirmed !== true || plan.gold !== m.gold || plan.dust !== m.dust)
    return fail('Prüfe deine Runenauswahl.')
  if (plan.boss) p.fragments[plan.boss] -= plan.fragments
  for (const [id, n] of Object.entries(plan.spent)) {
    p.bag[id] -= n
    if (!p.bag[id]) delete p.bag[id]
  }
  if (plan.gold) p.bag.gold -= plan.gold
  p.runeDust = (p.runeDust || 0) - plan.dust
  p.forgeRevision = m.revision + 1
  if (plan.result) p.bag[plan.result] = (p.bag[plan.result] || 0) + 1
  perform(g, p, 'inscription')
  if (plan.result && !p.automated) s.send?.({ fusion: { result: plan.result, inputs: m.inputs } })
  g.note(p, plan.result ? runeNames[plan.result] + ' · +1' : 'Runenstaub · +' + -plan.dust, 'gold')
}
