import { spareAnimal } from './taming.js'
import { record as battleNote } from './battleNotes.js'
import { clearShot } from '../client/cover.js'
import { syncMyth } from './mythicCombat.js'
import { runeWords } from '../client/runeWords.js'
import { maxima } from '../client/progression.js'
import { species, sight } from '../client/depths.js'
import { dist, safe } from '../client/world.js'
import { samePlane } from './instances.js'

export const wordTimers = ['oakUntil', 'pathUntil', 'bastionUntil', 'rockUntil']
export function clearWord(p) {
  for (const key of wordTimers) delete p[key]
  delete p.wordState
}

// Keep discoveries, preference and cooldowns separate from transient effects.
// A trial never writes to the real book, even with partly real equipment.
export function syncWords(p) {
  if (!p.bag || (!p.runeVersion && !p.runeTrial)) return
  syncMyth(p)
  const { active, ready, power } = runeWords(p)
  if (!p.runeTrial)
    for (const word of ready) {
      const known = (p.knownWords ??= [])
      if (!known.includes(word.id)) known.push(word.id)
    }
  if (
    p.wordState &&
    (p.wordState.id !== active?.id || p.wordState.power !== power || p.wordState.trial !== !!p.runeTrial)
  )
    clearWord(p)
  if (!active) return
  return (p.wordState ??= { id: active.id, power, trial: !!p.runeTrial })
}

function ready(g, p, id, seconds) {
  if (p.wordReady?.[id] > g.now) return false
  p.wordReady ??= {}
  p.wordReady[id] = g.now + seconds * 1000
  return true
}

export function assistWord(g, p, q, healing) {
  const w = syncWords(p)
  if (
    !w ||
    p.hp <= 0 ||
    p.death ||
    !samePlane(p, q) ||
    !(q.hp > 0) ||
    q.death ||
    dist(p, q) > 18 ||
    !sight(p, q)
  )
    return
  if (
    w.id === 'hope' &&
    healing &&
    q.hp < maxima(q).hp * 0.35 &&
    !(q.hopeUntil > g.now) &&
    ready(g, p, w.id, 18)
  ) {
    q.hopeHP = Math.ceil((maxima(q).hp * w.power) / (g.arena || q.duelUntil > g.now ? 200 : 100))
    q.hopeUntil = g.now + 5000
    g.event(p, 'aegis', q)
  }
  if (w.id === 'oak' && ready(g, p, w.id, 12)) {
    p.oakUntil = g.now + 5000
    g.event(p, 'ward', p)
  }
}

export function wordDefense(g, p, d, killer, magic, ranged, area) {
  const w = syncWords(p)
  if (!w) return d
  const pvp = !!killer?.name
  if (
    (w.id === 'oak' && p.oakUntil > g.now) ||
    (w.id === 'path' && p.pathUntil > g.now && !magic && !ranged && !area && killer)
  )
    return Math.max(1, Math.round(d * (1 - w.power / (pvp ? 200 : 100))))
  return d
}

export function mitigatedMagic(g, p, pvp) {
  const w = syncWords(p)
  if (w?.id === 'dawn' && p.mp < maxima(p).mp && ready(g, p, w.id, 4)) {
    p.mp = Math.min(maxima(p).mp, p.mp + w.power / (pvp ? 2 : 1))
    g.event(p, 'ward', p)
  }
}

export function wordSprint(g, p, length) {
  const w = syncWords(p)
  if (w?.id !== 'path') return
  w.distance = length ? (w.distance || 0) + length : 0
  if (w.distance >= 4 && ready(g, p, w.id, 10)) {
    w.distance = 0
    p.pathUntil = g.now + 4000
    g.event(p, 'shield-block', p)
  }
}

export function wordTick(g, p) {
  const w = syncWords(p)
  if (!w || p.hp <= 0 || p.death) return
  if (
    w.id === 'unyielding' &&
    p.hp < maxima(p).hp * 0.35 &&
    (p.slow > g.now || p.rootUntil > g.now || p.caltropsUntil > g.now) &&
    ready(g, p, w.id, w.power * (p.duelUntil > g.now || g.arena ? 2 : 1))
  ) {
    delete p.slow
    delete p.rootUntil
    delete p.caltropsUntil
    g.war?.remove((e) => e.target === p && !e.stun && (e.id === 'F04' || e.id === 'F08'))
    g.event(p, 'will', p)
  }
  if (w.id !== 'bastion' || !w.shield) return
  if (p.guardianUntil > g.now && p.guardianHP > 0) return
  if (!w.next) {
    const start = Math.min(g.now, w.shield)
    w.next = start + 1000
    p.bastionUntil = start + 5000
  }
  if (g.now < w.next) return
  const count = 1 + Math.floor((Math.min(g.now, p.bastionUntil) - w.next) / 1000)
  w.next += count * 1000
  const max = maxima(p).hp
  const heal = Math.min(max - p.hp, g.healing(p, (count * max * w.power) / (w.pvp ? 1000 : 500)))
  if (heal > 0) {
    battleNote(g,p,'healed',heal)
    p.hp += heal
    g.event(p, 'lifetick', p, Math.ceil(heal))
  }
  if (w.next > p.bastionUntil) {
    delete w.shield
    delete w.next
  }
}

const armoured = new Set([
  'golem',
  'obsidianGolem',
  'colossus',
  'dreadKnight',
  'warden',
  'beetle',
  'crab',
  'orcChief',
])
export function rockDamage(g, p, m, damage) {
  if (!(p.rockUntil > g.now) || m.name) return damage
  const w = syncWords(p)
  if (w?.id !== 'rock' || !m.id || w.target !== m.id) return damage
  delete p.rockUntil
  delete w.target
  const bonus = Math.round((damage * w.power) / 100)
  g.event(p, 'counter', m, bonus)
  return damage + bonus
}

// Called only for a successful, primary direct attack. Never grant a second
// trigger from an extra bolt, an area victim, a pet or periodic damage.
export function wordStrike(g, p, m, dealt, hit = {}) {
  const w = syncWords(p)
  if (!w) return 0
  const pvp = !!m.name
  if (w.id === 'moon' && p.hp < maxima(p).hp * 0.4) return w.power
  if (w.id === 'rock' && hit.crit && m.id && !pvp && m.hp > 0 && (m.elite || armoured.has(m.type))) {
    w.target = m.id
    p.rockUntil = g.now + 6000
  }
  if (
    (w.id === 'winter' && !pvp && hit.crit && m.slow > g.now && ready(g, p, w.id, 3)) ||
    (w.id === 'night' && hit.hidden && ready(g, p, w.id, 10))
  ) {
    p.sp = Math.min(maxima(p).sp, p.sp + w.power / (pvp ? 2 : 1))
    g.event(p, 'ward', p)
  }
  if (w.id === 'tempest' && hit.technique) {
    w.count = ((w.count || 0) + 1) % 5
    if (!w.count && m.hp > 0) {
      const d = Math.max(1, Math.round((dealt * w.power) / (pvp ? 200 : 100)))
      g.event(p, 'jump', m, d)
      g.hit(p, m, d, true, true, true, p.weapon)
    }
  }
  return 0
}

export function spreadEmbers(g, p, m) {
  if (!m.burn || m.burn.spread || m.burn.until < g.now || p.hp <= 0 || p.death) return
  const w = syncWords(p)
  if (w?.id !== 'ashes' || p.wordReady?.ashes > g.now) return
  let nearest,
    range = 5
  for (const q of g.mobs) {
    if (q === m || q.hp <= 0 || q.pet || q.type === 'dummy' || !species[q.type]?.dmg || q.burn?.until > g.now)
      continue
    const gap = dist(q, m)
    if (
      gap > range ||
      spareAnimal(q, p, g.now) ||
      !samePlane(p, q) ||
      dist(p, q) > 25 ||
      safe(q) ||
      !g.hunts.canHit(p, q) ||
      !clearShot(g, m, q) ||
      !clearShot(g, p, q)
    )
      continue
    nearest = q
    range = gap
  }
  if (!nearest) return
  ready(g, p, w.id, 4)
  nearest.burn = { by: p.id, dmg: w.power, next: g.now + 1000, until: g.now + 4000, spread: true }
  g.event(m, 'burn', nearest)
}
