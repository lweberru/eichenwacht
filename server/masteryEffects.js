import { mastery, actionPower, sharedTimers, sacrifice } from '../client/masteries.js'
import { maxima } from '../client/progression.js'
import { dist } from '../client/world.js'

export function prime(p, id, now, target) {
  if (mastery(p, id) < 100 || p.finishLock > now || p.finish?.until > now) return
  p.finish = { id, until: now + 6000, target: target?.id, weapon: p.weapon }
}
export function spend(p, id, now, target) {
  const f = p.finish
  if (
    !f ||
    f.id !== id ||
    f.weapon !== p.weapon ||
    !(f.until > now) ||
    mastery(p, id) < 100 ||
    (f.target && f.target !== target?.id)
  )
    return false
  delete p.finish
  p.finishLock = now + 45000
  return true
}
function protect(p, amount, until) {
  if (!(p.bloodShield?.until > until - 3000) || p.bloodShield.amount < amount)
    p.bloodShield = { amount, until }
}
export function absorbBlood(p, now, damage) {
  const shield = p.bloodShield
  if (shield?.until > now && damage > 0) {
    const block = Math.min(shield.amount, damage)
    shield.amount -= block
    return damage - block
  }
  return damage
}
export function releaseMagic(g, p, key, spell, foe) {
  const now = g.now,
    life = maxima(p).hp
  for (const [seconds, ...keys] of sharedTimers) {
    if (!keys.includes(key)) continue
    for (const k of keys)
      if (p.book.includes(k)) p.cooldowns[k] = Math.max(p.cooldowns[k] || 0, now + seconds * 1000)
  }
  const cost = sacrifice(p, key)
  if (cost) {
    p.hp -= life * cost
    p.offeredUntil = now + 6000
  }
  if (key === 'bloodmark')
    p.bloodMark = {
      target: foe.id,
      until: now + Math.round((spell.duration ?? 6) * 1000 * actionPower(p, key)) + (mastery(p, 'blood') >= 25 ? 1000 : 0),
    }
  else if (key === 'veil') {
    delete p.ward
    p.bloodShield = { amount: life * 0.1 * actionPower(p, key), until: now + (spell.duration ?? 4) * 1000 }
  } else if (key === 'gust') {
    p.gustUntil = now + Math.round((spell.duration ?? 2) * 1000 * actionPower(p, key)) + (mastery(p, 'storm') >= 50 ? 250 : 0)
    p.gustOrigin = { x: p.x, z: p.z }
  } else return false
  g.event(p, key, foe || p)
  return true
}
export function fireContact(p, key, target, now) {
  if (mastery(p, 'flame') < 100) return
  const prev = p.lastFlame
  if (prev?.key !== key && prev?.target === target.id && prev.until >= now) prime(p, 'flame', now, target)
  p.lastFlame = { key, target: target.id, until: now + 5000 }
}
export function spellFactor(p, key, foe, now) {
  if (key === 'splinter')
    return foe.slow > now || (foe.elite && p.lastIce?.target === foe.id && p.lastIce.until > now) ? 1.15 : 1
  let bonus = 0
  if (
    (key === 'fire' && mastery(p, 'flame') >= 10) ||
    (key === 'sting' && mastery(p, 'blood') >= 10) ||
    (key === 'arcspark' && mastery(p, 'storm') >= 10) ||
    (key === 'ray' && mastery(p, 'light') >= 10)
  )
    bonus += 0.03
  if (['fire', 'burst', 'meteor'].includes(key) && spend(p, 'flame', now, foe)) bonus += 0.1
  if (key === 'bolt' && spend(p, 'storm', now)) bonus += 0.08
  if (key === 'ray' && spend(p, 'light', now)) bonus += 0.1
  return 1 + Math.min(0.12, bonus)
}
export function afterMagic(g, p, key, target, lost, factor, offer) {
  if (!(lost > 0) || p.hp <= 0 || target.type === 'dummy') return
  const now = g.now,
    max = maxima(p)
  if (key === 'ray') p.lightSparkUntil = now + 6000
  if ((key === 'ray' || key === 'bolt') && factor > 1.05) p.mp = Math.min(max.mp, p.mp + 3)
  if (['fire', 'burst', 'meteor'].includes(key)) fireContact(p, key, target, now)
  if (key === 'ice' || key === 'blizzard') p.lastIce = { target: target.id, until: now + 2000 }
  if (key === 'splinter' && factor > 1) prime(p, 'frost', now)
  if (key === 'drain' && mastery(p, 'blood') >= 75) p.mp = Math.min(max.mp, p.mp + 2)
  if (p.bloodMark?.target !== target.id || !(p.bloodMark.until > now)) return
  if (key === 'bloodreap' || key === 'sting') {
    const value = key === 'sting' ? Math.min(offer, lost) : Math.min(max.hp * 0.06, lost * 0.3)
    p.hp = Math.min(max.hp, p.hp + g.healing(p, value))
    if (key === 'bloodreap') {
      delete p.bloodMark
      if (p.offeredUntil > now && mastery(p, 'blood') >= 100) {
        prime(p, 'blood', now)
        if (spend(p, 'blood', now)) protect(p, max.hp * 0.04, now + 3000)
      }
    }
  }
}
export function lightHeal(g, p, q, n) {
  if (n > 0 && q.hp < maxima(q).hp && p?.lightSparkUntil > g.now) {
    delete p.lightSparkUntil
    prime(p, 'light', g.now)
    return 1.05 * n
  }
  return n
}
export function artBoost(g, s, a, m) {
  const { p } = s,
    { id, count } = a
  if (!p.mastery?.plan) return 1
  let bonus = 0
  if ((id === 'N01' && mastery(p, 'assault') >= 10) || (id === 'F01' && mastery(p, 'sniper') >= 10))
    bonus += 0.03
  if (id === 'N06' && count === 2 && a.first === m && mastery(p, 'assault') >= 50) bonus += 0.05
  if (id === 'N07' && spend(p, 'guard', g.now)) return 1 + 0.6 / a.art.factor
  if ((id === 'N01' || id === 'N23') && spend(p, 'assault', g.now, m)) bonus += 0.1
  if (a.art.group === 'ranged' && count === 1 && spend(p, 'trapper', g.now, m)) bonus += 0.1
  if (
    ['F12', 'F20'].includes(id) &&
    mastery(p, 'sniper') >= 100 &&
    g.war.marked(p, m) &&
    g.now - Math.max(s.movedAt || 0, p.aimStarted || g.now) >= 2000
  ) {
    prime(p, 'sniper', g.now, m)
    if (spend(p, 'sniper', g.now, m)) bonus += 0.08
  }
  return 1 + Math.min(0.12, bonus)
}
export function artContact(g, p, a, m) {
  if (a.id === 'N05' && mastery(p, 'assault') >= 100) p.feintHit = { target: m.id, until: g.now + 5000 }
  if (a.id === 'N06') {
    if (a.count === 1) a.first = m
    else if (a.first === m && p.feintHit?.target === m.id && p.feintHit.until >= g.now)
      prime(p, 'assault', g.now, m)
  }
  if ((a.id === 'F13' && mastery(p, 'trapper') >= 25) || (a.id === 'N11' && mastery(p, 'assault') >= 75))
    p.sp = Math.min(maxima(p).sp, p.sp + 3)
}
export function walking(p, now) {
  if (p.finish && (p.finish.until <= now || p.finish.weapon !== p.weapon)) delete p.finish
  if (p.gustOrigin && p.gustUntil > now && dist(p, p.gustOrigin) >= 4) {
    prime(p, 'storm', now)
    delete p.gustOrigin
  }
}
