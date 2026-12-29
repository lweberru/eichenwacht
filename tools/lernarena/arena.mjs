// Standalone experiments only. No imports from main, persistence or model services.
import { Game } from '../../server/game.js'
import { strength } from '../../server/frontier.js'
import { biases, traits } from '../../client/agents.js'
import { random, spells, dist } from '../../client/world.js'
import { maxima } from '../../client/progression.js'
import { attackCost, techniqueRange, techniques } from '../../client/combat.js'

export const moves = ['Halten', 'Zurück', 'Links', 'Rechts', 'Vor']
export const actions = [
  'Warten',
  'Stab',
  'Feuerkugel',
  'Frostlanze',
  'Heilung',
  'Sternlanze',
  'Eisblüte',
  'Supernova',
]
const magic = ['fire', 'ice', 'heal']
const profile = {
  action: 'agentSave',
  name: 'Liora',
  profile: 'mage',
  ethic: 'good',
  story: 'Übt die Stabmagie.',
  play: 30,
  sleep: 30,
  color: 0,
  weights: { ...biases('mage'), peace: 1, discord: 1 },
  traits: Object.fromEntries(Object.keys(traits).map((k) => [k, 3])),
}

// Synchronous scope only, to cover legacy Math.random calls in game rules.
// Attack, spell variance and decisions have independent streams.
function seeded(rng, run) {
  const previous = Math.random
  try {
    Math.random = rng
    return run()
  } finally {
    Math.random = previous
  }
}

function setup(seed, scene) {
  const randomState = random(seed ^ 0x712ca)
  const base = { x: -90, z: 185 }
  const mobs = Array.from({ length: scene === 'pack' ? 3 : 1 }, (_, i) => {
    const start = { ...base, z: base.z + [0, 1.8, -1.8][i] }
    const stats = strength({ ...start, type: 'wolf' })
    return {
      ...start,
      base: start,
      id: 'wolf' + i,
      type: 'wolf',
      rangeId: 'pack',
      ...stats,
      hp: stats.max,
      ...(scene === 'champion' ? { elite: 'champion', until: Number.MAX_SAFE_INTEGER } : {}),
    }
  })
  // The hunts loader applies the game's own champion scaling.
  const g = new Game(
    { spawns: [], hunts: { roster: scene === 'champion' ? mobs : [] } },
    { martial: true, runecraft: true, weather: 'sun' },
  )
  g.now = 1800000000000 + 720000
  g.events.data.enabled = false
  g.mobs = mobs
  for (const [i, key] of ['attackRoll', 'damageRoll', 'critRoll', 'statusRoll'].entries())
    g[key] = random(seed ^ Math.imul(i + 1, 0x73eddef))
  const error = g.agents.manage(profile)
  if (error) throw Error(error)
  const id = g.agents.report()[0].id
  g.agents.manage({ action: 'agentOn', id })
  const r = g.agents.active.get(id),
    s = r.s,
    p = s.p
  r.intent = 'magic'
  r.next = g.now + 50
  r.equipAt = Infinity
  const gap = 2.4 + randomState() * 12,
    angle = (randomState() - 0.5) * 0.44
  Object.assign(p, {
    x: base.x + gap * Math.cos(angle),
    z: base.z + gap * Math.sin(angle),
    a: -Math.PI / 2 - angle,
    weapon: 'magic',
    book: ['ice', 'fire', 'heal'],
    bag: { herb: 20, wand: 1, emberSalt: 8, frostSalt: 6 },
    equipment: { magic: 'wand' },
  })
  p.skills.magic = 35
  p.skills.evaluate = 25
  const full = maxima(p)
  p.hp = Math.floor(full.hp * (0.5 + randomState() * 0.5))
  p.mp = Math.floor(full.mp * (0.5 + randomState() * 0.5))
  for (const m of mobs) m.target = p.id
  return { g, p, s, mobs, full }
}

function observe({ g, p, s, full }, foes, m) {
  const d = dist(p, m),
    ready = s.next <= g.now
  const mask = [true]
  const available = (key) => !(p.cooldowns?.[key] > g.now)
  const attack = (i) => {
    const t = techniques.magic[i]
    return (
      ready &&
      d <= techniqueRange('magic', t) &&
      p.mp >= attackCost(p, 'magic', t) &&
      (i === undefined || (available('maneuver' + i) && p.bag.herb > 0))
    )
  }
  mask.push(attack())
  for (const key of magic) {
    const spell = spells[key]
    mask.push(
      ready &&
        available(key) &&
        p.mp >= spell.mana &&
        (key === 'heal' ? p.hp < full.hp : d <= spell.range) &&
        Object.entries(spell.cost).every(([k, n]) => p.bag[k] >= n),
    )
  }
  for (let i = 0; i < 3; i++) mask.push(attack(i))
  const x = [
    p.hp / full.hp,
    p.mp / full.mp,
    m.hp / m.max,
    Math.min(1, d / 20),
    Math.min(1, foes.length / 3),
    Number(m.slow > g.now),
    Math.min(1, Math.max(0, (s.next - g.now) / 1600)),
    ...mask.slice(1).map(Number),
  ]
  return { x, mask }
}

function control({ g, p, s }, m, move, action) {
  const facing = Math.atan2(m.x - p.x, m.z - p.z)
  const a = facing + [0, Math.PI, Math.PI / 2, -Math.PI / 2, 0][move]
  g.handle(s, { op: 'move', facing, dx: move ? Math.sin(a) : 0, dz: move ? Math.cos(a) : 0 })
  if (!action) return
  if (action >= 2 && action <= 4)
    g.handle(s, { op: 'cast', spell: magic[action - 2], id: action === 4 ? p.id : m.id })
  else g.handle(s, { op: 'act', key: 1, id: m.id, special: action >= 5 ? action - 5 : undefined })
}

export function arena(seed, scene = 'wolf', mode = 'A', policy, interval = 6) {
  if (interval !== 6 && (mode !== 'B' || interval !== 2)) throw Error('Unsupported decision interval')
  const rng = random(seed)
  const state = seeded(rng, () => setup(seed, scene))
  const { g, p, s, mobs, full } = state
  const start = g.now,
    maxTicks = scene === 'champion' ? 1200 : 400
  const original = g.agents.tick.bind(g.agents)
  if (mode === 'E') p.engagedUntil = g.now + 12000
  let ticks = 0,
    damage = 0,
    mana = 0,
    done = false,
    last = '–'
  const nativeHandle = g.handle.bind(g)
  g.handle = (session, msg) => {
    const before = session.next
    const result = nativeHandle(session, msg)
    if (session === s && s.next > before && ['cast', 'act'].includes(msg.op))
      last =
        p.weapon === 'wrestle'
          ? 'Ringen'
          : actions[
              msg.op === 'cast'
                ? magic.indexOf(msg.spell) + 2
                : msg.special === undefined
                  ? 1
                  : msg.special + 5
            ]
    return result
  }
  const foes = () => mobs.filter((m) => m.hp > 0).sort((a, b) => dist(p, a) - dist(p, b))
  g.agents.tick = () => {
    if (ticks % interval !== 0) {
      if (['A', 'C', 'E'].includes(mode)) original()
      return
    }
    const living = foes(),
      target = living[0]
    if (!target) return
    if (mode === 'A' || mode === 'E') return original()
    const sample = observe(state, living, target)
    const { move, action } = policy(sample)
    if (mode === 'C') original()
    control(state, target, move, mode === 'C' || !sample.mask[action] ? 0 : action)
  }
  function frame() {
    return {
      t: g.now - start,
      x: p.x,
      z: p.z,
      hp: p.hp,
      mp: p.mp,
      full: full.hp,
      mana: full.mp,
      last,
      wolves: mobs.map((m) => [m.x, m.z, m.hp, m.max]),
    }
  }
  function step() {
    if (done) return
    const hp = p.hp,
      mp = p.mp
    seeded(rng, () => g.tick(0.05, g.now + 50))
    ticks++
    damage += Math.max(0, hp - p.hp)
    mana += Math.max(0, mp - p.mp)
    done = !!p.death || p.hp <= 0 || !foes().length || ticks >= maxTicks
  }
  function result() {
    const dead = !!p.death || p.hp <= 0
    const win = !dead && !foes().length
    const seconds = ticks / 20
    const progress = 1 - mobs.reduce((n, m) => n + Math.max(0, m.hp), 0) / mobs.reduce((n, m) => n + m.max, 0)
    const score = (win ? 300 : dead ? -100 : 0) + 100 * progress - 1.6 * damage - 3 * seconds - 0.18 * mana
    return { win, dead, seconds, damage, mana, score, progress }
  }
  function sample() {
    if (done) return null
    const living = foes()
    // The next input is applied at the start of the next simulation tick.
    return observe({ ...state, g: { now: g.now + 50 } }, living, living[0])
  }
  return {
    step,
    frame,
    sample,
    result,
    get done() {
      return done
    },
  }
}

export function fight(seed, scene, mode, policy, replay) {
  const match = arena(seed, scene, mode, policy)
  if (replay) replay.push(match.frame())
  while (!match.done) {
    match.step()
    if (replay) replay.push(match.frame())
  }
  return match.result()
}
