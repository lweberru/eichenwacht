import { editGuests } from './duelGuests.js'
import {createDuelGuest,beginDrill,tickDrill,endDrill,drillReport} from './drills.js'
import {combatRooms,yardRoom} from '../client/arenaRooms.js'
import {checkTrial} from './masteries.js'
import { gear } from '../client/gear.js'
import { League } from './league.js'
import { rooms, courtHalf, gateHalf } from '../client/arenaRooms.js'
import { duelTurn } from './agentDuel.js'
import { blocked } from './contacts.js'
import { mythTimers, syncMyth } from './mythicCombat.js'
import { wordTimers } from './runeWords.js'
import { randomUUID } from 'node:crypto'
import { dist } from '../client/world.js'
import { depthAt, sight } from '../client/depths.js'
import { combatTime } from '../client/survival.js'
import { maxima } from '../client/progression.js'
import { elixirs } from '../client/arcana.js'
import { invisible } from './karma.js'

const center = { x: -56, z: 152, r: 15 }
const combatOps = new Set(['move', 'leap', 'weapon', 'equip', 'unequip', 'bandage', 'drink', 'eat'])
// Keep the gate and the reason sent to the owner together. Never forward
// private reasons (test profiles, baggage, etc.) to a potential host.
function obstacle(g, s) {
  if (!s || s.away) return 'Kehre ins Spiel zurück.'
  const p = s.p
  if (s.match) return 'Beende zuerst das laufende Duell.'
  if (p.death) return 'Belebe dich zuerst wieder.'
  if (p.jail) return 'Warte auf deine Freilassung.'
  if (p.trip) return 'Beende zuerst deine Reise.'
  if (p.boat) return 'Gehe zuerst an Land.'
  if (s.saddle) return 'Warte, bis das Auf- oder Absteigen beendet ist.'
  if (p.mount) return 'Steige vom Reittier ab.'
  if (p.room) return 'Verlasse das Gebäude.'
  if (p.instance || depthAt(p)) return 'Verlasse den Dungeon.'
  if (p.rescued?.length) return 'Gib zuerst das geborgene Gepäck zurück.'
  if (g.db.testProfiles?.[p.id]) return 'Beende das Testprofil.'
  if (combatTime(p, g.now)) return 'Warte bis zum Kampfende.'
  if (g.martial && (s.art || s.pendingCast)) return 'Warte, bis deine Aktion beendet ist.'
  if (invisible(p, g.now)) return 'Beende die Tarnung.'
}
const available = (g, s) => !obstacle(g, s)
// Changing the roster requires fresh consent from human guests. Eligible
// agents agree to either side and are rechecked every tick until the start.
function reconfirm(l) {
  for (const [member, entry] of l.entries)
    entry.ok = member === l.host || !!member.p.automated
}
const near = (a, b) => dist(a.p, b.p) <= 18 && sight(a.p, b.p)
export class Duels {
  constructor(game) {
    this.g = game
    this.league = new League(this,available)
  }
  reason(s) {
    return s.ticket ? 'Verlasse zuerst die Arenasuche.' : obstacle(this.g, s)
  }
  active = new Set()
  lobbies = new Set()
  handle(s, m) {
    const g = this.g,
      p = s.p,
      fail = (text) => g.note(p, text, 'bad')
    if (s.ticket) return fail(this.reason(s))
    if (s.match?.drill && m.action==='reset' && m.id===s.match.id){
      if(s.drillAfter>g.now)return
      const config=s.match.drill.request
      endDrill(this,s.match,'Zurückgesetzt')
      return beginDrill(this,s,config)
    }
    if (s.match) {
      if (m.action === 'leave' && s.match.id === m.id) this.disconnect(s)
      return
    }
    if (m.action==='train')return beginDrill(this,s,m)
    const l = s.lobby
    if(m.action==='rematch'&&!l){
      const rematch=s.rematch
      if(!rematch||rematch.until<=g.now||rematch.id!==m.id)return fail('Revanche abgelaufen.')
      delete s.rematch
      this.handle(s,{action:'create',mode:rematch.mode,court:rematch.court})
      if(!s.lobby)return
      for (const q of rematch.roster) {
        if (q.id === s.p.id) continue
        this.handle(s, { action: q.guest ? 'addGuest' : 'invite', target: q.id, id: s.lobby.id,
          side: q.side, path: q.guest?.path, level: q.guest?.level })
      }
      return
    }
    if (m.action === 'create' && !l) {
      if (!available(g, s)) return fail(this.reason(s))
      if (!['solo', 'sides'].includes(m.mode) || s.inviteAfter > g.now) return
      const lobby = {
        id: randomUUID(),
        host: s,
        mode: m.mode,
        practiceRoom:Number.isInteger(m.court)?combatRooms[m.court]:undefined,
        until: g.now + 90000,
        entries: new Map([[s, { side: 0, ok: true }]]),
      }
      s.lobby = lobby
      this.lobbies.add(lobby)
      return
    }
    if (!l || l.id !== m.id || l.until <= g.now) return
    if (m.action === 'leave') return this.disconnect(s)
    if (!available(g, s) || !near(s, l.host))
      return fail(this.reason(s) || 'Bleibe in Sichtweite und höchstens 18 m von der Duellleitung entfernt.')
    const entry = l.entries.get(s)
    if (m.action === 'accept') {
      entry.ok = true
      return
    }
    if (l.host !== s) return
    if (['addGuest', 'fillGuests', 'removeGuest'].includes(m.action)) {
      if (!l.practiceRoom || !g.martial) return
      if (!editGuests(l, m)) return fail('Prüfe die freien Plätze und die Teamgröße.')
      reconfirm(l)
      return
    }
    if (m.action === 'invite') {
      const q = g.online.get(m.target)
      if (!available(g, q) || blocked(s.p,q.p) || q.ticket || q.lobby || !near(s, q) || l.entries.size >= 8 || q.blockInvite > g.now)
        return fail('Diese Figur steht für ein Duell gerade nicht zur Verfügung.')
      const side = l.mode === 'solo' ? null : m.side === 0 ? 0 : 1
      if (side !== null && [...l.entries.values()].filter((e) => e.side === side).length >= 4)
        return fail('Diese Seite ist voll.')
      q.lobby = l
      l.entries.set(q, { side, ok: false })
      reconfirm(l)
      if (q.p.automated) {
        Object.assign(q, { dx: 0, dz: 0, run: false, goal: null })
        g.note(p, q.p.name + ' · Bereit zum Übungsduell')
      } else g.note(q.p, p.name + ' lädt zum Übungsduell ein · Team → Duell')
      return
    }
    if (m.action !== 'start') return
    const entries = [...l.entries]
    if (
      entries.length < 2 ||
      entries.some(([q, e]) => !e.ok || (!e.guest && (q.lobby !== l || !available(g, q) || !near(s, q)))) ||
      (l.mode === 'sides' && !entries.some(([, e]) => e.side === 1))
    )
      return fail(
        'Alle müssen zustimmen, kampffrei und in Reichweite bleiben. Beide Seiten brauchen Teilnehmer.',
      )
    this.close(l)
    this.start(l, entries)
  }
  close(l) {
    for (const s of l.entries.keys()) delete s.lobby
    this.lobbies.delete(l)
  }
  // A visitor owns a disposable simulation. Never enter queues, the
  // ranked finish path, or the reconnect grace period with this copy.
  visit(s,room) {
    const switching = s.match?.preview
    if (switching) this.disconnect(s)
    if (!room) return
    if (!switching && (s.ticket || !this.league.eligible(s))) return this.reason(s) || this.league.reason(s)
    this.start({mode:'sides', id:randomUUID(), preview:true, league:{court:room.id,teams:[[s],[]]}},[[s,{side:0}]])
  }
  disconnect(s, lost=false) {
    if(s.match?.drill)return endDrill(this,s.match,'Beendet')
    if (s.match?.preview) {
      this.active.delete(s.match)
      delete s.match
      delete s.chart
      s.send({reset:true,log:'Arena · Besichtigung beendet'})
      return
    }
    if(s.ticket) this.league.cancel(s.ticket)
    if(s.match?.league) return this.league.leave(s,lost)
    const l = s.lobby
    if (l) {
      if (l.host === s) {
        this.close(l)
        s.inviteAfter = this.g.now + 3000
      } else {
        l.entries.delete(s)
        reconfirm(l)
        delete s.lobby
        s.blockInvite = this.g.now + 10000
      }
    }
    if (s.match) this.exit(s.match, s, 'Duell verlassen')
  }
  // Expose only visible restrictions to the host. Keep blocks, test profiles
  // and invitations to other matches private.
  obstacle(host, guest) {
    if (guest === host || host.lobby?.host !== host || !near(host, guest)) return
    if (guest.p.mount || guest.saddle || guest.p.boat) return 'Nur zu Fuß'
    if (combatTime(guest.p, this.g.now)) return 'Im Kampf'
    if (guest.ticket || (guest.lobby && guest.lobby !== host.lobby) ||
        !available(this.g, guest) || blocked(host.p, guest.p) || guest.blockInvite > this.g.now)
      return 'Keine Einladung möglich'
  }
  describe(s) {
    const l = s.lobby
    if (!l) return
    return {
      id: l.id,
      mode: l.mode,
      court:l.practiceRoom?.id,
      host: l.host.p.id,
      until: l.until,
      entries: [...l.entries].map(([q, e]) => ({ id: q.p.id, name: q.p.name, automated: q.p.automated || undefined, ...e })),
    }
  }
  // An isolated simulation uses the normal combat engine. Only the original
  // characters live in the persistent world, including in the middle of a save.
  start(l, entries) {
    const g = this.g
    const arena = new g.constructor({ spawns: [] }, { martial: g.martial, runecraft:g.runecraft })
    arena.rules.spellBalance = g.rules.spellBalance
    arena.rules.balanceRevision = g.rules.balanceRevision
    arena.now = g.now
    arena.critRoll = g.critRoll
    arena.arena = true
    arena.mobs = []
    arena.db.spawns = []
    arena.watch.posts = []
    arena.quests.people = []
    const match = {
      id: l.id,
      mode: l.mode,
      arena,
      start: g.now + 3000,
      end: g.now + 303000,
      players: new Map(),
    }
    if(l.practiceRoom){
      match.practice=true
      arena.rules.weather='sun'
      arena.leagueRoom=l.practiceRoom
    }
    if(l.league){
      if(!l.preview) match.league=l.league
      arena.rules.weather="sun"
      arena.leagueRoom=rooms[l.league.court]
      match.start=g.now+15000
      match.end=match.start+({1:180,2:240,4:300})[l.league.teams[0].length]*1000
      if(l.preview) Object.assign(match,{preview:true,start:g.now-1000,end:g.now+900000})
    }
    if(l.practiceRoom&&!l.drill){
      match.host=l.host
      match.roster=entries.map(([member,e])=>({id:member.p.id,side:e.side,guest:e.guest}))
    }
    this.active.add(match)
    for (const [i, [outer, e]] of entries.entries()) {
      const p = e.guest ? createDuelGuest(arena, outer.p, e.guest) : structuredClone(outer.p)
      for (const key of [
        'guild',
        'guildRank',
        'team',
        'fire',
        'lifeflow',
        'feintHit',
        'hidden',
        'ward',
        ...(arena.martial ? ['aegis', 'brace', 'aimUntil', ...Object.keys(elixirs)] : []),
        'invisibleUntil',
        'slow', 'frostUntil',
        'disguiseUntil',
        'lastHit',
        'lastAttack',
        'engagedUntil',
        'cooldowns',
        'bloodMark','bloodShield','lightSparkUntil','offeredUntil','gustUntil','gustOrigin','lastFlame','lastIce','finish','finishLock','aimStarted',
        'cloakUntil', 'windUntil', 'falconUntil', 'scoutUntil', 'volleyUntil', 'hideBlockedUntil',
        'silencedUntil', 'smokeUntil', 'suppressedUntil', 'cloudUntil', 'caltropsUntil',
        'avatarUntil', 'stunnedUntil', 'fearUntil', 'fortressUntil', 'rootUntil', 'willUntil',
        'forceAgain', 'forceImmune', 'stunImmune', 'rootImmune', 'artLock',
        'leap',
        'mount',
        'petProgress',
        'duelUntil', 'guardianUntil', 'guardianHP', 'hopeUntil', 'hopeHP', 'wordState', ...wordTimers, ...mythTimers, 'mythPower', 'mythReady',
      ])
        delete p[key]
      if (arena.runecraft) syncMyth(p)
      if (arena.martial) p.arenaSpeed = true
      const side = l.mode === 'solo' ? p.id : e.side ? 'Rot' : 'Blau'
      const a = (i / entries.length) * 2 * Math.PI
      Object.assign(p, maxima(p), {
        x: center.x + 4 * Math.sin(a),
        z: center.z + 4 * Math.cos(a),
        a: a + Math.PI,
        pets: [],
      })
      if (l.mode === 'sides') {
        p.team = side
        const ids = (arena.db.teams[side] ??= [])
        p.x = center.x + (e.side ? 4 : -4)
        p.z = center.z + [0, 3, -3, 6][ids.length]
        p.a = e.side ? -Math.PI / 2 : Math.PI / 2
        if(l.league){
          const room=arena.leagueRoom, n=l.league.teams[0].length
          p.x=room.x+(e.side?1:-1)*(courtHalf+gateHalf)
          p.z=room.z+(ids.length-(n-1)/2)*1.8
          p.leagueFighter=true
          if (!l.preview) Object.assign(p, { leagueStart: match.start, leagueEnd: match.end })
          p.leagueSize=n
          for(const effect of ['infectedUntil','torchUntil','lightUntil','songUntil','inspiredUntil','taming','camp','portal','lastTripLog']) delete p[effect]
          delete p.artSupplies
          p.bag.potion=2
        }
        ids.push(p.id)
      }
      if(l.practiceRoom){
        const room=l.practiceRoom, yard=room===yardRoom
        if(l.mode==='solo'){
          p.x=room.x+Math.sin(a)*(yard?7:15)
          p.z=room.z+Math.cos(a)*(yard?7:15)
        }else{
          const j=arena.db.teams[side].length-1
          p.x=room.x+(e.side?1:-1)*(yard?5:courtHalf+gateHalf)
          p.z=room.z+[0,1.8,-1.8,2.9][j]
        }
        p.leagueFighter=true
        p.leagueSize=l.drill?2:l.mode==='solo'?1:entries.filter(([,v])=>v.side===e.side).length
        p.leagueStart=match.start
        p.leagueEnd=match.end
        p.bag.potion=2
      }
      arena.db.players[p.id] = p
      arena.teams.characters.set(p.id, p)
      const fighter = { p, send: outer.send, dx: 0, dz: 0, next: 0 }
      arena.online.set(p.id, fighter)
      delete outer.trail
      Object.assign(outer, { match, dx: 0, dz: 0, goal: null, work: null, pet: null })
      const agent = p.automated ? { s: fighter, next: match.start, blocked: new Map(), onMission: true } : null
      if (e.guest) agent.interval = [650, 340, 240][e.guest.level]
      match.players.set(outer, { fighter, side, agent })
      outer.send({
        reset: true,
        log: l.practiceRoom?l.practiceRoom.name+' · Start in 3 Sekunden':l.preview ? arena.leagueRoom.name+' · /tp arena aus' : l.league ? arena.leagueRoom.name+' · '+side : 'Übungsduell · Start in 3 Sekunden · ' + (l.mode === 'solo' ? 'Jeder gegen jeden' : side),
      })
    }
  }
  route(s, m) {
    const { arena, players, start } = s.match
    if(s.match.preview && !['move','leap'].includes(m.op)) return
    const ranked = !!arena.leagueRoom
    if (players.get(s).fighter.p.hp <= 0) return
    if(ranked) arena.now=this.g.now
    const weapon = m.op==='weapon' || (m.op==='equip' && typeof m.item==='string' && gear[m.item]?.damage)
    if (this.g.now < start && !(ranked && weapon)) return
    if (ranked && weapon && this.g.now >= start)
      return this.g.note(s.p, 'Waffenwechsel erst nach Kampfende möglich.', 'bad')
    if (ranked && ((m.op==='equip' && !weapon) || ['eat','drink','bandage','unequip'].includes(m.op) ||
        (m.op==='skill' && m.skill!=='meditation'))) return this.g.note(s.p,'In der Arena nicht verfügbar','bad')
    const { fighter } = players.get(s)
    if (
      combatOps.has(m.op) ||
      (['art', 'will'].includes(m.op) && arena.martial) ||
      (m.op === 'act' && [1, 2, 3, 8].includes(m.key)) ||
      (m.op === 'cast' && (ranked || m.spell !== 'recall')) ||
      (m.op === 'skill' && ['meditation', 'music'].includes(m.skill))
    )
    {
      arena.handle(fighter, m)
      if(ranked && this.g.now>=start && !weapon && (fighter.art || fighter.next>arena.now+110)) players.get(s).active=true
    }
    else
      this.g.note(s.p, 'Im Duell sind nur Kampf und Versorgung möglich. Unter Team kannst du aufgeben.')
  }
  snapshot(s) {
    const m = s.match,
      { fighter, side } = m.players.get(s)
    const room=m.arena.leagueRoom
    const watch=room && fighter.p.hp<=0 && [...m.players.values()].find(v=>(v.side===side || m.practice) && v.fighter.p.hp>0)
    const frame = m.arena.snapshot(fighter)
    if(watch){
      const {x,z,a}=watch.fighter.p
      Object.assign(frame.me,{x,z,a,death:undefined})
      frame.entities=frame.entities.filter(q=>q.id!==fighter.p.id)
    }
    if(m.drill) {
      for(const q of frame.entities){
        const foe=m.drill.foes.find(v=>v.fighter.p.id===q.id)
        if(!foe)continue
        const {type,quest}=m.drill.config
        if(type==='dummy'&&!quest){q.wooden=true;q.lastHit=foe.fighter.p.lastHit}
        if(type==='pack')q.drillModel='wolf'
        if(type==='boss')q.drillModel='golem'
        q.max=Math.max(q.max||0,foe.ceiling)
      }
    }
    frame.online = this.g.onlineCount
    frame.duel = {
      center:room?{x:room.x,z:room.z,r:room.r}:center,
      court:room?.id,
      practice:m.practice,
      drill:m.drill?drillReport(m,this.g.now):undefined,
      watching:watch?watch.fighter.p.name:undefined,
      outcome: m.players.get(s).outcome,
      preview:m.preview,
      training:m.training && {path:m.training.path,stage:m.training.stage,used:m.training.used.size},
      living:m.practice&&m.mode==='sides'?['Blau','Rot'].map(side=>[...m.players.values()].filter(v=>v.side===side&&v.fighter.p.hp>0).length):m.league?.teams.map(team=>team.filter(q=>m.players.get(q).fighter.p.hp>0).length),
      id: m.id,
      mode: m.mode,
      side,
      start: m.start,
      end: m.end,
      count: m.players.size,
    }
    if (m.returnAt) {
      frame.now = this.g.now
      frame.me.death = undefined
    }
    frame.combat = m.returnAt || m.preview || (m.league && this.g.now < m.start) ? 0 : m.end - this.g.now
    return frame
  }
  exit(m, s, text) {
    const { fighter, side } = m.players.get(s)
    // Surrender and disconnect must drop banners, fields and bodyguard
    // links immediately, even when teammates continue fighting this tick.
    if (m.arena.martial && fighter.p.hp > 0) m.arena.die(fighter.p)
    else fighter.p.hp = 0
    m.arena.online.delete(s.p.id)
    const ids = m.arena.db.teams[side]
    if (ids) ids.splice(ids.indexOf(s.p.id), 1)
    m.players.delete(s)
    delete s.match
    delete s.chart
    s.send({ reset: true, log: text, tone: 'gold' })
    if(m.practice){
      if(![...m.players.keys()].some(q=>!q.p.automated))this.finish(m,false)
      return
    }
    if (new Set([...m.players.values()].map((v) => v.side)).size < 2) this.finish(m, true)
    else if (![...m.players.keys()].some(q => !q.p.automated)) this.finish(m, false)
  }
  finish(m, won) {
    this.active.delete(m)
    for (const [s, v] of m.players) {
      delete s.match
      delete s.chart
      s.send({
        reset: true,
        log: won
          ? 'Duell gewonnen · ' + (m.mode === 'solo' ? s.p.name : 'Team ' + v.side)
          : 'Duell endet unentschieden.',
        tone: 'gold',
      })
    }
    m.players.clear()
  }
  tick(dt) {
    const g = this.g
    for (const l of this.lobbies) {
      const why = this.reason(l.host)
      if (l.until <= g.now || why) {
        this.close(l)
        g.note(l.host.p, why || 'Die Einladung zum Übungsduell ist abgelaufen.', 'bad')
        continue
      }
      for (const [guest,entry] of l.entries) {
        if (entry.guest || guest === l.host || !guest.p.automated) continue
        if (!available(g, guest) || !near(l.host, guest)) {
          this.disconnect(guest)
          g.note(l.host.p, guest.p.name + ' · Duellanfrage beendet', 'bad')
        }
      }
    }
    this.league.tick()
    for (const m of this.active) {
      if(m.drill){tickDrill(this,m,dt);continue}
      if(m.training){
        m.arena.tick(dt,g.now)
        const {other,foe,stage}=m.training
        if(stage!==1&&other.agent&&other.agent.next<=g.now&&foe.hp>0){
          other.agent.next=g.now+300
          duelTurn(m.arena,other.agent)
        }
        checkTrial(g,m)
        continue
      }
      if(m.preview){
        if(g.now>=m.end) this.disconnect(m.players.keys().next().value)
        else m.arena.tick(dt,g.now)
        continue
      }
      if(m.league){
        this.league.fight(m,dt)
        continue
      }
      if (g.now >= m.end) {
        this.finish(m, false)
        continue
      }
      m.arena.tick(dt, g.now)
      for (const { agent } of m.players.values()) {
        if (agent && g.now>=m.start && agent.next <= g.now && agent.s.p.hp > 0) {
          agent.next = g.now + (agent.interval ?? 300)
          duelTurn(m.arena, agent)
        }
      }
      if(m.practice){
        const living=new Set([...m.players.values()].filter(v=>v.fighter.p.hp>0).map(v=>v.side))
        if(living.size<=1){
          if(m.players.has(m.host))m.host.rematch={id:m.id,mode:m.mode,court:m.arena.leagueRoom.id,roster:m.roster,until:g.now+90000}
          for(const [s,v] of m.players){
            delete s.match
            delete s.chart
            s.send({reset:true,log:living.has(v.side)?'Duell gewonnen':'Duell beendet'})
          }
          m.players.clear()
          this.active.delete(m)
        }
        continue
      }
      for (const [
        s,
        {
          fighter: { p },
        },
      ] of m.players) {
        if (p.hp <= 0) {
          this.exit(m, s, 'Duell verloren · Du bist unverletzt zurück.')
          continue
        }
        const distance = dist(p, center)
        if (distance > center.r)
          for (const k of ['x', 'z']) p[k] = center[k] + ((p[k] - center[k]) * center.r) / distance
      }
    }
  }
}
