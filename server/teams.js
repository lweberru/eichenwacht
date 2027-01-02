import { profileLevel } from './heroProfiles.js'
import { rankedPaths } from '../client/specializations.js'
import { eventLoot, victory } from './victory.js'
import { summarize } from './battleNotes.js'
import { blocked } from './contacts.js'
import { found, advanceDeed } from './deeds.js'
import { recordAdventure } from './agentChronicle.js'
import { sameRegion } from './region.js'
import { rememberWin } from './agentGoals.js'
import { experience, relationship } from './agentBonds.js'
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

import { championSupplies } from './provisions.js'
export const allied = (a, b) => !!a?.team && a.team === b?.team
export const friends = (a, b) => allied(a, b) || guildmates(a, b)
export const teamLimit = 5
const truceMs = 10000
const pairKey = (a, b) => a.id < b.id ? a.id + ':' + b.id : b.id + ':' + a.id
function deposit(p, bag) {
  for (const [k, n] of Object.entries(bag)) p.bag[k] = (p.bag[k] || 0) + n
}
export class Teams {
  constructor(game) {
    this.game = game
    this.contributions = new Contributions(game)
    this.groups = game.db.teams ??= {}
    // Only former teammates share a deadline. Persist it across restarts.
    this.truces = game.db.teamTruces ??= {}
    this.nextExpiry = 0
    this.carriers = new Set(Object.values(game.db.players).filter((p) => p.rescued?.length))
    this.characters = new Map(Object.values(game.db.players).map((p) => [p.id, p]))
  }
  // Applications only live until the next session change. Neither team
  // membership nor an invitation is granted while a decision is pending.
  applications = new Map()
  available(s) {
    return s && this.game.online.get(s.p.id) === s && !this.game.arena && !s.away && !s.match &&
      !s.p.death && s.p.hp > 0 && !s.p.jail && !s.p.trip && !(s.p.hidden > this.game.now) && !invisible(s.p, this.game.now)
  }
  // Keep only author IDs in the receiving session, bounded like the HUD history.
  // Never grant reach merely because someone supplied a name or ID in a request.
  heard(reader, id) {
    const authors = reader.chatAuthors ??= new Set()
    authors.delete(id)
    authors.add(id)
    if (authors.size > 100) authors.delete(authors.values().next().value)
  }
  canInvite(s, other, fromChat = false) {
    if (other === s || !this.available(other) || !this.available(s) || blocked(s.p, other.p) || other.p.team)
      return false
    if (!fromChat) return sameRegion(s, other)
    return !s.p.automated && !!s.chatAuthors?.has(other.p.id) && !s.ticket && !other.ticket && !s.lobby && !other.lobby
  }
  nearbyPlayers(s) {
    const { p } = s, ids = this.groups[p.team]
    if (p.automated || !this.available(s) || (ids && (ids[0] !== p.id || ids.length >= teamLimit))) return
    const rows = []
    // Chat range can exceed sight at night. Never send positions or reveal hidden characters.
    for (const other of this.game.online.values()) {
      if (!this.canInvite(s, other)) continue
      const { id, name, automated } = other.p, offer = other.invite
      const invited = offer?.owner === p.id && offer.team === p.team && offer.until > this.game.now
      rows.push({ id, name, automated: automated || undefined, invited: invited || undefined })
    }
    return rows.length ? rows : undefined
  }
  contact(s, team) {
    const ids = this.groups[team]
    if (!Array.isArray(ids) || !ids.length || ids.length >= teamLimit || s.p.team || !this.available(s)) return
    const leader = this.game.online.get(ids[0])
    if (!this.available(leader) || leader.p.team !== team || ids.some(id=>blocked(s.p,this.characters.get(id)))) return
    const local = ids.map(id => this.game.online.get(id)).filter(member =>
      this.available(member) && member.p.team === team && sameRegion(s, member))
    if (local.length) return { leader, member: local[0], local }
  }
  *localTeams(s) {
    if (s.p.team || !this.available(s)) return
    const seen = new Set()
    for (const { p } of this.game.online.values()) {
      if (!p.team || seen.has(p.team)) continue
      seen.add(p.team)
      const found = this.contact(s, p.team)
      if (found) yield { ...found, team: p.team, size: this.groups[p.team].length }
    }
  }
  nearbyTeams(s) {
    if (s.p.team || s.p.automated) return
    const rows = []
    const pending = this.applications.get(s.p.id)
    for (const { team, member, leader, size, local } of this.localTeams(s)) {
      rows.push({
        id: team, name: member.p.name, size,
        local: local.map(({ p }) => ({ id: p.id, name: p.name, automated: p.automated || undefined })),
        leader: member === leader, automated: member.p.automated || undefined,
        pending: pending?.team === team && this.validRequest(pending) ? pending.id : undefined,
      })
    }
    return rows.length ? rows : undefined
  }
  closeTeamRequests(team) {
    for (const req of this.applications.values())
      if (req.team === team) this.closeRequest(req, 'Die Beitrittsanfrage ist nicht mehr gültig.')
  }
  validRequest(req) {
    return req.until > this.game.now && (!req.current || req.current()) && this.contact(req.sender, req.team)?.leader === req.leader
  }
  closeRequest(req, message) {
    this.applications.delete(req.sender.p.id)
    if (message && this.game.online.get(req.sender.p.id) === req.sender)
      this.game.note(req.sender.p, message)
  }
  checkRequests() {
    const g = this.game
    for (const req of this.applications.values()) {
      if (!this.validRequest(req)) {
        this.closeRequest(req, 'Die Beitrittsanfrage ist nicht mehr gültig.')
        continue
      }
      const {leader, sender} = req
      if (!leader.p.automated || req.decideAt > g.now || leader.p.stunnedUntil > g.now) continue
      const profile = g.agents.active.get(leader.p.id)?.profile
      const distrust = profile && relationship(profile, sender.p.id, g.now)?.value < 0
      g.handle(leader, { op:'team', action: distrust ? 'rejectJoin' : 'approveJoin', id:req.id })
    }
  }
  requestJoin(s, team) {
    const g = this.game, {p} = s
    const fail = text => g.note(p, text, 'bad')
    const found = typeof team === 'string' && this.contact(s, team)
    if (!found) return fail('Dieses Team ist nicht mehr verfügbar.')
    const old = this.applications.get(p.id)
    if (old && this.validRequest(old)) return fail('Du hast schon eine offene Beitrittsanfrage.')
    if (s.requestAfter > g.now) return fail('Warte kurz vor der nächsten Beitrittsanfrage.')
    s.requestAfter = g.now + 5000
    this.applications.set(p.id, {
      id: randomUUID(), team, sender:s, leader:found.leader, until:g.now+45000, decideAt:g.now+1200,
    })
    g.note(found.leader.p, p.name + ' möchte deinem Team beitreten. Öffne Team für die Entscheidung.')
    g.note(p, 'Beitrittsanfrage gesendet.')
  }
  join(s, team, contact) {
    const {p} = s
    const mission = this.game.agents.active.get(p.id)?.mission
    if (mission && this.game.online.get(mission.caller)?.p.team === team) mission.team = team
    p.team = team
    this.groups[team].push(p.id)
    this.applications.delete(p.id)
    if (this.groups[team].length >= teamLimit) this.closeTeamRequests(team)
    delete s.invite
    const nearby = this.game.online.get(contact.id)
    if (nearby && sameRegion(s, nearby)) perform(this.game, p, 'greet', contact)
    for (const q of this.members(p)) {
      if (q !== p) {
        this.forgetFight(p, q)
        this.forgetFight(q, p)
      }
      this.game.note(q, p.name + ' tritt dem Team bei.')
    }
  }
  forgetFight(p, q) {
    const s = this.game.online.get(p.id), other = this.game.online.get(q.id)
    if (!s) return
    if (other) {
      s.autoFoes?.delete(other)
      s.attacks?.delete(other)
    }
    s.areaHits?.delete(q)
    if (s.opponent?.id === q.id) delete s.opponent
    const agent = this.game.agents.active.get(p.id)
    if (agent?.revenge?.player === q) delete agent.revenge
    if (agent?.rival?.player === q) delete agent.rival
  }
  protectedPair(p, q) {
    return this.nextExpiry !== Infinity && this.truces[pairKey(p, q)] > this.game.now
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
    if (this.nextExpiry <= this.game.now) {
      this.nextExpiry = Infinity
      for (const [key, until] of Object.entries(this.truces)) {
        if (until <= this.game.now) delete this.truces[key]
        else this.nextExpiry = Math.min(this.nextExpiry, until)
      }
    }
    this.contributions.expire()
    if (this.applications.size) this.checkRequests()
    for (const p of this.waiting) if (p.teamUntil <= this.game.now) this.depart({ p })
  }
  reconnect(p) {
    this.expire()
    this.waiting.delete(p)
    delete p.teamUntil
  }
  depart(s, disconnected = false) {
    const { p } = s
    this.applications.delete(p.id)
    for (const req of this.applications.values())
      if (req.leader === s) this.closeRequest(req, 'Die Beitrittsanfrage ist nicht mehr gültig.')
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
        if (e.id === 'ice' || e.flash || e.until <= g.now) continue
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
    const requests = []
    if (this.groups[p.team]?.[0] === p.id)
      for (const req of this.applications.values())
        if (req.leader === s && this.validRequest(req))
          requests.push({ id:req.id, person:req.sender.p.id, name:req.sender.p.name, reason:req.reason, automated:req.sender.p.automated || undefined })
    const portal = this.portalFor(p)
    return {
      requests: requests.length ? requests : undefined,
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
        ...(q.mastery?.plan && profileLevel(q,p) >= 1 && {specialties:rankedPaths(q.mastery.plan)}),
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
    if (action === 'requestJoin') return this.requestJoin(s, id)
    if (action === 'withdrawJoin') {
      const req = this.applications.get(p.id)
      if (req && req.id === id) this.closeRequest(req, 'Beitrittsanfrage zurückgezogen.')
      return
    }
    if (action === 'approveJoin' || action === 'rejectJoin') {
      if (!lead) return fail('Das kann nur die Teamleitung.')
      const req = [...this.applications.values()].find(o => o.id === id && o.leader === s)
      if (!req || !this.validRequest(req)) return fail('Die Beitrittsanfrage ist nicht mehr gültig.')
      if (action === 'rejectJoin') return this.closeRequest(req, 'Deine Beitrittsanfrage wurde abgelehnt.')
      return this.join(req.sender, req.team, this.contact(req.sender, req.team).member.p)
    }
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
        blocked(p,owner.p) ||
        owner.away ||
        owner.match ||
        owner.p.death ||
        owner.p.jail ||
        party[0] !== owner.p.id ||
        owner.p.team !== invite.team
      )
        return fail('Diese Einladung ist abgelaufen.')
      if (party.length >= teamLimit) return fail('Dieses Team ist voll.')
      return this.join(s, invite.team, owner.p)
    }
    const create = () => {
      this.applications.delete(p.id)
      p.team = randomUUID()
      this.groups[p.team] = [p.id]
      delete s.invite
    }
    if (action === 'create' && !ids) return create()
    if (action === 'invite' || action === 'chatInvite') {
      const fromChat = action === 'chatInvite'
      if (ids && !lead) return fail('Nur die Teamleitung kann einladen.')
      if (ids?.length >= teamLimit) return fail('Dein Team ist voll.')
      const other = g.online.get(id)
      if (fromChat && s.ticket) return fail('Arena · Suche beenden')
      if (fromChat && ids?.includes(id)) return fail('Im Team')
      if (!this.canInvite(s, other, fromChat))
        return fail(fromChat ? 'Figur nicht verfügbar' : 'Diese Figur ist nicht verfügbar oder zu weit entfernt.')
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
      if (sameRegion(s, other)) perform(g, p, 'greet', other.p)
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
      if (q.id === ids[0]) this.closeTeamRequests(p.team)
      announce(q.name + ' verlässt das Team.')
      if (!g.arena && ids.length > 1) {
        const until = g.now + truceMs
        for (const mate of this.members(q)) if (mate !== q) this.truces[pairKey(q, mate)] = until
        this.nextExpiry = Math.min(this.nextExpiry, until)
      }
      ids.splice(ids.indexOf(q.id), 1)
      if (!ids.length) {
        delete this.groups[p.team]
        this.portals.delete(p.team)
      }
      const member = g.online.get(q.id)
      if (member) delete member.teamRole
      delete q.team
      this.waiting.delete(q)
      delete q.teamUntil
      this.returnDue()
      return
    }
    if (!lead) return fail('Das kann nur die Teamleitung.')
    if (action === 'transfer' && ids.includes(id) && g.online.has(id) && !g.online.get(id).away) {
      this.closeTeamRequests(p.team)
      ids.splice(ids.indexOf(id), 1)
      ids.unshift(id)
      announce(this.characters.get(id).name + ' leitet jetzt das Team.')
    }
  }
  reward(monster, bag, source, finisher) {
    const g = this.game
    const from = monsterName(monster)
    const rows = this.contributions.fights.get(monster)
    const recipients = this.contributions.finish(monster, finisher)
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
    if (source === 'champion' && g.martial) championSupplies(g, recipients)
    const reports = []
    const event = monster.eventId && g.events.data.active
    for (const { p, weight, items, training, lastHit } of recipients) {
      if (weight === 1 && source === 'champion') advanceDeed(g,p,'champions')
      if (weight === 1 && source === 'boss') found(g,p,'bosses',monster.type)
      if (source) treasure(items, source, g.lootRoll, monster.type, weight, training?.weapon)
      let dust = 0
      if (source && g.runecraft && !g.arena) {
        const stone = runeDrop(source, monster.type, weight, training?.weapon, g.runeRoll)
        if (stone) recordAdventure(g,p,'rune',stone)
        if (stone) items[stone] = 1
        dust = dustReward(source, weight, g.runeRoll)
        if (dust) p.runeDust = (p.runeDust || 0) + dust
      }
      let log = from + ' besiegt'
      if (source && weight < 1) {
        const percent = Math.floor(weight * 10000) / 100
        log += ' · ' + (percent ? percent.toLocaleString('de-DE') : '< 0,01') + ' % der Tabellenchance'
      } else if (source && recipients.length > 1) log += ' · volle Beutechance'
      if (lastHit) {
        items.gold = (items.gold || 0) + 100
        log += ' · Letzter Treffer · +100 Gold'
      }
      if (training && weight === 1) log += ' · ' + bossProgress(p, training.skills, lastHit)
      const fragment = g.runecraft && !g.arena && source === 'boss' && fragmentDrop(p, monster.type, weight, g.runeRoll)
      if (fragment) log += ' · +1 Fragment'
      if (dust) log += ' · +' + dust + ' Runenstaub'
      if (Object.keys(items).length) grant(g, p, items, from, log)
      else if (dust) g.note(p, log, 'gold')
      else g.online.get(p.id)?.send({ log: log + ' · Kein Fund', tone: 'sys' })
      if(dust && rows?.get(p.id)) rows.get(p.id).dust=dust
      if (source === 'boss' || event) {
        const drops = { ...items }
        if (dust) drops.runeDust = dust
        if (fragment) drops.fragment = 1
        if (training && weight === 1) drops.bossMarks = lastHit ? 2 : 1
        if (event && event.id === monster.eventId) eventLoot(event, p.id, drops)
        else if (source === 'boss') reports.push({ p, stats: rows?.get(p.id), items: drops, lastHit })
      }
    }
    if (reports.length) victory(g, 'boss', from, reports)
    summarize(g,monster,from,recipients,rows)
  }
  dungeonChest(p, chest, items, from) {
    const g = this.game
    const run = g.instances.active.get(p.instance)
    const party = p.team && run && p.instance === g.instances.keyFor(p)
      ? this.members(p).filter(q => allied(p,q) && g.connected(q.id) && !q.death && q.hp > 0 &&
          samePlane(q,p) && dist(q,chest) <= 18)
      : []
    if (party.length < 2 || !party.includes(p)) return grant(g,p,items,from)
    const rows = party.map(q => ({p:q, weight:1, items:{}}))
    // One roll per chest. Gold is shared equally, the next find goes to the
    // next person, even across chests. The cursor lives only for this run.
    share({gold:items.gold}, rows, g.shareRoll)
    let next = party.findIndex(q => q.id === run.nextTreasure)
    if (next < 0) next = Math.floor((g.shareRoll ?? Math.random)() * rows.length) % rows.length
    const first = next
    for (const [id,count] of Object.entries(items)) {
      if (id === 'gold') continue
      for (let i=0; i<count; i++) {
        const bag = rows[next].items
        bag[id] = (bag[id] || 0) + 1
        next = (next + 1) % rows.length
      }
    }
    run.nextTreasure = party[next === first ? (next + 1) % party.length : next].id
    for (const row of rows) {
      if (chest.vault && row.p !== p) found(g,row.p,'vaults',depthAt(chest).x)
      grant(g,row.p,row.items,from,'Teambeute · ' + from + ' · ' + p.name)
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
