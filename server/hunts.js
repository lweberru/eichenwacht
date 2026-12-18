import { bosses } from '../client/finds.js'
import { offRoad } from './habitats.js'
import { randomUUID } from 'node:crypto'
import { species, depthAt, sight } from '../client/depths.js'
import { clear, nearby, dist, safe, zone, portals } from '../client/world.js'
import { allied } from './teams.js'
import { strength } from './frontier.js'

const minutes = (min, max) => Math.round((min + Math.random() * (max - min)) * 60000)
const coords = (m) => zone(m) + ' · X ' + Math.round(m.x) + ' / Z ' + Math.round(m.z)
function eliteStats(base, type, boss) {
  const stats = strength({ ...base, type })
  return {
    level: stats.level,
    max: boss
      ? Math.min(26250, Math.max(16250, stats.max * 73))
      : Math.max(1450, Math.min(4725, Math.round(stats.max * 17.5))),
    strike: boss
      ? Math.min(90, Math.max(40, Math.round(stats.strike * 2.2)))
      : Math.max(18, Math.round(stats.strike * 1.7)),
    huntVersion: 1,
  }
}
export class Hunts {
  constructor(g) {
    this.g = g
    this.data = g.db.hunts ??= { roster: [] }
    this.data.roster = this.data.roster.filter((m) => m.hp > 0 && m.until > g.now)
    for (const m of this.data.roster) {
      if (m.huntVersion >= 1) continue
      const stats = eliteStats(m.base, m.type, m.elite === 'boss')
      // Preserve current progress, location and lifetime of ongoing hunts.
      const hp = Math.max(1, Math.round(stats.max * Math.min(1, m.hp / m.max)))
      Object.assign(m, stats, { hp })
    }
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
  spawn(role, random = Math.random) {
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
    // Three bosses only have ordinary relatives in dungeons or invasions.
    // Choose the boss independently of spawn density, then try suitable existing
    // high-danger territory before falling back to other valid boss habitat.
    const kinds = Object.keys(bosses)
    const chosen = boss ? kinds[Math.floor(random() * kinds.length)] : null
    const host = { dragon: 'wyrm', golem: 'orcChief', drake: 'troll' }[chosen]
    const home = boss ? pool.filter((o) => o.type === chosen || o.type === host) : []
    for (let i = 0; i < 80 && pool.length; i++) {
      const area = i < 40 && home.length ? home : pool
      const source = area[Math.floor(random() * area.length)]
      const a = random() * Math.PI * 2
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
      const type = chosen || source.type
      const stats = eliteStats(base, type, boss)
      const m = {
        ...base,
        base,
        type,
        id: randomUUID(),
        title: boss ? bosses[type] : species[type].name,
        elite: role,
        ...stats,
        hp: stats.max,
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
