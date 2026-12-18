import { offRoad } from './habitats.js'
import { randomUUID } from 'node:crypto'
import { species, depthAt, sight } from '../client/depths.js'
import { clear, nearby, dist, safe, zone, portals } from '../client/world.js'
import { allied } from './teams.js'
import { strength } from './frontier.js'

const minutes = (min, max) => Math.round((min + Math.random() * (max - min)) * 60000)
const bosses = {
  dragon: 'Rauchnarbe',
  golem: 'Der Eisenschmied',
  troll: 'Der Torbrecher',
  wyrm: 'Nachtzahn',
  orcChief: 'Grimmfaust',
  drake: 'Frostklaue',
  bear: 'Graurücken',
  treant: 'Der Wurzelkönig',
}
const coords = (m) => zone(m) + ' · X ' + Math.round(m.x) + ' / Z ' + Math.round(m.z)
export class Hunts {
  constructor(g) {
    this.g = g
    this.data = g.db.hunts ??= { roster: [] }
    this.data.roster = this.data.roster.filter((m) => m.hp > 0 && m.until > g.now)
    g.mobs.push(...this.data.roster)
  }
  get boss() {
    return this.data.roster.find((m) => m.elite === 'boss')
  }
  announce(m, phase, send = (v) => this.g.broadcast(v)) {
    const message = {
      start: 'Ein Weltboss ist erschienen! Zieht als Team los.',
      join: 'Der Weltboss wartet. Mindestens zwei Teammitglieder.',
      victory: 'Der Weltboss ist gefallen!',
      expired: 'Der Weltboss hat sich zurückgezogen.',
    }[phase]
    send({
      worldMessage: { kind: 'boss', title: 'Weltboss · ' + m.title, area: coords(m), phase, message },
    })
  }
  snapshot() {
    const m = this.boss
    if (!m) return
    const { title, x, z, hp, max, until } = m
    return { title, x: Math.round(x), z: Math.round(z), hp, max, until }
  }
  canHit(p, m, notify = false) {
    if (!m.elite) return true
    if (safe(p) || p.room || this.g.online.get(p.id)?.away) return false
    if (dist(p, m.base) > 42) {
      if (notify) this.g.note(p, 'Zu weit vom Revier des Gegners entfernt.', 'bad')
      return false
    }
    if (m.elite !== 'boss') return true
    const allowed =
      p.team &&
      dist(m, p) <= 18 &&
      this.g.online.has(p.id) &&
      this.g.players.some(
        (q) =>
          q !== p &&
          allied(p, q) &&
          !safe(q) &&
          !this.g.online.get(q.id)?.away &&
          dist(m, q) <= 18 &&
          sight(q, m),
      )
    if (!allowed && notify)
      this.g.note(
        p,
        'Der Weltboss ist geschützt. Du und ein zweites aktives Teammitglied müsst bis auf 18 m heran.',
        'bad',
      )
    return !!allowed
  }
  spawn(role) {
    const { g, data } = this,
      boss = role === 'boss'
    if (boss ? this.boss : data.roster.filter((m) => m.elite === 'champion').length >= 3) return
    const pool = g.db.spawns.filter(
      (o) =>
        !depthAt(o) &&
        Math.hypot(o.x, o.z) > (boss ? 210 : 110) &&
        species[o.type].dmg &&
        (!boss || bosses[o.type]),
    )
    for (let i = 0; i < 80 && pool.length; i++) {
      const source = pool[Math.floor(Math.random() * pool.length)]
      const a = Math.random() * Math.PI * 2
      const base = { x: source.x + 7 * Math.cos(a), z: source.z + 7 * Math.sin(a) }
      if (
        safe(base) ||
        !offRoad(base, 10) ||
        !clear(base, nearby(base, g.db.homes), 1.25) ||
        portals.some((o) => dist(o, base) < 12) ||
        g.players.some((p) => dist(p, base) < 35) ||
        data.roster.some((o) => dist(o, base) < 60) ||
        g.mobs.some((o) => o.hp > 0 && dist(o, base) < 3)
      )
        continue
      const type = source.type
      const stats = strength({ ...base, type })
      const max = boss
        ? Math.min(10500, Math.max(6500, stats.max * 29))
        : Math.max(420, Math.min(1350, stats.max * 5))
      const strike = boss
        ? Math.min(80, Math.max(36, Math.round(stats.strike * 1.95)))
        : Math.max(16, Math.round(stats.strike * 1.5))
      const m = {
        ...base,
        base,
        type,
        id: randomUUID(),
        title: boss ? bosses[type] : species[type].name,
        elite: role,
        level: stats.level,
        hp: max,
        max,
        strike,
        a,
        until: g.now + (boss ? 45 : 32) * 60000,
      }
      data.roster.push(m)
      g.mobs.push(m)
      if (boss) this.announce(m, 'start')
      return m
    }
  }
  remove(m, phase) {
    this.g.mobs = this.g.mobs.filter((x) => x !== m)
    this.data.roster = this.data.roster.filter((x) => x !== m)
    if (m.elite === 'boss') this.announce(m, phase)
  }
  tick() {
    const { g, data } = this
    for (const m of data.roster) if (m.until <= g.now) this.remove(m, 'expired')
    if (!g.events.data.enabled || !g.db.spawns.length || ![...g.online.values()].some((s) => !s.away))
      return
    data.championAt ??= g.now + minutes(3, 6)
    data.bossAt ??= g.now + minutes(45, 90)
    if (g.now >= data.championAt) {
      this.spawn('champion')
      data.championAt = g.now + minutes(7, 12)
    }
    if (!this.boss && g.now >= data.bossAt) {
      data.bossAt = g.now + (this.spawn('boss') ? minutes(180, 300) : 60000)
    }
  }
}
