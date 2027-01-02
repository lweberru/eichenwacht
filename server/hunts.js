import { huntingGrounds, fightingRadius } from '../client/huntingGrounds.js'
import { bosses } from '../client/finds.js'
import { offRoad } from './habitats.js'
import { randomUUID } from 'node:crypto'
import { species, depthAt } from '../client/depths.js'
import { clear, nearby, dist, safe, zone, portals } from '../client/world.js'
import { WorldQuakes, bossRecovering } from './worldboss.js'
import { strength } from './frontier.js'

// The truce covers the fixed hunting ground and an eight-metre retreat strip.
// Never use world.safe here: monsters must still be able to fight.
const huntRadius = 42
const truceRadius = huntRadius + 8
const contested = m => m.type === 'orcChief'
const minutes = (min, max) => Math.round((min + Math.random() * (max - min)) * 60000)
const coords = (m) => zone(m) + ' · X ' + Math.round(m.x) + ' / Z ' + Math.round(m.z)
function eliteStats(base, type, boss) {
  const stats = strength({ ...base, type }, { hunt: true })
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
    if (g.martial) this.quakes = new WorldQuakes()
    this.data = g.db.hunts ??= { roster: [] }
    this.data.roster = this.data.roster.filter((m) => {
      if (m.hp > 0 && m.until <= g.now) g.combatStats.finishHunt(m,'expired')
      return m.hp > 0 && m.until > g.now
    })
    for (const m of this.data.roster) {
      if (m.huntVersion >= 1) continue
      const stats = eliteStats(m.base, m.type, m.elite === 'boss')
      // Preserve current progress, location and lifetime of ongoing hunts.
      const hp = Math.max(1, Math.round(stats.max * Math.min(1, m.hp / m.max)))
      Object.assign(m, stats, { hp })
    }
    for (const m of this.data.roster) g.combatStats.startHunt(m,true)
    g.mobs.push(...this.data.roster)
  }
  get boss() {
    return this.data.roster.find((m) => m.elite === 'boss')
  }
  truce(p) {
    if (this.g.arena || p.room || p.trip) return false
    const m = this.boss
    const now = this.g.now
    if (m && m.hp > 0 && m.until > now && !contested(m) &&
        dist(p, m.base || m) <= truceRadius && !depthAt(p)) return true
    const grace = this.data.truce
    return !!(grace && grace.until > now && dist(p, grace) <= truceRadius && !depthAt(p))
  }
  announce(m, phase, send = (v) => this.g.broadcast(v)) {
    const message = {
      start: this.g.rules.pvp && contested(m)
        ? 'Grimmfaust ist erschienen! Vorsicht, PvP bleibt aktiv.'
        : 'Weltboss erschienen! Mehrere Teams empfohlen. Kein PvP im Revier.',
      join: this.g.rules.pvp && contested(m)
        ? 'Grimmfaust ist unterwegs! Vorsicht, PvP bleibt aktiv.'
        : 'Weltboss aktiv. Kein PvP im Revier.',
      victory: 'Der Weltboss ist gefallen!',
      expired: 'Der Weltboss hat sich zurückgezogen.',
    }[phase]
    send({
      worldMessage: { kind: 'boss', title: 'Weltboss · ' + m.title, area: coords(m), phase, message },
    })
  }
  snapshot(p) {
    const m = this.boss
    if (!m) return
    const { title, x, z, hp, max, until } = m
    const state = { title, pvp: !!this.g.rules.pvp && contested(m), x: Math.round(x), z: Math.round(z), hp, max, until }
    if (bossRecovering(m, this.g.now)) state.recovering = true
    const quake = this.quakes?.warningFor(m, p)
    if (quake) state.quake = quake
    return state
  }
  canHit(p, m, notify = false) {
    if (!m.elite) return true
    if (safe(p) || p.room || this.g.online.get(p.id)?.away) return false
    if (dist(p, m.base) > huntRadius) {
      if (notify) this.g.note(p, 'Zu weit vom Revier des Gegners entfernt.', 'bad')
      return false
    }
    return true
  }
  blocksPlot(h) {
    const m = this.boss
    return !!(m && m.hp > 0 && m.until > this.g.now && dist(h, m.base) < huntRadius + h.r)
  }
  startBoss(type) {
    if (typeof type !== 'string' || !Object.hasOwn(bosses, type)) return 'Unbekannter Weltboss.'
    if (this.boss) return 'Es ist bereits ein Weltboss aktiv.'
    if (!this.spawn('boss', Math.random, type)) return 'Kein freies Revier gefunden.'
    this.data.bossAt = this.g.now + minutes(180, 300)
  }
  spawn(role, random = Math.random, requested) {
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
    const chosen = boss ? requested ?? kinds[Math.floor(random() * kinds.length)] : null
    const host = { dragon: 'wyrm', golem: 'orcChief', drake: 'troll' }[chosen]
    if (!pool.length) return
    // Draw the habitat as before, then try the closest surveyed clearings once
    // each. A busy or built-up map must never fall back to an arbitrary slope.
    let sites
    if (boss) {
      const home = pool.filter(o => o.type === chosen || o.type === host)
      const area = home.length ? home : pool
      const anchor = area[Math.floor(random() * area.length)]
      sites = [...huntingGrounds].sort((a,b) => dist(a,anchor) - dist(b,anchor))
    }
    for (let i = 0; i < (boss ? sites.length : 80); i++) {
      const source = boss ? sites[i] : pool[Math.floor(random() * pool.length)]
      const a = random() * Math.PI * 2
      const base = boss ? { x: source.x, z: source.z } : { x: source.x + 7 * Math.cos(a), z: source.z + 7 * Math.sin(a) }
      if (
        safe(base) ||
        (boss && data.truce?.until > g.now && dist(base, data.truce) <= 2 * truceRadius) ||
        !offRoad(base, 10) ||
        (boss && (g.db.homes.some(h => dist(h, base) < huntRadius + h.r) ||
          g.events.blocks({ ...base, r: huntRadius }))) ||
        !clear(base, nearby(base, g.db.homes, boss ? fightingRadius : 6), boss ? fightingRadius : 1.25) ||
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
      g.combatStats.startHunt(m)
      data.roster.push(m)
      g.mobs.push(m)
      if (boss) this.announce(m, 'start')
      return m
    }
  }
  remove(m, phase) {
    this.g.combatStats.finishHunt(m,phase)
    this.g.mobs = this.g.mobs.filter((x) => x !== m)
    this.data.roster = this.data.roster.filter((x) => x !== m)
    if (m.elite === 'boss') {
      if (!contested(m) && (phase === 'victory' || m.until <= this.g.now)) {
        const { x, z } = m.base || m
        this.data.truce = { x, z, until: Math.min(this.g.now, m.until) + 15000 }
      }
      this.announce(m, phase)
    }
  }
  tick() {
    const { g, data } = this
    if (data.truce?.until <= g.now) delete data.truce
    for (const m of data.roster) if (m.until <= g.now) this.remove(m, 'expired')
    this.quakes?.tick(g, this.boss)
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
