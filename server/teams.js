import { randomUUID } from 'node:crypto'
import { dist } from '../client/world.js'
import { sight } from '../client/depths.js'
import { maxima } from '../client/progression.js'

export const allied = (a, b) => !!a?.team && a.team === b?.team
const limit = 5
export class Teams {
  constructor(game) {
    this.game = game
    this.groups = game.db.teams ??= {}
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
    if (action === 'decline') {
      delete s.invite
      return
    }
    if (action === 'accept') {
      const invite = s.invite
      if (!invite || invite.id !== id) return fail('Diese Einladung gilt nicht mehr.')
      delete s.invite
      const party = this.groups[invite.team],
        owner = g.online.get(invite.owner)?.p
      if (
        p.team ||
        invite.until <= g.now ||
        !party ||
        !owner ||
        owner.death ||
        party[0] !== owner.id ||
        owner.team !== invite.team
      )
        return fail('Diese Einladung ist abgelaufen.')
      if (party.length >= limit) return fail('Dieses Team ist voll.')
      p.team = invite.team
      party.push(p.id)
      announce(p.name + ' tritt dem Team bei.')
      return
    }
    if (action === 'create' && !ids) {
      p.team = randomUUID()
      this.groups[p.team] = [p.id]
      delete s.invite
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
      return
    }
    if (!lead) return fail('Das kann nur die Teamleitung.')
    if (action === 'transfer' && ids.includes(id) && g.online.has(id) && !g.online.get(id).away) {
      ids.splice(ids.indexOf(id), 1)
      ids.unshift(id)
      announce(this.characters.get(id).name + ' leitet jetzt das Team.')
    } else if (action === 'invite') {
      const other = g.online.get(id)
      if (
        !other ||
        other.away ||
        other.p.team ||
        other.p.death ||
        dist(p, other.p) > 18 ||
        !sight(p, other.p)
      )
        return fail('Diese Figur ist nicht verfügbar oder zu weit entfernt.')
      if (ids.length >= limit) return fail('Dein Team ist voll.')
      if (other.invite?.until > g.now) return fail('Bei dieser Figur ist noch eine Einladung offen.')
      if (s.invitedAt > g.now) return fail('Warte kurz vor der nächsten Einladung.')
      s.invitedAt = g.now + 1500
      other.invite = { id: randomUUID(), team: p.team, owner: p.id, name: p.name, until: g.now + 45000 }
      g.note(other.p, p.name + ' lädt dich ins Team ein. Öffne Team mit 9.')
      g.note(p, 'Einladung an ' + other.p.name + ' gesendet.')
    }
  }
  // Only a group hunt reserves the kill. The list survives relogging and never includes a later recruit.
  reserve(p, m) {
    if (!p.team) return
    const hunters = this.game.players.filter((q) => allied(p, q) && dist(m, q) <= 18)
    if (hunters.length < 2) return
    return { team: p.team, ids: hunters.map((q) => q.id), until: this.game.now + 30000 }
  }
  collect(p, loot) {
    const claim = loot.claim
    if (!claim) return true
    const eligible = (q) => claim.team === q.team && claim.ids.includes(q.id)
    if (!eligible(p)) return claim.until <= this.game.now
    const party = this.game.players.filter((q) => eligible(q) && dist(q, loot) <= 18)
    const share = Math.floor((loot.bag.gold || 0) / party.length)
    if (share)
      for (const q of party) {
        if (q === p) continue
        q.bag.gold = (q.bag.gold || 0) + share
        loot.bag.gold -= share
        this.game.note(q, 'Teambeute · +' + share + ' Gold')
      }
    return true
  }
}
