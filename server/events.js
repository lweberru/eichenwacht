import { startingRadius } from '../client/frontier.js'
import { randomUUID } from 'node:crypto'
import { events } from '../client/events.js'
import { species } from '../client/depths.js'
import { trails } from '../client/land.js'
import { clear, nearby, dist, portals, towns, zone } from '../client/world.js'

const seconds = (low, high) => 1000 * (low + Math.floor(Math.random() * (high - low + 1)))
const pick = (items) => items[Math.floor(Math.random() * items.length)]
const spacing = 7 // Route samples, at most half a metre apart.

// Choose a stretch of road that is free of houses, water and protected areas.
// A new patrol never appears within striking distance of a player.
function road(game, combat) {
  const paths = [...trails],
    players = game.players
  while (paths.length) {
    const [line] = paths.splice(Math.floor(Math.random() * paths.length), 1)
    const points = Math.random() < 0.5 ? line : [...line].reverse()
    let route = []
    for (let i = 1; i < points.length; i++) {
      const [x, z] = points[i - 1],
        dx = points[i][0] - x,
        dz = points[i][1] - z
      const n = Math.ceil(Math.hypot(dx, dz) * 2)
      for (let j = 1; j <= n; j++) {
        const p = { x: x + (dx * j) / n, z: z + (dz * j) / n }
        if (
          (combat && Math.hypot(p.x, p.z) < startingRadius + 18) ||
          towns.some((t) => dist(t, p) < t.r + 4) ||
          portals.some((o) => dist(o, p) < 5) ||
          (route.length < 5 * spacing && players.some((q) => dist(q, p) < 20)) ||
          !clear(p, nearby(p, game.db.homes), 0.65)
        ) {
          if (route.length >= 160) return route
          route = []
        } else {
          route.push(p)
          if (route.length === 320) return route
        }
      }
    }
    if (route.length >= 160) return route
  }
}

export class WorldEvents {
  constructor(game) {
    this.game = game
    this.data = game.db.events ??= { nextAt: 0, enabled: true }
    const e = this.data.active
    if (e) {
      if (e.expires <= game.now) this.finish('expired')
      else game.mobs.push(...e.members)
    }
  }

  targets(e) {
    return e.members.length
      ? e.members.filter((m) => m.hp > 0)
      : this.game.db.loot.filter((b) => b.eventId === e.id)
  }

  snapshot() {
    const e = this.data.active
    if (!e) return null
    const points = this.targets(e).map(({ x, z }) => ({
      x: Math.round(x * 10) / 10,
      z: Math.round(z * 10) / 10,
    }))
    return { id: e.id, kind: e.kind, expires: e.expires, total: e.total, points }
  }

  announce(phase, send = (m) => this.game.broadcast(m)) {
    const e = this.data.active,
      info = events[e.kind]
    const message = {
      start: info.call,
      join: 'Bereits im Gange. ' + info.goal,
      warning: 'Noch eine Minute! ' + info.goal,
      victory: info.success,
      expired: 'Die Zeit ist abgelaufen.',
      stopped: 'Die Weltverwaltung hat das Ereignis beendet.',
    }[phase]
    const area = zone(this.targets(e)[0] || e)
    send({ worldMessage: { phase, kind: e.kind, area, message } })
  }

  start(kind) {
    const game = this.game
    if (this.data.active) return 'Es läuft bereits ein Weltereignis.'
    if (typeof kind !== 'string' || !Object.hasOwn(events, kind)) return 'Unbekanntes Weltereignis.'
    const route = road(game, events[kind].pack)
    if (!route) return 'Keine freie Straße gefunden.'
    const { pack, count } = events[kind]
    const e = (this.data.active = {
      id: randomUUID(),
      kind,
      expires: game.now + 600000,
      total: pack?.length || count,
      ...route[0],
      participants: [],
      members: [],
    })
    if (pack) {
      Object.assign(e, { route, index: 0, step: 1 })
      e.members = pack.map((type, i) => {
        const slot = (pack.length - 1 - i) * spacing,
          hp = species[type].hp
        return {
          id: randomUUID(),
          eventId: e.id,
          slot,
          type,
          hp,
          max: hp,
          a: 0,
          ...route[slot],
          track: [],
        }
      })
      game.mobs.push(...e.members)
    } else {
      for (let i = 0; i < count; i++)
        game.db.loot.push({
          ...route[Math.round((i * (route.length - 1)) / (count - 1))],
          type: 'loot',
          eventId: e.id,
          id: randomUUID(),
          name: 'Sternensplitter',
          bag: { shard: 2 },
          until: e.expires,
        })
    }
    this.announce('start')
  }

  contribute(p, o) {
    const e = this.data.active
    if (!e || o.eventId !== e.id) return
    if (!e.participants.includes(p.id)) e.participants.push(p.id)
    if (!this.targets(e).length) this.finish('victory')
  }

  finish(phase) {
    const { game, data } = this,
      e = data.active
    if (!e) return
    this.announce(phase)
    if (phase === 'victory') {
      const { gold } = events[e.kind]
      for (const p of Object.values(game.db.players)) {
        if (!e.participants.includes(p.id)) continue
        p.bag.gold = (p.bag.gold || 0) + gold
        p.bag.rune = (p.bag.rune || 0) + 1
        game.note(p, 'Weltereignis · +' + gold + ' Gold und eine Reiserune')
      }
    }
    game.mobs = game.mobs.filter((m) => m.eventId !== e.id)
    game.db.loot = game.db.loot.filter((b) => b.eventId !== e.id)
    data.lastKind = e.kind
    delete data.active
    data.nextAt = game.now + seconds(480, 900)
  }

  tick() {
    const { data, game } = this,
      e = data.active
    if (!e) {
      if (!data.enabled || !game.online.size) return
      if (!data.nextAt) data.nextAt = game.now + seconds(90, 150)
      if (game.now >= data.nextAt) {
        const choices = Object.keys(events).filter((k) => k !== data.lastKind)
        if (this.start(pick(choices))) data.nextAt = game.now + 60000
      }
      return
    }
    if (game.now >= e.expires) return this.finish('expired')
    if (!e.warned && e.expires - game.now <= 60000) {
      e.warned = true
      this.announce('warning')
    }
    if (!e.route) return
    // Keep the formation together, including while one member is fighting.
    if (
      e.members.every(
        (m) => m.hp <= 0 || (!m.track.length && !m.target && dist(m, this.post(m)) < 0.001),
      )
    ) {
      if (e.index === 0) e.step = 1
      if (e.index + e.members[0].slot === e.route.length - 1) e.step = -1
      e.index += e.step
      Object.assign(e, e.route[e.index])
    }
  }

  post(m) {
    const e = this.data.active
    return e.route[e.index + m.slot]
  }

  inRange(m, q) {
    // Limit both pursuit distance and the size of the saved trail.
    if (m.track.length >= 160) m.returning = true
    return !m.returning && dist(q, this.post(m)) <= 16
  }

  blocks(h) {
    const e = this.data.active
    const touches = (p) => dist(h, p) < h.r + 0.7
    return (
      e?.route && (e.route.some(touches) || e.members.some((m) => touches(m) || m.track.some(touches)))
    )
  }

  // Retrace actual chase steps to avoid getting stuck behind trees on the return trip.
  march(m, dt) {
    const back = m.track.at(-1),
      to = back || this.post(m),
      d = dist(m, to)
    const step = (back ? 3.5 : 1.75) * dt * (m.slow > this.game.now ? 0.45 : 1)
    if (d > 0) m.a = Math.atan2(to.x - m.x, to.z - m.z)
    if (d <= step) {
      m.x = to.x
      m.z = to.z
      if (back) m.track.pop()
      if (!m.track.length) m.returning = false
    } else {
      m.x += Math.sin(m.a) * step
      m.z += Math.cos(m.a) * step
    }
  }
}
