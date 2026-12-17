import { guildmates } from './guilds.js'
import { invisible, returnedGear } from './karma.js'
import { randomUUID } from 'node:crypto'
import { dist } from '../client/world.js'
import { sight } from '../client/depths.js'
import { maxima } from '../client/progression.js'

export const allied = (a, b) => !!a?.team && a.team === b?.team
export const friends = (a, b) => allied(a, b) || guildmates(a, b)
const limit = 5
function deposit(p, bag) {
  for (const [k, n] of Object.entries(bag)) p.bag[k] = (p.bag[k] || 0) + n
}
export class Teams {
  constructor(game) {
    this.game = game
    this.groups = game.db.teams ??= {}
    this.carriers = new Set(Object.values(game.db.players).filter((p) => p.rescued?.length))
    this.characters = new Map(Object.values(game.db.players).map((p) => [p.id, p]))
  }
  members(p) {
    return (this.groups[p.team] || []).map((id) => this.characters.get(id)).filter(Boolean)
  }
  snapshot(s) {
    const { p } = s
    if (s.invite?.until <= this.game.now) delete s.invite
    if (!p.team && !s.invite) return
    return {
      invite: s.invite,
      members: this.members(p).map((q) => ({
        id: q.id,
        name: q.name,
        online: this.game.online.has(q.id),
        away: !!this.game.online.get(q.id)?.away,
        hp: Math.ceil(q.hp),
        max: maxima(q).hp,
      })),
    }
  }
  handle(s, { action, id }) {
    const { p } = s,
      g = this.game
    const fail = (text) => g.note(p, text, 'bad')
    const ids = this.groups[p.team]
    const lead = ids?.[0] === p.id
    const announce = (text) => this.members(p).forEach((q) => g.note(q, text))
    if (action === 'returnPack') return this.handOff(p, id)
    if (action === 'decline') {
      if (!s.invite || (id && s.invite.id !== id)) return
      const sender = g.online.get(s.invite.owner)
      if (sender) g.note(sender.p, p.name + ' hat die Einladung abgelehnt.')
      delete s.invite
      return
    }
    if (action === 'accept') {
      const invite = s.invite
      if (!invite || invite.id !== id) return fail('Diese Einladung gilt nicht mehr.')
      delete s.invite
      const party = this.groups[invite.team],
        owner = g.online.get(invite.owner)
      if (
        p.team ||
        invite.until <= g.now ||
        !party ||
        !owner ||
        owner.away ||
        owner.p.death ||
        owner.p.jail ||
        party[0] !== owner.p.id ||
        owner.p.team !== invite.team
      )
        return fail('Diese Einladung ist abgelaufen.')
      if (party.length >= limit) return fail('Dieses Team ist voll.')
      p.team = invite.team
      party.push(p.id)
      announce(p.name + ' tritt dem Team bei.')
      return
    }
    const create = () => {
      p.team = randomUUID()
      this.groups[p.team] = [p.id]
      delete s.invite
    }
    if (action === 'create' && !ids) return create()
    if (action === 'invite') {
      if (ids && !lead) return fail('Nur die Teamleitung kann einladen.')
      if (ids?.length >= limit) return fail('Dein Team ist voll.')
      const other = g.online.get(id)
      if (
        !other ||
        other === s ||
        other.away ||
        other.p.team ||
        other.p.death ||
        other.p.jail ||
        invisible(other.p, g.now) ||
        dist(p, other.p) > 18 ||
        !sight(p, other.p)
      )
        return fail('Diese Figur ist nicht verfügbar oder zu weit entfernt.')
      if (other.invite?.until > g.now) return fail('Bei dieser Figur ist noch eine Einladung offen.')
      if (s.invitedAt > g.now) return fail('Warte kurz vor der nächsten Einladung.')
      // Only a valid invitation can start a party. A failed tap must leave both players as they were.
      if (!ids) create()
      s.invitedAt = g.now + 1500
      other.invite = { id: randomUUID(), team: p.team, owner: p.id, name: p.name, until: g.now + 45000 }
      g.note(other.p, p.name + ' lädt dich ins Team ein. Wähle Annehmen oder Ablehnen unter Team.')
      g.note(p, 'Einladung an ' + other.p.name + ' gesendet.')
      return
    }
    if (!ids) return fail('Gründe erst ein Team.')
    if (action === 'leave' || (action === 'remove' && lead && id !== p.id)) {
      const q = action === 'leave' ? p : this.members(p).find((o) => o.id === id)
      if (!q) return
      announce(q.name + ' verlässt das Team.')
      ids.splice(ids.indexOf(q.id), 1)
      if (!ids.length) delete this.groups[p.team]
      delete q.team
      this.returnDue()
      return
    }
    if (!lead) return fail('Das kann nur die Teamleitung.')
    if (action === 'transfer' && ids.includes(id) && g.online.has(id) && !g.online.get(id).away) {
      ids.splice(ids.indexOf(id), 1)
      ids.unshift(id)
      announce(this.characters.get(id).name + ' leitet jetzt das Team.')
    }
  }
  // Credit the killer instantly, including when a long-range shot lands beyond the loot radius.
  reward(p, monster, bag) {
    if (p.team) {
      const team = this.game.players.filter(
        (q) =>
          q !== p &&
          allied(p, q) &&
          !this.game.online.get(q.id)?.away &&
          dist(q, monster) <= 18 &&
          sight(q, monster),
      )
      this.splitGold(p, bag, [p, ...team])
    }
    deposit(p, bag)
  }
  splitGold(p, bag, party) {
    const share = Math.floor((bag.gold || 0) / party.length)
    if (!share) return
    for (const q of party) {
      if (q === p) continue
      q.bag.gold = (q.bag.gold || 0) + share
      bag.gold -= share
      this.game.note(q, 'Teambeute · +' + share + ' Gold')
    }
  }
  // Old saves may still contain reserved monster drops. New player and event bags stay manual.
  collect(p, loot) {
    const claim = loot.claim
    if (!claim) return true
    const eligible = (q) => claim.team === q.team && claim.ids.includes(q.id)
    if (!eligible(p)) return claim.until <= this.game.now
    this.splitGold(
      p,
      loot.bag,
      this.game.players.filter((q) => eligible(q) && dist(q, loot) <= 18),
    )
    return true
  }
  rescue(p, loot) {
    const owner = this.characters.get(loot.ownerId)
    if (!owner || owner === p || !friends(p, owner)) return false
    // Store separately from usable inventory, including on death, trade or reconnect.
    p.rescued ??= []
    p.rescued.push({
      id: loot.id,
      ownerId: owner.id,
      name: owner.name,
      bag: loot.bag,
      until: this.game.now + 600000,
    })
    this.carriers.add(p)
    this.game.note(p, 'Gepäck von ' + owner.name + ' geborgen. In der Nähe über Team zurückgeben.')
    this.game.note(owner, p.name + ' hat dein Gepäck geborgen.')
    return true
  }
  handOff(p, id) {
    const pack = p.rescued?.find((o) => o.id === id)
    if (pack?.until <= this.game.now) return this.returnDue()
    const owner = this.game.online.get(pack?.ownerId)
    if (
      !pack ||
      !owner ||
      owner.away ||
      owner.p.death ||
      owner.p.jail ||
      invisible(owner.p, this.game.now) ||
      !friends(p, owner.p) ||
      dist(p, owner.p) > 3 ||
      !sight(p, owner.p)
    )
      return this.game.note(p, 'Für die Rückgabe braucht ihr Sichtkontakt auf höchstens 3 m.', 'bad')
    this.deliver(p, pack, owner.p)
    returnedGear(this.game, p, pack)
  }
  deliver(p, pack, owner) {
    const index = p.rescued.indexOf(pack)
    if (index < 0) return
    p.rescued.splice(index, 1)
    if (!p.rescued.length) {
      this.carriers.delete(p)
      delete p.rescued
    }
    deposit(owner, pack.bag)
    this.game.note(p, 'Gepäck an ' + owner.name + ' zurückgegeben.')
    this.game.note(owner, 'Dein Gepäck von ' + p.name + ' ist wieder im Rucksack.')
  }
  // No permanent hostage bags when a helper disconnects, changes teams or stops playing.
  returnDue() {
    for (const p of this.carriers) {
      for (const pack of [...p.rescued]) {
        const owner = this.characters.get(pack.ownerId)
        if (owner && (pack.until <= this.game.now || !friends(p, owner))) this.deliver(p, pack, owner)
      }
    }
  }
}
