import { badges, rankRoles } from './rankRoles.js'
import { randomUUID, randomInt } from 'node:crypto'
import { rooms, formats, prizes, fits, crosses } from '../client/arenaRooms.js'
import { maxima } from '../client/progression.js'
import {
  day,
  duration,
  initial,
  updateRating,
  individual,
  squad,
  kind,
  estimate,
  pairCost,
  season,
  rollover,
  table,
} from './leagueRatings.js'
import { LeagueAgents } from './leagueAgents.js'
import { blocked } from './contacts.js'
import { duelTurn } from './agentDuel.js'

const size = (t) => (t.randomPartner ? 2 : t.members.length)
const sources = (side) => side.tickets || [side]
const ids = (team) => team.map((s) => s.p.id)
const everyone = (t) => t.members.every((s) => t.ready.has(s))
const accepted = (b) => b.entries.every((t) => t.members.every((q) => q.p.automated || b.accept.has(q)))
const purse = (db, p) => (db.wallet[p.id] ??= { marks: 0, owned: [] })
const signature = (teams) => teams.map(squad).sort().join('/')
const publicRow = ({ id, ...row }) => row
export class League {
  constructor(duels, available) {
    this.duels = duels
    this.g = duels.g
    this.available = available
    this.agents = new LeagueAgents(this)
  }
  setEnabled(enabled) {
    season(this.g).enabled = enabled
    if (!enabled) {
      this.agents.defer()
      this.agents.rally = this.agents.call = null
    }
    if (!enabled) for (const entry of this.queue) this.cancel(entry)
  }
  queue = new Set()
  absent = new Map()
  returning = new Set()
  eligible(s, planning = false) {
    return this.available(this.g, s) && !this.reason(s, planning)
  }
  reason(s, planning = false) {
    const g = this.g
    if (g.online.get(s.p.id) !== s || !(s.p.hp > 0)) return 'Deine Figur ist gerade nicht verfügbar.'
    if (s.lobby) return 'Verlasse zuerst das Übungsduell.'
    // Gathering is interruptible. Duels.start clears the unfinished action on entry.
    const work = s.work
    if (work && !(work.until <= g.now || ['herb','fish'].includes(work.kind) ||
        (!work.kind && work.id != null && work.required > 0))) return 'Beende zuerst deine Arbeit.'
    if (s.supplyJob) return 'Warte, bis dein Kampfvorrat fertig ist.'
    if (g.trading.activeFor(s.p.id)) return 'Beende zuerst den Handel.'
    if (!planning && s.p.exposed) return 'Gehe für die Ligasuche ins Freie in einer Ortschaft.'
    if (s.pauseLeague > g.now) return 'Warte, bis die Arenapause endet.'
  }
  register(members, human = false, auto = false, randomPartner = false) {
    const g = this.g,
      db = season(g)
    if (
      !db.enabled ||
      (randomPartner && (members.length !== 1 || members[0]?.p.team)) ||
      !formats.includes(members.length) ||
      members.some((q) => !this.eligible(q) || q.ticket) ||
      new Set(members).size !== members.length
    )
      return
    const accounts = new Set()
    for (const a of Object.values(g.db.accounts || {})) {
      const chars = a.chars.filter((k) => members.some((q) => g.db.players[k] === q.p))
      if (chars.length > 1) return
      if (chars.length) accounts.add(a.id)
    }
    const t = {
      members,
      human,
      auto,
      randomPartner,
      accounts,
      id: randomUUID(),
      at: g.now,
      skill: estimate(db, members),
      ready: new Set(members.filter((s, i) => !i || s.p.automated)),
    }
    for (const q of members) {
      q.ticket = t
      if (q.p.automated) Object.assign(q, { dx: 0, dz: 0, goal: null, run: false })
    }
    this.queue.add(t)
    return t
  }
  valid(t) {
    if (!season(this.g).enabled || !t.members.every((s) => s.ticket === t && this.eligible(s))) return false
    if (t.auto || t.randomPartner) return t.members.every((s) => !s.p.team)
    const head = t.members[0].p
    if (!head.team) return t.members.length === 1
    const current = this.g.teams.members(head)
    return (
      current.length === t.members.length &&
      current[0] === head &&
      t.members.every((q) => current.includes(q.p))
    )
  }
  remove(t) {
    this.queue.delete(t)
    for (const q of t.members) delete q.ticket
  }
  cancel(t) {
    const b = t.pair
    if (b)
      for (const entry of b.entries) {
        delete entry.pair
        if (entry.auto && entry !== t) this.remove(entry)
      }
    this.remove(t)
    for (const q of t.members) {
      q.pauseLeague = this.g.now + 3000
      this.g.note(q.p, 'Arena · Suche beendet')
    }
  }
  handle(s, m) {
    const g = this.g,
      db = season(g),
      t = s.ticket
    if (m.action === 'read' || m.action === 'prize') {
      if (s.boardLimit?.until > g.now) {
        if (++s.boardLimit.count > 15) return
      } else s.boardLimit = { until: g.now + 1000, count: 1 }
      if (!['all', 'ai', 'mixed', 'human'].includes(m.category)) m = { ...m, category: 'all' }
      if (
        s.readAt > g.now &&
        s.lastLeagueRead === JSON.stringify([m.action, m.n, m.teams, m.category, m.page, m.index])
      )
        return
      s.lastLeagueRead = JSON.stringify([m.action, m.n, m.teams, m.category, m.page, m.index])
      s.readAt = g.now + 150
      const wallet = purse(db, s.p)
      if (m.action === 'prize' && Number.isInteger(m.index) && prizes[m.index]) {
        const price = prizes[m.index][1]
        if (!wallet.owned.includes(m.index) && wallet.marks >= price) {
          wallet.marks -= price
          wallet.owned.push(m.index)
        }
        if (wallet.owned.includes(m.index))
          wallet.equipped = wallet.equipped === m.index ? undefined : m.index
      }
      const n = formats.includes(m.n) ? m.n : 1
      const board = this.board(n, m.teams === true, m.category, m.page, s.p)
      s.send({ leagueBoard: { ...board, wallet } })
      return
    }
    if (!t && m.action === 'join') {
      const party = s.p.team ? g.teams.members(s.p).map((p) => g.online.get(p.id)) : [s]
      const soloDuo = m.randomPartner === true
      const why = this.duels.reason(s) || this.reason(s)
      if (why) return g.note(s.p, why, 'bad')
      if (party[0] !== s) return g.note(s.p, 'Nur die Teamleitung kann die Suche starten.', 'bad')
      if (soloDuo ? m.n !== 2 || s.p.team : party.length !== m.n)
        return g.note(s.p, 'Passe die Teamgröße oder den Modus an.', 'bad')
      if (!season(g).enabled) return g.note(s.p, 'Liga pausiert', 'bad')
      if (party.some(q => !q || q.away)) return g.note(s.p, 'Dein Team ist nicht vollständig online.', 'bad')
      const busy = party.find(q => q.ticket || !this.eligible(q))
      if (busy) return g.note(s.p, busy.p.name + ' · Noch nicht bereit für die Arena.', 'bad')
      if (!this.register(party, m.human === true, false, soloDuo))
        g.note(s.p, 'Für die Liga braucht jede Figur ein eigenes Konto.', 'bad')
      return
    }
    if (!t || t.id !== m.id) return
    if (m.action === 'cancel') return this.cancel(t)
    if (m.action !== 'accept') return
    if (!t.pair) {
      if (!everyone(t) && g.now < t.at + 45000) {
        t.ready.add(s)
        if (everyone(t)) t.at = g.now
      }
    } else if (m.pair === t.pair.id && g.now < t.pair.until) {
      t.pair.accept.add(s)
      if (accepted(t.pair)) this.start(t.pair)
    }
  }
  describe(s) {
    const t = s.ticket
    if (!t) return
    const b = t.pair
    return {
      id: t.id,
      n: size(t),
      randomPartner: t.randomPartner,
      partner: t.randomPartner
        ? b?.sides.find((side) => side.members.includes(s))?.members.find((q) => q !== s)?.p.name
        : undefined,
      at: t.at,
      pair: b?.id,
      preview: b?.court,
      ready: b ? b.accept.has(s) : t.ready.has(s),
      waiting: !b && everyone(t),
      until: b?.until ?? (!everyone(t) ? t.at + 45000 : undefined),
      names: t.members.map((q) => q.p.name),
    }
  }
  board(n, teams = false, category = 'all', page = 0, p) {
    const g = this.g,
      db = season(g),
      roster = g.teams.characters
    const rows = table(db, roster, n, teams, category)
    const pages = Math.max(1, Math.ceil(rows.length / 10))
    page = Math.max(0, Math.min(pages - 1, Number.isInteger(page) ? page : 0))
    const names = (ids) => ids.map((id) => roster.get(id)?.name || '–').join(' + ')
    // Only the authenticated in-game table has clickable profiles.
    const roles = rankRoles(g.db)
    const members = ids => ids.map(id => {
      const hero = roster.get(id)
      return { ...(p && {id}), name:hero?.name || '–', ...badges(hero, roles) }
    })
    const entry = row => ({ ...publicRow(row), members:members(db.ratings[row.id].ids) })
    const mine = p && rows.find((q) => db.ratings[q.id].ids.includes(p.id))
    const recent = db.history
      .filter((h) => h.n === n)
      .slice(0, 6)
      .map((h) => ({
        names: h.teams.map(names),
        members: p ? h.teams.map(members) : undefined,
        court: h.court,
        winner: h.winner,
        seconds: h.seconds,
        number: h.number,
      }))
    const previous = db.archives[0]?.champions.find((a) => a.n === n && a.teams === (n > 1 && teams))
    return {
      n,
      teams,
      page,
      pages,
      category,
      enabled: db.enabled,
      fill: this.agents.settings.fill,
      volunteers:
        p && this.agents.call?.sender.p === p
          ? { n: this.agents.call.n, count: this.agents.call.members.length, until: this.agents.call.until }
          : undefined,
      number: db.number,
      end: db.start + duration,
      played: db.played?.[n] || 0,
      waiting: [...this.queue].filter((t) => size(t) === n).length,
      rows: rows.slice(page * 10, page * 10 + 10).map(entry),
      mine: mine && entry(mine),
      recent,
      previous: previous?.top.map((t) => ({ name: names(t.ids), members:members(t.ids), score: t.score })),
    }
  }
  // Keep the original tickets until everyone accepts. A decline only removes
  // the declining solo player, and no world party is created or modified.
  contenders(db) {
    const now = this.g.now
    const ready = [...this.queue].filter((t) => !t.pair && everyone(t)).sort((a, b) => a.at - b.at)
    const sides = ready.filter((t) => !t.randomPartner)
    const singles = new Set(ready.filter((t) => t.randomPartner))
    for (const a of singles) {
      if (a.auto) continue
      singles.delete(a)
      let best,
        score = Infinity
      for (const b of singles) {
        if ([...a.accounts].some((k) => b.accounts.has(k)) || blocked(a.members[0].p, b.members[0].p))
          continue
        const cost = pairCost(a, b, now) + randomInt(10)
        if (cost < score) {
          best = b
          score = cost
        }
      }
      if (!best && this.canFill(a) && !(a.retry > now) && !(a.opponentRetry > now)) {
        const partner = this.agents.search(2, this.agents.pool(), a, true)
        if (partner) best = this.register(partner.members, false, true, true)
        else a.retry = now + 2000
      }
      if (!best) continue
      singles.delete(best)
      const members = [...a.members, ...best.members]
      sides.push({
        tickets: [a, best],
        members,
        accounts: new Set([...a.accounts, ...best.accounts]),
        human: a.human || best.human,
        at: a.at,
        skill: estimate(db, members),
      })
    }
    return sides.sort((a, b) => a.at - b.at)
  }
  canFill(t) {
    const delay = this.agents.settings.fill
    return delay > 0 && !t.auto && !t.human && this.g.now - t.at >= delay * 1000
  }
  cost(a, b, db) {
    const cost = pairCost(a, b, this.g.now)
    if (!Number.isFinite(cost)) return Infinity
    const key = signature([a.members, b.members])
    let count = 0
    for (const h of db.history) {
      if (this.g.now - h.time >= 3600000) break
      if (h.key !== key) continue
      if (++count >= 3 || this.g.now - h.time < 60000) return Infinity
    }
    return cost + count * 200
  }
  pair(a, best) {
    const g = this.g,
      db = season(g)
    const choices = rooms.filter((room) => room.id !== db.history[0]?.court)
    const sides = randomInt(2) ? [a, best] : [best, a]
    const b = {
      id: randomUUID(),
      sides,
      entries: sides.flatMap(sources),
      court: choices[randomInt(choices.length)].id,
      until: g.now + 20000,
      accept: new Set(),
    }
    for (const entry of [...sides, ...b.entries]) entry.pair = b
    for (const side of sides)
      if (side.tickets && side.tickets.some((t) => t.auto)) {
        const partner = side.members.find((s) => s.p.automated)
        const player = side.members.find((s) => !s.p.automated)
        if (player && partner)
          g.note(player.p, partner.p.name + ' · ' + player.p.name + ', ich kämpfe an deiner Seite!')
      }
    if (accepted(b)) this.start(b)
  }
  tick() {
    const g = this.g
    // A paused league must still return everyone to the world.
    for (const match of this.returning) {
      if (g.now >= match.returnAt) this.returnToWorld(match)
    }
    if (this.next > g.now) return
    this.next = g.now + 500
    const db = season(g)
    if (g.now >= db.start + duration && ![...this.duels.active].some((m) => m.league)) rollover(g, db)
    for (const t of this.queue) {
      if (
        !this.valid(t) ||
        (!everyone(t) && g.now - t.at >= 45000) ||
        (t.auto && !t.pair && g.now - t.at > 90000)
      ) {
        this.cancel(t)
        continue
      }
      if (t.pair?.until <= g.now) {
        const b = t.pair
        for (const e of b.entries)
          if (e.members.some((q) => !q.p.automated && !b.accept.has(q))) this.cancel(e)
      }
      t.skill = estimate(db, t.members, size(t))
    }
    if (!db.enabled || g.now >= db.start + duration) return
    // Resolve human entries before offering an AI-only round. Keep free bots
    // available to other formats whenever a full, valid match cannot be made.
    const waiting = this.contenders(db)
    for (const a of waiting) {
      if (a.pair) continue
      let best,
        score = Infinity
      for (const b of waiting) {
        if (a === b || b.pair || [...b.accounts].some((k) => a.accounts.has(k))) continue
        const cost = this.cost(a, b, db)
        if (cost < score) {
          best = b
          score = cost
        }
      }
      if (best) this.pair(a, best)
    }
    for (const a of waiting) {
      if (a.pair || !this.canFill(a) || sources(a)[0].opponentRetry > g.now) continue
      sources(a)[0].opponentRetry = g.now + 2000
      const pool = this.agents.pool()
      if (pool.length >= a.members.length) {
        const opponent = this.agents.search(a.members.length, pool, a)
        if (opponent) {
          const best = this.register(opponent.members, false, true)
          if (best) {
            best.at = a.at
            this.pair(a, best)
          }
        }
      }
    }
    for (const t of this.queue) if (t.auto && !t.pair) this.remove(t)
    this.agents.tick(db)
  }
  start(b) {
    const db = season(this.g)
    for (const e of b.entries) {
      if (!this.valid(e)) return this.cancel(e)
    }
    for (const side of b.sides) {
      if (side.tickets && blocked(side.members[0].p, side.members[1].p)) return this.cancel(side.tickets[0])
      side.skill = estimate(db, side.members)
    }
    if (!Number.isFinite(pairCost(...b.sides, this.g.now))) return this.cancel(b.entries[0])
    for (const e of b.entries) this.remove(e)
    const teams = b.sides.map((e) => e.members)
    this.duels.start(
      { mode: 'sides', id: b.id, league: { court: b.court, teams } },
      teams.flatMap((team, side) => team.map((q) => [q, { side }])),
    )
  }
  leave(s, lost) {
    const m = s.match,
      v = m.players.get(s)
    if (m.returnAt && !lost) return
    if (lost) {
      v.until = this.g.now + 30000
      v.fighter.dx = v.fighter.dz = 0
      v.fighter.goal = null
      v.fighter.send = s.send = () => {}
      this.absent.set(s.p.id, s)
    } else {
      v.yield = true
      m.arena.die(v.fighter.p)
    }
  }
  resume(s) {
    const old = this.absent.get(s.p.id)
    if (!old) return
    this.absent.delete(s.p.id)
    if (old.match.returnAt <= this.g.now) return this.returnToWorld(old.match)
    const m = old.match,
      v = m.players.get(old)
    s.match = m
    m.players.delete(old)
    m.players.set(s, v)
    for (const team of m.league.teams) if (team.includes(old)) team[team.indexOf(old)] = s
    if (v.until <= this.g.now) this.leave(s, false)
    delete v.until
    v.fighter.send = s.send
    delete old.match
  }
  fight(m, dt) {
    if (m.returnAt) return
    const {
        arena: g,
        players,
        league: { teams },
        start,
        end,
      } = m,
      now = this.g.now
    const legal = new Map()
    for (const v of players.values()) {
      if (v.until <= now && !v.yield) {
        v.yield = true
        g.die(v.fighter.p)
      }
      const { x, z } = v.fighter.p
      legal.set(v, { x, z })
    }
    if (now >= start && now < end) {
      g.leagueDamping = Math.min(1, 0.5 + (end - now) / (end - start))
      g.tick(dt, now)
      for (const [v, old] of legal) {
        const p = v.fighter.p
        if (!fits(g.leagueRoom, p) || g.leagueRoom.solids.some((o) => crosses(o, old, p, 0.319)))
          Object.assign(p, old)
      }
      for (const [i, team] of teams.entries()) {
        const foes = teams[1 - i].map((s) => players.get(s).fighter.p).filter((p) => p.hp > 0)
        const focus = foes.sort((a, b) => a.hp / maxima(a).hp - b.hp / maxima(b).hp)[0]
        for (const q of team) {
          const v = players.get(q),
            r = v.agent
          if (!r || !focus || r.next > now || r.s.p.hp <= 0) continue
          r.next = now + 300
          r.target = focus.id
          duelTurn(g, r)
          v.active ||= r.s.next > now || !!r.s.art || !!r.s.pendingCast
        }
      }
    } else g.now = now
    const health = teams.map((team) =>
      team
        .map((q) => players.get(q).fighter.p)
        .filter((p) => p.hp > 0)
        .map((p) => p.hp / maxima(p).hp),
    )
    if (now < end && health.every((side) => side.length)) return
    const sum = (a) => a.reduce((x, y) => x + y, 0)
    const diff = health[0].length - health[1].length || sum(health[0]) - sum(health[1])
    this.finish(m, Math.abs(diff) < 1e-8 ? -1 : diff > 0 ? 0 : 1)
  }
  finish(m, winner) {
    if (!this.duels.active.delete(m)) return
    const g = this.g,
      db = season(g),
      { teams, court } = m.league,
      n = teams[0].length
    const before = teams.map((team) => estimate(db, team))
    const record = {
      key: signature(teams),
      teams: teams.map(ids),
      number: db.number,
      court,
      n,
      time: g.now,
      winner,
      seconds: Math.max(0, Math.round((g.now - m.start) / 1000)),
    }
    // Score exactly once here. Keep the final scene frozen only for human viewers.
    const audience = teams.some((team) => team.some((q) => !q.p.automated))
    const sides = teams.map((team) => ({
      color: m.players.get(team[0]).side,
      names: team.map((q) => q.p.name),
      living: team.filter((q) => m.players.get(q).fighter.p.hp > 0).length,
      health:
        Math.round(
          (1000 *
            team.reduce((sum, q) => {
              const p = m.players.get(q).fighter.p
              return sum + Math.max(0, p.hp) / maxima(p).hp
            }, 0)) /
            n,
        ) / 10,
    }))
    m.returnAt = g.now + (audience ? 8000 : 0)
    db.history.unshift(record)
    if (db.history.length > 500) db.history.pop()
    db.played ??= {}
    db.played[n] = (db.played[n] || 0) + 1
    teams.forEach((team, i) => {
      const result = winner === -1 ? 0.5 : Number(winner === i)
      const rate = (key, side) => {
        const old = db.ratings[key] || initial()
        const next = updateRating(old, before[1 - i], result)
        db.ratings[key] = { ...next, ids: ids(side), kind: kind(side) }
        return Math.round(next.r) - Math.round(old.r)
      }
      const group = n > 1 ? rate(squad(team), team) : null
      for (const s of team) {
        const v = m.players.get(s),
          delta = rate(individual(n, s.p.id), [s])
        let marks = 0
        if (!s.p.automated && !v.yield && !v.until && v.active) {
          const wallet = purse(db, s.p)
          marks = result === 1 ? 10 : result === 0.5 ? 5 : 3
          const date = Math.floor(g.now / day)
          if (result === 1 && wallet.lastWin !== date) {
            marks += 15
            wallet.lastWin = date
          }
          wallet.marks += marks
        }
        v.outcome = {
          sides,
          winner,
          side: i,
          seconds: record.seconds,
          timeout: g.now >= m.end,
          delta,
          group,
          marks,
          score: Math.round(db.ratings[individual(n, s.p.id)].r),
          returnAt: m.returnAt,
        }
        s.restArena = g.now + this.agents.settings.cooldown * 1000
        v.receipt = {
          reset: true,
          tone: 'gold',
          log:
            'Arena · ' +
            (result === 1 ? 'Sieg' : result === 0.5 ? 'Remis' : 'Niederlage') +
            ' · ' +
            (delta >= 0 ? '+' : '') +
            delta +
            (group === null ? '' : ' · Team ' + (group >= 0 ? '+' : '') + group) +
            ' · ' +
            marks +
            ' ♛',
        }
      }
    })
    if (audience) this.returning.add(m)
    else this.returnToWorld(m)
  }
  returnToWorld(m) {
    this.returning.delete(m)
    for (const [s, v] of m.players) {
      if (this.absent.get(s.p.id) === s) this.absent.delete(s.p.id)
      if (s.match !== m) continue
      delete s.match
      delete s.chart
      s.send(v.receipt)
    }
  }
}
