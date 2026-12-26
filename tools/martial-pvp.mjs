// Offline only. Compare the very same decision loop against a checked-out
// reference Game and the trial. Every input goes through Game.handle.
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads'
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'
import { Game } from '../server/game.js'
import { martialAttack } from '../server/agentMartial.js'
import { materialCost } from './martial-cost.mjs'
import { arts } from '../client/martial.js'
import { weapons } from '../client/progression.js'
import { dist, spells } from '../client/world.js'
import { remaining } from '../client/combat.js'
import { player, move, action, stream } from './arena.mjs'

const ranks = [0, 10, 25, 50, 75, 100]
const pairs = ['NR','RM','MN','NN','RR','MM']
const styles = { N: ['blade','axe','mace','fencing','wrestle'], R: ['archery','crossbow'], M: ['magic'] }
const supplies = [...new Set([...Object.values(spells), ...Object.values(arts)].flatMap(a => Object.keys(a.cost)))]
const origin = { x: 142, z: -306 }
const step = 50
const deadline = 60000
const choose = (list, i) => list[i % list.length]

export function scenario(i) {
  const rand = stream(Math.imul(i + 1, 0x9e3779b9))
  const pair = choose(pairs, i)
  const rank = choose(ranks, Math.floor(i / 6))
  const tier = Math.floor(rank / 25)
  const role = style => choose(styles[style], Math.floor(rand() * 10000))
  const a = role(pair[0]), b = pair[0] === pair[1] ? a : role(pair[1])
  return {
    pair, rank, tier, a, b, seed: Math.floor(rand() * 4294967296),
    distance: choose([2, 9, 17], Math.floor(i / 36)),
    mobile: Math.floor(i / 108) % 2 === 1,
    stock: Math.floor(i / 216) % 2 === 0,
    mixed: Math.floor(i / 432) % 4 === 3,
    tactic: Math.floor(rand() * 3),
  }
}

function fighter(g, scenario, role, seat) {
  const { rank, tier, distance, seed, stock, mixed } = scenario
  const bot = player(g, { rank, tier, role, stats: Math.max(25, rank) }, seat,
    { x: origin.x - (seat ? 0 : distance), z: origin.z }, seed, 0)
  const { p } = bot
  if (mixed) for (const key of Object.keys(weapons)) p.skills[key] = rank
  if (g.martial) {
    p.arts = Object.keys(arts).filter(id => arts[id].rank <= rank &&
      (mixed || arts[id].group === weapons[role].group))
    if (scenario.withoutCloak && role === scenario.withoutCloak) p.arts = p.arts.filter(id => id !== 'F19')
    p.artSupplies = {}
    p.arenaSpeed = true
  }
  for (const key of supplies) p.bag[key] = stock ? 40 : 0
  scenario.fit?.(p,role)
  bot.control = bot.run = bot.escaped = 0
  bot.chains = {}
  return bot
}

// Vary the opening independently of the fallback decision logic. Record
// consumed chains, not attempts. Do not retry an illegal opener forever.
function opener(g, bot, enemy, tactic) {
  const { p, s } = bot
  if (!tactic || bot.opened || !g.martial) return false
  const group = weapons[p.weapon].group
  if (group === 'magic') return false
  const id = group === 'melee' ? (tactic === 1 ? 'N07' : 'N05') : (tactic === 1 ? 'F19' : 'F05')
  if (!p.arts.includes(id) || dist(p, enemy) > (arts[id].range || weapons[p.weapon].range)) return false
  bot.opened = true
  g.handle(s, { op: 'art', art: id, id: enemy.id })
  return !!s.art || s.next > g.now
}

export function duel(engine, trial, config, reverse) {
  const random = Math.random
  const { a, b, seed, mobile, stock, tactic } = config
  try {
    Math.random = stream(seed ^ 0x85ebca6b)
    const g = new engine({ spawns: [] }, { weather: 'sun', martial: trial, runecraft:!!config.fit })
    g.arena = true
    g.mobs = []
    g.watch.posts = []
    g.quests.people = []
    const start = g.now = 1440000 * 1200000 + 720000
    g.attackRoll = stream(seed)
    g.statusRoll = stream(seed ^ 472941)
    const bots = (reverse ? [b,a] : [a,b]).map((role, i) => fighter(g, config, role, i))
    const team = bots.map(bot => bot.p)
    if (!g.canPvP(...team)) throw Error('Duell nicht möglich')
    let time = 0
    for (; time < deadline; time += step) {
      if (time) g.tick(step / 1000, start + time)
      if (team.some(p => p.hp <= 0)) break
      for (let i = 0; i < 2; i++) {
        const bot = bots[i], { s, p, role } = bot
        const enemy = team[1-i]
        if (p.hp <= 0 || enemy.hp <= 0) break
        const gap = dist(p, enemy)
        if (gap <= 3) bot.engaged = true
        if (bot.engaged && bot.run && gap >= 10) bot.escaped = 1
        if (p.stunnedUntil > g.now) {
          bot.control += step
          if (trial && !remaining(p, 'will', g.now) && time % 300 === 0) g.handle(s, { op: 'will' })
          continue
        }
        if (time % 150 === 0 && !s.art) {
          const close = gap < 6
          const kite = mobile && weapons[role].group !== 'melee' && close && p.x >= 124 && p.x <= 145
          if (kite) {
            g.handle(s, { op: 'move', dx: p.x < enemy.x ? -1 : 1, dz: 0, run: p.sp > 25 })
            bot.run += 150
          } else move(g, bot, enemy, 0, false, mobile ? (time + 2400*i) % 4800 : undefined, origin.z)
        }
        if (time < bot.next || s.art || s.next > g.now) continue
        if (stock && trial && role !== 'magic' && (opener(g, bot, enemy, tactic) || martialAttack(g, bot, enemy, [p]))) {
          if (s.art) for (const source of Object.keys(s.art.combo || {})) {
            const k = source + '-' + s.art.id
            bot.chains[k] = (bot.chains[k] || 0) + 1
          }
        } else {
          const sustain = role === 'magic' && stock && tactic === 2 && p.book.includes('lifeflow') &&
            !p.lifeflow && !remaining(p, 'lifeflow', g.now) && p.mp >= spells.lifeflow.mana &&
            Object.entries(spells.lifeflow.cost).every(([k,n]) => p.bag[k] >= n)
          const input = sustain ? { op: 'cast', spell: 'lifeflow' } : action(g, bot, enemy, [p], { finisher: tactic === 1, field: tactic === 2 })
          if (input) g.handle(s, input)
        }
        bot.next = Math.max(time + 150, s.next - start + step * Math.floor(bot.random() * 4))
      }
    }
    const result = bots.map(({p, control, run, escaped, chains}) => {
      const used = Object.fromEntries(supplies.map(k => [k, (stock ? 40 : 0) - (p.bag[k] || 0)]).filter(([,n]) => n > 0))
      const { gold, estimated: cost, seconds: gather, leather } = materialCost(used, config.rank)
      return { hp: Math.ceil(p.hp), mp: Math.floor(p.mp), sp: Math.floor(p.sp),
        control, run, escaped, chains, gold, cost, gather, leather }
    })
    if (reverse) result.reverse()
    const win = result[0].hp <= 0 ? -1 : result[1].hp <= 0 ? 1 : 0
    return { win, time, result }
  } finally { Math.random = random }
}

function add(table, key, win, time, p) {
  const v = table[key] ??= { n: 0, wins: 0, draws: 0, time: 0, hp: 0, mp: 0, sp: 0, control: 0, run: 0, escaped: 0, cost: 0, gold: 0, gather: 0, leather: 0 }
  v.n++
  if (win > 0) v.wins++
  if (!win) v.draws++
  v.time += time
  for (const k of ['hp','mp','sp','control','run','cost','escaped','gold','gather','leather']) v[k] += p[k]
}

async function sample({ from, to, reference, previous, stride }) {
  const base = reference && (await import(pathToFileURL(resolve(reference, 'server/game.js')))).Game
  const before = previous && (await import(pathToFileURL(resolve(previous, 'server/game.js')))).Game
  const table = {}
  for (let i = from; i < to; i++) {
    const config = scenario(i)
    const wins = []
    for (const reverse of [false,true]) {
      const { pair, stock, rank, distance, mobile, mixed, tactic } = config
      const { win, time, result } = duel(Game, true, config, reverse)
      wins.push(win)
      const title = pair + (stock ? '/full' : '/empty')
      for (const key of [pair, title, title + '/rank' + rank, title + '/dist' + distance,
        title + '/mobile' + Number(mobile), title + '/mixed' + Number(mixed), title + '/strategy' + tactic])
        add(table, key, win, time, result[0])
      // Compare the entire eligible cohort. Looking only at completed
      // ambushes would filter out early deaths, interrupts and bad starts.
      if (stock && ['NR','RM'].includes(pair) && rank >= arts.F19.rank) {
        const side = pair === 'NR' ? 1 : 0
        const withoutCloak = side ? config.b : config.a
        const other = duel(Game, true, { ...config, withoutCloak }, reverse)
        const key = 'cloak/' + pair + '/'
        add(table, key + 'on', side ? -win : win, time, result[side])
        add(table, key + 'off', side ? -other.win : other.win, other.time, other.result[side])
      }
      if (base && Math.floor(i / 432) % stride === 0) {
        const old = duel(base, false, config, reverse)
        add(table, 'old/' + title, old.win, old.time, old.result[0])
        if (before) {
          const prior = duel(before, true, config, reverse)
          add(table, 'prior/' + title, prior.win, prior.time, prior.result[0])
        }
        add(table, 'matched/' + title, win, time, result[0])
      }
      for (const side of [0,1]) {
        const p = result[side], role = side ? config.b : config.a
        add(table, 'weapon/' + role + '/' + Number(stock), side ? -win : win, time, p)
        for (const chain in p.chains) add(table, 'chain/' + chain, side ? -win : win, time, p)
      }
    }
    const row = table[config.pair + (config.stock ? '/full' : '/empty')]
    const score = (2 + wins[0] + wins[1]) / 4
    row.squares = (row.squares || 0) + score * score
    if ((i - from) % 1000 === 999) console.error(from, i - from + 1, new Date().toISOString())
  }
  return table
}

if (!isMainThread && workerData?.pvp) parentPort.postMessage(await sample(workerData))
else if (isMainThread && process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [reference, count = '432', workers = '2', stride = '10', offset = '0', previous] = process.argv.slice(2)
  if (![count,workers,stride].every(n => Number.isSafeInteger(+n) && +n > 0) || +workers > 16 ||
    !Number.isSafeInteger(+offset) || +offset < 0) throw Error('Ungültige Stichprobe')
  const result = {}
  const begin = Date.now()
  await Promise.all(Array.from({ length: +workers }, (_, i) => new Promise((ok, fail) => {
    const from = +offset + Math.floor(i * count / workers)
    const to = +offset + Math.floor((i + 1) * count / workers)
    const w = new Worker(new URL(import.meta.url), { workerData: { pvp: true, reference, previous, from, to, stride: +stride } })
    w.on('error', fail)
    w.on('message', data => {
      for (const [k,v] of Object.entries(data)) {
        const row = result[k] ??= {}
        for (const name in v) row[name] = (row[name] || 0) + v[name]
      }
      console.error('Fertig', from, to, (Date.now() - begin)/1000)
      ok()
    })
  })))
  console.log(JSON.stringify(result))
}
