import { completion } from './model.js'
import { farm, localObjects, objects, dist, clear, nearby, safe, towns } from '../client/world.js'
import { bank, biome } from '../client/land.js'

export const commandModel = (env, request = fetch) =>
  completion(env, request, { budget: 24, timeout: 6500, limit: 32, temperature: 0.45 })
const plans = ['sturm', 'zange', 'jagd']
export function orders(game, e) {
  const wave = e.wave,
    n = game.players.filter((p) => dist(p, e) < 45).length
  const previous = e.tactic
  const allowed = plans.filter((tactic) => tactic !== previous)
  const preferred = plans[(wave - 1 + (n >= 3 ? 1 : 0)) % plans.length]
  e.tactic = allowed.includes(preferred)
    ? preferred
    : plans[(plans.indexOf(preferred) + 1) % plans.length]
  e.source = 'local'
  if (!game.command) return
  // The model receives only aggregate game data. Never execute generated orders.
  const prompt = [
    {
      role: 'system',
      content:
        'Führe eine fiktive Gegnergruppe im Rollenspiel Eichenwacht. Wähle genau ein Wort: sturm (direkt auf das Ziel), zange (Verteidiger von zwei Seiten binden), jagd (Heiler und geschwächte Verteidiger priorisieren). Nach einer abgewehrten Welle wechsle die Taktik. Wähle aus den im Auftrag erlaubten Taktiken eine passende neue Antwort. Gib nur dieses Wort aus.',
    },
    {
      role: 'user',
      content: JSON.stringify({
        Ziel: e.kind === 'siege' ? 'Scheune beschädigen' : 'Hain entzünden',
        Welle: wave,
        Verteidiger: n,
        VorherigeTaktik: previous,
        Erlaubt: allowed,
        Wetter: game.weatherAt(e),
        Schutz: e.integrity,
      }),
    },
  ]
  Promise.resolve()
    .then(() => game.command(prompt))
    .then((answer) => {
      const tactic = typeof answer === 'string' ? answer.trim().toLowerCase() : ''
      if (
        game.events.data.active === e &&
        e.wave === wave &&
        e.arrival > game.now &&
        allowed.includes(tactic)
      ) {
        e.tactic = tactic
        e.source = 'model'
      }
    })
    .catch(() => {})
}

// Plan radial paths outwards once, then walk them in reverse at continuous speed.
// Samples leave room for the monster's body and for later house placement checks.
function path(game, target, angle, length) {
  const points = []
  const first = target.r + 1.15
  for (let r = first; r < length; r += 0.5) {
    const o = { x: target.x + Math.sin(angle) * r, z: target.z + Math.cos(angle) * r }
    if (safe(o) || !clear(o, nearby(o, game.db.homes), 0.46)) return
    points.push(o)
  }
  return points.reverse()
}
function approaches(g, goals) {
  const lanes = []
  for (const [i, t] of goals.entries()) {
    for (let k = 0; k < 72; k++) {
      const angle = (i * Math.PI) / 3 + (Math.ceil(k / 2) * (k % 2 ? 1 : -1) * Math.PI) / 36
      const route = path(g, t, angle, 32)
      if (
        !route ||
        lanes.some((l) => dist(l.route[0], route[0]) < 5) ||
        g.players.some((p) => dist(p, route[0]) < 20)
      )
        continue
      lanes.push({ id: t.id, route })
      break
    }
    if (lanes.length <= i) return
  }
  return lanes
}
export function objective(g, kind) {
  if (kind === 'siege') {
    const lanes = approaches(g, Array(6).fill(farm))
    if (lanes) return { x: farm.x, z: farm.z, integrity: 100, lanes }
    return
  }
  const available = (t) => t.type === 'tree' && !(g.spent[t.id] > g.now)
  const options = objects.filter(
    (o) =>
      available(o) &&
      Math.hypot(o.x, o.z) > 130 &&
      biome(o.x, o.z) === 'wood' &&
      bank(o.x, o.z) > 24 &&
      towns.every((t) => dist(o, t) > 60),
  )
  const start = Math.floor(Math.random() * options.length)
  for (let i = 0; i < Math.min(options.length, 80); i++) {
    const tree = options[(start + i) % options.length]
    const trees = localObjects(tree, 12).filter((o) => available(o) && dist(tree, o) < 12)
    if (trees.length < 6) continue
    const lanes = approaches(g, trees.slice(0, 6))
    if (lanes) return { x: tree.x, z: tree.z, integrity: 3, lanes }
  }
}
export function assaultPack(e, pack) {
  const surviving = e.lanes.filter((l) => !l.lost)
  return [...pack, ...Array(e.wave - 1).fill('orc')].map((type, i) => {
    const lane = surviving[(i + e.wave - 1) % surviving.length]
    const progress = i >= surviving.length ? 6 : 0
    return { type, lane: e.lanes.indexOf(lane), progress, slot: i, ...lane.route[progress] }
  })
}
export function attackObjective(controller, e, m) {
  const { game: g } = controller
  const lane = e.lanes[m.lane]
  if (m.progress < lane.route.length - 1) {
    m.progress++
    return
  }
  const target = objects[Number(lane.id.slice(1))]
  m.a = Math.atan2(target.x - m.x, target.z - m.z)
  if (lane.lost) return
  if (e.kind === 'siege') {
    // Stagger the first blows, including raiders saved with the old 25 s timer.
    const interval = 2500
    if (!m.raidAt || m.raidAt > g.now + interval) m.raidAt = g.now + m.slot * 350
    if (m.raidAt > g.now) return
    m.raidAt = g.now + interval
    // Share tenths of a percentage point so ten visible blows do the old damage.
    e.breach = (e.breach || 0) + (m.type === 'orcChief' ? 3 : 1)
    const damage = Math.floor(e.breach / 10)
    e.breach %= 10
    e.integrity = Math.max(0, e.integrity - damage)
    g.event(m, 'swing', farm, damage || undefined)
    if (damage) g.cry(m, 'attack')
    if (e.integrity <= 0) controller.finish('defeat')
    else if (!e.alarm && e.integrity <= 40) {
      e.alarm = true
      controller.announce('alarm')
    }
  } else if (!g.elements.blazes[target.id] && !(e.nextFire > g.now)) {
    e.nextFire = g.now + 110000
    if (g.elements.ignite(target, e.id)) {
      g.event(m, 'fire', target)
      controller.announce('blaze')
    }
  }
}
