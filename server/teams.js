import { rememberWin } from './agentGoals.js'
import { experience } from './agentBonds.js'
import { fragmentDrop } from './fragments.js'
import { transferDetails } from './gearTransfer.js'
import { runeDrop, dustReward } from './runeForge.js'
import { combatEffects } from '../client/martialRack.js'
import { perform } from './performance.js'
import { monsterName, treasure, grant } from './rewards.js'
import { bossProgress } from './bossProgress.js'
import { Contributions, share } from './contributions.js'
import { guildmates } from './guilds.js'
import { invisible, returnedGear } from './karma.js'
import { randomUUID } from 'node:crypto'
import { dist } from '../client/world.js'
import { depthAt, depths, sight } from '../client/depths.js'
import { floorPlan } from '../client/estate.js'
import { throne } from '../client/crown.js'
import { currentVenue } from './visits.js'
import { maxima } from '../client/progression.js'
import { combatTime } from '../client/survival.js'
import { samePlane } from './instances.js'

export const allied = (a, b) => !!a?.team && a.team === b?.team
export const friends = (a, b) => allied(a, b) || guildmates(a, b)
export const teamLimit = 5
function deposit(p, bag) {
  for (const [k, n] of Object.entries(bag)) p.bag[k] = (p.bag[k] || 0) + n
}
export class Teams {
  constructor(game) {
    this.game = game
    this.contributions = new Contributions(game)
    this.groups = game.db.teams ??= {}
    this.carriers = new Set(Object.values(game.db.players).filter((p) => p.rescued?.length))
    this.characters = new Map(Object.values(game.db.players).map((p) => [p.id, p]))
  }
  waiting = new Set()
  portals = new Map()
  openPortal(p, place, durationSeconds) {
    if (!p.team) return null
    const portal = {
      id: randomUUID(),
      owner: p.id,
      ownerName: p.name,
      x: p.x,
      z: p.z,
      facing: p.a || 0,
      floor: depthAt(p)?.x || 0,
      place,
      instance: p.instance || null,
      until: this.game.now + durationSeconds * 1000,
    }
    this.portals.set(p.team, portal)
    for (const q of this.members(p)) {
      if (q !== p)
        this.game.note(q, p.name + ' hat ein Teamportal geöffnet · ' + place + ' (' + durationSeconds + ' s).')
    }
    return portal
  }
  portalFor(p) {
    if (!p?.team) return null
    const portal = this.portals.get(p.team)
    if (!portal || portal.until <= this.game.now) {
      if (portal) this.portals.delete(p.team)
      return null
    }
    return portal
  }
  resume() {
    for (const p of this.characters.values()) {
      if (!p.team) continue
      p.teamUntil ??= this.game.now + 60000
      this.waiting.add(p)
    }
    this.expire()
  }
  expire() {
    this.contributions.expire()
    for (const p of this.waiting) if (p.teamUntil <= this.game.now) this.depart({ p })
  }
  reconnect(p) {
    this.expire()
    this.waiting.delete(p)
    delete p.teamUntil
  }
  depart(s, disconnected = false) {
    const { p } = s
    if (p.team && disconnected) {
      p.teamUntil = this.game.now + 60000
      this.waiting.add(p)
      return
    }
    this.waiting.delete(p)
    delete p.teamUntil
    if (p.team) this.handle(s, { action: 'leave' })
  }
  members(p) {
    return (this.groups[p.team] || []).map((id) => this.characters.get(id)).filter(Boolean)
  }
  // Show the next meeting point in the viewer's plane. Never send another
  // interior's coordinates, its contents or a teammate's exploration mask.
  position(p, q) {
    const g = this.game,
      session = g.online.get(q.id)
    if (
      q === p ||
      q.team !== p.team ||
      !session ||
      session.away ||
      session.match ||
      q.death ||
      q.jail ||
      invisible(q, g.now) ||
      q.hidden > g.now
    )
      return
    const here = depthAt(p),
      there = depthAt(q)
    const point = (o, via) => o && { x: o.x, z: o.z, via }
    if (p.room && p.room.x !== q.room?.x)
      return point({ x: p.room.x, z: floorPlan(p.room).d - 0.45 }, 'Ins Freie')
    if (here && here !== there) {
      if (there && here.theme === there.theme && here.floor < there.floor && here.stair)
        return point({ x: here.x + here.stair[0], z: here.stair[1] }, 'Zur Treppe')
      return point({ x: here.x, z: 27 }, 'Zum Ausgang')
    }
    if (there && !here) {
      const dungeon = depths.find((d) => d.theme === there.theme)
      return point(dungeon.gate, dungeon.name + ' · Ebene ' + there.floor)
    }
    if (q.room && !p.room) {
      if (q.room.royal) return point(throne, 'Schloss')
      if (q.room.venue) return point(currentVenue(q), q.room.name)
      return point(g.housing.find(q.room.id), 'Hauseingang')
    }
    return point(q)
  }
  effects(p) {
    const g = this.game
    if (p.death || p.hp <= 0) return
    const actions = []
    if (g.martial) {
      for (const e of g.war.list) {
        if (e.flash || e.until <= g.now) continue
        if (e.id === 'N24' ? !g.war.covers(e, p) : e.target !== p) continue
        actions.push({ id: e.id, until: e.until, to: p.id, active: true })
      }
      for (const { p: actor, art } of g.online.values()) {
        if (art && (actor === p || (art.id === 'F12' && art.target === p)))
          actions.push({ id: art.id, from: actor.id, to: art.target?.id, until: art.finish })
      }
    }
    const list = combatEffects({ me: p, now: g.now, artActions: actions })
    if (list.length) return list.map(({ id, until, warning }) => warning ? [id, until, 1] : [id, until])
  }
  snapshot(s) {
    const { p } = s
    if (s.invite?.until <= this.game.now) delete s.invite
    if (!p.team && !s.invite) return
    const portal = this.portalFor(p)
    return {
      invite: s.invite,
      portal: portal
        ? {
            id: portal.id,
            owner: portal.owner,
            ownerName: portal.ownerName,
            place: portal.place,
            until: portal.until,
            anchor: !p.room && !p.trip && samePlane(p, portal) && dist(p, portal) < 60
              ? { x: portal.x, z: portal.z, facing: portal.facing }
              : undefined,
          }
        : undefined,
      members: this.members(p).map((q) => ({
        id: q.id,
        name: q.name,
        online: this.game.connected(q.id),
        ...(q.automated && { automated: true }),
        effects: q !== p && this.game.connected(q.id) && !this.game.online.get(q.id)?.match ? this.effects(q) : undefined,
        away: !!this.game.online.get(q.id)?.away,
        hp: Math.ceil(q.hp),
        max: maxima(q).hp,
        position: this.position(p, q),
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
        owner.match ||
        owner.p.death ||
        owner.p.jail ||
        party[0] !== owner.p.id ||
        owner.p.team !== invite.team
      )
        return fail('Diese Einladung ist abgelaufen.')
      if (party.length >= teamLimit) return fail('Dieses Team ist voll.')
      p.team = invite.team
      party.push(p.id)
      perform(g, p, 'greet', owner.p)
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
      if (ids?.length >= teamLimit) return fail('Dein Team ist voll.')
      const other = g.online.get(id)
      if (
        !other ||
        other === s ||
        other.away ||
        other.match ||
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
      other.invite = {
        id: randomUUID(),
        team: p.team,
        owner: p.id,
        name: p.name,
        automated: p.automated || undefined,
        until: g.now + 45000,
      }
      g.note(other.p, p.name + ' lädt dich ins Team ein. Wähle Annehmen oder Ablehnen unter Team.')
      perform(g, p, 'greet', other.p)
      g.note(p, 'Einladung an ' + other.p.name + ' gesendet.')
      return
    }
    if (!ids) return fail('Gründe erst ein Team.')
    if (action === 'portal') {
      const portal = this.portalFor(p)
      if (!portal || (id && id !== portal.id)) return fail('Es ist derzeit kein Teamportal geöffnet.')
      if (p.death || p.jail || p.trip || s.match) return fail('Du kannst das Portal gerade nicht nutzen.')
      if (combatTime(p, g.now) > 0) return fail('Im Kampf kannst du das Teamportal nicht nutzen.')
      if (p.boat) g.boats.leave(p, false, null)
      delete p.room
      Object.assign(p, { x: portal.x, z: portal.z, hidden: 0, mount: null })
      if (portal.floor) {
        const inst = portal.instance || g.instances.keyFor(p)
        p.instance = inst
        g.instances.ensure(inst, depthAt(p), p)
      } else {
        g.instances.leave(p)
      }
      Object.assign(s, { dx: 0, dz: 0, run: false, goal: null, pet: null })
      s.send({ reset: true, log: 'Durch das Teamportal gereist · ' + portal.place, tone: 'sys' })
      g.event(p, 'portal', p)
      return
    }
    if (action === 'leave' || (action === 'remove' && lead && id !== p.id)) {
      const q = action === 'leave' ? p : this.members(p).find((o) => o.id === id)
      if (!q) return
      announce(q.name + ' verlässt das Team.')
      ids.splice(ids.indexOf(q.id), 1)
      if (!ids.length) {
        delete this.groups[p.team]
        this.portals.delete(p.team)
      }
      delete q.team
      this.waiting.delete(q)
      delete q.teamUntil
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
  reward(monster, bag, source) {
    const g = this.game
    const from = monsterName(monster)
    const recipients = this.contributions.finish(monster)
    for (const {p, weight} of recipients) {
      if (!p.automated || weight < 0.2) continue
      rememberWin(g,p,monster,weight,recipients.length)
      if (!p.team) continue
      for (const ally of recipients) {
        if (ally.p !== p && ally.weight >= 0.2 && allied(p, ally.p) && dist(p, ally.p) <= 35)
          experience(g, p, ally.p, monster.elite === 'boss' ? 'boss' : 'victory')
      }
    }
    share(bag, recipients, g.shareRoll)
    for (const { p, weight, items, training } of recipients) {
      if (source) treasure(items, source, g.lootRoll, monster.type, weight, training?.weapon)
      let dust = 0
      if (source && g.runecraft && !g.arena) {
        const stone = runeDrop(source, monster.type, weight, training?.weapon, g.runeRoll)
        if (stone) items[stone] = 1
        dust = dustReward(source, weight, g.runeRoll)
        if (dust) p.runeDust = (p.runeDust || 0) + dust
      }
      let log = from + ' besiegt'
      if (source && weight < 1) {
        const percent = Math.floor(weight * 10000) / 100
        log += ' · ' + (percent ? percent.toLocaleString('de-DE') : '< 0,01') + ' % der Tabellenchance'
      } else if (source && recipients.length > 1) log += ' · volle Beutechance'
      if (training && weight === 1) log += ' · ' + bossProgress(p, training.skills)
      if (g.runecraft && !g.arena && source==='boss' && fragmentDrop(p,monster.type,weight,g.runeRoll))
        log+=' · +1 Fragment'
      if (dust) log += ' · +' + dust + ' Runenstaub'
      if (Object.keys(items).length) grant(g, p, items, from, log)
      else if (dust) g.note(p, log, 'gold')
      else g.online.get(p.id)?.send({ log: log + ' · Kein Fund', tone: 'sys' })
    }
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
      wear: loot.wear, makers: loot.makers, runeMakers: loot.runeMakers, gearCopies: loot.gearCopies,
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
    for (const [key,n] of Object.entries(pack.bag)) transferDetails(pack,owner,key,n)
    perform(this.game, p, 'handover')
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
