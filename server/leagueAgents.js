import { arenaCall, acknowledge } from './arenaCall.js'
import { approach, halt, followRoute } from './navigation.js'
import { dist, town } from '../client/world.js'
import { zones } from '../client/provinces.js'
import { randomInt } from 'node:crypto'
import { formats } from '../client/arenaRooms.js'
import { leagueDefaults, validActivity } from '../client/leagueSettings.js'
import { blocked } from './contacts.js'
import { duration, estimate, individual, pairCost, season } from './leagueRatings.js'
import { personality } from './personality.js'

const traits = (g, p) => g.agents.active.get(p.id)?.profile?.traits || personality(p.id, {})
export function drive(g, p, n) {
  const t = traits(g, p)
  const affinity = 5 + 9 * t.ambition + 5 * t.courage + 3 * t.risk + 2 * t.social
  const row = season(g).ratings[individual(n, p.id)]
  const rating = Math.round(row?.r ?? 1200),
    games = row?.games || 0
  const target = [800, 1100, 1400, 1700, 2000, 2300].find((x) => x > rating)
  const near = games < 10 ? games / 10 : target ? Math.max(0, 1 - (target - rating) / 300) : 1
  const goal = games < 10 ? games + '/10' : target ? rating + ' → ' + target : 'Top 10'
  return { affinity, goal, weight: affinity + t.ambition * near * 12 + (n > 1 ? t.social * 4 : 0) }
}

// Build once per search, never during combat. New encounters matter more.
export function memories(db, n) {
  const links = new Map()
  let recency = 1
  for (const h of db.history.slice(0, 100)) {
    if (h.n !== n) continue
    for (const [side, team] of h.teams.entries())
      for (const id of team) {
        if (!links.has(id)) links.set(id, { partners: new Map(), rivals: new Map() })
        const { partners, rivals } = links.get(id)
        for (const peer of team)
          if (peer !== id)
            partners.set(
              peer,
              (partners.get(peer) || 0) + recency * (h.winner === side ? 1 : h.winner < 0 ? 0.2 : -0.25),
            )
        for (const peer of h.teams[1 - side])
          rivals.set(peer, (rivals.get(peer) || 0) + recency * (h.winner === 1 - side ? 1.5 : 0.6))
      }
    recency *= 0.96
  }
  return links
}

const bond = (links, p, q) => Math.max(-2, Math.min(3, links.get(p.id)?.partners.get(q.id) || 0))
function rival(g, links, p, q) {
  return Math.min(3, links.get(p.id)?.rivals.get(q.id) || 0) * (3 + traits(g, p).grudge)
}
const choose = (items, score) =>
  items
    .map((q) => ({ q, value: score(q) }))
    .sort((a, b) => b.value - a.value)
    .map((x) => x.q)
const compatible = (q, team) => team.every((s) => !blocked(q.p, s.p))

export class LeagueAgents {
  constructor(league) {
    this.l = league
    this.g = league.g
  }
  get settings() {
    return season(this.g).activity || leagueDefaults
  }
  defer() {
    if (this.pending) this.result = 'deferred'
    this.pending = null
  }
  configure(values) {
    if (!validActivity(values)) return false
    season(this.g).activity = { ...values }
    this.next = this.g.now + values.interval * 1000
    this.defer()
    this.rally = this.call = null
    return true
  }
  free(q, planning = false) {
    const { g } = this,
      r = g.agents.active.get(q.p.id)
    return (
      q.p.automated &&
      !q.ticket &&
      !q.p.team &&
      !q.p.escort &&
      !q.escort &&
      !q.taming &&
      !q.invite &&
      !r?.speaking &&
      !r?.itinerary &&
      !r?.sideHunt &&
      !(r?.talkingUntil > g.now) &&
      !r?.mission &&
      !r?.visit &&
      !r?.profile?.retrieval &&
      !(q.restArena > g.now) &&
      (!q.p.exposed || (planning && r && (q.p.karma ?? 0) >= 0 && !(q.p.watchUntil > g.now))) &&
      this.l.eligible(q, planning)
    )
  }
  pool(planning = false) {
    return [...this.g.online.values()].filter((q) => this.free(q, planning))
  }
  story(p) {
    const g = this.g,
      db = season(g)
    const links = memories(db, 2).get(p.id)
    const best = (key) => {
      const list = links?.[key]
      const entry = list && [...list].filter(([, v]) => v > 0).sort((a, b) => b[1] - a[1])[0]
      const peer = entry && g.teams.characters.get(entry[0])
      return peer && !blocked(p, peer) ? peer.name : undefined
    }
    return {
      Neigung: drive(g, p, 2).affinity,
      Ziele: formats.map((n) => n + 'v' + n + ' ' + drive(g, p, n).goal),
      Doppelpartner: best('partners'),
      Rivale: best('rivals'),
    }
  }
  report() {
    const available = this.pool()
    return {
      settings: this.settings,
      free: available.length,
      travelling: this.rally?.members.filter((q) => q.p.exposed).length || 0,
      result: this.rally ? 'travel' : this.result,
      invitations: this.invitations,
      profiles: available.map(({ p }) => ({
        name: p.name,
        affinity: drive(this.g, p, 2).affinity,
        goals: formats.map((n) => drive(this.g, p, n).goal),
      })),
    }
  }
  // Score both sides of an invitation. The captain favours a proven partner,
  // the recipient also weighs their own ambition, sociability and loyalty.
  interest(p, leader, n, links) {
    const t = traits(this.g, p)
    return drive(this.g, p, n).weight + bond(links, p, leader) * (16 + 3 * t.loyalty)
  }
  // Build provisional sides only. A failed search must never park a bot in the queue.
  search(n, pool, opponent, partner = false) {
    const g = this.g,
      db = season(g),
      links = memories(db, n)
    const preferred = partner ? opponent.members[0].p : null
    const rank = (q) => {
      const skill = estimate(db, [q], n)
      const diff = opponent
        ? Math.abs(opponent.skill.r - skill.r) * 0.28 + Math.abs(opponent.skill.power - skill.power) * 3
        : 0
      const rivalry =
        opponent && !partner ? Math.max(...opponent.members.map((s) => rival(g, links, q.p, s.p))) : 0
      return (
        (preferred ? this.interest(q.p, preferred, n, links) : drive(g, q.p, n).weight) +
        (this.call?.n === n && this.call.members.includes(q) ? 75 : 0) +
        rivalry -
        diff +
        randomInt(55)
      )
    }
    const ordered = choose(pool, rank).slice(0, 32)
    const build = (captain, rest) => {
      const members = [captain]
      if (n > 1 && !partner) {
        const sorted = choose(
          rest,
          (q) =>
            this.interest(q.p, captain.p, n, links) +
            randomInt(36) +
            (captain.p.weapon === q.p.weapon ? 0 : 12),
        )
        for (const q of sorted)
          if (compatible(q, members)) {
            members.push(q)
            if (members.length === n) break
          }
      }
      if (!partner && members.length !== n) return
      return { members, skill: estimate(db, members, n), at: opponent?.at ?? g.now }
    }
    let best,
      cost = Infinity
    for (const [i, captain] of ordered.slice(0, 12).entries()) {
      if (partner && blocked(captain.p, preferred)) continue
      const first = build(
        captain,
        ordered.filter((q) => q !== captain),
      )
      if (!first) continue
      const consider = (a, b, j) => {
        const value = (partner ? pairCost(a, b, g.now) : this.l.cost(a, b, db)) + i * 7 + j * 3
        if (value < cost) {
          best = opponent ? b : [a, b]
          cost = value
        }
      }
      if (opponent) {
        consider(opponent, first, 0)
        continue
      }
      const rest = ordered.filter((q) => !first.members.includes(q))
      const rivals = choose(rest, (q) => Math.max(...first.members.map((s) => rival(g, links, q.p, s.p))))
      for (const [j, other] of rivals.slice(0, 6).entries()) {
        const second = build(
          other,
          rest.filter((q) => q !== other),
        )
        if (second) consider(first, second, j)
      }
    }
    return best
  }
  busy() {
    const matches = [...this.l.duels.active].filter((m) =>
      m.league?.teams?.flat().every((q) => q.p.automated),
    )
    return matches.length >= this.settings.parallel
  }
  waiting() {
    return this.settings.fill > 0 && [...this.l.queue].some((t) => !t.auto && !t.human && !t.pair)
  }
  hear(sender, text, channel, allowed = () => true) {
    if (sender.p.automated || sender.away) return false
    const requested = arenaCall(text)
    if (requested === undefined) return false
    // A recognised invitation owns the chat turn, even if nobody volunteers.
    // Otherwise an unavailable nearby agent can answer through general conversation.
    const g = this.g,
      t = sender.ticket
    if (t?.human || t?.pair || !season(g).enabled || !this.settings.fill) return true
    if (this.call || sender.arenaCallAt > g.now || this.callAt > g.now) return true
    const partySize = t?.members.length || (sender.p.team ? g.teams.members(sender.p).length : 1)
    const enrolled = t && (t.randomPartner ? 2 : partySize)
    const n = requested || enrolled || (sender.p.team ? partySize : 2)
    if (!formats.includes(n) || (enrolled && enrolled !== n) || partySize > n) return true
    const until = g.now + 60000
    const candidates = this.pool(true).filter((q) => {
      if (!allowed(q) || blocked(sender.p, q.p) || q.callRest > g.now) return false
      const agent = g.agents.active.get(q.p.id)
      if (agent?.onMission) return false
      // Decide just once for this invitation. A quiet adventurer can still be
      // interested close to promotion, especially in a team format.
      return !(agent?.profile?.until < until) && drive(g, q.p, n).weight >= 35 + randomInt(26)
    })
    const members = choose(candidates, (q) => drive(g, q.p, n).weight + randomInt(40)).slice(
      0,
      2 * n - partySize,
    )
    if (!members.length) return true
    for (const q of members) q.callRest = g.now + 90000
    this.call = {
      n,
      sender,
      members,
      allowed,
      channel,
      joined: !!t,
      at: g.now,
      until,
      nextReply: g.now + 1000,
      answered: new Set(),
    }
    this.callAt = g.now + 30000
    sender.arenaCallAt = g.now + 90000
    this.defer()
    if (!this.rally?.ticket) this.rally = null
    return true
  }
  updateCall() {
    const c = this.call
    if (!c) return
    const { g } = this,
      s = c.sender,
      t = s.ticket
    c.members = c.members.filter(
      (q) => this.free(q, true) && !g.agents.active.get(q.p.id)?.onMission && !blocked(q.p, s.p),
    )
    if (
      g.now >= c.until ||
      g.online.get(s.p.id) !== s ||
      s.away ||
      s.match ||
      t?.pair ||
      t?.human ||
      (t && (t.randomPartner ? 2 : t.members.length) !== c.n) ||
      !c.members.length ||
      (c.joined && !t)
    ) {
      this.call = null
      return
    }
    if (t) c.joined = true
    acknowledge(g, c)
    // Leave the caller time to sign up. Without a human entry, only a
    // normally enabled, balanced AI round is allowed to follow the call.
    if (
      !t &&
      g.now >= c.at + 30000 &&
      !this.waiting() &&
      this.settings.chance &&
      this.settings['weight' + c.n] &&
      !c.tried
    ) {
      c.tried = true
      if (this.attempt(c.n)) this.call = null
    }
  }
  // The trip is voluntary, short-lived and interruptible. No teleportation or
  // protection in the wilderness. Only the normal queue can start a fight.
  travel(r) {
    const { g, pending, rally } = this,
      q = r.s,
      p = q.p
    if (
      !this.call?.members.includes(q) &&
      !rally?.members.includes(q) &&
      !pending?.sides.some((side) => side.members.includes(q))
    )
      return false
    if (!this.free(q, true)) return false
    if (!p.exposed || town(p)) {
      r.task = 'Arena der Krone'
      if (r.path || q.dx || q.dz) halt(g, r)
      return true
    }
    if (!this.call?.members.includes(q) && (!rally || g.now >= rally.until)) return false
    if (r.next > g.now) {
      followRoute(g, r)
      return true
    }
    r.next = g.now + 300
    const dest = zones.reduce((a, b) => (dist(p, a) < dist(p, b) ? a : b))
    r.task = 'Arena der Krone · ' + dest.name
    approach(g, r, dest, Math.min(6, dest.r / 2))
    return true
  }
  gather(members, n, ticket) {
    if (!members.some((q) => q.p.exposed)) return false
    this.rally = { members, n, ticket, until: this.g.now + 90000 }
    for (const q of members) {
      const r = this.g.agents.active.get(q.p.id)
      if (r) {
        halt(this.g, r)
        r.next = 0
      }
    }
    return true
  }
  help() {
    const { g } = this
    if (!this.settings.fill || this.helpAt > g.now) return
    this.helpAt = g.now + 3000
    const waiting = [...this.l.queue].filter(
      (t) => !t.pair && this.l.canFill(t) && t.members.every((q) => t.ready.has(q)),
    )
    if (!waiting.length) return
    const pool = this.pool(true)
    for (const t of waiting) {
      const n = t.randomPartner ? 2 : t.members.length
      const missing =
        2 * n -
        waiting
          .filter((b) => (b.randomPartner ? 2 : b.members.length) === n)
          .reduce((sum, b) => sum + b.members.length, 0)
      if (missing < 1 || pool.length < missing) continue
      const sorted = choose(
        pool.filter((q) => !t.randomPartner || !blocked(t.members[0].p, q.p)),
        (q) =>
          (q.p.exposed ? 0 : 1000) +
          drive(g, q.p, n).weight -
          Math.abs(estimate(season(g), [q], n).power - t.skill.power) * 3,
      )
      if (sorted.length >= missing && this.gather(sorted.slice(0, missing), n, t)) return
    }
  }
  attempt(requested) {
    const { g } = this,
      db = season(g),
      settings = this.settings
    if (
      !db.enabled ||
      g.now >= db.start + duration ||
      this.busy() ||
      this.waiting() ||
      this.pending ||
      this.rally
    )
      return false
    const pool = this.pool(true)
    const modes = formats.filter(
      (n) => pool.length >= 2 * n && (requested ? n === requested : settings['weight' + n]),
    )
    // Weighted order without replacement. If a format has no fair pairing, try the next.
    while (modes.length) {
      const total = modes.reduce((s, n) => s + settings['weight' + n], 0)
      let roll = randomInt(total || 1)
      const n = modes.splice(
        requested ? 0 : modes.findIndex((k) => (roll -= settings['weight' + k]) < 0),
        1,
      )[0]
      const present = pool.filter((q) => !q.p.exposed)
      const sides =
        (present.length >= 2 * n && this.search(n, present)) ||
        (present.length < pool.length && this.search(n, pool))
      if (!sides) continue
      if (
        this.gather(
          sides.flatMap((s) => s.members),
          n,
        )
      )
        return true
      const links = memories(db, n)
      // Private, addressed requests. No global broadcast, no world-team membership.
      const offers = sides.flatMap(({ members: [leader, ...rest] }) =>
        rest.map((guest) => ({
          leader,
          guest,
          again: bond(links, guest.p, leader.p) > 0,
        })),
      )
      this.invitations = []
      this.pending = { sides, n, offers, season: db.number, until: g.now + 2000 }
      this.result = 'pending'
      return true
    }
    this.result = pool.length < 2 * (requested || 1) ? 'short' : 'balance'
    return false
  }
  tick(db) {
    this.updateCall()
    const { g, pending, settings } = this
    const rally = this.rally
    if (rally) {
      const { ticket, members, until, n } = rally
      if (
        until <= g.now ||
        (ticket ? !this.l.queue.has(ticket) || ticket.pair : this.waiting() || this.busy()) ||
        !members.every((q) => this.free(q, true))
      ) {
        this.rally = null
        this.result = 'deferred'
      } else if (!ticket && members.every((q) => this.free(q))) {
        this.rally = null
        this.attempt(n)
        return
      } else return
    }
    if (this.waiting() || this.busy() || (pending && pending.season !== db.number)) {
      this.defer()
      if (this.waiting()) this.help()
      return
    }
    if (pending) {
      if (g.now < pending.until) return
      this.pending = null
      const { sides, n, offers } = pending,
        links = memories(db, n)
      const answers = offers.map(({ leader, guest, again }) => {
        const willing =
          this.free(guest) &&
          this.free(leader) &&
          !blocked(leader.p, guest.p) &&
          this.interest(guest.p, leader.p, n, links) >= 20
        return { from: leader.p.name, to: guest.p.name, n, again, willing }
      })
      this.invitations = answers
      this.result = 'deferred'
      if (answers.some((a) => !a.willing)) return
      for (const side of sides) {
        if (!side.members.every((q) => this.free(q) && compatible(q, side.members))) return
        side.skill = estimate(db, side.members)
      }
      if (!Number.isFinite(this.l.cost(...sides, db))) return
      const tickets = sides.map((side) => this.l.register(side.members, false, true))
      if (tickets.some((t) => !t)) {
        for (const t of tickets) if (t) this.l.remove(t)
        return
      }
      this.l.pair(...tickets)
      this.result = 'started'
      return
    }
    if (this.call) return
    this.next ??= g.now + settings.interval * 1000
    if (g.now < this.next) return
    this.next = g.now + settings.interval * 1000
    if (randomInt(100) < settings.chance) this.attempt()
  }
}
