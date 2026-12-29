// Isolated movement drill. No attacks or modifications to the live pursuit code.
import { memory } from './memory.mjs'
import fs from 'node:fs'
import { move, nearby, random, dist } from '../../client/world.js'
import { clearShot } from '../../client/cover.js'
import { pursue } from '../../server/pursuit.js'
import { chaseMove } from '../../server/chase.js'

const [, , phase, dir] = process.argv
const series = Number(process.env.BATTLE_SERIES)
if (!Number.isInteger(series) || series < 1 || series > 4000) throw Error('Serie fehlt')
const delta = (a, b) => [a.x - b.x, a.z - b.z]
const observe = (path, t) =>
  [...delta(path[t], path[t - 6]), ...delta(path[t - 6], path[t - 12])].map((v) => v / 2)
function pathFor(id) {
  const rng = random(Math.imul(id + series * 1000032, 0x9e3779b1))
  const p = { x: -67, z: 162 }
  const angle = rng() * Math.PI * 2
  const m = { x: p.x + Math.sin(angle) * (4 + rng() * 6), z: p.z + Math.cos(angle) * (4 + rng() * 6) }
  let heading = rng() * Math.PI * 2,
    turn = 0
  const speed = 2.3 + 3 * rng(),
    path = [{ ...p }]
  for (let i = 1; i <= 160; i++) {
    if (i === 1 || rng() < 0.054) turn = (rng() - 0.5) * 0.24
    if (rng() < 0.024) heading += Math.PI * (rng() - 0.5) * 2
    heading += turn
    move(p, Math.sin(heading) * speed * 0.05, Math.cos(heading) * speed * 0.05, nearby(p), [])
    path.push({ ...p })
  }
  return { m, path }
}
if (phase === 'samples') {
  const rows = []
  for (let i = 0; i < 1000; i++) {
    const { path } = pathFor(i)
    for (let t = 12; t + 12 <= 160; t += 6) rows.push(...observe(path, t), ...delta(path[t + 12], path[t]))
  }
  fs.writeFileSync(dir + '/paths', Float32Array.from(rows))
} else if (phase === 'evaluate' || phase === 'memory') {
  const gru = phase === 'memory' ? JSON.parse(fs.readFileSync(dir + '/memory.json')) : null
  if (gru) {
    const check = JSON.parse(fs.readFileSync(dir + '/check.json'))
    const prediction = check.inputs.map(memory(gru)).at(-1)
    if (!prediction.every((v, i) => Math.abs(v - check.output[i]) < 1e-4)) throw Error('GRU-Abweichung')
  }
  const [a, b, c, d] = gru || JSON.parse(fs.readFileSync(dir + '/hunt.json'))
  const layer = (x, w, bias) => w.map((row, i) => row.reduce((s, v, j) => s + v * x[j], bias[i]))
  const predict = (x) => layer(layer(x, a, b).map(Math.tanh), c, d)
  const evaluate = {}
  for (const type of ['wolf', 'bear', 'orc']) {
    for (const net of [false, true]) {
      let won = 0
      for (let i = 0; i < 300; i++) {
        const { m, path } = pathFor(960000 + i)
        Object.assign(m, { type, chase: { trail: [], seen: { ...path[0], at: 0 }, pressureUntil: 0 } })
        const g = { mobs: [m], db: { homes: [] }, now: 0 }
        const next = gru ? memory(gru) : predict
        let shift = [0, 0]
        for (let t = 0; t <= 160; t++) {
          const q = path[t],
            gap = dist(m, q)
          g.now = t * 50
          if (!clearShot(g, m, q)) break
          if (gap <= 1.52) {
            won++
            break
          }
          if (t === 160) break
          const { speed, dest } = chaseMove(m, q, gap, g.now)
          if (net && t >= 12 && !(t % 6)) shift = next(observe(path, t))
          const lead = Math.min(1, (gap - 1.52) / (speed * 0.6), 3 / (Math.hypot(...shift) || 1))
          const aim = net ? { x: q.x + shift[0] * lead, z: q.z + shift[1] * lead } : dest
          pursue(g, m, aim, q, speed * 0.05)
        }
      }
      evaluate[(net ? 'net-' : 'teacher-') + type] = { n: 300, won, deaths: 0 }
    }
  }
  console.log(evaluate)
  if (gru) {
    const total = (name) =>
      ['wolf', 'bear', 'orc'].reduce((n, type) => n + evaluate[name + '-' + type].won, 0)
    if (series !== 8 || total('teacher') !== 696) throw Error('Veränderte Kontrollstrecke')
    fs.writeFileSync(dir + '/chase.json', JSON.stringify({ won: total('net'), evaluate }))
  } else fs.writeFileSync(dir + '/results.json', JSON.stringify({ simulate: {}, evaluate }))
} else throw Error('Phase')
