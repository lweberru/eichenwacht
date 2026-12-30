// Local league only. One process watches one JSON file between mirrored pairs.
// No admin endpoint, calls to production or changes to shared game constants.
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { setTimeout as wait } from 'node:timers/promises'
import { spellWindup, duelSelfStream } from '../../client/combat.js'
import { duelDamageFactors, arts } from '../../client/martial.js'
import { rooms } from '../../client/arenaRooms.js'
import { match, teams } from '../leagueBalance.mjs'

const defaults = {
  windup: spellWindup,
  damage: duelDamageFactors,
  selfStream: duelSelfStream,
  aim: arts.F12.windup,
  recovery: 350,
  interrupt: 350,
}
function checked(input, base, path = '') {
  if (!input || typeof input !== 'object' || Array.isArray(input)) throw new Error('Invalid settings ' + path)
  const copy = { ...base }
  for (const [key, value] of Object.entries(input)) {
    if (!Object.hasOwn(base, key)) throw new Error('Unknown setting ' + path + key)
    if (typeof base[key] === 'object') copy[key] = checked(value, base[key], key + '.')
    else {
      if (path === 'windup.' && key === 'heal' && !(value >= 500 && value <= 1000))
        throw new Error('heal must be between 500 and 1000 ms')
      if (path === 'windup.' && ['spring', 'chorus'].includes(key) && value <= 1000)
        throw new Error('Group heals must take longer than single heals')
      if (key === 'selfStream') {
        if (!Number.isFinite(value) || value < 0.5 || value > 1) throw new Error('Out of range ' + key)
        copy[key] = value
        continue
      }
      const [min, max] =
        path === 'damage.'
          ? [0.5, 1.5]
          : key === 'aim'
            ? [800, 5000]
            : path === 'windup.'
              ? [100, 4000]
              : [100, 2000]
      if (
        !Number.isFinite(value) ||
        value < min ||
        value > max ||
        (path !== 'damage.' && !Number.isInteger(value))
      )
        throw new Error('Out of range ' + path + key)
      copy[key] = value
    }
  }
  return Object.freeze(copy)
}
export function readTuning(file) {
  return checked(JSON.parse(readFileSync(file, 'utf8')), defaults)
}
function lineups(size) {
  const pool = teams(size)
  return pool.flatMap((a, i) => pool.slice(i + 1).map((b) => [a, b]))
}
export function* pairs(file, index, workers, rounds, all = false, tuning) {
  let job = 0,
    problem
  const opponents = (all ? [1, 2, 4] : [1]).flatMap(lineups)
  for (let i = 0; i < rounds; i++)
    for (const room of rooms)
      for (const [a, b] of opponents) {
        const seed = (0x4c0f17 + Math.imul(0x9e3779b1, job++)) >>> 0
        if ((job - 1) % workers !== index) continue
        try {
          tuning = readTuning(file)
          problem = null
        } catch (e) {
          if (!tuning) throw e
          if (problem !== e.message) console.error('Keeping previous settings:', e.message)
          problem = e.message
        }
        for (const swap of [false, true])
          yield {
            tuning,
            ...match(a, b, room, seed, swap, ({ arena }) => {
              arena.duelTuning = tuning
            }),
          }
      }
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2)
  const watch = args.includes('--watch'),
    all = args.includes('--all')
  const [file, index = 0, workers = 1, rounds = all ? 1 : 12] = args.filter(
    (a) => !['--watch', '--all'].includes(a),
  )
  if (!file) console.log(JSON.stringify(defaults, null, 2))
  else {
    if (
      ![index, workers, rounds].every((v) => Number.isSafeInteger(+v)) ||
      +index < 0 ||
      +index >= +workers ||
      +rounds < 1
    )
      throw new Error('Expected file, worker index, worker count, cycles')
    let last, problem
    do {
      let current
      try {
        current = readTuning(file)
        problem = null
      } catch (e) {
        if (!watch) throw e
        if (problem !== e.message) console.error('Waiting for valid settings:', e.message)
        problem = e.message
      }
      if (current && JSON.stringify(current) !== last) {
        last = JSON.stringify(current)
        // If the file changes during a pass, rerun a complete pass with
        // fixed seeds after the change. Every row includes its own rules.
        let mixed = false
        for (const row of pairs(file, +index, +workers, +rounds, all, current)) {
          if (JSON.stringify(row.tuning) !== last) mixed = true
          console.log(JSON.stringify(row))
        }
        if (mixed) last = undefined
      }
      if (watch) await wait(1000)
    } while (watch)
  }
}
