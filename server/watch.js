import { randomUUID } from 'node:crypto'
import { town, dist } from '../client/world.js'
import { maxima } from '../client/progression.js'
import { invisible, shownKarma, changeKarma } from './karma.js'
import { pursue } from './pursuit.js'

// One short beat per settlement, plus a second at the royal castle.
// Both endpoints and the intervening path must be walkable.
const beats = [
  [0, 11, 0, 18],
  [-64, -245, -57, -245],
  [217, 86, 224, 86],
  [-129, 229, -115, 229],
  [-140, 203, -140, 209],
  [-253, -56, -253, -61],
  [-492, -53, -500, -53],
  [-315, -517, -307, -517],
]
const health = 560,
  respawnTime = 180000
const stop = (s) =>
  Object.assign(s, {
    goal: null,
    dx: 0,
    dz: 0,
    run: false,
    saddle: null,
    work: null,
    pet: null,
    pendingTalk: null,
    next: 0,
  })
export class Watch {
  constructor(g) {
    this.game = g
    this.absent = g.db.watchReturns ??= {}
    this.posts = beats.map(([x, z, u, v], i) => {
      const start = { x, z },
        end = { x: u, z: v },
        id = 'watch-' + i
      if (!(this.absent[id] > g.now)) delete this.absent[id]
      return {
        id,
        type: 'guard',
        x,
        z,
        a: 0,
        hp: this.absent[id] ? 0 : health,
        max: health,
        start,
        end,
        base: { x: (x + u) / 2, z: (z + v) / 2 },
        town: town(start),
      }
    })
  }
  wanted(p, m) {
    const now = this.game.now
    return (
      !p.trip &&
      !p.jail &&
      !p.death &&
      !p.room &&
      shownKarma(p, now) < 0 &&
      !invisible(p, now) &&
      !(p.pardonUntil > now) &&
      town(p) === m.town &&
      dist(p, m.base) <= 13
    )
  }
  target(p, m) {
    return m.hp > 0 && m.target === p.id && this.wanted(p, m)
  }
  describe(p, m) {
    const { id, type, x, z, a, hp, max } = m
    return {
      id,
      type,
      x,
      z,
      a,
      hp,
      max,
      hostile: this.target(p, m),
      weapon: 'blade',
      armor: true,
      armorTier: 3,
      shieldTier: 3,
      weaponTier: 3,
      outfit: 1,
      color: 2,
    }
  }
  hit(p, m, d) {
    if (!this.target(p, m)) return
    m.hp -= d
    m.hurtAt = this.game.now
    if (m.hp <= 0) {
      m.hp = 0
      this.absent[m.id] = this.game.now + respawnTime
      m.target = null
      changeKarma(this.game, p, -60, 'Stadtwache getötet')
      this.game.note(p, 'Stadtwache besiegt. Der Posten bleibt drei Minuten frei.')
    }
  }
  arrest(s, m, source = 'Die Wache von ' + m.town.name) {
    const { p } = s,
      g = this.game
    if (p.boat) g.boats.leave(p, true, null)
    stop(s)
    delete s.invite
    delete p.exposed
    delete p.fire
    delete p.lifeflow
    Object.assign(p, {
      x: m.town.x,
      z: m.town.z,
      hp: maxima(p).hp,
      mount: null,
      hidden: 0,
      lastAttack: 0,
      lastHit: 0,
      engagedUntil: 0,
      watchUntil: 0,
      slow: 0,
      jail: { id: randomUUID(), town: m.town.name, until: g.now + 180000, fee: 60 },
    })
    for (const o of this.posts) if (o.target === p.id) o.target = null
    s.send({ reset: true, tone: 'sys', log: source + ' hat dich festgenommen.' })
  }
  release(s, bail) {
    const { p } = s,
      g = this.game,
      jail = p.jail
    if (!jail) return
    if (jail.until > g.now) {
      if (!bail || bail !== jail.id) return
      if (!(p.bag.gold >= jail.fee)) return g.note(p, 'Zu wenig Gold für die Freilassung.', 'bad')
      p.bag.gold -= jail.fee
    }
    delete p.jail
    stop(s)
    p.pardonUntil = g.now + 120000
    s.send({
      reset: true,
      tone: 'gold',
      log: 'Wieder frei. Zwei Minuten freies Geleit vor Stadtwachen.',
    })
  }
  tick(dt) {
    const g = this.game,
      now = g.now
    const wanted = g.players.filter((p) => p.karma < 0 && town(p))
    for (const m of this.posts) {
      if (m.hp <= 0) {
        if (now < this.absent[m.id]) continue
        delete this.absent[m.id]
        Object.assign(m, m.start, { hp: health, weak: 0, slow: 0, attackAt: 0, back: false, detour: 0 })
        continue
      }
      if (m.stunnedUntil > now) continue
      const q = wanted
        .filter((p) => this.wanted(p, m) && dist(p, m) < (p.id === m.target ? 10 : 6))
        .sort((a, b) => dist(a, m) - dist(b, m))[0]
      if (q) {
        if (m.target !== q.id) {
          m.attackAt = now + 1200
          g.note(q, 'Halt! Die Stadtwache verfolgt dich. Flieh aus ihrem Sichtbereich!', 'bad')
        }
        m.target = q.id
        q.watchUntil = now + 3000
        if (dist(m, q) <= 2.05) {
          m.a = Math.atan2(q.x - m.x, q.z - m.z)
          if (now >= m.attackAt) {
            const damage = g.damage(q, 29, false, 0.55)
            m.attackAt = now + 1450
            if (g.war?.dodge(q, false, false)) continue
            g.event(m, 'swing', q, Math.min(damage, q.hp), { weapon: 'blade', slot: 0, ms: 1020 })
            g.hurt(q, 29, m, false, 0.55)
          }
        } else pursue(g, m, q, q, dt * 4.8 * (m.slow > now ? 0.45 : 1))
      } else {
        m.target = null
        if (m.hp < health && now - m.hurtAt > 12000) m.hp = Math.min(health, m.hp + g.healing(m, dt * 28))
        const dest = m.back ? m.start : m.end
        if (dist(m, dest) < 0.22) m.back = !m.back
        else pursue(g, m, dest, null, dt * 1.12)
      }
    }
  }
}
