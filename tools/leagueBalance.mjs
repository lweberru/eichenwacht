// Offline only. One output record per round. Partition into independent processes
// with arguments <worker> <workers> [cycles]. No database or production connections.
import assert from 'node:assert/strict'
import { Game } from '../server/game.js'
import { betaStart } from '../server/beta.js'
import { rooms, formats } from '../client/arenaRooms.js'
import { maxima } from '../client/progression.js'

import { fileURLToPath } from 'node:url'
const classes = { K: 'blade', J: 'archery', M: 'magic' }
export function teams(size, letters = Object.keys(classes)) {
  if (!size) return ['']
  return letters.flatMap((letter, i) => teams(size - 1, letters.slice(i)).map((t) => letter + t))
}
function shuffle(team) {
  const seats = [...team]
  for (let i = seats.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[seats[i], seats[j]] = [seats[j], seats[i]]
  }
  return seats.join('')
}
export function match(a, b, room, seed, swap, setup) {
  // Seed each match separately to remove scheduling effects. Preserve each
  // team's seat order on the return leg and rotate the lineup by 180 degrees.
  let state = seed
  const original = Math.random
  Math.random = () => {
    state = (Math.imul(1664525, state) + 1013904223) >>> 0
    return state / 4294967296
  }
  try {
    const seats = [shuffle(a), shuffle(b)]
    if (swap) seats.reverse()
    seats[1] = [...seats[1]].reverse().join('')
    const g = new Game({ spawns: [] }, { martial: true, runecraft: true })
    g.critRoll = Math.random
    const sides = seats.map((lineup, i) =>
      [...lineup].map((c, j) => {
        const key = 'Test' + i + j
        const p = g.create(key, key)
        p.weapon = classes[c]
        assert.equal(betaStart(g, p, '75'), undefined)
        const s = g.login(key, () => {})
        s.p.automated = true
        assert.equal(s.p.weapon, classes[c])
        return s
      }),
    )
    g.duels.start(
      { mode: 'sides', id: String(seed), league: { teams: sides, court: room.id } },
      sides.flatMap((side, i) => side.map((s) => [s, { side: i }])),
    )
    const m = sides[0][0].match
    const fighters = [...m.players.values()].map((v) => v.fighter.p)
    const hp = fighters.map((p) => maxima(p).hp)
    setup?.(m, swap)
    const uses = {}
    const support = {}
    const event = m.arena.event.bind(m.arena)
    m.arena.event = (source, key, target, ...args) => {
      if (['heal', 'ward', 'lifeflow'].includes(key) && source !== target)
        support[key] = (support[key] || 0) + 1
      return event(source, key, target, ...args)
    }
    const dispatch = m.arena.handle.bind(m.arena)
    m.arena.handle = (s, cmd) => {
      const start = s.next,
        art = s.art
      const before = cmd.op === 'will' && s.p.cooldowns?.will
      dispatch(s, cmd)
      // Will does not use the action lock. Count only successful releases.
      if (cmd.op === 'will') {
        if (s.p.cooldowns?.will > m.arena.now && before !== s.p.cooldowns.will)
          uses.will = (uses.will || 0) + 1
        return
      }
      if (cmd.op === 'move' || !(s.next > start || s.art !== art)) return
      const key =
        cmd.art ||
        cmd.spell ||
        cmd.skill ||
        (cmd.op === 'act' ? (cmd.key === 8 ? 'potion' : 'weapon' + (cmd.special ?? 'Base')) : cmd.op)
      uses[key] = (uses[key] || 0) + 1
    }
    let contact = null
    for (g.now = m.start; g.now <= m.end && g.duels.active.size; g.now += 50) {
      g.duels.tick(0.05)
      if (contact === null && fighters.some((p, i) => p.hp < hp[i])) contact = (g.now - m.start) / 1000
    }
    const { winner, seconds } = g.db.league.history[0]
    const [left, right] = swap ? [b, a] : [a, b]
    return {
      uses,
      support,
      n: a.length,
      room: room.id,
      seed,
      swap,
      left,
      right,
      seats,
      winner,
      seconds,
      contact,
      timeout: g.now > m.end,
    }
  } finally {
    Math.random = original
  }
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [index = 0, workers = 1, cycles = 1] = process.argv.slice(2).map(Number)
  assert([index, workers, cycles].every(Number.isInteger) && index >= 0 && index < workers && cycles > 0)
  let job = 0
  for (let cycle = 0; cycle < cycles; cycle++)
    for (const n of formats) {
      const pool = teams(n)
      assert.equal(pool.length, { 1: 3, 2: 6, 4: 15 }[n])
      // Smaller rosters get more repetitions so each lineup is tested
      // against a similar number of opponents including itself.
      for (let round = 0; round < { 1: 6, 2: 3, 4: 1 }[n]; round++)
        for (const room of rooms)
          for (const [i, a] of pool.entries())
            for (const b of pool.slice(i)) {
              const id = job++
              if (id % workers !== index) continue
              const seed = (0x61e531 + Math.imul(0x9e3779b1, id)) >>> 0
              for (const swap of [false, true]) console.log(JSON.stringify(match(a, b, room, seed, swap)))
            }
    }
}
