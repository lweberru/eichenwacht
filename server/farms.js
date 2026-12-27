import { clearShot } from '../client/cover.js'
import { consumeNode } from './gathering.js'
import { route } from './navigation.js'
import { farms } from '../client/farms.js'
import { dist, clear, nearby, safe } from '../client/world.js'
import { rank, train } from '../client/progression.js'
import { sight } from '../client/depths.js'
import { grant } from './rewards.js'
import { invisible, changeKarma } from './karma.js'

export class Farmsteads {
  actors = []
  constructor(game) {
    this.g = game
    this.returns = game.db.farmReturns ??= {}
    for (const f of farms) {
      const spawn = (type, title, x, z, max, i) => {
        const home = { x: x + f.x, z: z + f.z },
          id = f.id + '-' + i
        this.actors.push({
          id,
          type,
          title,
          holding: f,
          home,
          ...home,
          max,
          hp: this.returns[id] > game.now ? 0 : max,
          a: i * 1.94,
          i,
        })
      }
      spawn('farmer', 'Bauer ' + f.owner, -1, -2, 1000, 0)
      spawn('cow', 'Kuh', 4, -2, 85, 1)
      spawn('cow', 'Kuh', 8, 2, 85, 2)
      spawn('pig', 'Schwein', 4, 2, 47, 3)
      spawn('pig', 'Schwein', 8, -2, 47, 4)
    }
  }
  describe(p, m) {
    const { id, type, title, x, z, max, hp, a } = m
    return {
      id,
      type,
      title,
      x,
      z,
      max,
      hp,
      a,
      hostile: m.target === p.id,
      ...(type === 'farmer' ? { weapon: 'axe', color: 2 } : {}),
    }
  }
  sees(m, p) {
    const g = this.g
    return (
      p &&
      !p.room &&
      !p.death &&
      !p.trip &&
      !p.jail &&
      !safe(p) &&
      !g.online.get(p.id)?.match &&
      !invisible(p, g.now) &&
      !(p.hidden > g.now) &&
      dist(p, m.holding) < 21 &&
      sight(m, p)
    )
  }
  target(p, m) {
    return (
      m.hp > 0 && !p.room && !safe(p) && (m.type !== 'farmer' || (m.target === p.id && this.sees(m, p)))
    )
  }
  alert(farmId, p) {
    const farmer = this.actors.find((m) => m.type === 'farmer' && m.holding.id === farmId)
    if (!farmer?.hp || !this.sees(farmer, p) || dist(p, farmer) > 16) return
    const dx = p.x - farmer.x,
      dz = p.z - farmer.z
    // A solid barn shields a thief from the owner's initial line of sight.
    const barnX = farmer.holding.x - 6 - farmer.x,
      barnZ = farmer.holding.z - 5 - farmer.z
    const t = Math.max(0, Math.min(1, (barnX * dx + barnZ * dz) / (dx * dx + dz * dz || 1)))
    if (Math.hypot(barnX - dx * t, barnZ - dz * t) < 3.15) return
    if (farmer.target !== p.id)
      this.g.note(p, farmer.title + ' hat dich erwischt! „Runter von meinem Hof!“', 'bad')
    farmer.target = p.id
    farmer.until = this.g.now + 30000
    this.g.engage(p)
  }
  harvest(s, o) {
    const g = this.g,
      { p } = s
    if (p.sp < 4) return g.note(p, 'Zum Ernten brauchst du 4 Ausdauer.', 'bad')
    const done = (s.work?.id === o.id && s.work.until > g.now ? s.work.done : 0) + 1
    p.sp -= 4
    s.next = g.now + 850
    s.exertedUntil = s.next
    g.event(p, 'gather', o, undefined, { weapon: 'gather', slot: done - 1, work: true, ms: 770 })
    if (done < 2) {
      s.work = { id: o.id, done, required: 2, until: g.now + 20000 }
      return
    }
    consumeNode(g, o)
    grant(g, p, { grain: 2 + Math.floor(rank(p, 'herb') / 35) }, 'Fremde Ernte')
    train(p, 'herb')
    changeKarma(g, p, -12, 'Felddiebstahl')
    this.alert(o.farmId, p)
  }
  hit(p, m, d) {
    if (!this.target(p, m) || d <= 0) return
    const g = this.g
    p.lastAttack = g.now
    g.engage(p)
    m.hp = Math.max(0, m.hp - d)
    m.hit = g.now
    this.alert(m.holding.id, p)
    if (m.hp) return
    this.returns[m.id] = g.now + (m.type === 'farmer' ? 180000 : 600000)
    delete m.target
    if (m.type === 'farmer') return changeKarma(g, p, -45, 'Bauer getötet')
    const cow = m.type === 'cow'
    grant(g, p, cow ? { meat: 3 } : { meat: 2 }, m.title)
    changeKarma(g, p, cow ? -24 : -18, 'Vieh getötet')
  }
  tick(dt) {
    const g = this.g
    for (const m of this.actors) {
      if (!m.hp) {
        if (this.returns[m.id] > g.now) continue
        delete this.returns[m.id]
        Object.assign(m, m.home, { hp: m.max })
      }
      if (m.stunnedUntil > g.now) continue
      if (m.hp < m.max && !m.target && g.now - m.hit > 12000) m.hp = Math.min(m.max, m.hp + g.healing(m, dt * (m.type === 'farmer' ? 18 : 4)))
      let q = m.target && g.online.get(m.target)?.p
      if (m.target && (!this.sees(m, q) || g.now > m.until)) {
        delete m.target
        q = null
      }
      const t = g.now * 0.00036 + m.i * 17
      let goal = q || { x: m.home.x + Math.sin(t) * 0.98, z: m.home.z + Math.cos(t * 1.7) * 1.25 }
      if (q && dist(m, q) < 1.9 && clearShot(g, m, q)) {
        m.a = Math.atan2(q.x - m.x, q.z - m.z)
        if (!(m.next > g.now)) {
          m.next = g.now + 1450
          if (g.war?.dodge(q, false, false)) continue
          g.event(m, 'swing', q, 19, { weapon: 'axe', slot: -1, ms: 830 })
          g.hurt(q, 19, m)
        }
        continue
      }
      // The same collision-aware route as a traveller, including the gate.
      if (m.type === 'farmer' && (q || dist(m, m.home) > 2)) {
        if (!m.path?.length || m.planAt <= g.now || m.pursuing !== q?.id) {
          m.path = route(g, m, goal, q ? 1.45 : 0.65)
          m.planAt = g.now + 1500
          m.pursuing = q?.id
        }
        while (m.path.length && dist(m, m.path[0]) < 0.2) m.path.shift()
        goal = m.path[0] || goal
      }
      const dx = goal.x - m.x,
        dz = goal.z - m.z,
        d = Math.hypot(dx, dz)
      if (d < 0.09) continue
      const step = Math.min(d, (q ? 4.1 : 0.55) * dt)
      const next = { x: m.x + (step * dx) / d, z: m.z + (step * dz) / d }
      if (m.type === 'farmer' && (!clear(next, nearby(m, g.db.homes)) || safe(next))) continue
      m.a = Math.atan2(dx, dz)
      Object.assign(m, next)
    }
  }
}
