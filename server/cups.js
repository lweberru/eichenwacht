import { randomInt, randomUUID } from 'node:crypto'
import { seats, innRoom, guestName } from '../client/tavern.js'

import { venues } from '../client/provinces.js'
const roll = () => [randomInt(1, 7), randomInt(1, 7), randomInt(1, 7)]
export function cupScore(dice) {
  const [a, b, c] = dice.toSorted((a, b) => b - a)
  if (a === c) return 3000 + a
  if (a === b || b === c) return 2000 + 10 * b + (a === b ? c : a)
  return 100 * a + 10 * b + c
}
function strategy(dice) {
  const keep = cupScore(dice) >= 2000 ? dice.toSorted()[1] : Math.max(...dice)
  return dice.reduce((m, d, i) => (d === keep ? m : m | (1 << i)), 0)
}
const wallet = 150
const table = (s) =>
  s &&
  !s.away &&
  !s.match &&
  !s.p.death &&
  !s.p.automated &&
  innRoom(s.p.room) &&
  s.innSeat &&
  seats[Number(s.innSeat.slice(5))]?.place
const label = (s) => s.p.room.venue + '-' + table(s)
const day = (now) => Math.floor(now / 86400000)

export class Cups {
  constructor(g) {
    this.g = g
    this.rounds = g.db.cups ??= []
    this.offers = []
  }
  find(id) {
    return this.rounds.find((r) => r.ids.includes(id)) || this.offers.find((r) => r.ids.includes(id))
  }
  budget(venue) {
    const { db, now } = this.g
    if (db.houseGold?.day !== day(now)) db.houseGold = { day: day(now), venues: {} }
    return (db.houseGold.venues[venue] ??= wallet)
  }
  free(s) {
    return table(s) && !s.p.cupResult && !this.find(s.p.id)
  }
  view(s) {
    const { p } = s
    if (p.cupResult) return p.cupResult
    const r = this.find(p.id)
    if (r) {
      const i = r.ids.indexOf(p.id)
      return {
        id: r.id,
        other: r.names[1 - i],
        stake: r.stake,
        until: r.until,
        phase: r.dice ? 'roll' : i ? 'accept' : 'wait',
        dice: r.dice && [r.dice[i], r.dice[1 - i]],
        locked: r.masks?.[i] != null,
      }
    }
    if (!table(s)) return
    return {
      phase: 'seat',
      place: table(s),
      host: guestName(11, venues.find((o) => o.id === p.room.venue).station),
      budget: this.budget(p.room.venue),
      peers: [...this.g.online.values()]
        .filter((q) => q !== s && this.free(q) && label(q) === label(s))
        .map((q) => ({ id: q.p.id, name: q.p.name })),
    }
  }
  cancel(r, msg) {
    this.offers = this.offers.filter((o) => o !== r)
    for (const id of r.ids) {
      const q = this.g.online.get(id)
      if (q) this.g.note(q.p, msg)
    }
  }
  start(r, a, b) {
    const { g } = this
    if (b) this.offers = this.offers.filter((o) => o !== r)
    if ([a, b].some((s) => s && (!this.free(s) || label(s) !== r.place || (s.p.bag.gold || 0) < r.stake)))
      return this.cancel(r, 'Platz oder Guthaben hat sich geändert. Kein Einsatz gebucht.')
    if (!b && this.budget(r.venue) < r.stake)
      return g.note(a.p, 'Die Spielkasse reicht nur für einen kleineren Einsatz oder eine Übung.')
    // Reserve both stakes in the same save as the first throw. No client can withdraw a wager.
    for (const s of b ? [a, b] : [a]) s.p.bag.gold = (s.p.bag.gold || 0) - r.stake
    if (!b) g.db.houseGold.venues[r.venue] -= r.stake
    r.dice = [roll(), roll()]
    r.masks = [null, b ? null : strategy(r.dice[1])]
    r.until = g.now + 45000
    r.day = day(g.now)
    this.rounds.push(r)
  }
  settle(r) {
    const { g } = this
    this.rounds.splice(this.rounds.indexOf(r), 1)
    const final = r.dice.map((dice, i) => dice.map((d, k) => (r.masks[i] & (1 << k) ? randomInt(1, 7) : d)))
    const delta = Math.sign(cupScore(final[0]) - cupScore(final[1]))
    if (r.ids.length === 1 && delta <= 0 && r.day === day(g.now)) g.db.houseGold.venues[r.venue] += r.stake
    const players = Object.values(g.db.players)
    r.ids.forEach((id, i) => {
      const p = players.find((p) => p.id === id)
      if (!p) return
      const outcome = i && delta ? -delta : delta
      p.bag.gold = (p.bag.gold || 0) + (1 + outcome) * r.stake
      p.cupResult = {
        id: r.id,
        phase: 'done',
        other: r.names[1 - i],
        stake: r.stake,
        outcome,
        dice: [final[i], final[1 - i]],
        masks: [r.masks[i] || 0, r.masks[1 - i] || 0],
      }
      if (g.online.has(id))
        g.note(
          p,
          'Hirschwurf · ' +
            ['Verloren', 'Unentschieden', 'Gewonnen'][1 + outcome] +
            (r.stake ? ' · ' + outcome * r.stake + ' Gold' : ' · Übung')
        )
    })
  }
  tick() {
    for (const o of this.offers)
      if (
        o.until <= this.g.now ||
        o.ids.some((id) => {
          const s = this.g.online.get(id)
          return !table(s) || label(s) !== o.place
        })
      )
        this.cancel(o, 'Einladung zum Hirschwurf abgelaufen.')
    for (const r of [...this.rounds]) if (r.until <= this.g.now) this.settle(r)
  }
  handle(s, m) {
    this.tick()
    const { p } = s,
      { g } = this
    if (m.action === 'dismiss' && p.cupResult?.id === m.id) {
      delete p.cupResult
      return
    }
    const r = this.find(p.id)
    if (r) {
      if (m.id !== r.id) return
      const i = r.ids.indexOf(p.id)
      if (!r.dice) {
        if (m.action === 'cancel') return this.cancel(r, 'Hirschwurf abgesagt.')
        if (i === 1 && m.action === 'accept') this.start(r, g.online.get(r.ids[0]), s)
        return
      }
      if (m.action !== 'throw' || r.masks[i] != null || !Number.isInteger(m.mask) || m.mask < 0 || m.mask > 7)
        return
      r.masks[i] = m.mask
      if (r.masks.every((x) => x != null)) this.settle(r)
      return
    }
    if (m.action !== 'invite' || !this.free(s) || ![0, 5, 15, 30].includes(m.stake) || s.cupAt > g.now) return
    if ((p.bag.gold || 0) < m.stake) return g.note(p, 'Zu wenig Gold für diesen Einsatz.')
    const npc = m.to === 'house'
    const b = npc ? null : g.online.get(m.to)
    if (!npc && (!this.free(b) || b === s || label(b) !== label(s)))
      return g.note(p, 'Setzt euch an denselben Tisch.')
    const offer = {
      id: randomUUID(),
      ids: b ? [p.id, b.p.id] : [p.id],
      names: [
        p.name,
        b
          ? b.p.name
          : p.voyage?.ending && randomInt(4) === 0
            ? 'Jonna'
            : guestName(11, venues.find((o) => o.id === p.room.venue).station),
      ],
      place: label(s),
      venue: p.room.venue,
      stake: m.stake,
      until: g.now + 30000,
    }
    s.cupAt = g.now + (b ? 5000 : 600)
    if (npc) return this.start(offer, s, null)
    this.offers.push(offer)
    g.note(b.p, p.name + ' lädt dich zum Hirschwurf ein · ' + (offer.stake ? offer.stake + ' Gold' : 'Übung'))
  }
}
