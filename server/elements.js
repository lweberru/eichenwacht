import { bindCrossings } from '../client/drawbridges.js'
import { clearShot } from '../client/cover.js'
import { fieldMagic, insideField } from '../client/elements.js'
import { recovery } from '../client/survival.js'
import { outside, swimming } from '../client/land.js'
import { stormSlot, strikeTime } from '../client/climate.js'
import { dist, localObjects, town } from '../client/world.js'
import { changeKarma } from './karma.js'

export class Elements {
  constructor(game) {
    this.game = game
    this.data = game.db.elements ??= { ice: [], blazes: {} }
  }
  get ice() {
    return bindCrossings(this.data.ice,this.game.bridges?.active)
  }
  get blazes() {
    return this.data.blazes
  }
  tick() {
    const { game: g } = this
    if (this.ice.length) this.data.ice = this.ice.filter((o) => o.until > g.now)
    for (const [id, b] of Object.entries(this.blazes)) {
      if (b.until > g.now) continue
      delete this.blazes[id]
      if (b.eventId) g.events.scorched(b)
    }
  }
  // Check only on every fourth strike, once per slot, near occupied storm
  // fronts. No per-tick tree search and no forest fires in unattended areas.
  lightning() {
    const g = this.game
    const turn = Math.floor(g.now / stormSlot)
    if (turn % 4 || turn === this.struck) return
    const age = g.now - strikeTime(turn)
    if (age < 0 || age > 400) return
    this.struck = turn
    const fires = []
    for (const {p,away,match} of g.online.values()) {
      if (away || match || p.automated || p.death || p.hp <= 0 || town(p)) continue
      const w = g.climate.at(p)
      if (w?.rain !== 2 || w.intensity < .5 || fires.some(b => dist(b,p)<36)) continue
      const dx = Math.sin(p.a), dz = Math.cos(p.a)
      let tree, best = Infinity
      for (const o of localObjects(p,26)) {
        if (o.type !== 'tree' || g.spent[o.id] > g.now || g.timber[o.id] || g.events.protects(o)) continue
        const d = dist(p,o)
        if (d < 8 || d > 26 || town(o)) continue
        const score = Math.abs(d-17) - .55*((o.x-p.x)*dx+(o.z-p.z)*dz)
        if (score >= best) continue
        const sky = g.climate.at(o)
        if (sky?.rain !== 2 || sky.intensity < .5) continue
        best = score
        tree = o
      }
      if (tree && this.ignite(tree, undefined, turn)) fires.push(tree)
      if (fires.length >= 32) break
    }
  }
  ignite(tree, eventId, strike) {
    const g = this.game
    if (tree.type !== 'tree' || g.spent[tree.id] > g.now) return false
    const { x, z, id } = tree
    const until = g.now + (strike != null ? 9000 : ['rain', 'storm'].includes(g.weatherAt(tree)) ? 25000 : 45000)
    this.blazes[id] = { id, x, z, until, eventId, strike }
    // A wet crown singes briefly. Keep the tree when the rain puts it out.
    g.spent[id] = strike != null ? until : until + recovery.tree
    return true
  }
  extinguish(p, tree) {
    const b = this.blazes[tree.id]
    if (!b || b.until <= this.game.now) return
    delete this.blazes[tree.id]
    delete this.game.spent[tree.id]
    if (b.eventId) {
      if (p.name) this.game.events.contribute(p, b)
      else if (this.game.events.data.active?.id === b.eventId)
        this.game.events.check(this.game.events.data.active)
    }
    this.game.note(p, 'Feuer gelöscht · Baum gerettet')
  }
  // A plan has no side effects until spellbook, range, resources and cooldown pass.
  plan(key, o, geometry) {
    const g = this.game
    if (
      !Object.hasOwn(fieldMagic, key) ||
      !o ||
      !Number.isFinite(o.x) ||
      !Number.isFinite(o.z) ||
      outside(o)
    )
      return
    const v = geometry || fieldMagic[key]
    const plants = localObjects(o, Math.hypot(v.r, v.width || 0) + 0.1).filter((t) =>
      insideField(o, t, v),
    )
    const herbs =
      v.duration && (v.wind || v.heat)
        ? plants.filter((t) => t.type === 'herb' && !(g.spent[t.id] > g.now) && !g.events.protects(t))
        : []
    const stripHerbs = () => {
      for (const t of herbs) g.spent[t.id] = g.now + recovery.herb
    }
    if (v.wind) return herbs.length ? stripHerbs : undefined
    const trees = plants.filter(
      (t) =>
        t.type === 'tree' &&
        (v.heat ? !(g.spent[t.id] > g.now) && !g.events.protects(t) : this.blazes[t.id]?.until > g.now),
    )
    const boats = (g.db.boats || []).filter(
      (b) =>
        insideField(o, b, v, 1.4) &&
        (v.heat ? g.boats.inUse(b) : b.fireUntil > g.now),
    )
    const freeze =
      !v.heat &&
      (swimming(o) ||
        (v.duration &&
          Array.from({ length: 16 }, (_, i) => (i * Math.PI) / 8).some((a) =>
            swimming({ x: o.x + v.r * Math.sin(a), z: o.z + v.r * Math.cos(a) }),
          )))
    const melt = v.heat
      ? this.ice.filter(
          (patch) => dist(patch, o) < patch.r || (v.duration && insideField(o, patch, v, patch.r)),
        )
      : []
    const overlap = freeze && this.ice.find((patch) => dist(patch, o) < 0.65)
    const canIce = freeze && (overlap || this.ice.length < 128)
    if (!herbs.length && !trees.length && !boats.length && !canIce && !melt.length) return
    return (p) => {
      if (v.heat) {
        stripHerbs()
        for (const tree of trees) this.ignite(tree)
        for (const boat of boats) g.boats.ignite(boat, p)
        if (trees.length) {
          g.note(p, trees.length === 1 ? 'Ein Baum brennt.' : 'Brennende Bäume · ' + trees.length)
          if (p?.name && !g.arena) changeKarma(g, p, -4, 'Waldbrand gelegt')
        }
        if (melt.length) {
          this.data.ice = this.ice.filter((q) => !melt.includes(q))
          g.note(p, 'Das Eis schmilzt.')
        }
      } else {
        for (const tree of trees) this.extinguish(p, tree)
        for (const boat of boats) g.boats.extinguish(p, boat, true)
        if (canIce) {
          const patch = { x: o.x, z: o.z, r: v.r, until: g.now + v.seconds * 1000 }
          if (overlap) {
            overlap.r = Math.max(patch.r, overlap.r)
            overlap.until = Math.max(patch.until, overlap.until)
          } else this.ice.push(patch)
          if (!overlap || !v.duration) g.note(p, 'Das Wasser trägt dich für ' + v.seconds + ' Sekunden.')
        }
      }
    }
  }
  target(p, key, point, spell) {
    if (
      !point ||
      !Number.isFinite(point.x) ||
      !Number.isFinite(point.z) ||
      dist(p, point) > spell.range ||
      !clearShot(this.game, p, point, true)
    )
      return
    return this.plan(key, point)
  }
}
