import { species } from '../client/depths.js'
import { events } from '../client/events.js'

// Same calendar as /statistik. Aggregate inside the world save so that a
// restored encounter and its counters always describe the same point in time.
const berlin = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Berlin' })
const firstDay = (day, length) => new Date(Date.parse(day) - (length-1)*86400000).toISOString().slice(0,10)
const actor = p => !p ? 'unknown' : p.automated ? 'ai' : 'human'
const category = m => m.elite === 'boss' ? 'bosses' : m.elite === 'champion' ? 'champions' : 'monsters'
const health = m => Math.max(0,Math.min(1,m.hp / m.max))
const eventKey = e => [e.kind,e.grade,e.elite ? 1 : 0].join('/')

function merge(table, group, key, delta) {
  const section = table[group] ??= {}
  const row = section[key] ??= {}
  for (const [field,n] of Object.entries(delta)) {
    if (field === 'lowest') row.lowest = Math.min(row.lowest ?? 1, n)
    else row[field] = (row[field] || 0) + n
  }
}

export class CombatStats {
  constructor(game) {
    this.game = game
    this.data = game.db.combatStats ??= { since: game.now, totals: {}, days: {}, recent: [] }
  }

  record(group, key, delta, at = this.game.now) {
    const { totals, days } = this.data
    const today = berlin.format(this.game.now)
    if (this.day !== today) {
      this.day = today
      this.first = firstDay(today,30)
      for (const date in days) if (date < this.first) delete days[date]
    }
    const date = at === this.game.now ? today : berlin.format(at)
    merge(totals,group,key,delta)
    if (date >= this.first) merge(days[date] ??= {},group,key,delta)
  }

  // Observation starts with this release. Do not invent historical wins.
  startHunt(m, inherited = false) {
    if (m.huntStats || !Object.hasOwn(species,m.type) || !(m.max > 0)) return
    const attacked = !!m.hurtAt || m.hp < m.max
    m.huntStats = { since:this.game.now, inherited, lowest:health(m), attacked }
    this.record(category(m),m.type,{ [inherited ? 'inherited' : 'starts']:1, attacked:+attacked })
  }

  // Called on positive damage, before regeneration or any distribution of loot.
  damage(m, p) {
    if (this.game.arena || !species[m.type]?.dmg) return
    if (!m.elite) {
      if (m.hp <= 0) this.record('monsters',m.type,{ kills:1, [actor(p)]:1, eventKills:+!!m.eventId })
      return
    }
    const h = m.huntStats
    if (!h || h.finished) return
    if (!h.attacked) {
      h.attacked = true
      this.record(category(m),m.type,{ attacked:1 })
    }
    h.lowest = Math.min(h.lowest,health(m))
    h[actor(p)] = true
    if (m.hp <= 0) this.finishHunt(m,'victory',p)
  }

  casualty(m, p) {
    if (this.game.arena || m?.elite !== 'boss' || !m.huntStats || m.huntStats.finished) return
    const field = p.automated ? 'aiDeaths' : 'humanDeaths'
    m.huntStats[field] = (m.huntStats[field] || 0) + 1
    this.record('bosses',m.type,{ [field]:1 })
  }

  finishHunt(m, phase, p) {
    const h = m.huntStats
    if (!h || h.finished) return
    h.finished = true
    const won = phase === 'victory'
    const at = won ? this.game.now : Math.min(this.game.now,m.until)
    const result = won ? { kills:1, [actor(p)]:1 } : { expired:1 }
    if (!won && h.attacked) result.lowest = h.lowest
    this.record(category(m),m.type,result,at)
    if (m.elite === 'boss') {
      this.data.recent.unshift({ type:m.type, ...h, at, phase, last:won ? actor(p) : undefined })
      this.data.recent.length = Math.min(24,this.data.recent.length)
    }
  }

  startEvent(e, inherited = false) {
    if (e.observedAt != null || !Object.hasOwn(events,e.kind)) return
    e.observedAt = this.game.now
    this.record('events',eventKey(e),{ [inherited ? 'inherited' : 'starts']:1 })
  }

  finishEvent(e, phase) {
    if (e.observedAt == null || !['victory','defeat','expired','stopped'].includes(phase)) return
    const at = phase === 'expired' ? Math.min(e.expires,this.game.now) : this.game.now
    const delta = { [phase]:1 }
    if (phase !== 'stopped') {
      delta.participants = e.participants.length
      if (e.participants.length) delta.engaged = 1
    }
    this.record('events',eventKey(e),delta,at)
  }

  // Produce only the requested window for an authenticated dashboard request.
  report(today, period) {
    const length = [1,7,30].includes(period) ? period : 7
    const from = firstDay(today,length)
    const { since, totals, recent, days } = this.data
    const current = {}
    for (const [day,groups] of Object.entries(days)) {
      if (day < from || day > today) continue
      for (const [group,entries] of Object.entries(groups))
        for (const [key,delta] of Object.entries(entries)) merge(current,group,key,delta)
    }
    const boss = this.game.hunts.boss
    const active = boss?.huntStats && !boss.huntStats.finished
      ? { type:boss.type, ...boss.huntStats, phase:'active', at:this.game.now } : undefined
    const names = {}
    for (const type of [...Object.keys(totals.monsters || {}), ...Object.keys(totals.champions || {})])
      names[type] = species[type]?.name
    return { since, totals, current, period:length, recent, active, names }
  }
}
