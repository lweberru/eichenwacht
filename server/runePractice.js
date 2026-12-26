import { runeItems, runeStations, runeDummies } from '../client/runeLore.js'
import { activeStone, artCost, runePower } from '../client/gear.js'
import { dist } from '../client/world.js'
import { sight } from '../client/depths.js'
import { combatTime } from '../client/survival.js'
import { maxima, sprintCost } from '../client/progression.js'
import { critChance, maneuverSeconds, attackCost } from '../client/combat.js'
import { healingPower, regeneration } from '../client/vitals.js'
import { absorb, attackFactor, boostDuration, hinder, onStrike, reflect } from './runeCombat.js'
import {
  syncWords,
  assistWord,
  wordDefense,
  wordSprint,
  wordTick,
  spreadEmbers,
  mitigatedMagic,
  rockDamage,
} from './runeWords.js'
import { mythDefense, mythBlow, mythStrike, mythTick } from './mythicCombat.js'
import { Fields } from './fields.js'

// Deterministic PvE demonstrations. Only the damage method is shared with the
// live game. All actors, timers, fields and rewards stay inside this invocation.
export function rehearse(damage, ids, choice) {
  const runeTrial = {}
  let myth = false
  if (!Array.isArray(ids) || ids.length > 5) return
  for (const id of ids) {
    const stone = typeof id === 'string' && runeItems[id]
    if (!stone || runeTrial[stone.slot] || (stone.boss && myth)) return
    if (stone.boss) myth = true
    runeTrial[stone.slot] = id
  }
  const actor = (id, z) => ({
    id,
    x: 0,
    z,
    team: 'echo',
    hp: 30,
    mp: 5,
    sp: 5,
    weapon: 'blade',
    stats: { str: 25, dex: 25, int: 25 },
    skills: {},
    equipment: {},
    bag: {},
  })
  const p = Object.assign(actor('p', -28), { runeTrial, trialWord: choice })
  const ally = actor('ally', -30)
  const target = { id: 'm', type: 'golem', x: 0, z: -29, hp: 200, max: 1000 }
  const other = { ...target, id: 'other', z: -30, type: 'wolf' }
  const g = {
    now: 1000000,
    martial: true,
    mobs: [target, other],
    teams: { members: () => [p, ally] },
    online: new Map([[ally.id, { p: ally }]]),
    hunts: { canHit: () => true },
    attackRoll: () => 0,
    healing: (_, n) => n,
    event() {},
    darkState: () => ({ defenseMult: 1 }),
    damage,
    hit: (_, m, d) => {
      m.extra = (m.extra || 0) + d
    },
  }
  g.fields = new Fields(g)
  const word = syncWords(p)
  if (choice && word?.id !== choice) return
  const stone = activeStone(p, 0)
  const stats = {
    ...maxima(p),
    crit: critChance(p) * 100,
    heal: healingPower(p, 'heal', ally),
    regen: regeneration(p).hp,
    mana: attackCost(p, 'magic', { sp: 20 }),
    cost: artCost(p, { sp: 20 }).sp,
    cooldown: maneuverSeconds(p, { seconds: 10 }),
    sprint: sprintCost(p),
    speed: 100 * (1 + runePower(p, 'wind')),
    vision: 100 * (1 - runePower(p, 'shadow')),
    buff: boostDuration(p, ally, 10000) / 1000,
    slow: hinder(p, 10000, false) / 1000,
  }
  // Conditions for a critical hit from stealth, fifth technique, wounded
  // attacker and armoured target. Show each chance effect on a successful roll.
  if (word?.id === 'winter') target.slow = g.now + 500
  if (word?.id === 'tempest') word.count = 4
  const contact = { crit: true, hidden: true, technique: true }
  stats.hit = mythBlow(g, p, target, Math.round(100 * attackFactor(p, target)))
  onStrike(g, p, target, stats.hit, stone?.id, contact)
  mythStrike(g, p, target, stats.hit, stone?.id, contact)
  spreadEmbers(g, p, target)
  stats.burn = (target.burn?.dmg || 0) * 4
  stats.spread = (other.burn?.dmg || 0) * 4
  stats.frost = Math.max(0, (target.slow || 0) - g.now) / 1000
  stats.field = ((g.fields.active[0]?.area.until ?? g.now) - g.now) / 1000
  stats.extra = target.extra || 0
  stats.chain = other.extra || 0
  stats.follow = rockDamage(g, p, target, 100) - 100
  stats.steal = p.hp - 30
  stats.energy = p.sp - 5
  stats.team = ally.sp - 5

  // Independent defence and support demonstrations, with the same loadout.
  p.hp = 30
  p.hidden = p.engagedUntil = g.now + 10000
  mythTick(g, p)
  delete p.hidden
  g.now += 5000
  mythTick(g, p)
  assistWord(g, p, ally, true)
  stats.hope = ally.hopeHP || 0
  mitigatedMagic(g, p, false)
  stats.refund = p.mp - 5
  wordSprint(g, p, 4)
  p.rootUntil = g.now + 5000
  wordTick(g, p)
  stats.bound = p.rootUntil ? 5 : 0
  mythDefense(g, p, 18, target)
  const incoming = (magic) =>
    mythDefense(g, p, wordDefense(g, p, g.damage(p, 100, magic), target, magic, false, false), target)
  stats.physical = incoming(false)
  stats.magic = incoming(true)
  reflect(g, p, target, 100)
  stats.reflect = (target.extra || 0) - stats.extra
  absorb(g, p, 10, target)
  stats.shield = p.guardianHP || 0
  for (let i = 0; i < 5; i++) {
    g.now += 1000
    mythTick(g, p)
  }
  g.now += 8000
  wordTick(g, p)
  stats.recovery = p.hp - 30
  return { stats, word: word?.id }
}

export function practice(g, s, { stones, word, requestId }) {
  const { p } = s
  if (!Number.isSafeInteger(requestId) || !Array.isArray(stones) || !stones.length || s.practiceAfter > g.now)
    return
  if (
    !g.runecraft ||
    g.arena ||
    s.match ||
    p.hp <= 0 ||
    p.death ||
    p.jail ||
    p.trip ||
    p.boat ||
    p.room ||
    p.instance ||
    combatTime(p, g.now)
  )
    return
  const station = runeStations.find((o) => dist(p, o) <= 2.45 && sight(p, o))
  if (!station) return
  s.practiceAfter = g.now + 250
  const report = rehearse(g.damage, stones, word)
  if (!report) return
  const dummy = runeDummies.find((d) => d === station || d.master === station.id)
  s.runeHit = { id: dummy.id, at: g.now }
  const base = rehearse(g.damage, []).stats
  const rows = Object.entries(report.stats)
    .filter(([k, v]) => v !== base[k] || ['hit', 'heal', 'physical', 'magic'].includes(k))
    .map(([k, v]) => [k, +base[k].toFixed(3), +v.toFixed(3)])
  s.send({ runePractice: { requestId, word: report.word, rows } })
}
