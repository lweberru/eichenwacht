import { randomUUID } from 'node:crypto'
import {
  boatCondition,
  boatDecayPerWeek,
  boatFireDamagePerSecond,
  boatFireDuration,
  boatFireRainDuration,
  boatPlans,
  boatRepairCost,
  boatSiteProblem,
  boatState,
  boatWeek,
  disembarkSpot,
  launchSpot,
  maxBoats,
  sailColors,
  sailPatterns,
  seatOffset,
} from '../client/boats.js'
import { dist, clear, nearby, safe, skills } from '../client/world.js'
import { rank, train } from '../client/progression.js'
import { combatTime } from '../client/survival.js'
import { depthAt } from '../client/depths.js'
import { allied } from './teams.js'
import { changeKarma } from './karma.js'
import { perform } from './performance.js'

const BOARD_RANGE = 5.2
const REPAIR_RANGE = 5.4

export class Boats {
  constructor(game) {
    this.g = game
    game.db.boats ??= []
    for (const b of game.db.boats) {
      b.size = Number.isInteger(b.size) && boatPlans[b.size] ? b.size : 0
      const max = boatPlans[b.size].hp
      b.hp = Math.max(0, Math.min(max, Number.isFinite(b.hp) ? b.hp : max))
      b.sailColor = Number.isInteger(b.sailColor) && sailColors[b.sailColor] ? b.sailColor : 0
      b.sailAccent = Number.isInteger(b.sailAccent) && sailColors[b.sailAccent] ? b.sailAccent : 1
      b.sailPattern = Number.isInteger(b.sailPattern) && sailPatterns[b.sailPattern] ? b.sailPattern : 0
      b.visited ??= game.now
      b.fireUntil ??= 0
      b.crew = []
      b.helm = null
      this.age(b)
    }
    for (const p of Object.values(game.db.players)) {
      if (!p.boat) continue
      const b = this.find(p.boat)
      if (!b || b.hp <= 0) delete p.boat
    }
  }
  find(id) {
    return this.g.db.boats.find((b) => b.id === id)
  }
  of(p) {
    return this.g.db.boats.filter((b) => b.owner === p.id)
  }
  active(p) {
    if (!p?.boat) return null
    const b = this.find(p.boat)
    return b && b.crew.includes(p.id) ? b : null
  }
  inUse(b) {
    return !!(b && b.crew.some((id) => this.g.connected(id)))
  }
  isHelm(p) {
    const b = this.active(p)
    return !!(b && b.helm === p.id)
  }
  canBoard(p, b) {
    if (!p || !b || b.hp <= 0) return false
    if (b.owner === p.id) return true
    const plan = boatPlans[b.size]
    if (plan.seats <= 1) return false
    const owner = this.g.teams.characters.get(b.owner)
    if (!owner || !allied(p, owner)) return false
    return b.crew.length < plan.seats || b.crew.includes(p.id)
  }
  rejoin(p) {
    if (!p.boat) return
    const b = this.find(p.boat)
    if (!b || b.hp <= 0 || !this.canBoard(p, b)) {
      delete p.boat
      return
    }
    if (!b.crew.includes(p.id)) b.crew.push(p.id)
    if (!b.helm || b.owner === p.id) b.helm = p.id
    this.placeCrew(b)
  }
  placeCrew(b) {
    const ordered = b.helm && b.crew.includes(b.helm)
      ? [b.helm, ...b.crew.filter((id) => id !== b.helm)]
      : [...b.crew]
    ordered.forEach((id, idx) => {
      const q = this.g.online.get(id)?.p || this.g.db.players[id]
      if (!q) return
      const pos = seatOffset(b, idx)
      q.x = pos.x
      q.z = pos.z
    })
  }
  age(b) {
    if (b.hp <= 0) {
      b.visited = this.g.now
      return
    }
    const step = boatWeek / 10
    const ticks = Math.floor((this.g.now - b.visited) / step)
    if (ticks <= 0) return
    const plan = boatPlans[b.size]
    b.hp = Math.max(0, b.hp - plan.hp * boatDecayPerWeek * (ticks / 10))
    b.visited += ticks * step
    if (b.hp <= 0) b.fireUntil = 0
  }
  tick(dt) {
    const g = this.g,
      now = g.now
    for (const b of g.db.boats) {
      const owner = g.teams.characters.get(b.owner)
      b.crew = b.crew.filter((id) => {
        const s = g.online.get(id)
        const q = s?.p
        if (!q || q.death || q.jail || q.room || q.trip || s.match || q.boat !== b.id) {
          if (q?.boat === b.id) delete q.boat
          return false
        }
        if (q.id !== b.owner && (!owner || !allied(q, owner))) {
          delete q.boat
          const land = disembarkSpot(b, (pt) => clear(pt, nearby(pt, g.db.homes)), g.elements.ice)
          q.x = land.x
          q.z = land.z
          g.note(q, 'Du hast das Boot verlassen.')
          return false
        }
        return true
      })
      if (b.helm && !b.crew.includes(b.helm)) {
        b.helm = b.crew.includes(b.owner) ? b.owner : b.crew[0] || null
      }
      if (b.crew.length) {
        b.visited = now
      } else {
        this.age(b)
      }
      if (b.fireUntil > 0) {
        if (b.fireUntil <= now) {
          b.fireUntil = 0
        } else {
          const plan = boatPlans[b.size]
          b.hp = Math.max(0, b.hp - plan.hp * boatFireDamagePerSecond * dt)
          if (b.hp <= 0) {
            b.fireUntil = 0
            const riders = [...b.crew]
            for (const id of riders) {
              const q = g.online.get(id)?.p
              if (!q) continue
              this.leave(q, true, 'Das Boot ist schwer beschädigt! Repariere es mit Holz.')
            }
          }
        }
      }
      if (b.crew.length) this.placeCrew(b)
    }
  }
  ignite(b, attacker) {
    const g = this.g,
      now = g.now
    if (!b || b.hp <= 0 || !this.inUse(b)) return false
    const members = b.crew.map((id) => g.online.get(id)?.p).filter(Boolean)
    if (!members.length) return false
    if (attacker?.name) {
      if (!members.some((q) => g.canPvP(attacker, q))) return false
    } else if (members.every((q) => safe(q))) {
      return false
    }
    const fresh = !(b.fireUntil > now)
    const duration = ['rain', 'storm'].includes(g.weatherAt(b)) ? boatFireRainDuration : boatFireDuration
    b.fireUntil = Math.max(b.fireUntil || 0, now + duration)
    for (const q of members) {
      g.engage(q)
      if (fresh) g.note(q, 'Dein Boot brennt! Mit E oder Frostzauber löschen.', 'bad')
    }
    if (attacker?.name && fresh) {
      g.note(attacker, 'Du hast das Boot in Brand gesetzt!')
      if (b.owner !== attacker.id) changeKarma(g, attacker, -18, 'Fremdes Boot angezündet')
    }
    return true
  }
  extinguish(p, b, magical = false) {
    const g = this.g,
      now = g.now
    if (!b || !(b.fireUntil > now)) return false
    if (!magical) {
      const s = g.online.get(p.id)
      if (p.sp < 6) {
        g.note(p, 'Du brauchst 6 Ausdauer zum Löschen.', 'bad')
        return false
      }
      p.sp -= 6
      if (s) s.next = now + 1000
      g.event(p, 'fish', b, undefined, { activity: 'extinguish' })
    }
    b.fireUntil = 0
    g.note(p, 'Feuer auf dem Boot gelöscht!')
    for (const id of b.crew) {
      if (id === p.id) continue
      const q = g.online.get(id)?.p
      if (q) g.note(q, p.name + ' hat den Brand auf dem Boot gelöscht.')
    }
    return true
  }
  board(s, id) {
    const { p } = s,
      g = this.g,
      fail = (text) => g.note(p, text, 'bad')
    if (p.room || depthAt(p) || p.trip) return fail('Hier kannst du kein Boot betreten.')
    const b = id ? this.find(id) : this.nearest(p, BOARD_RANGE, (o) => this.canBoard(p, o))
    if (!b) return fail('Kein erreichbares Boot in der Nähe.')
    if (dist(p, b) > BOARD_RANGE) return fail('Geh näher an das Boot heran.')
    if (b.hp <= 0) return fail('Dieses Boot ist fahruntüchtig. Repariere es zuerst mit Holz.')
    if (!this.canBoard(p, b))
      return fail(
        boatPlans[b.size].seats <= 1
          ? 'In diesem kleinen Boot ist nur Platz für eine Person.'
          : 'Nur der Besitzer oder Teammitglieder können mitfahren.',
      )
    if (p.boat && p.boat !== b.id) this.leave(p, true)
    delete s.work
    p.mount = null
    p.hidden = 0
    p.boat = b.id
    if (!b.crew.includes(p.id)) b.crew.push(p.id)
    if (!b.helm || b.owner === p.id) b.helm = p.id
    b.visited = g.now
    Object.assign(s, { dx: 0, dz: 0, run: false, goal: null })
    this.placeCrew(b)
    perform(g, p, 'door', b)
    const role = b.helm === p.id ? 'am Steuer' : 'an Bord'
    return g.note(p, boatPlans[b.size].name + ' · ' + role + ' (' + boatCondition(b) + ' %)')
  }
  leave(p, toWater = false, customMessage) {
    const g = this.g
    const b = p.boat ? this.find(p.boat) : null
    delete p.boat
    if (b) {
      b.crew = b.crew.filter((id) => id !== p.id)
      if (b.helm === p.id) b.helm = b.crew.includes(b.owner) ? b.owner : b.crew[0] || null
      if (!toWater) {
        const spot = disembarkSpot(b, (pt) => clear(pt, nearby(pt, g.db.homes)), g.elements.ice)
        p.x = spot.x
        p.z = spot.z
      } else {
        p.x = b.x
        p.z = b.z
      }
      if (b.crew.length) this.placeCrew(b)
    }
    const s = g.online.get(p.id)
    if (s) Object.assign(s, { dx: 0, dz: 0, run: false, goal: null })
    if (b && customMessage !== null)
      g.note(p, customMessage || 'Vom Boot ausgestiegen.', customMessage ? 'bad' : 'gold')
  }
  nearest(p, maxDist = BOARD_RANGE, filter = () => true) {
    return this.g.db.boats
      .filter((b) => dist(p, b) <= maxDist && filter(b))
      .sort((a, b) => dist(p, a) - dist(p, b))[0]
  }
  handle(s, m, pay) {
    const { p } = s,
      g = this.g,
      fail = (text) => g.note(p, text, 'bad')
    const action = m.action
    if (action === 'build') {
      if (p.automated) return fail('KI-Figuren dürfen keine Boote bauen.')
      const size = Number(m.size ?? m.item ?? 0)
      if (!Number.isInteger(size) || !boatPlans[size]) return fail('Ungültige Bootgröße.')
      if (combatTime(p, g.now)) return fail('Erst nach dem Kampf bauen.')
      if (p.boat) return fail('Steig zuerst aus deinem Boot aus.')
      const problem = boatSiteProblem(p, g.db.boats, g.elements.ice)
      if (problem) return fail(problem)
      const plan = boatPlans[size]
      for (const [k, n] of Object.entries(plan.skills))
        if (rank(p, k) < n) return fail(skills[k] + ' ' + n + ' benötigt.')
      const spot = launchSpot(p, g.elements.ice, g.db.boats)
      if (!spot) return fail('Kein freier Wasserplatz gefunden.')
      if (!pay(p, plan.cost)) return fail('Es fehlt Material für dieses Boot.')
      const boat = {
        id: randomUUID(),
        owner: p.id,
        size,
        x: spot.x,
        z: spot.z,
        a: spot.a,
        hp: plan.hp,
        sailColor: 0,
        sailAccent: 1,
        sailPattern: 0,
        visited: g.now,
        fireUntil: 0,
        crew: [],
        helm: null,
      }
      g.db.boats.push(boat)
      train(p, 'craft')
      perform(g, p, 'craft', spot)
      return g.note(p, plan.name + ' zu Wasser gelassen · Zustand 100 %')
    }
    if (action === 'board') return this.board(s, m.id)
    if (action === 'leave') {
      if (!p.boat) return fail('Du sitzt in keinem Boot.')
      return this.leave(p, false)
    }
    const b = m.id ? this.find(m.id) : this.active(p) || this.nearest(p, REPAIR_RANGE, (o) => o.owner === p.id)
    if (!b) return fail('Boot nicht gefunden.')
    if (action === 'extinguish') {
      if (p.boat !== b.id && dist(p, b) > REPAIR_RANGE) return fail('Geh näher an das Boot heran.')
      if (!(b.fireUntil > g.now)) return fail('Das Boot brennt nicht.')
      return this.extinguish(p, b, false)
    }
    if (action === 'repair') {
      if (p.boat !== b.id && dist(p, b) > REPAIR_RANGE) return fail('Geh näher an das Boot heran.')
      if (b.owner !== p.id && !this.canBoard(p, b)) return fail('Nur Besitzer oder Teammitglieder können reparieren.')
      if (b.fireUntil > g.now) return fail('Lösche zuerst das Feuer auf dem Boot.')
      const plan = boatPlans[b.size]
      if (boatCondition(b) >= 100) return fail('Das Boot ist in tadellosem Zustand (100 %).')
      const cost = boatRepairCost(b)
      if (!pay(p, cost)) return fail('Für die Reparatur brauchst du ' + cost.wood + ' Holz.')
      b.hp = Math.min(plan.hp, b.hp + plan.hp * 0.25)
      b.visited = g.now
      train(p, 'craft')
      perform(g, p, 'craft', b)
      return g.note(p, 'Boot repariert · Zustand ' + boatCondition(b) + ' %')
    }
    if (b.owner !== p.id) return fail('Das ist nicht dein Boot.')
    if (action === 'paint') {
      if (p.boat !== b.id && dist(p, b) > REPAIR_RANGE) return fail('Geh näher an dein Boot heran.')
      const color = Number(m.color ?? b.sailColor),
        accent = Number(m.accent ?? b.sailAccent),
        pattern = Number(m.pattern ?? b.sailPattern)
      if (
        !Number.isInteger(color) ||
        !sailColors[color] ||
        !Number.isInteger(accent) ||
        !sailColors[accent] ||
        !Number.isInteger(pattern) ||
        !sailPatterns[pattern]
      )
        return fail('Ungültige Segelwahl.')
      b.sailColor = color
      b.sailAccent = accent
      b.sailPattern = pattern
      perform(g, p, 'craft', b)
      return g.note(
        p,
        'Segel angepasst · ' + sailPatterns[pattern] + ' (' + sailColors[color].name + ')',
      )
    }
    if (action === 'remove') {
      if (combatTime(p, g.now)) return fail('Erst nach dem Kampf entfernen.')
      if (p.boat !== b.id && dist(p, b) > REPAIR_RANGE) return fail('Geh näher an dein Boot heran.')
      const riders = [...b.crew]
      for (const id of riders) {
        const q = g.online.get(id)?.p
        if (q) this.leave(q, false, null)
      }
      const idx = g.db.boats.indexOf(b)
      if (idx >= 0) g.db.boats.splice(idx, 1)
      perform(g, p, 'craft')
      return g.note(p, boatPlans[b.size].name + ' wurde entfernt.')
    }
  }
  describe(p, b) {
    return {
      id: b.id,
      owner: b.owner,
      holder: this.g.teams.characters.get(b.owner)?.name,
      size: b.size,
      x: b.x,
      z: b.z,
      a: b.a,
      condition: boatCondition(b),
      state: boatState(b),
      burning: b.fireUntil > this.g.now ? b.fireUntil : 0,
      sailColor: b.sailColor,
      sailAccent: b.sailAccent,
      sailPattern: b.sailPattern,
      crew: b.crew,
      helm: b.helm,
      own: b.owner === p.id,
      canBoard: this.canBoard(p, b),
    }
  }
}
