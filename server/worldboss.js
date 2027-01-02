import { clearShot } from '../client/cover.js'
import { dist, safe } from '../client/world.js'
import { maxima, weapons } from '../client/progression.js'
import { samePlane } from './instances.js'
import { contributionMs } from './contributions.js'
import { concealed } from './karma.js'

// The quake can end before a retreat is long enough to restore health.
const restMs = 60000
export function bossRecovering(m, now) {
  return m.hp > 0 && m.hp < m.max && !m.target && m.hurtAt != null &&
    now > m.hurtAt + restMs && (m.until == null || m.until > now)
}

// Carry fractions between ticks so the 0.5% rate is independent of frame time.
export function recoverBoss(g, m, dt) {
  const seconds = Math.min(dt, (g.now - m.hurtAt - restMs) / 1000)
  const amount = (m.recoveryFraction || 0) + g.healing(m, m.max * seconds / 200)
  const healed = Math.floor(amount + 1e-9)
  m.hp = Math.min(m.max, m.hp + healed)
  m.recoveryFraction = m.hp === m.max ? 0 : Math.max(0, amount - healed)
}

const warning = 2200
const firstImpact = 10000
const minInterval = 12000
export const quakeRadius = 32

// Count actual health loss after shields, including redirected guard damage.
// Only attacks from the same world boss share the rolling reaction window.
const bursts = new WeakMap()
export function bossDamage(p, boss, damage, now) {
  let burst = bursts.get(p)
  if (burst?.boss !== boss) {
    burst = { boss, hits: [] }
    bursts.set(p, burst)
  }
  const hits = burst.hits
  while (hits.length && hits[0].at <= now - 1500) hits.shift()
  const spent = hits.reduce((sum, hit) => sum + hit.amount, 0)
  const remaining = Math.floor(maxima(p).hp * 0.75) - spent
  const amount = Math.max(0, Math.min(remaining, damage))
  if (amount > 0) hits.push({ at: now, amount: Math.min(p.hp, amount) })
  return amount
}

// A recent melee exchange keeps the boss on the front line. Empty space,
// cover and changing weapon all break the hold. Taunt still takes priority.
export function holdsBoss(g, m) {
  if (!g.martial || m.elite !== 'boss' || !m.target) return false
  const s = g.online.get(m.target)
  if (!s || s.match || s.away) return false
  const p = s.p
  if (p.hp <= 0 || p.death || p.trip || p.jail || p.room || safe(p) ||
      weapons[p.weapon]?.group !== 'melee' || !samePlane(m, p) || dist(m, p) > 3.5 ||
      concealed(g, p) || !clearShot(g, m, p)) return false
  return (m.chase?.id === p.id && m.chase.pressureUntil > g.now) ||
    (m.retaliation?.taunt && m.retaliation.until > g.now)
}

// Restrict the wave to combatants and their nearby teams. A passer-by
// cannot be dragged into a lethal encounter by someone else pulling a boss.
function participants(g, m) {
  const active = new Set()
  const teams = new Set()
  const rows = g.teams.contributions.fights.get(m)
  const nearby = g.players.filter(p => p.hp > 0 && !p.trip && samePlane(m, p) && g.hunts.canHit(p, m))
  for (const p of nearby) {
    const row = rows?.get(p.id)
    if (p.id === m.target || (row && g.now - row.last <= contributionMs(g, m))) {
      active.add(p)
      if (p.team) teams.add(p.team)
    }
  }
  return nearby.filter(p => active.has(p) || teams.has(p.team))
}

// Only one world boss is alive at a time. Keep timing and warning data
// ephemeral, off the persisted roster, independent of movement and windups.
export class WorldQuakes {
  tick(g, boss) {
    const now = g.now
    if (boss !== this.source) {
      this.source = boss
      this.reset()
    }
    if (!boss) return
    if (boss.hp <= 0 || boss.hp === boss.max || boss.hurtAt == null ||
        boss.until <= now || (!boss.target && now - boss.hurtAt > 18000)) {
      this.reset()
      return
    }
    if (this.start == null) {
      this.start = now
      this.next = now + firstImpact
      this.earliest = this.next - warning
      this.threshold = 0.84
    }
    if (!this.wave) {
      // A quick burst can bring the next warning forward, never stack two
      // waves. Slower groups face a time limit through rising pressure.
      if (now < this.earliest || (now < this.next - warning && boss.hp > boss.max * this.threshold)) return
      this.threshold = boss.hp / boss.max - 0.16
      const { x, z } = boss
      this.wave = { x, z, r: quakeRadius, delay: warning, until: now + warning }
      this.warned = new Set(participants(g, boss).map(p => p.id))
      return
    }
    if (now < this.wave.until) return
    const { x, z, r } = this.wave
    const elapsed = now - this.start
    const phase = boss.hp <= boss.max * 0.3 ? 3 : boss.hp <= boss.max * 0.65 ? 2 : 1
    const pressure = Math.min(4, Math.floor(elapsed / 12000))
    const strength = Math.min(0.50, 0.35 + 0.025 * (phase - 1) + 0.035 * pressure) * (holdsBoss(g, boss) ? 0.70 : 1)
    for (const p of participants(g, boss)) {
      if (!this.warned.has(p.id) || dist(p, { x, z }) > r) continue
      const raw = Math.round(maxima(p).hp * strength)
      const dealt = g.hurt(p, raw, boss, true, 0.9, false, true)
      g.event(boss, 'splash', p, dealt)
    }
    this.wave = this.warned = null
    // Always leave time to run back into range and attack, even during a damage burst.
    this.lastImpact = now
    this.earliest = now + minInterval - warning
    this.next = now + Math.max(minInterval, 16000 - 1000 * (phase - 1) - 500 * pressure)
  }

  // Do not start a second small quake just before, during or right after the world wave.
  nearWave(m, now) {
    return m === this.source && this.start != null &&
      (!!this.wave || now >= this.earliest - 2500 || (this.lastImpact != null && now < this.lastImpact + 2500))
  }

  reset() {
    this.lastImpact = this.start = this.next = this.earliest = this.threshold = this.wave = this.warned = null
  }

  warningFor(m, p) {
    if (m === this.source && this.warned?.has(p?.id)) return this.wave
  }
}
