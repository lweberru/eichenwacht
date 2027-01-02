import { fireContact } from './masteryEffects.js'
import { zone } from '../client/spellBalance.js'
import { fits } from '../client/arenaRooms.js'
import { clearShot } from '../client/cover.js'
import { attackFactor, frostSlow } from './runeCombat.js'
import { zonesOfMagic, insideField, footprint, maxIceCuts } from '../client/elements.js'
import { species, sight, depthAt, floorAt } from '../client/depths.js'
import { outside, swimming } from '../client/land.js'
import { dist, safe, nearby, move } from '../client/world.js'
import { angry, spareAnimal } from './taming.js'
import { arts } from '../client/martial.js'
import { allied } from './teams.js'
import { train, maxima } from '../client/progression.js'
import { fieldDamage } from '../client/vitals.js'
import { spellElement, elementMultiplier, applyElementStatus } from '../client/affinity.js'
import { fieldPvp } from '../client/pvpMagic.js'
import { freePoint } from './combat.js'
import { samePlane } from './instances.js'

// Only the field geometry goes over the wire. Attribution, rolls, targets
// and expiry live on the server and never depend on the viewer's frame rate.
export class Fields {
  active = []
  constructor(game) {
    this.g = game
  }
  ahead(p, heading, range, wall = false) {
    return freePoint(this.g, p, heading, Math.min(range, wall ? 3.2 : 3.8))
  }
  prepare(p, key, range, point, foe, heading, def = zone(p,key,this.g.rules?.spellBalance)) {
    const target =
      point === undefined
        ? foe || this.ahead(p, heading, range, def.width)
        : point
    if (
      !target ||
      !Number.isFinite(target.x) ||
      !Number.isFinite(target.z) ||
      p.room ||
      dist(p, target) > range + 1e-6
    )
      return
    const { x, z } = target,
      d = depthAt(p)
    const invalid=this.g.leagueRoom ? !fits(this.g.leagueRoom,target,0) :
      d ? !floorAt(d,x,z) : outside({x,z})
    if (invalid || !clearShot(this.g, p, { x, z }, true)) return
    const a = dist(p, target) > 0.01 ? Math.atan2(x - p.x, z - p.z) : p.a || 0
    const area = {
      key,
      x,
      z,
      a,
      instance: p.instance || null,
      start: this.g.now,
      r: def.r, width: def.width, grow: def.grow,
      until: this.g.now + def.duration * 1000,
    }
    return () => {
      const maxActive = zonesOfMagic[key].limit
      if (maxActive) {
        const mine = this.active.filter((f) => f.owner === p && f.area.key === key && !f.area.rune && !f.area.blast)
        while (mine.length >= maxActive) {
          const oldest = mine.shift()
          const idx = this.active.indexOf(oldest)
          if (idx >= 0) this.active.splice(idx, 1)
        }
      }
      // Target selection is complete. A free field keeps its original position.
      const duel = foe?.name ? foe.id : !foe && point === undefined ? this.g.aggressor(p, range)?.id : null
      const instance = { area, def, opening: def.grow ? new Set() : null, owner: p, duel, next: area.start }
      this.active.push(instance)
      this.g.event(p, key, { x, z })
      if (!def.trigger) this.pulse(instance)
    }
  }
  // The rune borrows the ice surface only. It cannot deal spell damage,
  // count towards a caster's field limit or be shattered for extra hits.
  winter(owner, m) {
    const area={key:'frostfield',r:3.6,rune:true,x:m.x,z:m.z,instance:owner.instance||null,a:0,start:this.g.now,until:this.g.now+3000}
    const field={area,owner,next:this.g.now}
    this.active.push(field)
    this.chill(field)
    this.g.event(owner,'frostfield',area)
  }
  chill(f){
    const g=this.g
    f.next=g.now+400
    for(const m of g.mobs){
      if(m.hp>0 && !m.pet && !m.elite && !species[m.type]?.dungeonBoss && species[m.type]?.dmg &&
        !spareAnimal(m, f.owner, g.now) && !safe(m) && samePlane(f.area,m) && insideField(f.area,m) && clearShot(this.g, f.area,m) &&
        !(m.willUntil>g.now) && g.hunts.canHit(f.owner,m))
        m.slow=Math.max(m.slow||0,Math.min(f.area.until,g.now+550))
    }
  }
  iceOverlap(p) {
    const g = this.g, r = arts.N22.radius
    return this.active.filter(({ area, owner }) => {
      if (area.rune || area.key !== 'frostfield' || area.until <= g.now || area.start > g.now ||
          area.cuts?.length >= maxIceCuts || owner === p || !allied(p, owner) ||
          !samePlane(p, area) || !samePlane(owner, area) || !clearShot(this.g, p, area) ||
          dist(p, area) >= r + (footprint(area,g.now).r ?? zonesOfMagic.frostfield.r)) return false
      const caster = g.online.get(owner.id)
      return caster?.p === owner && !caster.away && !caster.match && !owner.death && !owner.trip &&
        !owner.jail && !owner.room && dist(owner, area) <= 42 &&
        !area.cuts?.some(c => dist(c, p) + r <= c.r || dist(c, area) + (area.r ?? zonesOfMagic.frostfield.r) <= c.r)
    })
  }
  shatter(p, targets, normal, spent) {
    const g = this.g, r = arts.N22.radius
    const ice = this.iceOverlap(p)
    if (!ice.length) return
    // Resolve only the validated N22 target list. Multiple overlapping fields
    // break together but never multiply a hit or opt a bystander into PvP.
    for (const m of new Set(targets)) {
      if (m.hp <= 0 || dist(m, p) > r || safe(m) || !samePlane(p, m) || !clearShot(this.g, p, m)) continue
      if (!ice.some(f => insideField(footprint(f.area,g.now), m) && clearShot(this.g, f.area, m) && (m.name
        ? (g.arena || f.duel === m.id) && g.canPvP(f.owner, m, true) && g.canPvP(p, m, true)
        : g.hunts.canHit(f.owner, m)))) continue
      let damage = Math.round(normal * 0.8)
      if (m.name) {
        const hp = maxima(m).hp
        damage = Math.min(damage, Math.floor(hp * 0.05), Math.floor(hp * 0.35) - (spent.get(m) || 0))
      }
      if (damage <= 0) continue
      const before = m.hp
      g.hit(p, m, damage, false, false, !!m.name)
      if (m.hp < before) g.event(p, 'impact', m, Math.min(before, before - m.hp))
    }
    for (const { area } of ice) (area.cuts ??= []).push({ x: p.x, z: p.z, r, at: g.now })
  }
  visible(p, range) {
    return this.active
      .filter(({ area }) => samePlane(p, area) && dist(p, area) < range + (area.r || 5) && sight(p, area))
      .map(({ area: { instance, ...v } }) => v)
  }
  tick() {
    const g = this.g
    this.active = this.active.filter((f) => {
      const { area: o, owner: p } = f
      const s = g.online.get(p.id)
      if (
        !s ||
        s.away ||
        s.match ||
        s.p !== p ||
        p.room ||
        p.death ||
        p.trip ||
        p.jail ||
        !samePlane(p, o) ||
        dist(p, o) > 42 ||
        g.now >= o.until
      )
        return false
      if(o.rune){
        if(p.mythPower!=='drake')return false
        if(g.now>=f.next)this.chill(f)
        return true
      }
      if (o.blast) return true
      const def = f.def || zonesOfMagic[o.key]
      if (def.trigger) {
        if (g.now - o.start < 550 || !this.targets(f).some((m) => dist(o, m) <= def.trigger)) return true
        o.blast = g.now
        o.until = g.now + 690
        this.pulse(f)
      } else if (g.now >= f.next) {
        f.opening = null
        this.pulse(f)
      } else if (f.opening) {
        this.pulse(f, true)
        if (g.now >= o.start + o.grow) f.opening = null
      }
      return true
    })
  }
  targets({ area, owner: p, duel, opening }, shape = area) {
    const g = this.g
    const inside = (m) => m.hp > 0 && !opening?.has(m) && insideField(shape, m) && !safe(m) && clearShot(this.g, area, m)
    const foes = g.mobs.filter(
      (m) =>
        samePlane(p, m) &&
        inside(m) &&
        (species[m.type]?.dmg || angry(m, p, g.now)) &&
        g.hunts.canHit(p, m),
    )
    if (g.arena) return g.players.filter((q) => g.canPvP(p, q, true) && inside(q))
    // Only a selected opponent or an active AI attacker may be hit in the open world.
    const q = duel && g.online.get(duel)?.p
    if (q && g.canPvP(p, q, true) && inside(q)) foes.push(q)
    return foes
  }
  push(o, m) {
    const g = this.g
    const distance = m.elite ? 0.52 : m.name ? 1.35 * (g.war?.forceScale(m) ?? 1) : 2.55
    const before = { x: m.x, z: m.z }
    const a = dist(o, m) < 0.02 ? o.a : Math.atan2(m.x - o.x, m.z - o.z)
    const obstacles = nearby(m, g.db.homes)
    for (let d = 0; d < distance; d += 0.1) {
      const q = { x: m.x, z: m.z }
      move(q, 0.1 * Math.sin(a), 0.1 * Math.cos(a), obstacles, g.elements.ice)
      const wetSpot = swimming(q, g.elements.ice)
      const kind = !m.name && species[m.type]
      const blocked = kind?.aquatic ? !wetSpot : !m.name && !kind?.amphibious && wetSpot
      if (safe(q) || blocked || !sight(m, q)) break
      m.x = q.x
      m.z = q.z
    }
    if (m.name && dist(before, m) > 0.01) g.war?.recordForce(m)
  }
  pulse(f, expanding = false) {
    const { area: o, owner: p } = f,
      g = this.g,
      def = f.def || zonesOfMagic[o.key]
    const shape = footprint(o, g.now)
    // Missed ticks are skipped after a stall. Never stack retroactive damage.
    f.next = o.start + (Math.floor((g.now - o.start) / 1000) + 1) * 1000
    const effect = (!expanding || shape === o) && g.elements.plan(o.key, o, { ...def, r: shape.r, width: shape.width })
    if (effect) {
      effect(p)
      if (!f.trained) train(p, 'magic', 'evaluate')
      f.trained = true
    }
    const hits = []
    for (const m of this.targets(f, shape)) {
      f.opening?.add(m)
      if (!f.trained) {
        train(p, 'magic', 'evaluate')
        f.trained = true
      }
      const elem = spellElement[o.key] || null
      const baseRaw = Math.round(fieldDamage(p, def, g.now, !!m.name) * attackFactor(p,m) * (g.now-o.start<1000 ? def.openingBonus ?? 1 : 1))
      const raw = !m.name && elem ? Math.max(1, Math.round(baseRaw * elementMultiplier(m.aspect || m.type, elem, false))) : baseRaw
      const damage = m.name ? fieldPvp(raw, def, g.now - o.start) : raw
      const value = m.name ? g.duelDamage(m, damage, true) : g.mobDamage(m, damage)
      hits.push({ x: m.x, z: m.z, to: m.id, value })
      if (def.slow) frostSlow(m, o.key, g.now, m.elite ? Math.round(def.slow * 0.6) : def.slow, def.pvpSlow)
      if (def.wind) this.push(o, m)
      const hp=m.hp
      if(g.drillImpact)g.drillImpact(p,o.key,()=>g.hit(p,m,damage,true,false,true,'magic'))
      else g.hit(p, m, damage, true, false, true, 'magic')
      if(m.hp<hp && m.type!=='dummy' && (o.key==='firewall'||o.key==='meteors'))fireContact(p,o.key,m,g.now)
      if (!m.name && m.hp > 0 && elem && !(elem === 'ice' && def.slow)) {
        const status = applyElementStatus(g, p, m, elem, damage, g.statusRoll ? g.statusRoll() : Math.random())
        if (status && status !== 'ice') g.event(m, status, m)
      }
    }
    if (f.opening && !hits.length) return
    for (const s of g.online.values())
      if (!s.match && dist(o, s.p) < 36 && sight(o, s.p)) s.send({ pulse: o.key, x: o.x, z: o.z, hits })
  }
}
