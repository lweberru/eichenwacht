import { recordEvent } from './victory.js'
import { experience } from './agentBonds.js'
import { samePlane } from './instances.js'
import { bossPractice, bossTraining } from './bossProgress.js'
import { maxima, weapons } from '../client/progression.js'

// Keep contributions local to a single monster life, never in the save or snapshots.
export const contributionMs = (g, m) => g.martial && m.elite === 'boss' ? 90000 : 60000
const attentionMs = 6000
const fullAttention = 30

function recentHealing(r, now) {
  if (!r?.attention) return 0
  return r.attention * Math.max(0, 1 - (now - r.healedAt) / attentionMs)
}

// Short-lived direct damage only. Several pellets in one volley count as
// one challenge, and passive damage never builds pressure for a handover.
function pressure(row, now) {
  if (!row?.pressure || now - row.directAt >= 5000) return 0
  return row.pressure * Math.exp((row.directAt - now) / 3000)
}

export class Contributions {
  fights = new Map()
  nextSweep = 0

  constructor(game) {
    this.game = game
  }
  expire() {
    const now = this.game.now
    if (now < this.nextSweep) return
    this.nextSweep = now + 5000
    for (const [m, rows] of this.fights) {
      for (const [id, r] of rows) if (now - r.last > contributionMs(this.game, m)) rows.delete(id)
      if (!rows.size || m.hp <= 0) this.fights.delete(m)
    }
  }
  row(m, p) {
    const now = this.game.now
    if (!this.fights.has(m)) this.fights.set(m, new Map())
    const rows = this.fights.get(m)
    let r = rows.get(p.id)
    if (!r || now - r.last > contributionMs(this.game, m)) {
      r = { dealt: 0, taken: 0, healed: 0, wound: 0 }
      rows.set(p.id, r)
    }
    r.last = now
    if (m.elite === 'boss') r.teamAtCredit = this.game.online.get(p.id)?.p.team
    return r
  }
  hit(m, p, amount, skill = p.weapon, direct = true) {
    if (!(amount > 0)) return
    const row = this.row(m, p)
    row.dealt += amount
    recordEvent(this.game, m, p.id, 'dealt', amount)
    if (direct) {
      const now = this.game.now
      row.pressure = pressure(row, now) + amount
      if (!(row.volleyAt > now - 400)) {
        row.previousVolley = row.volleyAt
        row.volleyAt = now
      }
      row.directAt = now
    }
    if (!this.game.martial || m.elite !== 'boss' || !skill) return
    if (skill === 'magic') bossPractice(row, skill, amount, 'evaluate')
    else if (weapons[skill]?.group === 'melee') bossPractice(row, skill, amount, 'tactics', 'anatomy')
    else if (weapons[skill]) bossPractice(row, skill, amount, 'tactics')
    else bossPractice(row, skill, amount)
  }
  outpressures(m, p) {
    const rows = this.fights.get(m), challenger = rows?.get(p.id), now = this.game.now
    return challenger?.previousVolley > now - 5000 &&
      pressure(challenger, now) > 2 * pressure(rows.get(m.target), now)
  }
  reset(m) {
    this.fights.delete(m)
  }
  clearWounds(p) {
    for (const rows of this.fights.values()) {
      const r = rows.get(p.id)
      if (r) r.wound = 0
    }
  }
  hurt(p, source, amount, defense) {
    // Reconcile potions, regeneration and self-heals before adding fresh damage.
    // PvP and traps must never reopen an old monster wound for a healer.
    this.heal(p, null, 0)
    if (source && amount > 0 && this.game.connected(p.id)) {
      const r = this.row(source, p)
      if (this.game.martial && source.elite === 'boss' && defense)
        for (const skill of defense) bossPractice(r, skill, amount)
      r.taken += amount
      recordEvent(this.game, source, p.id, 'taken', amount)
      r.wound += amount
    }
  }
  healingThreat(m, p) {
    return recentHealing(this.fights.get(m)?.get(p.id), this.game.now) / fullAttention
  }
  heal(patient, caster, amount) {
    const open = []
    let total = 0
    for (const [m, rows] of this.fights) {
      const r = rows.get(patient.id)
      if (!r?.wound || m.hp <= 0 || this.game.now - r.last > contributionMs(this.game, m)) continue
      open.push({ m, r })
      total += r.wound
    }
    if (!total) return
    // Called before changing HP. A healing point can only be used once, even
    // when several monsters wounded this patient or a group spell heals them.
    const missing = Math.max(0, maxima(patient).hp - patient.hp)
    const outstanding = Math.min(total, missing)
    const restored = Math.min(outstanding, Math.max(0, amount))
    if (patient.automated && caster && caster !== patient && restored >= 5 &&
        samePlane(caster, patient) && open.some(({m}) => samePlane(patient, m)))
      experience(this.game, patient, caster, patient.hp <= maxima(patient).hp * 0.3 ? 'rescue' : 'aid')
    for (const { m, r } of open) {
      const fraction = r.wound / total
      r.wound = (outstanding - restored) * fraction
      if (!restored || !caster || caster === patient || !samePlane(caster, m) || !samePlane(patient, m))
        continue
      const healer = this.row(m, caster)
      const points = restored * fraction
      healer.healed += points
      recordEvent(this.game, m, caster.id, 'healed', points)
      healer.attention = Math.min(fullAttention, recentHealing(healer, this.game.now) + points)
      healer.healedAt = this.game.now
    }
  }
  finish(m, finisher) {
    const rows = this.fights.get(m)
    this.fights.delete(m)
    const active = []
    let dealt = 0, taken = 0
    for (const [id, r] of rows || []) {
      if (this.game.now - r.last > contributionMs(this.game, m)) continue
      dealt += r.dealt
      taken += r.taken
      const s = this.game.online.get(id)
      if (!s || s.away || s.match) continue
      const p = s.p
      if (p.hp <= 0 || p.death || p.jail || p.room || p.trip || !samePlane(p, m)) continue
      active.push({ p, ...r })
    }
    // Tanking and healing are measured against incoming damage, not boss HP.
    // Floor that denominator so a single scratch doesn't count as a full role.
    // An expired contributor's damage doesn't turn the last few HP into a full kill.
    const offense = Math.max(1, m.max || 0, dealt)
    const defense = Math.max(taken, Math.min(100, offense))
    const raid = this.game.martial && m.elite === 'boss'
    const score = row => row.dealt / offense + (row.taken + row.healed) / defense
    // Count real contributors across teams, never spectators or one-point tags.
    // 4 / 8 / 16 participants require 20 / 10 / 5 percent respectively.
    const count = raid ? active.filter(row => score(row) >= 0.02).length : 0
    const multiplier = Math.min(16, Math.max(4, count)) * 1.25
    const winner = raid && active.find(row => row.p === finisher && score(row) >= 0.02)
    return active.map(row => {
      const { p } = row
      const weight = Math.min(1, score(row) * multiplier)
      const lastHit = !!winner && weight === 1 && (p === finisher ||
        (p.team && p.team === finisher.team && row.teamAtCredit === p.team))
      const training = this.game.martial && m.elite === 'boss' ? bossTraining(row, offense, defense) : undefined
      return { p, weight, items: {}, training, lastHit: !!lastHit }
    })
  }
}

// Stochastic rounding with one offset per stack conserves every unit.
// Equal weights split evenly, with a fair chance at each remaining unit.
export function share(items, recipients, random = Math.random) {
  const total = recipients.reduce((n, r) => n + r.weight, 0)
  if (!total) return
  for (const [id, count] of Object.entries(items)) {
    const offset = recipients.length > 1 ? random() : 0
    let sum = 0, assigned = 0
    for (const r of recipients) {
      sum += r.weight
      const end = sum === total ? count : Math.floor((count * sum) / total + offset)
      if (end > assigned) r.items[id] = end - assigned
      assigned = end
    }
  }
}
