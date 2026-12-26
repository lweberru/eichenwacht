// Synchronous, isolated server pairs. The reference is a separate checkout,
// not a development server with martial arts switched off.
import { readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { weapons, maxima } from '../client/progression.js'
import { arts } from '../client/martial.js'
import { gear, prepare, slots } from '../client/gear.js'
import { bosses, relicId } from '../client/finds.js'
import { dist } from '../client/world.js'
import { remaining, taunt } from '../client/combat.js'
import { action, encounter, move, player, stream } from './arena.mjs'

// --schulen compares two trial worlds, e.g. P08 vs P08b. The normal
// invocation still compares the current trial with unmodified 1.1.9.
const options = process.argv.slice(2)
const runeTest = options.includes('--runen')
const rolesTest = runeTest || options.includes('--rollen')
const both = rolesTest || options.includes('--schulen')
const [directory = '../base119', count = '128', pattern = '.', candidate] = options.filter(a => a !== '--schulen' && a !== '--rollen' && a !== '--runen')
const runs = Number(count)
if (!Number.isInteger(runs) || runs < 1) throw Error('Positive Anzahl Startwerte nötig.')
if (!runeTest && JSON.parse(readFileSync(resolve(directory, 'package.json'))).version !== '1.1.9')
  throw Error('Verzeichnis mit Version 1.1.9 angeben.')
const { Game: Reference } = runeTest ? {} : await import(pathToFileURL(resolve(directory, 'server/game.js')))
const { Game } = await import(!runeTest && candidate ? pathToFileURL(resolve(candidate, 'server/game.js')) : '../server/game.js')
if (Game === Reference) throw Error('Getrennte Serververzeichnisse nötig.')

const roles = ['blade', 'archery', 'magic']
const stock = [...new Set(Object.values(arts).flatMap(a => Object.keys(a.cost)))]
const step = 50
const scenarios = []
for (const rank of [0, 10, 25, 50, 75, 100]) {
  const type = rank === 0 ? 'wolf' : rank <= 25 ? 'bear' : 'orcChief'
  for (const weapon of Object.keys(weapons)) {
    const party = [weapon]
    scenarios.push({ kind: 'solo', rank, type, party })
    if (rank === 75 && roles.includes(weapon)) {
      scenarios.push({ kind: 'pack', rank, type, party })
      scenarios.push({ kind: 'champion', rank, type, party })
      scenarios.push({ kind: 'empty', rank, type, party })
      if (weapon !== 'magic') scenarios.push({ kind: 'mixed', rank, type, party })
    }
    if (rank === 100 && roles.includes(weapon)) scenarios.push({ kind: 'relic', rank, type, party })
  }
}
const team = ['blade', 'archery', 'healer', 'magic', 'blade']
for (const n of both ? [3, 4, 5] : [3])
  scenarios.push({ kind: 'boss', rank: 75, type: 'dragon', party: team.slice(0, n) })

if (rolesTest) {
  scenarios.length = 0
  for (const rank of [75, 100]) for (const [profile, party] of Object.entries({
    duo: ['blade', 'healer'],
    trio: ['blade', 'archery', 'healer'],
    vier: team.slice(0, 4),
    fuenf: team,
    ohneHeilung: ['blade', 'archery', 'magic', 'archery'],
    ohneTank: ['magic', 'archery', 'healer', 'archery'],
  })) scenarios.push({ kind: 'boss', type: 'dragon', profile, rank, party })
}

// Same policy and real inputs for both builds. A healer also stays a
// healer when there is nobody to heal, leaving mana for the next burst.
function roleAction(g, bot, enemy, team, classic) {
  const { p, role } = bot
  const d = dist(p, enemy)
  if (classic?.key === 8) return classic
  if (role === 'healer') {
    if (classic?.op === 'cast' || classic?.op === 'drink') return classic
    if (p.mp < 50 && p.bag.mana && !remaining(p, 'mana', g.now)) return { op: 'drink', item: 'mana' }
    if (p.mp >= 12 && !remaining(p, 'lifeflow', g.now)) {
      const q = team.find(q => !q.death && !q.lifeflow && dist(q, p) <= 10)
      if (q) return { op: 'cast', spell: 'lifeflow', id: q.id }
    }
    return
  }
  if (role === 'blade') {
    if (enemy.target !== p.id && d <= taunt.radius && !(enemy.tauntReady > g.now) &&
        p.sp >= taunt.cost && !remaining(p, taunt.key, g.now)) return { op: 'skill', skill: 'tactics' }
    const hp = p.hp / maxima(p).hp
    for (const id of [hp < 0.3 && 'N21', d < 4 && 'N24', hp < 0.6 && 'N02']) {
      if (id && p.sp >= arts[id].sp && !remaining(p, id, g.now)) return { op: 'art', art: id }
    }
  }
  return book(g, bot, enemy, 1) || classic
}

// Attack-oriented policy. Traditional actions remain the fallback in both versions.
function book(g, bot, enemy, count) {
  const { p } = bot
  const group = weapons[p.weapon].group
  const d = dist(p, enemy)
  const elite = !!enemy.elite
  if (group === 'magic') return
  const choices = group === 'melee'
    ? ['N03', count > 1 && 'N22', count > 1 && 'N16', elite && 'N25', 'N05',
        p.hp > maxima(p).hp / 4 && 'N12', p.hp < maxima(p).hp * 0.65 && 'N20', 'N06', 'N01']
    : [count > 1 && 'F24', count > 1 && 'F16', elite && 'F05', elite && 'F11',
        elite && !bot.s.dx && !bot.s.dz && 'F12', 'F23', 'F06', 'F01', 'F07', 'F03']
  for (const id of choices) {
    if (!id || !p.arts.includes(id) || remaining(p, id, g.now)) continue
    const a = arts[id]
    if (p.sp < a.sp || d < (a.min || 0) || (a.target !== 'self' &&
        d > (a.range || a.radius || weapons[p.weapon].range))) continue
    if (!Object.entries(a.cost).every(([key, n]) => p.bag[key] >= n)) continue
    if (id === 'F24' && g.hunterFields.check(p, id, enemy)) continue
    return { op: 'art', art: id, id: enemy.id, point: id === 'F24' ? { x: enemy.x, z: enemy.z } : undefined }
  }
}

function equip(g, spec, seat, point, seed, kind) {
  const empty = kind === 'empty'
  const bot = player(g, spec, seat, point, seed, empty ? 0 : 2)
  const { p } = bot
  if (kind === 'mixed' || kind === 'relic') {
    const key = kind === 'mixed' ? slots.magic[spec.tier] : relicId('golem')
    if (kind === 'mixed') p.skills.magic = spec.rank
    p.bag[key] = 1
    if (!prepare(p, gear[key], kind === 'mixed')) throw Error('Zusatzprofil unvollständig')
  }
  if (empty) {
    for (const key of Object.keys(p.bag)) if (!Object.values(p.equipment).includes(key)) delete p.bag[key]
    p.book = []
  } else for (const key of stock) p.bag[key] = 50
  if (g.martial) {
    p.artSupplies = {}
    p.arts = Object.keys(arts).filter(id => arts[id].rank <= spec.rank)
  }
  // Track actual deductions, not attempted casts, equipment dropped on
  // death, or net bag changes that would subtract loot from group kills.
  bot.used = {}
  p.bag = new Proxy(p.bag, {
    set(bag, key, value) {
      if (value < bag[key]) {
        bot.used[key] = (bot.used[key] || 0) + bag[key] - value
      }
      bag[key] = value
      return true
    },
  })
  return bot
}

function run(Server, config, seed, distance, mobile) {
  const { rank, kind, party, type } = config
  const elite = kind === 'boss' || kind === 'champion'
  const center = rank <= 10 ? { x: -26.17, z: -36.33 } : rank === 25 ? { x: -88, z: 9 } : { x: 142, z: -306 }
  const spawn = { id: 'target', ...center, type, count: 1, seconds: 300 }
  const spawns = elite ? [] : [spawn]
  if (kind === 'pack') spawns.push({ ...spawn, id: 'guards', type: 'orc', count: 3 })
  Math.random = stream(seed ^ 0x85ebca6b)
  const g = new Server({ spawns }, { weather: 'sun', martial: both || Server === Game, runecraft:runeTest })
  if (both && !g.martial) throw Error('Beide Stände müssen die Kampfprobe unterstützen.')
  g.events.data.enabled = false
  for (const [i, key] of ['attack', 'damage', 'crit', 'status', 'loot', 'martial'].entries())
    g[key + 'Roll'] = stream(seed ^ Math.imul(0x9e3779b9, i + 1))
  let choose = rolesTest
  function selectBoss() {
    if (!choose) return Math.random()
    choose = false
    return (config.index + 0.5) / Object.keys(bosses).length
  }
  const foes = elite ? [encounter(g, kind, type, rolesTest ? selectBoss : undefined)] : [...g.mobs]
  if (foes.length !== (kind === 'pack' ? 4 : 1)) throw Error('Unerwartete Gegnerzahl')
  const bots = party.map((role, i) => equip(g,
    { role, rank, tier: runeTest ? (rank===50?3:4) : Math.floor(rank / 25), stats: Math.max(25, rank) }, i,
    { x: center.x - distance, z: center.z + [0, -2.5, 2.5, -4.5, 4.5][i] }, seed, kind))
  if(config.fit) for(const b of bots) config.fit(b.p,b.role)
  const team = bots.map(b => b.p)
  if (rolesTest) for (const p of team) p.bag.mana = 6
  for (const b of bots.slice(1)) {
    g.now += 1600
    g.handle(bots[0].s, { op: 'team', action: 'invite', id: b.p.id })
    g.handle(b.s, { op: 'team', action: 'accept', id: b.s.invite?.id })
    if (!b.p.team || b.p.team !== team[0].team) throw Error('Teambildung fehlgeschlagen')
  }
  const start = g.now
  if (kind === 'mixed') {
    g.handle(bots[0].s, { op: 'cast', spell: 'lifeflow' })
    if (!team[0].lifeflow) throw Error('Lebensstrom fehlgeschlagen')
    g.handle(bots[0].s, { op: 'weapon', item: party[0] })
    if (team[0].weapon !== party[0]) throw Error('Wechsel aus der Magie fehlgeschlagen')
  }
  const target = foes.map(m => [m.type, m.max, m.strike, m.x, m.z])
  let control = 0, reset = false
  const cutoff = elite ? 180000 : 60000
  for (let t = 0; t <= cutoff; t += step) {
    if (t) g.tick(step / 1000, start + t)
    const living = foes.filter(m => m.hp > 0)
    const heroes = bots.filter(b => !b.p.death)
    if (!living.length || !heroes.length || t === cutoff) {
      return { result: !living.length ? 'win' : !heroes.length ? 'loss' : 'timeout', target,
        seconds: t / 1000, control, reset, units: bots.map(({ p, used }) => ({
          hp: Math.ceil(p.hp), mp: Math.ceil(p.mp), sp: Math.ceil(p.sp), used,
        })) }
    }
    if (living.some(m => m.homeward)) reset = true
    if (living.every(m => m.stunnedUntil > g.now || m.fearUntil > g.now)) control += step / 1000
    for (const [i, bot] of bots.entries()) {
      if (bot.p.death || bot.s.art) continue
      const enemy = living.reduce((a, b) => dist(bot.p, a) <= dist(bot.p, b) ? a : b)
      if (t % 150 === 0) move(g, bot, enemy, 0.6, false, mobile ? (t + 2400 * i) % 4800 : undefined, center.z)
      if (t < bot.next || g.now < bot.s.next) continue
      const classic = action(g, bot, enemy, team, { finisher: true })
      const msg = rolesTest ? roleAction(g, bot, enemy, team, classic) : (classic?.key !== 8 && g.martial && book(g, bot, enemy, living.length)) || classic
      if (!msg) continue
      // The approach message carries a stop radius even at zero velocity.
      // Explicitly abandon that destination before a stationary aimed shot.
      if (msg.art === 'F12' && bot.s.goal) g.handle(bot.s, { op: 'move', dx: 0, dz: 0 })
      g.handle(bot.s, msg)
      bot.next = bot.s.next - start + step * Math.floor(bot.random() * 4)
    }
  }
}

const random = Math.random, now = Date.now
try {
  Date.now = () => rolesTest ? 1800000720000 : 1800000000000
  if (runeTest) {
    const {benchmark,archeryCheck}=await import('./rune-balance.mjs')
    if (process.env.RUNE_ARCHERY) archeryCheck(Game)
    else benchmark(Game,run)
  } else for (const config of scenarios) {
    if (!new RegExp(pattern).test([config.kind, config.rank, config.profile || config.party[0]].join('/'))) continue
    for (let i = 0; i < runs; i++) {
      const seed = createHash('sha256').update('P08-PvE/' + i).digest().readUInt32LE(0)
      if (rolesTest) config.index = i % Object.keys(bosses).length
      const variant = rolesTest ? Math.floor(i / Object.keys(bosses).length) : i
      const distance = variant % 2 ? 10 : 4
      const mobile = variant % 4 >= 2
      const [old, current] = [Reference, Game].map(Server => run(Server, config, seed, distance, mobile))
      if (JSON.stringify(old.target) !== JSON.stringify(current.target)) throw Error('Abweichende Gegner')
      console.log(JSON.stringify({ ...config, type: old.target[0][0], seed, distance, mobile, old, current }))
    }
  }
} finally {
  Date.now = now
  Math.random = random
}
