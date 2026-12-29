// Imported exclusively in the isolated rollout workers. No loader in server builds.
import { registerHooks } from 'node:module'
import { readFileSync, writeFileSync } from 'node:fs'
import { chaseMove as original } from '../../server/chase.js'
import { clearShot } from '../../client/cover.js'
import { memory } from './memory.mjs'
export { lostTarget, returning, rememberStep } from '../../server/chase.js'

const game = new URL('../../server/game.js', import.meta.url).href
let loaded = false
registerHooks({
  resolve(specifier, context, next) {
    if (context.parentURL === game && specifier === './chase.js') {
      loaded = true
      return { url: import.meta.url, shortCircuit: true }
    }
    return next(specifier, context)
  },
})
const folder = process.argv[2],
  part = process.argv[3]
const model = JSON.parse(readFileSync(folder + '/memory.json'))
const paths = new WeakMap(),
  traces = []
let world,
  trained,
  adjustments = 0
export function prepare(g, useModel) {
  world = g
  trained = useModel
}
export function finish() {
  if (!loaded || !adjustments || !traces.length) throw Error('Gegenspieler fehlt')
  writeFileSync(folder + '/motion-' + part, Float32Array.from(traces))
  console.log('Sparring', part, adjustments, traces.length / 6)
}
export function chaseMove(m, q, d, now) {
  const base = original(m, q, d, now)
  if (!world || !q || !['wolf', 'bear', 'orc'].includes(m.type) || !clearShot(world, m, q)) {
    paths.delete(m)
    return base
  }
  let state = paths.get(m)
  if (!state || q !== state.target || now - state.seen > 200) {
    state = { target: q, block: [], predict: memory(model) }
    paths.set(m, state)
  }
  state.seen = now
  if (!state.last || now - state.last >= 300) {
    const path = state.block
    state.last = now
    path.push({ x: q.x, z: q.z })
    if (path.length > 5) path.shift()
    const delta = (i, j) => [path[i].x - path[j].x, path[i].z - path[j].z]
    const inputs = (i) => [...delta(i, i - 1), ...delta(i - 1, i - 2)].map((v) => v / 2)
    if (path.length === 5 && traces.length < 60000) traces.push(...inputs(2), ...delta(4, 2))
    if (trained && path.length >= 3) state.shift = state.predict(inputs(path.length - 1))
  }
  if (!state.shift || d <= 1.52 || base.dest !== q) return base
  adjustments++
  const lead = Math.min(1, (d - 1.52) / (base.speed * 0.6), 3 / (Math.hypot(...state.shift) || 1))
  return { ...base, dest: { x: q.x + lead * state.shift[0], z: q.z + lead * state.shift[1] } }
}
