// node tools/martial-kiting.mjs ../p08 [--kurz] [--selbstschutz] [--json] [--runden=1]
// A game per run, no saves, sockets or admin actions. Both builds receive
// the same strategy and seeds. Only the server decides what actually lands.
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { Game } from '../server/game.js'
import { martialAttack } from '../server/agentMartial.js'
import { zoneHits } from '../server/dungeons.js'
import { arts } from '../client/martial.js'
import { bosses } from '../client/finds.js'
import { maxima, weapons } from '../client/progression.js'
import { remaining } from '../client/combat.js'
import { dist, spells } from '../client/world.js'
import { action, player, stream } from './arena.mjs'

const center = { x: 142, z: -306 }
const types = Object.keys(bosses)
const land = ['bear', 'treant', 'orcChief', 'troll', 'wyrm']
const shotOrder = ['F05', 'F08', 'F03', 'F06', 'F01', 'F07']
const spellOrder = ['meteor', 'ice', 'chain', 'blizzard', 'bolt', 'fire']

export function* scenarios(short = false) {
  for (const kind of short ? ['boss'] : ['boss', 'champion', 'normal']) {
    for (const type of kind === 'boss' ? types : kind === 'normal' ? [...land, 'boar', 'harpy'] : land) {
      for (const rank of short ? [100] : kind === 'normal' ? [25, 50] : [75, 100]) {
        for (const role of short ? ['magic'] : ['magic', 'archery', 'blade']) {
          const modes = short ? ['circle', 'wide'] : role === 'blade' ? ['close', 'dodge']
            : ['stand', 'circle', 'wide', 'dodge']
          for (const mode of modes) yield { kind, type, rank, role, mode }
        }
      }
    }
  }
}

function opponent(g, kind, type) {
  let m = g.mobs[0]
  if (kind !== 'normal') {
    g.db.spawns.push({ x: 137, z: -306, type: kind === 'boss' ? 'dragon' : type })
    let pick = kind === 'boss'
    m = g.hunts.spawn(kind, () => {
      if (!pick) return Math.random()
      pick = false
      return (types.indexOf(type) + 0.5) / types.length
    })
  }
  if (!m || m.type !== type || m.level !== 4) throw Error('Ungültiger Gegner ' + type)
  return Object.assign(m, center, { base: { ...center } })
}

// Keep the original orbit deliberately blind to warnings. In the reactive
// trial check the next step too, and allow at least 300 ms to read a warning.
function walk(g, bot, m, mode, radius) {
  const { p, s, role } = bot
  const send = (dx, dz, run = false) => g.handle(s, { op: 'move', dx, dz, run })
  const x = p.x - center.x, z = p.z - center.z
  const r = Math.hypot(x, z)
  if (mode === 'circle' || mode === 'wide') {
    const adjust = (radius - r) * 0.45
    return send(-z + x * adjust, x + z * adjust)
  }
  if (mode === 'stand') return
  const d = dist(p, m)
  const melee = role === 'blade'
  const step = melee ? (d > 1.8 ? 1 : 0) : d < 12 ? -1 : d > 16 ? 1 : 0
  let dx = step * (m.x - p.x), dz = step * (m.z - p.z)
  if (!melee && r > 20 && x * dx + z * dz > 0) {
    dx = -z - x * 0.35
    dz = x - z * 0.35
  }
  if (mode === 'dodge') {
    const zones = g.hazards.zones.filter(a => a.until - a.delay + 300 <= g.now)
    const danger = (u, v, length) => zones.some(a => zoneHits(a, { x: p.x + length * u, z: p.z + length * v }))
    const norm = Math.hypot(dx,dz) || 1
    if (danger(0, 0, 0) || danger(dx / norm, dz / norm, 1.2)) {
      for (const length of [1.5, 3, 5, 7]) for (let i = 0; i < 8; i++) {
        const a = i * Math.PI / 4 + Math.atan2(-z, -x)
        if (!danger(Math.cos(a), Math.sin(a), length)) return send(Math.cos(a), Math.sin(a), true)
      }
    }
  }
  send(dx, dz, d < 7 && !melee && p.sp > 25)
}

function attack(g, bot, m, mode, sustain) {
  const { s, p, role } = bot
  if (s.next > g.now || s.art) return
  const d = dist(p, m)
  if (role === 'magic') {
    if (sustain) {
      const hp = p.hp / maxima(p).hp
      if (hp < 0.45 && p.bag.potion && !remaining(p, 'potion', g.now))
        return g.handle(s, { op: 'act', key: 8 })
      const key = hp < 0.75 && !remaining(p, 'heal', g.now) ? 'heal' :
        !(p.lifeflow?.until > g.now) && !remaining(p, 'lifeflow', g.now) ? 'lifeflow' : null
      if (key && p.mp >= spells[key].mana && p.book.includes(key)) {
        g.handle(s, { op: 'cast', spell: key, id: p.id })
        if (s.next > g.now) return
      }
    }
    if (p.mp < 29 && p.bag.mana && !remaining(p, 'mana', g.now)) g.handle(s, { op: 'drink', item: 'mana' })
    const spell = spellOrder.find(k => p.book.includes(k) && spells[k].range >= d &&
      !remaining(p, k, g.now) && spells[k].mana <= p.mp && Object.keys(spells[k].cost).every(x => p.bag[x]))
    if (spell) g.handle(s, { op: 'cast', spell, id: m.id })
    return
  }
  if (role === 'blade' || mode === 'stand') {
    if (martialAttack(g, bot, m, [p])) return
  } else {
    // The autonomous hunter normally stops to aim. The moving hunter
    // deliberately keeps walking and uses only mobile shots.
    const art = shotOrder.find(k => {
      const a = arts[k]
      return p.arts.includes(k) && !remaining(p, k, g.now) && p.sp >= a.sp && d <= (a.range || weapons.archery.range) &&
        Object.entries(a.cost).every(([key, n]) => p.bag[key] >= n)
    })
    if (art) return g.handle(s, { op: 'art', art, id: m.id })
  }
  const msg = action(g, bot, m, [p], {})
  if (msg) g.handle(s, msg)
}

export function simulate(Server, { kind, type, rank, role, mode, sustain }, seed = 131) {
  const random = Math.random, now = Date.now
  try {
    Math.random = stream(seed)
    // Noon keeps both circles in sight for the full four minutes.
    Date.now = () => 1800000720000
    const spawns = kind === 'normal' ? [{ id: 'target', ...center, type, count: 1, seconds: 300 }] : []
    const g = new Server({ spawns }, { martial: true, weather: 'sun' })
    g.events.data.enabled = false
    for (const [j, key] of ['attack','damage','crit','status','loot','martial'].entries())
      g[key + 'Roll'] = stream(seed + 7 * j)
    const m = opponent(g, kind, type)
    const radius = mode === 'wide' ? 19.5 : 12
    const bot = player(g, { role, rank, tier: Math.floor(rank / 25), reagents: 100 }, 0,
      { x: center.x - radius, z: center.z }, seed, 0)
    const { p } = bot
    if (sustain) p.bag.potion = 15
    p.bag.mana = 15
    p.artSupplies = {}
    p.arts = Object.keys(arts).filter(id => arts[id].rank <= rank)
    for (const id of p.arts) for (const k in arts[id].cost) p.bag[k] = 100
    p.bag.arrow = 300
    const start = g.now
    let loss = 0
    // Count actual incoming damage before regeneration or life drain can
    // conceal it. Health paid for N12 is no hit from a monster.
    const hurt = g.hurt.bind(g)
    g.hurt = (q, ...args) => {
      const hp = q.hp
      const result = hurt(q, ...args)
      if (q === p) loss += Math.max(0, hp - q.hp)
      return result
    }
    for (let t = 0; ; t += 50) {
      if (t) g.tick(0.05, start + t)
      if (m.hp <= 0 || p.death || t === 240000) {
        const result = p.death ? 'loss' : m.hp <= 0 ? 'win' : 'timeout'
        return { result, seconds: t / 1000, damage: loss, remaining: Math.max(m.hp, 0), max: m.max }
      }
      if (t % 150) continue
      walk(g, bot, m, mode, radius)
      attack(g, bot, m, mode, sustain)
    }
  } finally {
    Math.random = random
    Date.now = now
  }
}

function stats(rows) {
  const wins = rows.filter(r => r.result === 'win')
  const seconds = rows.reduce((sum, r) => sum + r.seconds, 0) / rows.length
  return [wins.length, wins.filter(r => !r.damage).length, rows.filter(r => r.result === 'timeout').length,
    seconds.toFixed(1)].join(' / ')
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const args = process.argv.slice(2)
  const paths = args.filter(arg => !arg.startsWith('--'))
  if (paths.length > 1 || args.some(arg => arg.startsWith('--') && !['--kurz', '--json', '--selbstschutz'].includes(arg) &&
      !arg.startsWith('--runden='))) throw Error('Aufruf mit Referenzpfad, --kurz, --selbstschutz, --json und/oder --runden=1.')
  const folder = paths[0] || '../p08'
  const rounds = Number(args.find(arg => arg.startsWith('--runden='))?.split('=')[1] ?? 1)
  if (!Number.isSafeInteger(rounds) || rounds < 1) throw Error('Positive Anzahl Startwerte nötig.')
  const { Game: Reference } = await import(pathToFileURL(resolve(folder, 'server/game.js')))
  if (Reference === Game) throw Error('Zwei getrennte Quellstände erforderlich.')
  const groups = new Map()
  for (const config of scenarios(args.includes('--kurz'))) {
    if (args.includes('--selbstschutz')) {
      if (config.kind !== 'boss' || config.role !== 'magic') continue
      config.sustain = true
    }
    const key = [config.kind, config.rank, config.role, config.mode].join(' · ')
    if (!groups.has(key)) groups.set(key, [])
    for (let i = 0; i < rounds; i++) {
      const seed = 131 + 663 * i
      const before = simulate(Reference, config, seed)
      const after = simulate(Game, config, seed)
      if (before.max !== after.max) throw Error('Abweichender Lebensvorrat ' + config.type)
      const row = { ...config, seed, before, after }
      groups.get(key).push(row)
      if (args.includes('--json')) console.log(JSON.stringify(row))
    }
  }
  if (!args.includes('--json')) {
    console.log('| Gegner · Rang · Waffe · Bewegung | Je Stand | Referenz Siege / makellos / Zeitlimit / Ø s | Aktuell Siege / makellos / Zeitlimit / Ø s |')
    console.log('|---|---:|---|---|')
    for (const [key, rows] of groups)
      console.log('|', key, '|', rows.length, '|', stats(rows.map(r => r.before)), '|', stats(rows.map(r => r.after)), '|')
  }
}
