// Pure fire offense, neutral basic staff hits and the normal support book.
// A second control removes healing spells, keeping shields, potions and regeneration.
import { readFileSync } from 'node:fs'
import { rooms } from '../../client/arenaRooms.js'
import { spellElement } from '../../client/affinity.js'
import { maxima } from '../../client/progression.js'
import { match } from '../leagueBalance.mjs'
import { canMeditate } from '../../server/fieldObservation.js'

for (const file of process.argv.slice(2)) {
  for (const line of readFileSync(file, 'utf8').trim().split('\n')) {
    const { n, room, seed, swap, left, right } = JSON.parse(line)
    if (n !== 1 || left === right || ![left, right].includes('M')) continue
    const [a, b] = swap ? [right, left] : [left, right]
    for (const variant of ['full', 'fire', 'fireNoHealing']) {
      let ticks = 0,
        low = 0,
        readyLow = 0,
        peak = 0,
        gained = 0,
        maxHP
      const result = match(a, b, rooms[room], seed, swap, ({ players, arena, end }) => {
        const both = [...players.values()].map((v) => v.fighter)
        const s = both.find((q) => q.p.weapon === 'magic'),
          p = s.p
        const enemy = both.find((q) => q !== s).p
        maxHP = maxima(enemy).hp
        if (variant !== 'full') {
          p.book = p.book.filter((k) => !spellElement[k] || spellElement[k] === 'fire')
          if (variant === 'fireNoHealing')
            p.book = p.book.filter((k) => !['lifeflow', 'heal', 'spring'].includes(k))
          for (let i = 0; i < 3; i++) (p.cooldowns ??= {})['maneuver' + i] = end
        }
        const update = arena.tick.bind(arena),
          handle = arena.handle.bind(arena)
        // Largest net HP drop within any interval of at most three seconds.
        const recent = []
        arena.tick = (dt, now) => {
          const active = p.hp > 0 && enemy.hp > 0
          if (active) {
            ticks++
            if (p.mp < 9) {
              low++
              if (canMeditate(arena, s)) readyLow++
            }
          }
          update(dt, now)
          if (!active) return
          while (recent.length && recent[0].now < now - 3000) recent.shift()
          while (recent.length && recent.at(-1).hp <= enemy.hp) recent.pop()
          recent.push({ now, hp: enemy.hp })
          peak = Math.max(peak, recent[0].hp - Math.max(0, enemy.hp))
        }
        arena.handle = (actor, cmd) => {
          const mp = p.mp
          handle(actor, cmd)
          if (actor === s && cmd.skill === 'meditation') gained += p.mp - mp
        }
      })
      console.log(JSON.stringify({ variant, ticks, low, readyLow, peak, maxHP, gained, ...result }))
    }
  }
}
