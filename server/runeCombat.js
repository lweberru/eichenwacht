import { pvpFrostMs } from '../client/pvpMagic.js'
import { spareAnimal } from './taming.js'
import { record as battleNote } from './battleNotes.js'
import { clearShot } from '../client/cover.js'
import { syncWords, wordStrike } from './runeWords.js'
import { activeStone, runePower } from '../client/gear.js'
import { maxima } from '../client/progression.js'
import { dist, safe } from '../client/world.js'
import { species } from '../client/depths.js'
import { applyElementStatus, elementMultiplier } from '../client/affinity.js'
import { samePlane } from './instances.js'

export function attackFactor(p, m) {
  const weapon = activeStone(p, 0)
  const arms = activeStone(p, 2)
  let bonus = weapon?.kind === 'ember' || weapon?.kind === 'frost' ? weapon.power / 100 : 0
  // Creatures have no flat armour. Treat penetration like a small vulnerability.
  if (!m.name && weapon?.kind === 'split') bonus += weapon.power / 200
  if (arms?.kind === 'rage' && p.hp < maxima(p).hp * 0.4) bonus += arms.power / 100
  if (arms?.kind === 'hunt' && !m.name && m.hp < m.max * 0.25) bonus += arms.power / 100
  return 1 + bonus * (m.name ? 0.5 : 1)
}

export function boostDuration(p, q, ms) {
  return p !== q && p.team && p.team === q.team ? Math.round(ms * (1 + runePower(p, 'community'))) : ms
}
export function hinder(m, ms, pvp = true) {
  return ms * (1 - runePower(m, 'freedom') * (pvp ? 0.5 : 1))
}

// Shared by the main target, nearby enemies and field pulses. A shorter
// effect must never cancel a longer slow. Durations don't stack.
export function frostSlow(m, key, now, monsterMs, duelMs = pvpFrostMs[key]) {
  if (m.willUntil > now) return
  const ms = m.name ? duelMs * (m.brace > now ? 0.5 : 1) : monsterMs
  const until = now + hinder(m, ms)
  m.frostUntil = Math.max(m.frostUntil || 0, until)
  m.slow = Math.max(m.slow || 0, until)
}

function trigger(g, p, key, ms) {
  if (p[key] > g.now) return false
  p[key] = g.now + ms
  return true
}

// Only the primary impact of a direct attack calls this. Secondary damage
// uses the normal permission and kill paths without re-entering the proc.
export function onStrike(g, p, m, dealt, weaponId, contact) {
  if (!(dealt > 0) || p.hp <= 0 || p.death || m.type === 'dummy') return
  const stone = activeStone(p, 0)
  if (!stone || weaponId !== stone.id) return
  const pvp = !!m.name
  const extra = wordStrike(g, p, m, dealt, contact)
  if (stone.kind === 'blood') {
    const heal = Math.min(
      maxima(p).hp - p.hp,
      g.healing(p, (dealt * (stone.power + extra)) / (pvp ? 200 : 100)),
    )
    if (heal > 0) {
      battleNote(g,p,'healed',heal)
      p.hp += heal
      g.event(p, 'heal', p, Math.ceil(heal))
    }
    return
  }
  if (m.hp <= 0 || p.runeReady > g.now || stone.kind === 'split') return
  const chance = stone.kind === 'storm' ? stone.power : stone.chance
  if (g.attackRoll() >= chance / (pvp ? 200 : 100)) return
  if (stone.kind === 'storm') {
    const q = (pvp ? g.players : g.mobs)
      .filter(
        (q) =>
          q !== m &&
          q !== p &&
          q.hp > 0 &&
          samePlane(p, q) &&
          !safe(q) &&
          dist(q, m) <= 5 &&
          dist(p, q) <= 25 &&
          (pvp ? g.arena && g.canPvP(p, q) : species[q.type]?.dmg && !q.pet && !spareAnimal(q, p, g.now) && g.hunts.canHit(p, q)) &&
          clearShot(g, p, q) &&
          clearShot(g, m, q),
      )
      .sort((a, b) => dist(a, m) - dist(b, m))[0]
    if (!q) return
    trigger(g, p, 'runeReady', 2000)
    const damage = Math.max(1, Math.round(dealt * 0.4 * elementMultiplier(q.aspect || q.type, 'air')))
    g.event(p, 'jump', q, damage)
    g.hit(p, q, damage, true, true, true, p.weapon)
  } else if (stone.kind === 'frost') {
    if (m.elite === 'boss' || species[m.type]?.dungeonBoss || m.willUntil > g.now) return
    trigger(g, p, 'runeReady', 3000)
    const until = g.now + hinder(m, pvp || m.elite ? 750 : 1500)
    m.frostUntil = Math.max(m.frostUntil || 0, until)
    m.slow = Math.max(m.slow || 0, until)
    g.event(p, 'ice', m)
  } else if (stone.kind === 'ember') {
    trigger(g, p, 'runeReady', 4000)
    if (pvp) g.hit(p, m, Math.min(4, Math.ceil(dealt * 0.08)), true, true, true, p.weapon)
    else if (!m.burn || m.burn.until <= g.now) applyElementStatus(g, p, m, 'fire', dealt, 0)
    g.event(m, 'burn', m)
  }
}

export function absorb(g, p, damage, killer) {
  if (p.hopeUntil > g.now && p.hopeHP > 0) {
    const blocked = Math.min(damage, p.hopeHP)
    damage -= blocked
    p.hopeHP -= blocked
    if (!p.hopeHP) delete p.hopeUntil
  }
  if (p.guardianUntil > g.now && p.guardianHP > 0 && runePower(p, 'guardian')) {
    const blocked = Math.min(damage, p.guardianHP)
    damage -= blocked
    p.guardianHP -= blocked
    if (!p.guardianHP) delete p.guardianUntil
  }
  const power = runePower(p, 'guardian')
  if (
    power &&
    damage > 0 &&
    p.hp > damage &&
    p.hp - damage < maxima(p).hp * 0.25 &&
    trigger(g, p, 'guardianReady', 90000)
  ) {
    p.guardianHP = Math.ceil(maxima(p).hp * power * (killer?.name ? 0.5 : 1))
    p.guardianUntil = g.now + 8000
    const w = syncWords(p)
    if (w?.id === 'bastion') {
      w.shield = p.guardianUntil
      w.pvp = !!killer?.name
    }
    g.event(p, 'aegis', p)
  }
  return damage
}

export function reflect(g, p, killer, dealt) {
  const power = runePower(p, 'thorns')
  if (
    !power ||
    !(dealt > 0) ||
    !(killer?.hp > 0) ||
    p.hp <= 0 ||
    killer === p ||
    spareAnimal(killer, p, g.now) ||
    (!killer.name && !species[killer.type]?.dmg) ||
    dist(p, killer) > 3.5
  )
    return
  const damage = Math.max(1, Math.round(dealt * power * (killer.name ? 0.5 : 1)))
  g.hit(p, killer, damage, false, false, true, p.weapon)
  g.event(p, 'counter', killer, damage)
}
