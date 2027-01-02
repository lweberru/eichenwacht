import { eventLoot, eventRow, victory } from './victory.js'
import { beginRecovery, tickRecovery, settleRecovery } from './regionalRecovery.js'
import { longestShot } from '../client/combat.js'
import { zones } from '../client/provinces.js'
import { retaliating } from './pursuit.js'
import { orders, objective, assaultPack, attackObjective } from './assaults.js'
import { startingRadius } from '../client/frontier.js'
import { randomUUID } from 'node:crypto'
import { battlefield } from './eventSites.js'
import { deployMission, tasks, eventTick, missionDone, interact, onFall, status, eventEntities, eliteTick, reinforcement } from './eventMissions.js'
import { practiceObservers } from '../client/progression.js'
import { awardEvent, practiceWatch } from './eventRewards.js'
import { events, grades, drawEvent, wavePause, recommendedParty } from '../client/events.js'
import { species } from '../client/depths.js'
import { trails } from '../client/land.js'
import { clear, nearby, dist, portals, safe, zone } from '../client/world.js'

const seconds = (low, high) => 1000 * (low + Math.floor(Math.random() * (high - low + 1)))
const spacing = 7 // Route samples, at most half a metre apart.
const pursuitRadius = (e) => (e.route ? 36 : 30)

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
          zones.some((t) => dist(t, p) < t.r + 4) ||
          safe(p) || // Gardens and new town blocks can extend beyond the old radius.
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

// These are organized raids. Ordinary spawns and the peaceful star hunt keep their rules.
function prepareRaider(m, wave, e) {
  const base = species[m.type]
  const grade = e.grade - events[e.kind].grade
  const heavy = ['orcChief','dragon','golem','drake'].includes(m.type)
  const life = (m.life || (heavy ? 1.28 : 1)) * (e.elite ? 1.18 : 1) * 1.25**grade
  // Extend combat without increasing strike damage or changing mission objects.
  const endurance = e.grade <= 2 ? 1.30 : e.grade === 3 ? 1.35 : 1.40
  const max = Math.round(Math.max(150, 3.4 * base.hp) * (1 + 0.25 * (wave - 1)) * life * endurance)
  const strike = Math.round(Math.max(13, 1.5 * base.dmg + 2) * (1 + 0.12 * (wave - 1)) * 1.085**grade)
  // A pre-update wave keeps its casualties, positions and relative injuries.
  const hp = m.max ? Math.ceil((Math.max(0, m.hp) * max) / m.max) : max
  return Object.assign(m, { max, hp, strike })
}

export class WorldEvents {
  constructor(game) {
    this.game = game
    this.data = game.db.events ??= { nextAt: 0, enabled: true }
    for (const r of this.data.recovery || []) {
      if (!r.cart) continue
      delete r.cart.lastAt
      if (r.cart.attackers && r.until > game.now) game.mobs.push(...r.cart.attackers)
    }
    const e = this.data.active
    if (e) {
      e.grade ??= events[e.kind].grade
      if (e.expires > game.now) game.combatStats.startEvent(e,true)
      if (e.expires <= game.now) this.finish('expired')
      else {
        for (const m of e.members) if (m.strike == null) prepareRaider(m, e.wave || 1, e)
        game.mobs.push(...e.members)
      }
    }
  }

  add(e, unit) {
    const m = prepareRaider({ id: randomUUID(), eventId:e.id, a:0, ...unit, track:[] }, e.wave,e)
    e.members.push(m)
    this.game.mobs.push(m)
    return m
  }
  use(s,id) { return interact(this,s,id) }
  show(p,list,near) { eventEntities(this,p,list,near) }
  targets(e) {
    return e.members.length && (e.kind!=='stars' || e.members.some(m=>m.hp>0))
      ? e.members.filter((m) => m.hp > 0)
      : this.game.db.loot.filter((b) => b.eventId === e.id)
  }

  snapshot(p) {
    const e = this.data.active
    if (!e) return null
    const current=status(e,p,this.game.now)
    const points = this.targets(e).map(({ x, z, id }) => ({
      ...(current.focus===id ? {focus:true} : {}),
      x: Math.round(x * 10) / 10,
      z: Math.round(z * 10) / 10,
    }))
    if (e.paths) points.unshift(...tasks(e,p).filter(n=>n.usable).map(n=>({x:n.x,z:n.z,task:true})))
    if (e.lanes || !points.length) points.unshift({ x: e.x, z: e.z })
    const { id, kind, expires, total, arrival, wave, waves, integrity, tactic } = e
    const fires = Object.values(this.game.elements.blazes).filter((b) => b.eventId === e.id)
    const burning = fires.length
    for (const { x, z } of fires) points.unshift({ x, z, fire: true })
    return {
      id,
      kind,
      expires,
      total,
      points,
      arrival,
      wave,
      waves,
      integrity,
      tactic,
      burning,
      ...current,
      ...(e.kind==='stars' && e.members.some(m=>m.hp>0) ? {step:'Wächter besiegen',count:e.members.filter(m=>m.hp<=0).length,max:e.members.length}:{}),
      grade:e.grade, elite:e.elite, helpers:e.participants.length,
      centre:e.paths ? {x:e.x,z:e.z} : undefined,
      remaining: this.targets(e).length,
    }
  }
  announce(phase, send = (m) => this.game.broadcast(m)) {
    const e = this.data.active,
      info = events[e.kind]
    const message = {
      start: info.call,
      join: 'Bereits im Gange. ' + info.goal,
      warning: 'Noch eine Minute! ' + info.goal,
      muster: 'Nächste Welle · '+wavePause(e.grade)+' s',
      wave: 'Welle ' + e.wave + ' von ' + e.waves + ' ist eingetroffen!',
      alarm: 'Die Scheune droht einzustürzen. Bringt Holz!',
      blaze: 'Ein Baum brennt! Wählt „Feuer löschen“ oder wirkt Frost.',
      loss: 'Ein Baum ist verbrannt. Noch ' + e.integrity + ' bis zur Niederlage.',
      defeat: e.paths ? 'Ziel verloren' :
        e.kind === 'siege'
          ? 'Die Orks haben die Ernte geraubt.'
          : 'Drei Bäume sind verbrannt. Der Hain ist verloren.',
      victory: info.success,
      expired: 'Die Zeit ist abgelaufen.',
      stopped: 'Die Weltverwaltung hat das Ereignis beendet.',
    }[phase]
    const area = zone(e.lanes ? e : this.targets(e)[0] || e)
    const advice =
      (info.pack || info.mission) && (phase === 'start' || phase === 'join')
        ? ' Empfohlen sind ' + recommendedParty(e.kind,e.grade) + ' Abenteurer.'
        : ''
    send({ worldMessage: { phase, kind: e.kind, area, message: message + advice, title:info.title+' · '+grades[e.grade]+(e.elite?' · Elite':'') } })
  }
  start(kind, grade, elite = false) {
    const game = this.game
    if (this.data.active) return 'Es läuft bereits ein Weltereignis.'
    if (typeof kind !== 'string' || !Object.hasOwn(events, kind)) return 'Unbekanntes Weltereignis.'
    const info = events[kind]
    if (grade!==undefined && (!Number.isInteger(grade) || grade<1 || grade>5)) return 'Unbekanntes Weltereignis.'
    grade ??= info.grade
    const site = info.mission ? battlefield(game,kind) : info.objective ? objective(game, kind) : null
    if ((info.objective || info.mission) && !site) return 'Es gibt gerade keinen freien Anmarschweg zum Ziel.'
    const route = site ? null : road(game, info.pack || elite)
    if (!site && !route) return 'Keine freie Straße gefunden.'
    const e = (this.data.active = {
      id: randomUUID(),
      kind, grade, elite:!info.mission && !!elite,
      expires: game.now + 1200000,
      total: info.pack?.length || info.count || 0,
      wave: 1,
      waves: info.mission ? (kind==='walls'?4:1) : site ? 3 : info.pack ? 2 : 1,
      participants: [],
      members: [],
      ...(site || route[0]),
    })
    beginRecovery(game,this.data,e)
    e.city=this.data.recovery?.find(r=>r.id===e.id)?.city
    if (site) {
      e.arrival = game.now + (grade===5 ? 180000 : 60000)
      if (e.lanes) orders(game, e)
    } else if (info.pack) {
      Object.assign(e, { route, index: 0, step: 1 })
      if (grade===5) e.arrival=game.now+180000
      else if (game.adventures && kind==='orcs') e.arrival = game.now + 45000
      else this.deploy(e)
    } else {
      if(grade===5) {
        e.arrival=game.now+180000
        e.pendingStars=route
      } else this.scatter(e,route)
    }
    game.climate?.couple(e)
    game.combatStats.startEvent(e)
    this.announce('start')
  }
  scatter(e,route) {
      const game=this.game, info=events.stars
      if(e.elite) e.guardRoute=route
      for (let i = 0; i < info.count; i++)
        game.db.loot.push({
          ...route[Math.round((i * (route.length - 1)) / (info.count - 1))],
          type: 'loot',
          eventId: e.id,
          id: randomUUID(),
          name: 'Sternensplitter',
          bag: { shard: 2 },
          until: e.expires,
        })
      if(e.elite) eliteTick(this,e)
  }
  deploy(e) {
    const { game } = this
    delete e.arrival
    if(e.pendingStars) {
      this.scatter(e,e.pendingStars)
      delete e.pendingStars
      return
    }
    if (e.paths) {
      deployMission(this,e)
      e.total = e.members.length
      return
    }
    const pack = [...events[e.kind].pack]
    if(e.elite && e.kind==='orcs') pack.push('cultist')
    if (e.route && (e.wave > 1 || (e.arrival && game.players.some(p=>dist(p,e)<24)))) {
      // Start reinforcements on the side of the road furthest from the defenders.
      const last = e.route.length - 1 - (pack.length - 1) * spacing
      const space = (i) =>
        Math.min(
          Infinity,
          ...game.players.flatMap((p) => pack.map((_, j) => dist(p, e.route[i + j * spacing]))),
        )
      e.index = space(last) > space(0) ? last : 0
      e.step = e.index ? -1 : 1
      Object.assign(e, e.route[e.index])
    }
    const units = e.lanes
      ? assaultPack(e, pack)
      : pack.map((type, i) => {
          const slot = (pack.length - 1 - i) * spacing
          return { type, slot, ...e.route[e.index + slot] }
        })
    if(e.elite && e.kind==='siege') {
      const open=e.lanes.findIndex((_,i)=>!units.some(m=>m.lane===i))
      const lane=open<0?5:open, progress=open<0?6:0
      units.push({lane,progress,...e.lanes[lane].route[progress],type:'orcChief',slot:units.length})
    }
    for(const unit of units) this.add(e,unit)
    if(e.elite && e.kind==='orcs') e.members.at(-1).title='Orkschamane'
    e.total = e.members.length
  }
  protects(o) {
    return this.data.active?.lanes?.some((l) => l.id === o.id && !l.lost)
  }
  repair(s, pay) {
    const { game: g } = this,
      e = this.data.active,
      p = s.p
    if (e?.kind !== 'siege') return g.note(p, 'Sonnenhof · Die Scheune steht sicher.')
    if (e.integrity >= 100) return g.note(p, 'Die Scheune ist intakt.')
    if (!pay(p, { wood: 2 })) return g.note(p, 'Zwei Holz zum Reparieren benötigt.', 'bad')
    s.next = g.now + 1800
    e.integrity = Math.min(100, e.integrity + 10)
    this.credit(p, true)
    g.event(p, 'craft')
    g.note(p, 'Scheune verstärkt · ' + e.integrity + ' %')
  }
  scorched(b) {
    const e = this.data.active
    if (b.eventId !== e?.id || e.kind !== 'arson') return
    const lane = e.lanes.find((l) => l.id === b.id)
    if (!lane || lane.lost) return
    lane.lost = true
    e.integrity--
    if (e.integrity <= 0) return this.finish('defeat')
    this.announce('loss')
    this.check(e)
  }
  support(p, q) {
    const e = this.data.active
    if (e && e.participants.includes(q.id) && this.targets(e).some((m) => dist(m, q) < 22))
      this.credit(p)
  }
  credit(p, goal = false) {
    const e = this.data.active
    if (goal) eventRow(e, p.id).goals++
    if (!e.participants.includes(p.id)) e.participants.push(p.id)
    practiceWatch(this.game,e,p)
  }
  contribute(p, o) {
    const e = this.data.active
    if (!e || o.eventId !== e.id) return
    if (o.type === 'loot' && o.bag) eventLoot(e, p.id, o.bag)
    this.credit(p, o.hp == null)
    if (o.hp<=0 && e.paths) onFall(this,e,o)
    this.check(e)
  }
  counter(m, p) {
    // A group can counter distant shots without abandoning its mission. The warning
    // stays at the old impact point. Killing the source or dodging cancels the hit.
    const g = this.game,
      e = this.data.active
    if (e.volleyAt > g.now || dist(p, m) > longestShot) return
    if (dist(p, m) <= 12 && !m.returning && dist(p, this.post(m)) <= pursuitRadius(e)) return
    e.volleyAt = g.now + 5000
    m.shotUntil = g.now + 450
    g.cry(m, 'special')
    if (m.type === 'orc' || m.type === 'orcChief')
      g.event(m, 'arrow', { x: p.x, z: p.z }, undefined, undefined, 1550)
    g.hazards.zones.push({
      x: p.x,
      z: p.z,
      r: 2.6,
      tech: 'shock',
      source: m.id,
      delay: 1550,
      until: g.now + 1550,
      damage: Math.max(24, m.strike),
    })
  }
  check(e) {
    if (this.data.active!==e || e.arrival || (e.paths ? !missionDone(e) : this.targets(e).length)) return
    if (e.kind === 'arson' && Object.values(this.game.elements.blazes).some((b) => b.eventId === e.id))
      return
    if (!e.waves || e.wave === e.waves) return this.finish('victory')
    this.game.mobs = this.game.mobs.filter((m) => m.eventId !== e.id)
    e.members = []
    e.wave++
    e.arrival = this.game.now + wavePause(e.grade)*1000
    e.extra = 0
    if (e.lanes) orders(this.game, e)
    this.announce('muster')
  }
  finish(phase) {
    const { game, data } = this,
      e = data.active
    if (!e) return
    game.combatStats.finishEvent(e,phase)
    this.announce(phase)
    settleRecovery(game,data,e,phase)
    if (phase !== 'stopped') {
      const reports = []
      for (const id of e.participants) {
        const p = game.teams.characters.get(id)
        if (!p) continue
        const reward = awardEvent(game,e,p,phase)
        if (reward) {
          eventLoot(e, id, reward)
          const stats = eventRow(e, id)
          reports.push({ p, stats, items: stats.items })
        }
      }
      if (reports.length) victory(game, 'event', events[e.kind].title, reports)
    }
    if (phase === 'stopped')
      for (const [id, b] of Object.entries(game.elements.blazes)) {
        if (b.eventId !== e.id) continue
        delete game.elements.blazes[id]
        delete game.spent[id]
      }
    game.mobs = game.mobs.filter((m) => m.eventId !== e.id)
    game.db.loot = game.db.loot.filter((b) => b.eventId !== e.id)
    data.recent = [...(data.recent || []), e.kind].slice(-4)
    data.lastKind = e.kind
    for(const p of game.players) practiceObservers.delete(p)
    delete data.active
    data.nextAt = game.now + seconds(480, 900)
  }
  tick() {
    const { data, game } = this,
      e = data.active
    if (e && game.now >= e.expires) return this.finish('expired')
    tickRecovery(game,data)
    if (!e) {
      if (!data.enabled || !game.onlineCount) return
      if (!data.nextAt) data.nextAt = game.now + seconds(90, 150)
      if (game.now >= data.nextAt) {
        const choice = drawEvent(data.recent || [data.lastKind])
        if (this.start(choice, undefined, Math.random()<0.2)) data.nextAt = game.now + 60000
      }
      return
    }
    if (!(e.observeAt > game.now)) {
      e.observeAt=game.now+1000
      for(const p of game.players) if(dist(p,e)<45) practiceWatch(game,e,p)
    }
    if (!e.warned && e.expires - game.now <= 60000) {
      e.warned = true
      this.announce('warning')
    }
    if (e.arrival) {
      if (game.now >= e.arrival) {
        this.deploy(e)
        this.announce('wave')
      }
      return
    }
    if (e.paths) return eventTick(this,e)
    if (e.elite) eliteTick(this,e)
    if (e.route || e.lanes) reinforcement(this,e)
    if (!e.route) return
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
    if (m.post) return m.post
    return e.lanes ? e.lanes[m.lane].route[m.progress] : e.route[e.index + m.slot]
  }
  inRange(m, q) {
    const e = this.data.active
    if (!e || m.eventId !== e.id) return false
    // Leave room for the longer flanking route around the barn at 20 ticks/s.
    if (m.track.length >= 720 || (m.track.length >= 420 && !(m.hurtAt+12000>this.game.now))) m.returning = true
    if (m.returning) return false
    const distance = dist(q, this.post(m))
    // Defenders can intercept the column before it reaches its final posts.
    const approaching=e.posts && dist(m,m.post)>1 && dist(m,q)<8 && dist(e,q)<48
    if (!approaching && distance > pursuitRadius(e)) return false
    if (m.runner && !retaliating(m,q,this.game.now)) return false
    if (approaching && (!m.assault || retaliating(m,q,this.game.now))) return true
    if (m.target===q.id && (m.hurtAt+12000>this.game.now || m.warnUntil>this.game.now)) return true
    if (e.route || retaliating(m, q, this.game.now) || (m.warned===q.id && m.warnUntil>this.game.now)) return true
    if (e.paths || m.post) return distance <= (m.assault ? 6 : 20)
    if (m.target === q.id && dist(m, q) < 3) return true
    if (e.kind === 'siege' && e.tactic === 'sturm' && e.members.find((a) => a.hp > 0) === m)
      return distance <= 16
    return distance <= (e.tactic === 'sturm' ? 6 : e.tactic === 'zange' && m.slot % 2 ? 9 : 16)
  }
  blocks(h) {
    const e = this.data.active
    const touches = (p) => dist(h, p) < h.r + 0.7
    if (this.data.recovery?.some(r=>r.cart?.path.some(touches))) return true
    return (
      e &&
      (e.posts?.some((p,i)=>{
        const dx=e.paths[i].x-p.x,dz=e.paths[i].z-p.z
        const t=Math.max(0,Math.min(1,((h.x-p.x)*dx+(h.z-p.z)*dz)/(dx*dx+dz*dz)))
        return touches({x:p.x+t*dx,z:p.z+t*dz})
      }) || e.paths && dist(h,e)<h.r+14 || e.route?.some(touches) ||
        e.lanes?.some((l) => l.route.some(touches)) ||
        e.members.some((m) => touches(m) || m.track.some(touches)))
    )
  }
  march(m, dt) {
    const e = this.data.active
    if (!e || e.id !== m.eventId || m.shotUntil > this.game.now || m.rootUntil > this.game.now) return
    // Retrace actual movement, including short steps around cover, at a constant
    // speed. Consuming a whole tick per breadcrumb made slow approaches sticky.
    const slow = m.slow > this.game.now ? 0.45 : 1
    let budget = 5.2 * dt * slow
    while (m.track.length && budget > 0) {
      const previous=m.track.at(-1), length=dist(m,previous)
      m.a=Math.atan2(previous.x-m.x,previous.z-m.z)
      if(length>budget) {
        m.x+=Math.sin(m.a)*budget
        m.z+=Math.cos(m.a)*budget
        return
      }
      Object.assign(m,m.track.pop())
      budget-=length
      if(!m.track.length) {
        m.returning=false
        return
      }
    }
    const to=this.post(m), d=dist(m,to)
    const speed = e.posts ? (m.role==='ram' ? 2.65 : m.assault ? 4.25 : 3.65)
      : e.tactic === 'sturm' ? 2.45 : 1.75
    const step = speed * dt * slow
    if (d > 0) m.a = Math.atan2(to.x - m.x, to.z - m.z)
    if (d <= step) {
      m.x = to.x
      m.z = to.z
      m.returning=false
      if (e.lanes && !m.post) attackObjective(this, e, m)
    } else {
      m.x += Math.sin(m.a) * step
      m.z += Math.cos(m.a) * step
    }
  }
}
