import { depthAt } from '../client/depths.js'
import { strength } from './frontier.js'

// Logical per-team / per-solo dungeon instances sharing the same static floor coordinates.
// Players in different instances never see each other, share mobs, loot, chests or hazards,
// while permanent character discoveries (exploration maps, seals, inscriptions, quests) stay intact.
export function samePlane(a, b) {
  if (!a || !b) return false
  const da = depthAt(a),
    db = depthAt(b)
  if (!da && !db) return true
  if (da !== db) return false
  return (a.instance || null) === (b.instance || null)
}

export class Instances {
  active = new Map()
  lastSweep = 0
  constructor(game) {
    this.g = game
  }
  keyFor(p) {
    return p.team ? 'team:' + p.team : 'solo:' + p.id
  }
  enter(p, floor) {
    if (!floor) return this.leave(p)
    const inst = this.keyFor(p)
    p.instance = inst
    this.ensure(inst, floor)
    return inst
  }
  leave(p) {
    delete p.instance
  }
  ensure(inst, floor) {
    if (!inst || !floor) return
    let entry = this.active.get(inst)
    if (!entry) {
      entry = { floors: new Set(), touchedAt: this.g.now }
      this.active.set(inst, entry)
    }
    entry.touchedAt = this.g.now
    if (entry.floors.has(floor.x)) return
    entry.floors.add(floor.x)
    for (const point of this.g.db.spawns) {
      if (depthAt(point) !== floor) continue
      const stats = strength(point)
      for (let i = 0; i < (point.count || 1); i++) {
        this.g.mobs.push({
          ...point,
          ...stats,
          id: 'inst:' + inst + ':' + point.id + (i ? '-' + i : ''),
          instance: inst,
          base: point,
          hp: stats.max,
          a: 0,
        })
      }
    }
  }
  restore() {
    for (const p of Object.values(this.g.db.players)) {
      const floor = depthAt(p)
      if (floor && p.instance) this.ensure(p.instance, floor)
      else if (!floor && p.instance) delete p.instance
    }
  }
  spentKey(p, o) {
    return depthAt(o) && p?.instance ? o.id + '@' + p.instance : o.id
  }
  isSpent(p, o, now = this.g.now) {
    return this.g.spent[this.spentKey(p, o)] > now
  }
  markSpent(p, o, until) {
    this.g.spent[this.spentKey(p, o)] = until
  }
  visibleSpent(p, now = this.g.now) {
    const out = []
    const suffix = p?.instance ? '@' + p.instance : null
    for (const [k, until] of Object.entries(this.g.spent)) {
      if (until <= now) continue
      const at = k.indexOf('@')
      if (at < 0) {
        if (!suffix) out.push(k)
      } else if (suffix && k.endsWith(suffix)) {
        out.push(k.slice(0, at))
      }
    }
    return out
  }
  tick() {
    const now = this.g.now
    if (now - this.lastSweep < 5000) return
    this.lastSweep = now
    const occupied = new Set()
    for (const p of this.g.players) if (depthAt(p) && p.instance) occupied.add(p.instance)
    for (const [inst, entry] of this.active) {
      if (occupied.has(inst)) {
        entry.touchedAt = now
        continue
      }
      if (now - entry.touchedAt < 300000) continue
      this.g.mobs = this.g.mobs.filter((m) => m.instance !== inst)
      this.g.db.loot = this.g.db.loot.filter((o) => o.instance !== inst)
      const suffix = '@' + inst
      for (const k of Object.keys(this.g.spent)) if (k.endsWith(suffix)) delete this.g.spent[k]
      this.active.delete(inst)
    }
  }
}
