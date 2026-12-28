import { blocked } from './contacts.js'
import { spentStock } from './practice.js'
import { transferDetails, updateLoadout } from './gearTransfer.js'
import { randomUUID } from 'node:crypto'
import { dist } from '../client/world.js'
import { catalog } from '../client/martialEconomy.js'
import { sight } from '../client/depths.js'
import { combatTime } from '../client/survival.js'
import { isTradeable } from '../client/tradeRules.js'

const MAX_DIST = 6
const BREAK_DIST = 8.5
const INVITE_MS = 30_000
const MAX_SLOTS = 12

export class Trading {
  constructor(game) {
    this.game = game
    this.invites = new Map() // targetId -> { id, from, to, until }
    this.sessions = new Map() // playerId -> tradeObj (shared by both participants)
  }

  activeFor(playerId) {
    return this.sessions.get(playerId) || null
  }

  inviteFor(playerId) {
    const inv = this.invites.get(playerId)
    if (!inv) return null
    if (inv.until <= this.game.now) {
      this.invites.delete(playerId)
      return null
    }
    return inv
  }

  canTrade(a, b, maxDist = MAX_DIST) {
    if (!a || !b || a === b || blocked(a,b)) return 'Ungültiger Handelspartner.'
    if (this.game.arena) return 'Im Übungsduell ist kein Handel möglich.'
    if (a.automated || b.automated) return 'Mit KI-Figuren kannst du nicht direkt handeln.'
    if (a.death || b.death) return 'Gefallene Figuren können nicht handeln.'
    if (a.trip || b.trip || a.jail || b.jail) return 'Während einer Reise oder Haft ist kein Handel möglich.'
    if (combatTime(a, this.game.now) || combatTime(b, this.game.now))
      return 'Im Kampf ist kein Handel möglich.'
    const sa = this.game.online.get(a.id)
    const sb = this.game.online.get(b.id)
    if (!sa || sa.away || !sb || sb.away) return 'Die andere Figur ist nicht erreichbar.'
    if (dist(a, b) > maxDist || !sight(a, b)) return 'Gehe näher heran (max. 6 m Sichtweite).'
    return ''
  }

  view(trade, selfId) {
    const me = trade.a.id === selfId ? trade.a : trade.b
    const other = trade.a.id === selfId ? trade.b : trade.a
    const otherPlayer = this.game.online.get(other.id)?.p
    return {
      id: trade.id,
      partnerId: other.id,
      partnerName: otherPlayer?.name || other.name,
      mine: { gold: me.gold, items: { ...me.items }, ready: me.ready },
      theirs: { gold: other.gold, items: { ...other.items }, ready: other.ready },
    }
  }

  push(trade) {
    for (const side of [trade.a, trade.b]) {
      const s = this.game.online.get(side.id)
      if (s && !s.away) s.send({ tradeState: this.view(trade, side.id) })
    }
  }

  cancel(playerId, reason = 'Handel abgebrochen.') {
    // Also clear any outgoing/incoming invites for this player.
    for (const [k, inv] of this.invites) {
      if (inv.from === playerId || inv.to === playerId) {
        this.invites.delete(k)
        const target = this.game.online.get(inv.to)
        if (target && !target.away) target.send({ tradeInvite: null })
      }
    }
    const trade = this.sessions.get(playerId)
    if (!trade) return false
    this.sessions.delete(trade.a.id)
    this.sessions.delete(trade.b.id)
    for (const side of [trade.a, trade.b]) {
      const s = this.game.online.get(side.id)
      if (s && !s.away) {
        s.send({ tradeState: null })
        if (reason) this.game.note(s.p, reason)
      }
    }
    return true
  }

  tick() {
    const now = this.game.now
    for (const [toId, inv] of this.invites) {
      if (inv.until <= now) {
        this.invites.delete(toId)
        const s = this.game.online.get(toId)
        if (s && !s.away) s.send({ tradeInvite: null })
      }
    }
    const seen = new Set()
    for (const trade of this.sessions.values()) {
      if (seen.has(trade)) continue
      seen.add(trade)
      const sa = this.game.online.get(trade.a.id)
      const sb = this.game.online.get(trade.b.id)
      if (!sa || sa.away || !sb || sb.away) {
        this.cancel(trade.a.id, 'Handel abgebrochen · Verbindung getrennt.')
        continue
      }
      const problem = this.canTrade(sa.p, sb.p, BREAK_DIST)
      if (problem) this.cancel(trade.a.id, 'Handel abgebrochen · ' + problem)
    }
  }

  handle(s, m) {
    const p = s.p
    const fail = (text) => this.game.note(p, text, 'bad')
    const action = m.action

    if (action === 'invite') {
      if (this.sessions.has(p.id)) return fail('Du befindest dich bereits in einem Handel.')
      const otherS = this.game.online.get(m.id)
      if (!otherS || otherS.away) return fail('Diese Figur ist nicht online.')
      if (this.sessions.has(otherS.p.id)) return fail(otherS.p.name + ' handelt bereits mit jemand anderem.')
      const problem = this.canTrade(p, otherS.p, MAX_DIST)
      if (problem) return fail(problem)
      const inv = { id: randomUUID(), from: p.id, fromName: p.name, to: otherS.p.id, until: this.game.now + INVITE_MS }
      this.invites.set(otherS.p.id, inv)
      otherS.send({ tradeInvite: { id: inv.id, from: p.id, name: p.name, until: inv.until } })
      this.game.note(p, 'Handelsanfrage an ' + otherS.p.name + ' gesendet.')
      return
    }

    if (action === 'decline') {
      const inv = this.inviteFor(p.id)
      if (!inv) return s.send({ tradeInvite: null })
      this.invites.delete(p.id)
      s.send({ tradeInvite: null })
      const sender = this.game.online.get(inv.from)
      if (sender && !sender.away) this.game.note(sender.p, p.name + ' hat die Handelsanfrage abgelehnt.')
      return
    }

    if (action === 'accept') {
      const inv = this.inviteFor(p.id)
      if (!inv || (m.id && inv.id !== m.id)) return fail('Die Handelsanfrage ist abgelaufen.')
      this.invites.delete(p.id)
      s.send({ tradeInvite: null })
      const sender = this.game.online.get(inv.from)
      if (!sender || sender.away) return fail('Der Handelspartner ist nicht mehr erreichbar.')
      if (this.sessions.has(p.id) || this.sessions.has(sender.p.id))
        return fail('Eine der Figuren handelt bereits.')
      const problem = this.canTrade(p, sender.p, MAX_DIST)
      if (problem) return fail(problem)
      const trade = {
        id: randomUUID(),
        a: { id: sender.p.id, name: sender.p.name, gold: 0, items: {}, ready: false },
        b: { id: p.id, name: p.name, gold: 0, items: {}, ready: false },
      }
      this.sessions.set(sender.p.id, trade)
      this.sessions.set(p.id, trade)
      this.push(trade)
      return
    }

    if (action === 'cancel') {
      this.cancel(p.id, 'Handel abgebrochen.')
      return
    }

    const trade = this.sessions.get(p.id)
    if (!trade) return fail('Kein aktiver Handel.')
    const side = trade.a.id === p.id ? trade.a : trade.b
    const otherSide = trade.a.id === p.id ? trade.b : trade.a
    const otherS = this.game.online.get(otherSide.id)
    if (!otherS || otherS.away) return this.cancel(p.id, 'Handel abgebrochen · Partner getrennt.')
    const problem = this.canTrade(p, otherS.p, BREAK_DIST)
    if (problem) return this.cancel(p.id, 'Handel abgebrochen · ' + problem)

    if (action === 'gold') {
      const amount = Math.floor(Number(m.amount))
      if (!Number.isFinite(amount) || amount < 0) return fail('Ungültiger Goldbetrag.')
      if (amount > (p.bag.gold || 0)) return fail('Nicht genug Gold im Rucksack.')
      side.gold = amount
      trade.a.ready = false
      trade.b.ready = false
      this.push(trade)
      return
    }

    if (action === 'item') {
      const { names } = catalog(this.game.martial)
      const item = m.item
      const amount = Math.floor(Number(m.amount))
      if (item === 'gold' || !isTradeable(item, names)) return fail('Dieser Gegenstand kann nicht gehandelt werden.')
      if (!Number.isFinite(amount) || amount < 0) return fail('Ungültige Menge.')
      const owned = p.bag[item] || 0
      if (amount > owned) return fail('Nicht genug ' + (names[item] || item) + ' im Rucksack.')
      if (amount === 0) {
        delete side.items[item]
      } else {
        if (!Object.hasOwn(side.items, item) && Object.keys(side.items).length >= MAX_SLOTS)
          return fail('Höchstens ' + MAX_SLOTS + ' verschiedene Gegenstände pro Handel.')
        side.items[item] = amount
      }
      trade.a.ready = false
      trade.b.ready = false
      this.push(trade)
      return
    }

    if (action === 'confirm') {
      side.ready = m.ready !== false
      if (!trade.a.ready || !trade.b.ready) return this.push(trade)
      this.commit(trade)
      return
    }
  }

  commit(trade) {
    const sa = this.game.online.get(trade.a.id)
    const sb = this.game.online.get(trade.b.id)
    if (!sa || sa.away || !sb || sb.away) return this.cancel(trade.a.id, 'Handel abgebrochen.')
    const pa = sa.p,
      pb = sb.p
    const problem = this.canTrade(pa, pb, BREAK_DIST)
    if (problem) return this.cancel(trade.a.id, 'Handel abgebrochen · ' + problem)

    // Atomic validation of BOTH inventories before moving a single item or coin.
    const validSide = (p, offer) => {
      if (offer.gold < 0 || offer.gold > (p.bag.gold || 0)) return false
      for (const [k, n] of Object.entries(offer.items)) {
        if (!isTradeable(k, catalog(this.game.martial).names) || !Number.isInteger(n) || n < 1 || (p.bag[k] || 0) < n) return false
      }
      return true
    }
    if (!validSide(pa, trade.a) || !validSide(pb, trade.b)) {
      trade.a.ready = false
      trade.b.ready = false
      this.push(trade)
      this.game.note(pa, 'Bestände haben sich geändert. Bitte überprüft das Angebot.', 'bad')
      this.game.note(pb, 'Bestände haben sich geändert. Bitte überprüft das Angebot.', 'bad')
      return
    }

    // Apply transfers atomically.
    const move = (from, to, offer) => {
      if (offer.gold > 0) {
        from.bag.gold = (from.bag.gold || 0) - offer.gold
        to.bag.gold = (to.bag.gold || 0) + offer.gold
      }
      for (const [k, n] of Object.entries(offer.items)) {
        from.bag[k] -= n
        spentStock(from,k,n)
        if (from.bag[k] <= 0) delete from.bag[k]
        to.bag[k] = (to.bag[k] || 0) + n
        transferDetails(from, to, k, n)
        if (from.enchants?.[k] && !to.enchants?.[k]) {
          to.enchants ??= {}
          to.enchants[k] = from.enchants[k]
        }
      }
    }
    move(pa, pb, trade.a)
    move(pb, pa, trade.b)
    updateLoadout(pa)
    updateLoadout(pb)

    this.sessions.delete(pa.id)
    this.sessions.delete(pb.id)
    sa.send({ tradeState: null })
    sb.send({ tradeState: null })
    this.game.note(pa, 'Handel mit ' + pb.name + ' abgeschlossen.', 'gold')
    this.game.note(pb, 'Handel mit ' + pa.name + ' abgeschlossen.', 'gold')
    this.game.sendSnapshot(sa)
    this.game.sendSnapshot(sb)
  }
}
