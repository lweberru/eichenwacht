import { rescueWave } from './floorTrials.js'
import { extra } from './battleNotes.js'
import { invisible } from './karma.js'
import { dist } from '../client/world.js'
import { species } from '../client/depths.js'
import { samePlane } from './instances.js'

const frost = ['bat', 'drake', 'wraith', 'astralLord', 'astralWeaver', 'lich', 'mammoth']
const flame = ['dragon', 'wyrm', 'spider', 'cultist', 'obsidianGolem']
const beasts = ['wolf', 'bear', 'boar', 'harpy', 'skeleton', 'orc', 'orcChief', 'troll', 'croc', 'shark', 'mammoth', 'hydra', 'manticore']
const phasedBossTypes = new Set(['colossus', 'astralLord', 'crystalColossus', 'astralWeaver'])

// Small mobs stick to quick basic strikes unless promoted to elite/event.
export const smallMobs = new Set([
  'slime',
  'spider',
  'bat',
  'crab',
  'cobra',
  'toad',
  'wolf',
  'orc',
  'wraith',
])

const chargeTypes = new Set(['boar', 'bear', 'beetle', 'shark', 'croc', 'dreadKnight', 'drowBlade', 'mammoth'])
const coneTypes = new Set([
  'skeleton',
  'scorpion',
  'mimic',
  'orcChief',
  'drowScout',
  'drake',
  'wyrm',
  'dragon',
  'serpent',
  'hydra',
  'manticore',
])
const slamTypes = new Set(['treant', 'troll', 'golem', 'colossus', 'crystalColossus', 'warden', 'obsidianGolem'])

export function isSmallMob(m) {
  if (!m) return true
  if (m.elite || m.eventId || phasedBossTypes.has(m.type)) return false
  const kind = species[m.type]
  if (!kind || !kind.dmg) return true
  return smallMobs.has(m.type)
}

export function isPhasedBoss(m) {
  return Boolean(m && (m.elite === 'boss' || phasedBossTypes.has(m.type)))
}

export function setWindup(g, m, now, delay, kind, tech, maneuver) {
  m.maneuver = maneuver
  m.windupUntil = now + delay
  m.windupDelay = delay
  m.windupKind = kind
  m.windupTech = tech
  g.event(m, 'windup-' + kind, m, undefined, { delay })
}

function phaseMessage(m, phase) {
  const label = m.title || species[m.type]?.name || 'Boss'
  if (m.type === 'colossus' || m.type === 'crystalColossus')
    return phase === 2
      ? label + ' lässt den Boden erzittern – weicht den Kristallringen aus!'
      : label + ' bricht in tödliche Kristallsplitter aus – Bewegung halten!'
  if (m.type === 'astralLord' || m.type === 'astralWeaver')
    return phase === 2
      ? label + ' zerreißt den Raum – meidet die leuchtenden Rissfelder!'
      : label + ' entfesselt den Sternenwirbel – weicht den Einschlägen aus!'
  return phase === 2
    ? label + ' gerät in Raserei – weicht den markierten Flächen aus!'
    : label + ' sammelt seine letzte Kraft für einen vernichtenden Ansturm!'
}

// Interrupt a regular (non-boss) mob's telegraphed big attack and open a counter window.
export function interruptWindUp(g, m, p) {
  if (!m || m.name || !(m.windupUntil > g.now)) return false
  if (isPhasedBoss(m) || m.elite === 'boss') return false
  const before = g.hazards.zones.length
  g.hazards.zones = g.hazards.zones.filter((z) => z.source !== m.id)
  m.windupUntil = 0
  m.windupDelay = 0
  m.windupKind = undefined
  m.windupTech = undefined
  m.maneuver = undefined
  if (g.hazards.zones.length === before) return false
  m.exposedUntil = Math.max(m.exposedUntil || 0, g.now + 2600)
  m.attackAt = Math.max(m.attackAt || 0, g.now + 1300)
  const label = m.title || species[m.type]?.name || 'Gegner'
  g.note(p, 'Unterbrochen! ' + label + ' gerät kurz ins Wanken.', 'gold')
  extra(g,m,p,'interrupted',1)
  g.event(m, 'interrupt', m)
  return true
}

// Check boss HP thresholds (65% -> Phase 2, 30% -> Phase 3) and fire a clearly telegraphed salvo.
export function triggerBossPhase(g, m, q, strike) {
  if (!isPhasedBoss(m) || !m.max) return false
  const frac = m.hp / m.max
  const current = m.phase || 1
  const next = frac <= 0.3 ? 3 : frac <= 0.65 ? 2 : 1
  if (next <= current) return false
  m.phase = next
  const notice = phaseMessage(m, next)
  for (const p of g.players) {
    if (samePlane(p, m) && dist(p, m) <= 30) g.note(p, notice, 'gold')
  }
  const type =
    m.type === 'colossus' || m.type === 'crystalColossus'
      ? 'quake'
      : m.type === 'astralLord' || m.type === 'astralWeaver'
        ? 'shock'
        : flame.includes(m.type)
          ? 'fire'
          : frost.includes(m.type)
            ? 'ice'
            : beasts.includes(m.type)
              ? 'roar'
              : 'shock'
  m.pattern = (m.pattern || 0) + 1
  const delay = 2000
  const r = next === 3 ? 3.5 : 3.2
  const damage = Math.round(strike * (type === 'roar' ? 1.1 : next === 3 ? 1.5 : 1.38))
  // Wave 1 targets the primary aggressor (plus any well-separated nearby allies, never overlapping).
  const wave1 = [{ x: q.x, z: q.z }]
  for (const p of g.players)
    if (
      !invisible(p, g.now) && samePlane(m,p) &&
      wave1.length < (next === 3 ? 3 : 2) &&
      dist(m, p) < 13 &&
      wave1.every((v) => dist(v, p) > r * 1.65)
    )
      wave1.push({ x: p.x, z: p.z })
  for (const spot of wave1) {
    g.hazards.zones.push({
      ...spot,
      r,
      shape: 'circle',
      ice: type === 'ice',
      tech: type,
      phase: next,
      source: m.id,
      delay,
      until: g.now + delay,
      damage,
      instance: m.instance || null,
    })
  }
  rescueWave(g,m,q,g.hazards.zones[g.hazards.zones.length-wave1.length])
  // Wave 2 follows 1.4s later as staggered perimeter rings around the boss, rewarding movement without overlapping wave 1.
  const ringCount = next === 3 ? 4 : 3
  const wave2Delay = delay + 1400
  for (let i = 0; i < ringCount; i++) {
    const a = (i * Math.PI * 2) / ringCount + next * 0.4
    g.hazards.zones.push({
      x: m.x + Math.sin(a) * 3.8,
      z: m.z + Math.cos(a) * 3.8,
      r: 2.6,
      shape: 'circle',
      ice: false,
      tech: 'quake',
      phase: next,
      source: m.id,
      delay: wave2Delay,
      until: g.now + wave2Delay,
      damage,
      instance: m.instance || null,
    })
  }
  setWindup(g, m, g.now, delay, 'slam', type)
  m.techAt = g.now + wave2Delay + 2800
  m.attackAt = g.now + delay + 900
  return true
}

export function windUp(g, m, q, strike) {
  if (isSmallMob(m)) return false
  const boss = m.elite === 'boss' || phasedBossTypes.has(m.type)
  const enraged = (m.elite || phasedBossTypes.has(m.type)) && m.hp < m.max * (boss ? 0.6 : 0.33)
  const attacks = (m.attacks = (m.attacks || 0) + 1)
  if (attacks === 1 || m.techAt > g.now || m.type === 'warden') return false
  if (triggerBossPhase(g, m, q, strike)) return true

  const aim = Math.atan2(q.x - m.x, q.z - m.z)
  m.a = aim
  const step = (m.pattern = (m.pattern || 0) + 1)
  const alternate = (m.elite || phasedBossTypes.has(m.type)) && step % 2 === 0
  if (alternate && m.elite === 'boss' && g.hunts.quakes?.nearWave(m, g.now)) return false
  const type = alternate
    ? 'quake'
    : flame.includes(m.type)
      ? 'fire'
      : frost.includes(m.type)
        ? 'ice'
        : beasts.includes(m.type)
          ? 'roar'
          : 'shock'

  // Choose tactical attack shape by creature archetype (bosses keep circle/quake compatibility).
  let shape = 'circle'
  let windupKind = 'cast'
  if (type === 'quake' || (!boss && slamTypes.has(m.type))) {
    shape = 'circle'
    windupKind = 'slam'
  } else if (!boss && chargeTypes.has(m.type)) {
    shape = 'line'
    windupKind = 'charge'
  } else if (!boss && coneTypes.has(m.type)) {
    shape = 'cone'
    windupKind = 'cleave'
  } else if (boss) {
    windupKind = type === 'roar' ? 'cleave' : type === 'quake' ? 'slam' : 'cast'
  }

  const delay = boss
    ? 1750
    : shape === 'line'
      ? 1400
      : shape === 'cone'
        ? 1550
        : windupKind === 'slam'
          ? 1650
          : 1500
  const r = boss ? 3.9 : m.elite ? 3.2 : shape === 'cone' ? 5.2 : windupKind === 'slam' ? 3.3 : 2.5
  const damage = Math.round(strike * (type === 'roar' ? 1.15 : shape === 'line' ? 1.45 : 1.42))

  if (shape === 'line') {
    const length = m.elite ? 7.2 : 6.0
    const width = m.elite ? 2.5 : 2.1
    g.hazards.zones.push({
      x: m.x,
      z: m.z,
      a: aim,
      length,
      width,
      r: length,
      shape: 'line',
      ice: type === 'ice',
      tech: type,
      source: m.id,
      delay,
      until: g.now + delay,
      damage,
      instance: m.instance || null,
    })
  } else if (shape === 'cone') {
    const arc = m.elite ? 1.95 : 1.65
    g.hazards.zones.push({
      x: m.x,
      z: m.z,
      a: aim,
      r,
      arc,
      shape: 'cone',
      ice: type === 'ice',
      tech: type,
      source: m.id,
      delay,
      until: g.now + delay,
      damage,
      instance: m.instance || null,
    })
  } else {
    const centered = type === 'quake' || windupKind === 'slam' || (type === 'roar' && dist(m, q) < 2)
    const point = centered ? m : q
    const points = [{ x: point.x, z: point.z }]
    if (enraged)
      for (const p of g.players)
        if (
          !invisible(p, g.now) &&
          points.length < (boss ? 3 : 2) &&
          dist(m, p) < 13 &&
          points.every((v) => dist(v, p) > r * 1.65)
        )
          points.push({ x: p.x, z: p.z })
    for (const spot of points)
      g.hazards.zones.push({
        ...spot,
        r,
        shape: 'circle',
        ice: type === 'ice',
        tech: type,
        source: m.id,
        delay,
        until: g.now + delay,
        damage,
        instance: m.instance || null,
      })
  }

  setWindup(g, m, g.now, delay, windupKind, type)
  m.techAt = g.now + (boss ? (enraged ? 3800 : 5800) : m.elite ? (enraged ? 5400 : 7200) : 8600)
  m.attackAt = g.now + delay + 800
  return true
}
