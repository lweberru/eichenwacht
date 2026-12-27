import { randomInt } from 'node:crypto'
import { dateKey } from '../client/feedbackStats.js'

const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
const minute = 60000
const stages = [
  [30, 50, 50],
  [120, 100, 100],
  [300, 150, 200],
]
const state = (a) => (a.community ??= { registered: 0, qualified: 0, pending: 0, paid: 0 })
const code = () => Array.from({ length: 10 }, () => alphabet[randomInt(alphabet.length)]).join('')
const normal = (game, p) =>
  p && !game.trialKit && !game.arena && !p.automated && !game.db.testProfiles?.[p.id]
function titles(c) {
  return [
    c.feedbackPaid && 'voice',
    c.qualified >= 1 && 'guide',
    c.qualified >= 10 && 'ambassador',
    c.qualified >= 50 && 'legend',
  ].filter(Boolean)
}
export function community(game, feedback, clock = Date.now) {
  const { db } = game
  const owners = () => Object.values(db.accounts)
  const codes = new Map()
  const signals = new WeakMap()
  const recent = new Map()
  const history = (db.communityDays ??= {})
  let day, today
  function rollDay() {
    const date = dateKey(clock())
    if (date !== day) {
      day = date
      today = history[day] ??= {}
      for (const k of Object.keys(history))
        if (Date.parse(day) - Date.parse(k) >= 90 * 86400000) delete history[k]
    }
  }
  function count(key, n = 1) {
    rollDay()
    today[key] = (today[key] || 0) + n
  }
  for (const a of owners()) {
    if (a.community?.code) codes.set(a.community.code, a)
    if (!a.community?.rated && feedback?.hasAccount(a.id)) state(a).rated = true
  }
  function ownerOf(value) {
    if (typeof value !== 'string') return
    const a = codes.get(value.trim().toUpperCase())
    if (a && !a.blocked && db.accounts[a.id] === a && a.chars.some((k) => normal(game, db.players[k])))
      return a
  }
  function visit(value) {
    if (ownerOf(value)) count('visits')
  }
  function register(a, value, ip, previous) {
    if (db.accounts[a.id] || a.community) return false
    const owner = ownerOf(value)
    if (value && (!owner || owner === previous || owner.id === a.id)) return false
    count('accounts')
    if (!owner) return true
    const c = state(a)
    c.inviter = owner.id
    c.joined = clock()
    c.time = 0
    c.days = []
    c.step = 0
    state(owner).registered++
    count('invited')
    // Network addresses stay in RAM and never constitute a reason to block a household.
    for (const [k, v] of recent) if (clock() - v.at >= 3600000) recent.delete(k)
    const group = recent.get(ip) || { at: clock(), n: 0 }
    recent.set(ip, group)
    if (
      ++group.n >= 3 ||
      owners().filter(
        (other) => other.community?.inviter === owner.id && clock() - other.community.joined < 3600000,
      ).length >= 5
    ) {
      c.review = true
      count('flags')
    }
    return true
  }
  function pay(a, p, amount, potions = 0) {
    const c = state(a)
    p.bag.gold = (p.bag.gold || 0) + amount
    if (potions)
      for (const key of ['potion', 'bread']) p.bag[key] = (p.bag[key] || 0) + (key === 'bread' ? 5 : potions)
    c.paid += amount
    count('gold', amount)
    if (potions) {
      count('potions', potions)
      count('bread', 5)
    }
  }
  function start(a, p) {
    const c = state(a)
    if (!c.joined || c.started || !normal(game, p)) return
    c.started = true
    pay(a, p, 25, 3)
    count('started')
  }
  function rate(a) {
    const c = state(a)
    if (!c.rated) {
      c.rated = true
      count('rated')
    }
  }
  function ensureCode(a) {
    const c = state(a)
    if (!c.code && a.chars.some((k) => normal(game, db.players[k]))) {
      do {
        c.code = code()
      } while (codes.has(c.code))
      codes.set(c.code, a)
    }
    return c
  }
  function view(a) {
    const c = ensureCode(a)
    return {
      code: c.code,
      registered: c.registered,
      qualified: c.qualified,
      pending: c.pending,
      paid: c.paid,
      rated: !!c.rated,
      feedbackPaid: !!c.feedbackPaid,
      titles: titles(c),
      invited: !!c.joined,
      started: c.started,
      minutes: Math.floor((c.time || 0) / minute),
      days: c.days?.length,
      step: c.step,
    }
  }
  function claim(a, id, title) {
    const p = db.players[a.chars.find((k) => db.players[k]?.id === id)]
    if (db.accounts[a.id] !== a || a.blocked || !normal(game, p) || p.death || game.online.has(p.id))
      return false
    const c = state(a)
    if (title !== undefined) {
      if (title !== '' && !titles(c).includes(title)) return false
      p.communityTitle = title || undefined
      return true
    }
    const bonus = c.rated && !c.feedbackPaid
    if (!bonus && !c.pending) return false
    pay(a, p, c.pending + (bonus ? 50 : 0), bonus ? 5 : 0)
    c.pending = 0
    if (bonus) {
      c.feedbackPaid = true
      count('feedbackPaid')
    }
    return true
  }
  function advance(a, elapsed) {
    const c = a.community
    const old = c.time
    c.time += elapsed
    const date = dateKey(clock())
    if (c.date !== date) {
      c.date = date
      c.dayMs = 0
    }
    c.dayMs += c.time - old
    if (c.dayMs >= 5 * minute && c.days.length < 3 && !c.days.includes(date)) c.days.push(date)
    const [threshold, personal, reward] = stages[c.step]
    if (c.time < threshold * minute || (c.step === 2 && c.days.length < 3)) return
    c.pending += personal
    c.step++
    count('stage' + c.step)
    const owner = db.accounts[c.inviter]
    if (owner && owner !== a && !owner.blocked) {
      state(owner).pending += reward
      if (c.step === 2) state(owner).qualified++
    }
  }
  // Sample authoritative positions and actual attacks or completed work. Never count wall time offline.
  function sample(connections) {
    for (const [k, v] of recent) if (clock() - v.at >= 3600000) recent.delete(k)
    const now = clock(),
      counted = new Set()
    for (const conn of connections) {
      const a = conn.acc,
        c = a?.community
      if (!c?.started || c.step >= stages.length || a.blocked || db.accounts[a.id] !== a) continue
      const s = conn.communitySession?.()
      const p = s?.p
      if (
        !s ||
        conn.sock.readyState !== 1 ||
        game.online.get(p.id) !== s ||
        !normal(game, p) ||
        s.match ||
        s.away ||
        p.death ||
        p.trip ||
        p.jail ||
        !conn.inputAt ||
        now - conn.inputAt > 30000
      ) {
        signals.delete(conn)
        continue
      }
      const prev = signals.get(conn)
      const current = { p, x: p.x, z: p.z, attack: p.lastAttack, work: JSON.stringify(p.skillUses), at: now }
      signals.set(conn, current)
      if (prev?.p !== p || counted.has(a) || now <= prev.at || now - prev.at > 2500) continue
      const moved = Math.hypot(p.x - prev.x, p.z - prev.z) >= 0.1
      if (moved || current.attack !== prev.attack || current.work !== prev.work) current.active = now
      else current.active = prev.active
      if (current.active && now - current.active < 10000) {
        counted.add(a)
        advance(a, Math.min(1100, now - prev.at))
      }
    }
  }
  function report(admin = false) {
    rollDay()
    const accounts = owners()
    const result = {
      accounts: accounts.length,
      rated: 0,
      invited: 0,
      started: 0,
      stage1: 0,
      stage2: 0,
      stage3: 0,
      feedbackPaid: 0,
      pending: 0,
      paid: 0,
      flags: 0,
      history,
    }
    const review = []
    for (const a of accounts) {
      const c = a.community
      if (!c) continue
      if (c.rated) result.rated++
      if (c.feedbackPaid) result.feedbackPaid++
      if (c.joined) result.invited++
      if (c.started) result.started++
      for (let i = 1; i <= c.step; i++) result['stage' + i]++
      result.pending += c.pending
      result.paid += c.paid
      if (c.review) {
        result.flags++
        if (admin) review.push({ account: a.name, at: c.joined })
      }
    }
    result.active = accounts.filter((a) => a.community?.time > 0).length
    result.feedbackPercent = accounts.length ? Math.round((result.rated * 1000) / accounts.length) / 10 : 0
    result.potions = result.started * 3 + result.feedbackPaid * 5
    result.bread = (result.started + result.feedbackPaid) * 5
    if (admin) result.review = review.sort((a, b) => b.at - a.at).slice(0, 50)
    return result
  }
  function forget(a) {
    if (a.community?.code) codes.delete(a.community.code)
    for (const other of owners()) if (other.community?.inviter === a.id) delete other.community.inviter
  }
  return { ensureCode, view, rate, register, start, claim, sample, report, visit, forget }
}
