import { restHerd } from './herds.js'
import { found } from './deeds.js'
import { available } from './practice.js'
import { perform } from './performance.js'
import { randomUUID } from 'node:crypto'
import { species, sight } from '../client/depths.js'
import { mounts } from '../client/mounts.js'
import { dist, names, safe } from '../client/world.js'
import { train, rank } from '../client/progression.js'
import { odds, canKeep, tameMs } from '../client/taming.js'
import { pursue } from './pursuit.js'

// The handler can still attack deliberately. Other players keep their own
// targets, even if they try to tame the same animal a few seconds later.
export function spareAnimal(m, p, now) {
  return (m.tamer && m.tamer === p.id) || (m.trust?.until > now && m.trust.owner === p.id) ||
    m.tameGrace?.get(p) > now
}

// One short-lived offer per handler. Never persist a live monster reference in a character.
function waiting(g, s) {
  const m = s.bond
  return (
    m?.hp > 0 &&
    m.trust?.owner === s.p.id &&
    m.trust.until > g.now &&
    !s.p.death &&
    !s.p.jail &&
    !s.p.trip &&
    !s.p.room &&
    dist(s.p, m) <= 4 &&
    sight(s.p, m)
  )
}
export function offer(g, s) {
  if (!waiting(g, s)) return
  const m = s.bond
  return {
    id: m.id,
    token: m.trust.token,
    type: m.type,
    until: m.trust.until,
    available: canKeep(s.p, m.type),
  }
}
export function release(s) {
  const m = s.bond
  if (s.taming) {
    if (m?.tamer === s.p.id) {
      delete m.tamer
      if (m.peace === s.taming.until) m.peace = 0
    }
    if (s.activity?.kind === 'tame') delete s.activity
    delete s.taming
  }
  if (m?.trust?.owner === s.p.id) {
    delete m.trust
    m.peace = 0
  }
  delete s.bond
}
export function respond(g, s, msg) {
  const { p, bond: m } = s
  if (!waiting(g, s) || msg.item !== m.trust.token || !g.mobs.includes(m))
    return g.note(p, 'Dieses Tier wartet nicht mehr hier.', 'bad')
  const animal = species[m.type]
  if (msg.op === 'letGo') {
    perform(g, p, 'release', m)
    release(s)
    m.peace = g.now + 2500
    return g.note(p, animal.name + ' bleibt in der Wildnis.')
  }
  if (!canKeep(p, m.type))
    return g.note(
      p,
      mounts[m.type] ? 'Diese Rasse ist schon im Stall.' : 'Alle sechs Tierplätze sind belegt.',
      'bad',
    )
  perform(g, p, 'call', m)
  if (mounts[m.type]) {
    p.steeds.push(m.type)
    p.favorite ??= m.type
  } else {
    ;(p.petProgress ??= []).unshift({ type: m.type, xp: 0 })
    p.pets.unshift(m.type)
    delete p.stabled
    s.pet = null
  }
  release(s)
  m.hp = 0
  m.returnAt = g.now + m.seconds * 1000
  restHerd(g,m)
  g.note(
    p,
    animal.name +
      (mounts[m.type] ? ' aufgenommen. Aufsteigen unter Heim & Tiere.' : ' begleitet dich jetzt.'),
  )
}
export function attempt(g, s, m, pay) {
  const { p } = s,
    now = g.now,
    animal = species[m.type]
  const fail = (text) => g.note(p, text, 'bad')
  if (s.taming) return fail('Du zähmst bereits ein Tier.')
  if (m.tamer) return fail('Dieses Tier wird gerade gezähmt.')
  if (m.elite || m.eventId || !animal.tame) return fail('Dieses Monster lässt sich nicht zähmen.')
  if (m.trust?.until > now)
    return fail(
      m.trust.owner === p.id
        ? 'Wähle Aufnehmen oder Freilassen.'
        : 'Das Tier hat gerade Vertrauen zu jemand anderem gefasst.',
    )
  if (p.tamingAt > now || m.flight?.until > now || m.anger?.until > now)
    return fail('Lass das Tier kurz zur Ruhe kommen.')
  if (animal.dmg && m.hp > m.max * (0.5 + rank(p, 'tame') * 0.004))
    return fail('Schwäche das Tier zuerst auf ' + Math.floor(50 + rank(p, 'tame') * 0.4) + ' % Leben.')
  if (!odds(p, m.type)) return fail('Tierzähmung ' + animal.need + ' benötigt.')
  const amount = animal.amount || 1
  if (!pay(p, { [animal.food]: amount })) return fail(amount + ' × ' + names[animal.food] + ' benötigt.')
  release(s)
  perform(g, p, 'tame', m, animal.food)
  // Keep the reservation on the session and animal, never in the save.
  s.bond = m
  s.taming = { id: m.id, type: m.type, start: now, until: now + tameMs }
  m.tamer = p.id
  m.peace = s.taming.until
  m.target = m.chase = m.homeward = null
  m.goal = null
  m.a = Math.atan2(p.x - m.x, p.z - m.z)
  delete m.anger
  delete m.flight
  delete m.trust
}

export function interruptTaming(g, s) {
  if (!s?.taming) return
  release(s)
  s.p.tamingAt = g.now + 2500
  g.note(s.p, 'Zähmen abgebrochen.', 'bad')
}

// Check after movement, attacks and projectiles, including on the last tick.
export function tendAnimal(g, s) {
  const { p, bond: m, taming } = s
  const now = g.now
  if (s.away || s.match || s.saddle || p.death || p.hp <= 0 || p.jail || p.trip || p.room ||
      s.activity?.kind !== 'tame' || m?.tamer !== p.id || m.hp <= 0 || m.type !== taming.type ||
      dist(p, m) > 4 || !sight(p, m) || (now >= taming.until && !g.mobs.includes(m)))
    return interruptTaming(g, s)
  if (now < taming.until) return
  const animal = species[m.type]
  const chance = odds(p, m.type)
  const fail = text => g.note(p, text, 'bad')
  release(s)
  train(p, available(p,'tame',now,60000,m.id) ? 'tame' : { key:'tame', points:2 })
  p.tamingAt = now + 2500
  const roll = (g.tameRoll?.() ?? Math.random()) * 100
  if (roll < chance) {
    found(g,p,'tamed',m.type)
    m.trust = { owner: p.id, token: randomUUID(), until: now + 20000 }
    m.peace = m.trust.until
    s.bond = m
    g.event(p, 'heal', m)
    return g.note(p, animal.name + ' vertraut dir. Tierzähmung geübt.', 'gold')
  }
  // Covers the eight-second outburst and the start of a fresh attempt.
  m.tameGrace ??= new WeakMap()
  m.tameGrace.set(p, now + 12000)
  g.cry(m, 'alert')
  // The top fifth of failed rolls provoke the animal, only in the wilderness.
  if (roll >= 100 - (100 - chance) * 0.2 && !safe(m) && !safe(p)) {
    m.anger = { owner: p.id, until: now + 8000 }
    m.attackAt = now + 950
    g.engage(p)
    return fail('Tierzähmung geübt · ' + animal.name + ' wird wütend und greift an! · Kein automatischer Gegenangriff für 12 Sekunden')
  }
  const a = dist(p, m) < 0.05 ? m.a || 0 : Math.atan2(m.x - p.x, m.z - p.z)
  m.flight = { x: m.x + Math.sin(a) * 8, z: m.z + Math.cos(a) * 8, until: now + 2800 }
  return fail('Tierzähmung geübt · ' + animal.name + ' flieht.')
}
export function angry(m, p, now) {
  return !!m.anger && m.anger.until > now && m.anger.owner === p.id
}
export function react(g, m, dt) {
  if (m.tamer) return true
  if (m.trust) {
    const holder = g.online.get(m.trust.owner)
    if (holder?.bond === m && waiting(g, holder)) return true
    delete m.trust
    m.peace = 0
  }
  if (m.flight) {
    if (m.flight.until > g.now) {
      if (dist(m, m.flight) > 0.2) pursue(g, m, m.flight, null, Math.min(0.22, dt * 3.6))
      return true
    }
    delete m.flight
  }
  if (m.anger?.until <= g.now) {
    delete m.anger
    m.target = null
  }
  return false
}
