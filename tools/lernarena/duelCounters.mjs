// Measure accepted starts separately from releases and confirmed damage.
// Optional --settings=file.json replays the same league seeds with other timings.
import { readFileSync } from 'node:fs'
import { rooms } from '../../client/arenaRooms.js'
import { weapons } from '../../client/progression.js'
import { dist } from '../../client/world.js'
import { match } from '../leagueBalance.mjs'
import { readTuning } from './duelTuning.mjs'
const args = process.argv.slice(2)
const settings = args.find((arg) => arg.startsWith('--settings='))
const tuning = settings && readTuning(settings.slice('--settings='.length))
for (const file of args.filter((a) => !a.startsWith('--'))) {
  for (const line of readFileSync(file, 'utf8').trim().split('\n')) {
    const { n, room, seed, swap, left, right } = JSON.parse(line)
    if (n !== 1 || left === right || (tuning && ![left, right].includes('M'))) continue
    const [a, b] = swap ? [right, left] : [left, right]
    const metrics = {
      ticks: 0,
      near: 0,
      stuns: 0,
      ambush: 0,
      arrows: 0,
      hits: 0,
      damage: 0,
      healed: 0,
      interrupted: 0,
    }
    const result = match(a, b, rooms[room], seed, swap, ({ players, arena }) => {
      if (tuning) arena.duelTuning = tuning
      const both = [...players.values()].map((v) => v.fighter.p)
      const knight = both.find((p) => p.weapon === 'blade')
      const handle = arena.handle.bind(arena),
        tick = arena.tick.bind(arena)
      const launch = arena.projectiles.launch.bind(arena.projectiles)
      let lastCharge = -Infinity
      arena.handle = (s, cmd) => {
        const before = s.next,
          art = s.art
        handle(s, cmd)
        if (!(s.next > before || s.art !== art)) return
        if (cmd.art === 'N03') lastCharge = arena.now
        if (['N10', 'N22'].includes(cmd.art) && arena.now - lastCharge <= 3000) {
          metrics.stuns++
          lastCharge = -Infinity
        }
        if (cmd.art === 'F12' && s.art?.combo.F19) metrics.ambush++
      }
      arena.projectiles.launch = (source, fx, target, motion, apply, ...rest) => {
        if (motion?.art !== 'F12') return launch(source, fx, target, motion, apply, ...rest)
        metrics.arrows++
        return launch(source, fx, target, motion, (q) => {
          const before = q.hp
          apply(q)
          if (before > q.hp) {
            metrics.hits++
            metrics.damage += before - Math.max(0, q.hp)
          }
        })
      }
      const cast = arena.cast.bind(arena)
      const receive = arena.receive.bind(arena)
      arena.cast = (...args) => {
        const healed = cast(...args)
        if (args[1] === 'heal' && args[6] && healed) metrics.healed++
        return healed
      }
      arena.receive = (p, ...args) => {
        const s = arena.online.get(p.id)
        const healing = s?.art?.id === 'heal'
        const result = receive(p, ...args)
        if (healing && !s.art) metrics.interrupted++
        return result
      }
      arena.tick = (dt, now) => {
        if (knight && both.every((p) => p.hp > 0)) {
          metrics.ticks++
          if (dist(...both) <= weapons.blade.range) metrics.near++
        }
        tick(dt, now)
      }
    })
    console.log(JSON.stringify({ tuning, ...metrics, ...result }))
  }
}
