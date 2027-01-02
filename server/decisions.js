import { visibleHerb, seekHerb } from './agentHerbs.js'
import { hasOffer } from '../client/adventures.js'
import { homeRegion, localChoices, contact } from '../client/reputation.js'
import { teamRole, canHeal } from './teamRoles.js'
import { clearShot } from '../client/cover.js'
import { availableSupply } from '../client/martial.js'
import { herbs } from '../client/arcana.js'
import { teamQuarry } from './agentTeamPlans.js'
import { seekTeam } from './agentTeams.js'
import { bossConcern, huntHasChance, sameDefeat } from './agentHunts.js'
import { ingredient, sellSurplus } from './agentMarket.js'
import { joinExpedition, expedition } from './agentDepths.js'
import { planGoal, needsBackup } from './agentGoals.js'
import { fieldSupport, fallBack, partyThreat, takePosition } from './agentTactics.js'
import { guestVisit } from './agentVisits.js'
import { regroup, tavernBreak, followToInn } from './agentDaily.js'
import { quarry, outlaw, protectFriend } from './agentOutlaws.js'
import { motivation } from './personality.js'
import { runeQuarry, visitSmith } from './agentRunes.js'
import { combatStep, evade, skirt } from './agentEvasion.js'
import { catalog, maxima, rank, weapons } from '../client/progression.js'
import {
  dist,
  localObjects,
  markets,
  recipes,
  names,
  price,
  safe,
  town,
  spells,
} from '../client/world.js'
import { matching } from '../client/gear.js'
import { farms } from '../client/farms.js'
import { depthAt, sight, species } from '../client/depths.js'
import { patrons, readyForReward } from '../client/quests.js'
import { fishing, lakeEdge, swimming } from '../client/land.js'
import { approach, halt, shore, swimPractice, swimToLand } from './navigation.js'
import { reviveAgent, danger, retrieve } from './agentDefeat.js'
import { specialty } from '../client/provinces.js'
import { outfit, chooseWeapon, maneuver, nextProject, missing } from './agentGear.js'
import { samePlane } from './instances.js'
import { tasks } from './eventMissions.js'
import { mission, occasion, callForAid, missionLine } from './agentChat.js'
import { nearbyPlayer, recruit, pause } from './agentSocial.js'
import { combatTime } from '../client/survival.js'
import { rangeVisit, study, martialAttack, avoidWatch } from './agentMartial.js'
import { taunted } from './pursuit.js'

const scraps = { wood: 'tree', ore: 'rock', resin: 'tree', shard: 'rock', herb: 'herb' }
const workshops = {
  smith: 'armor',
  craft: 'flute',
  tailoring: 'bandage',
  tinker: 'lockpick',
  fletcher: 'bow',
  alchemy: 'potion',
  inscription: 'wand',
  cooking: 'bread',
}
const distance = (p, items, ok = () => true, prefer) => {
  let closest,
    range = Infinity
  for (const x of items) {
    if (!ok(x)) continue
    const score = dist(p, x) - (prefer?.(x) ? 12 : 0)
    if (score < range) {
      closest = x
      range = score
    }
  }
  return closest
}
function interest(a, p) {
  const weights = Object.entries(a.weights)
    .filter(([k]) => k !== 'steal' || a.ethic === 'evil')
    .map(([skill, w]) => [skill, w * w * motivation(a.traits, skill, rank(p, skill))])
  let pick = Math.random() * weights.reduce((sum, [, w]) => sum + w, 0)
  return weights.find(([, w]) => (pick -= w) <= 0)?.[0] || 'map'
}

export function preferredOrder(a,p,city,now) {
  const available=localChoices(p,city).filter(o=>o.eligible && o.until<=now)
  const t=a.traits || {}
  // Commit to combat only when the character has the skill and the inclination.
  const hunt=available.filter(o=>o.role==='hunt').at(-1)
  const brave=t.courage>=4 && t.risk>=3 && hunt?.skill>=50
  const role=a.profile==='maker'?'craft':a.profile==='explorer'?'scout':a.profile==='hunter' && brave?'hunt':'gather'
  return available.find(o=>o.role===(brave?'patrol':'peace')) ||
    available.filter(o=>o.role===role).at(-1) || available.filter(o=>o.role==='gather').at(-1)
}

// Change only the active animal's order, never spend a combat action or
// refresh a special. Safety orders take precedence over the normal dwell time.
export function directPet(g,r,a,phase) {
  const {s} = r, {p} = s
  if (!p.pets?.length || p.stabled || !p.automated || s.match) return
  const role = teamRole(g,p)
  if (phase==='tame') r.petTameUntil=g.now+1800
  const tame = s.taming || s.bond || (!phase && r.petTameUntil>g.now) || phase==='tame'
  const defend = r.escape || phase === 'withdraw' || role === 'heal' || p.hp < maxima(p).hp * .4
  const hunting = phase === 'fight' && (role === 'damage' || weapons[p.weapon]?.range > 4 ||
    a.profile === 'hunter' || a.weights?.tame >= 4 || p.petProgress?.[0]?.xp >= 90)
  const mode = tame ? 'peaceful' : defend ? 'defend' : hunting ? 'assist' :
    r.petHuntUntil > g.now ? 'assist' : 'defend'
  if (tame || defend) r.petHuntUntil = 0
  else if (hunting) r.petHuntUntil = g.now + 8000
  if ((p.petProgress?.[0]?.mode || 'defend') !== mode)
    g.handle(s,{op:'petMode',item:mode})
}

export function decide(controller, r, a) {
  const { g } = controller,
    { s } = r,
    { p } = s,
    { now } = g
  const send = (op, args = {}) => g.handle(s, { op, ...args })
  const act = (key, target, special) => send('act', { key, id: target?.id, special })
  const skill = (k) => send('skill', { skill: k })
  const finish = () => {
    if (r.attempt && r.intent === r.attempt) planGoal(a,p,true)
    r.attempt = null
    r.intent = null
    r.project = null
    r.guided = false
    r.shore = null
    r.stroke = null
    r.next = now + 1200
    halt(g, r)
  }
  const underground = depthAt(p)
  const order = mission(g, r)
  // Transient admin diagnosis only. Never copy a chat message or a target name.
  r.reason = ''
  if (p.death) {
    delete r.sideHunt
    r.reason = 'Niederlage'
    if (reviveAgent(g, r, a)) finish()
    return
  }
  if (!p.jail && !p.trip && (r.guest || p.room?.id) && guestVisit(g,r)) return
  if (p.room?.kind === 'inn' && !p.jail && !p.trip) {
    r.reason = 'Wirtshausbesuch'
    return tavernBreak(g,r)
  }
  if (p.jail || p.trip || p.room) {
    r.task = p.jail ? 'In Haft' : 'Unterwegs'
    return
  }
  directPet(g,r,a)
  if (r.crossingUntil > now) return
  const boss = g.hunts.boss
  if (r.returnHunt && (boss?.id !== r.returnHunt || r.bossWarning === boss.id || !huntHasChance(g,p,boss) ||
      g.teams.members(p).some(q => g.agents.active.get(q.id)?.bossWarning === boss.id))) r.returnHunt = null
  const refused = !underground && boss?.hp > 0 && boss.until > now &&
    (r.bossWarning === boss.id || (!order && !r.returnHunt && sameDefeat(g,p,boss)))
  const portal = g.teams.portalFor(p)
  if (!(refused && portal && dist(portal,boss) < 45) &&
      !r.mission?.place && r.mission?.kind !== 'wait' && portal && portal.owner !== p.id && portal.id !== r.usedPortal && !s.match && !s.away &&
      !s.art && !s.taming && !a.retrieval && !combatTime(p, now) && !(p.stunnedUntil > now)) {
    const atGate = () => samePlane(p, portal) && dist(p, portal) <= 5
    if (!atGate()) {
      send('team', { action: 'portal', id: portal.id })
      if (atGate()) {
        halt(g, r)
        r.restUntil = r.detour = 0
        r.escape = r.stroke = null
        r.reason = 'Teamportal in Reichweite'
        r.task = 'Durch das Teamportal gereist'
      }
    }
    if (atGate()) {
      r.usedPortal = portal.id
      return
    }
  }
  // Swimming prevents attacks. Keep moving even during action cooldowns,
  // exhaustion and evasive manoeuvres, before selecting combat or social tasks.
  const inWater = !p.boat && swimming(p, g.elements.ice)
  const swimmerThreat = () =>
    distance(p, g.mobs, (m) => m.hp > 0 && dist(p, m) < 18 && (m.target === p.id || species[m.type]?.aquatic))
  if (inWater) {
    r.reason = 'Wasserquerung'
    const enemy = swimmerThreat()
    if (p.hp < maxima(p).hp * r.style.drink && p.bag.potion && !(p.cooldowns?.potion > now) && !(s.next > now)) act(8)
    if (
      !enemy &&
      r.intent === 'swim' &&
      r.stroke?.until > now &&
      p.sp > 12 &&
      p.hp > maxima(p).hp * 0.6 &&
      dist(p, r.stroke) > 0.4
    )
      return approach(g, r, r.stroke, 0.4)
    return swimToLand(g, r, enemy)
  }
  if (r.escape) {
    r.escape = null
    halt(g, r)
  }
  if (g.martial) {
    if (p.stunnedUntil > now || p.rootUntil > now + 800) {
      if (!(p.cooldowns?.will > now)) return send('will')
      if (p.stunnedUntil > now) return
    }
  }
  if (evade(g, r)) { r.reason = 'Gefahrenfläche'; return }
  if (s.art) { r.reason = 'Laufende Kampfkunst'; return }
  if (s.invite) send('team', { action: 'accept', id: s.invite.id })
  if (s.taming) return halt(g, r)
  if (r.detour > now) return
  if (now < s.next) { r.reason = 'Aktionspause'; return }
  if (p.karma < 0 && avoidWatch(g, r)) { r.reason = 'Stadtwache in der Nähe'; return }
  if (r.blocked.size > 0) for (const [id, t] of r.blocked) if (t <= now) r.blocked.delete(id)
  r.onMission = false
  const full = maxima(p)
  const food = ['roast', 'loaf', 'bread'].find((k) => p.bag[k])
  const party = g.teams.members(p),
    leader = order?.caller || party[0],
    skipBoss = !underground && (!order || refused) && bossConcern(g,p,party),
    call = underground ? null : order ? order.call : occasion(g,skipBoss ? 'event' : undefined)
  // After a wipe neither a portal nor following the same leader should
  // silently restart the encounter. A fresh request can override this.
  if (call?.boss) a.huntGoal = call.goal.type
  const avoidBoss = refused || (skipBoss && party.every(q => q.automated))
  r.avoidBoss = avoidBoss ? boss : null
  const close = (q, radius) => nearbyPlayer(g, p, q, radius) && g.inWeather(p,q)
  r.escorted = party.some((q) => close(q, 18))
  const unblocked = (o) =>
    (!avoidBoss || dist(o,boss) > 26) && (!species[o.type] || !g.climate || g.inWeather(p,o)) &&
    !(r.blocked.get(o.id) > now) && (r.escorted || (!species[o.type] && safe(o)) || !danger(a, o, now))
  if (!(r.equipAt > now)) {
    outfit(g, s, a, !p.team && r.intent === a.goal?.skill ? r.intent : undefined)
    r.equipAt = now + 6000
  }
  const reachable = (m) => !swimming(m, g.elements.ice) || dist(p, m) <= weapons[p.weapon].range
  const combatant = (q) => close(q, 23) && g.canPvP(p, q) && reachable(q)
  const eligible = (m) =>
    m.hp > 0 && !m.elite && !depthAt(m) && !m.eventId && species[m.type]?.dmg && unblocked(m) && reachable(m)
  const canSingAt = (m, song) =>
    !m.elite &&
    !species[m.type]?.dungeonBoss &&
    species[m.type]?.dmg &&
    (song === 'peace' ? !taunted(m, now) : !(m.weak > now))
  const foes = g.mobs.filter((m) => m.hp > 0 && dist(m, p) < 25 && samePlane(p, m) && g.inWeather(p,m) && sight(p, m))
  let threat = distance(
    p,
    [...g.watch.posts, ...g.farms.actors, ...foes],
    (m) =>
      m.hp > 0 &&
      (m.target === p.id ||
        (party.some((q) => m.target === q.id) && foes.includes(m) && species[m.type]?.dmg)) &&
      dist(m, p) < 18 && g.inWeather(p,m) &&
      reachable(m),
  )
  if (g.martial) threat = partyThreat(g,p,party,foes,reachable,threat)
  if (r.revenge?.until > now && !(r.revenge.player.aiGrace > now) && combatant(r.revenge.player)) threat = r.revenge.player
  if (!threat && !underground) threat = protectFriend(g,r,party,combatant)
  if (
    !threat &&
    !order && !underground &&
    !call &&
    !a.retrieval &&
    !(a.lessons?.[0]?.until > now) &&
    !(r.restUntil > now) &&
    a.ethic === 'evil' && outlaw(a,p)!=='Reumütig' &&
    !safe(p) &&
    g.rules.pvp
  ) {
    if (r.rival?.until > now && !(r.rival.player.aiGrace>now) && combatant(r.rival.player)) threat = r.rival.player
    else if (!(r.prowl > now) && p.hp > full.hp * 0.68) {
      r.prowl = now + 5000
      const victim = quarry(g,r,combatant)
      if (victim) {
        r.prowl = now + 90000
        r.rival = { player: victim, until: now + 20000 }
        victim.aiAmbush = now + 600000
        if (a.weights.steal >= 4 && dist(p, victim) <= 2.3)
          return send('steal', { id: victim.id, item: 'gold' })
        threat = victim
      }
    }
  }
  if (p.hp < full.hp * r.style.drink) {
    r.reason = 'Leben unter persönlicher Heilgrenze'
    if (p.bag.potion && !(p.cooldowns?.potion > now)) {
      act(8)
      return
    }
    if (food && (!g.martial || !threat && !combatTime(p, now))) return send('eat', { item: food })
    r.reason = ''
  }
  if (avoidBoss && dist(p,boss) < (boss.target === p.id || refused ? 38 : 23)) {
    const angle = Math.atan2(p.x-boss.x,p.z-boss.z)
    directPet(g,r,a,'withdraw')
    r.task = 'Weicht dem Weltboss aus'
    r.reason = skipBoss
    return approach(g,r,{x:p.x+14*Math.sin(angle),z:p.z+14*Math.cos(angle)},1)
  }
  if (s.bond?.trust?.until > now) {
    const token = s.bond.trust.token
    send('adopt', { item: token })
    if (s.bond) send('letGo', { item: token })
    return finish()
  }
  function fight(m, practice = false) {
    const d = dist(p, m)
    if (!g.inWeather(p,m)) {
      const seen = r.seenEnemy
      if (seen?.id===m.id && now-seen.at<3000) return approach(g,r,seen,1)
      if (m.eventId && call?.goal) return approach(g,r,call.goal,6)
      if (m.elite && m.base) return approach(g,r,m.base,8)
      return finish()
    }
    r.seenEnemy={id:m.id,x:m.x,z:m.z,at:now}
    // Face the chosen threat before taking aim. Navigation still turns away to flee.
    if (d > 0 && !p.boat) p.a = Math.atan2(m.x - p.x, m.z - p.z)
    r.onMission = true
    const name = g.online.has(m.id) ? 'Spieler' : m.name || m.title || species[m.type]?.name || 'Wache'
    r.task = (d > 24 ? 'Unterwegs · ' : 'Kampf · ') + name
    if (m.elite === 'boss' && !g.hunts.canHit(p, m)) {
      if (d <= 18) r.task = 'Wartet auf Verstärkung · ' + m.title
      if (m.target === p.id && d < 21)
        return approach(g, r, { x: p.x + (p.x - m.x || 1) * 3, z: p.z + (p.z - m.z) * 3 }, 1)
      if (party.length > 1 && d > 17) return approach(g, r, m, 16)
      return halt(g, r)
    }
    // Keep the roles that qualified the party, even on a long approach.
    if (!(m.elite === 'boss' && !order && !skipBoss) &&
        !chooseWeapon(g, s, a, r.intent, d, practice)) return halt(g, r)
    if (!practice && !m.name) directPet(g,r,a,'fight')
    const wet = swimming(m, g.elements.ice)
    if (wet && !reachable(m)) return finish()
    // When a known foe ducks behind cover, close the distance by the
    // normal navigation route instead of wasting shots at the obstacle.
    if (d < 26 && !clearShot(g, p, m)) {
      if (!skirt(g, r, m, 0.85)) approach(g, r, m, 0.85)
      return
    }
    const range = weapons[p.weapon].range * (wet ? 1 : 0.87)
    if (skirt(g, r, m, range)) return
    if (g.combatAI?.fight(r, m, foes, party)) return
    if (g.martial && martialAttack(g, r, m, party)) return
    if (g.martial && takePosition(g, r, party, m, foes)) return
    if (!approach(g, r, m, Math.min(m.elite === 'boss' ? 16 : Infinity, range)))
      return
    const healing = teamRole(g,p) === 'heal' && r.escorted && p.weapon === 'magic' && p.bag.herb > 0
    if (healing && !canHeal(p,3)) {
      r.task = 'Kampf · Hält Mana für Heilung bereit'
      return
    }
    if (
      !healing && p.weapon === 'magic' &&
      p.mp > 25 &&
      p.book.includes('fire') &&
      availableSupply(p, 'emberSalt') &&
      !(p.cooldowns?.fire > now) &&
      d <= spells.fire.range &&
      Math.random() < 0.32
    )
      send('cast', { spell: 'fire', id: m.id })
    else act(1, m, !healing && Math.random() < 0.28 ? maneuver(p, now, d) : undefined)
    // Use recovery time to make space. Never step blindly into a field or through a wall.
    if (s.next > now && !r.hazards?.length && d < 6 && d > 0 && range > 7 && !p.mount && !p.boat &&
        !p.room && !(r.stepAt > now)) combatStep(g, r, m)
  }
  const raid=call?.event
  if(raid?.nodes && !raid.arrival && dist(p,raid)<26 && !p.room && !p.boat && !g.guiding(p)) {
    const work=tasks(raid,p)
    if(work.some(n=>n.mine)) {
      r.task='Ritual schützen'
      return halt(g,r)
    }
    const friends=party.filter(q=>q!==p && close(q,22))
    const role=teamRole(g,p)
    const protect=role==='heal' && friends.some(q=>q.hp<maxima(q).hp*0.75)
    // A nearby healthy fighter can break away for an objective. Tank and healer
    // stay on duty while pressed. Reserve only the walk, never the action.
    const options=work.filter(n=>n.usable && (n.kind!=='gate' || p.bag.wood>=2 && n.hp<90) &&
      !friends.some(q=>g.online.get(q.id)?.raidDuty?.id===n.id && g.online.get(q.id).raidDuty.until>now))
    const job=distance(p,options.filter(n=>n.kind==='web')) || distance(p,options)
    if(job && !protect && p.hp>full.hp*0.43 && (!threat || (role!=='tank' && role!=='heal' &&
        threat.eventId===raid.id && (friends.length || dist(p,job)<3 || !threat.target || threat.target!==p.id)))) {
      s.raidDuty={id:job.id,until:now+1800}
      r.task=job.help
      r.onMission=true
      missionLine(g,r,raid,job)
      if(approach(g,r,job,1.55)) act(0,job)
      return
    }
    if(!threat || threat.eventId===raid.id) {
      const priorities=foes.filter(m=>m.eventId===raid.id && reachable(m))
      const urgent=distance(p,priorities,m=>['healer','ram','carrier'].includes(m.role) ||
        (m.role==='boss' && raid.kind==='wolves'))
      if(!protect && urgent && (!threat || role!=='tank')) threat=urgent
    }
  }
  if (threat) {
    r.reason = threat === r.rival?.player ? 'Überfall' :
      threat === r.revenge?.player || threat.target === p.id ? 'Selbstverteidigung' : 'Team in Gefahr'
    r.restUntil = 0
    callForAid(g,r,party)
    r.afterFight = now + 25000
    r.visit = null
    if (g.martial && (fieldSupport(g,r,party,threat) || fallBack(g,r,party,threat))) return
    const song = p.hp < full.hp * 0.35 ? 'peace' : 'discord'
    if (
      canSingAt(threat, song) && clearShot(g, p, threat) &&
      dist(p, threat) < 9 &&
      !(p.songUntil > now) &&
      p.sp >= 12
    ) {
      if (song === r.intent || a.weights[song] >= 4) return skill(song)
    }
    return fight(threat)
  }
  if (p.sp < 10 && food) return send('eat', { item: food })
  if (p.sp < 8) {
    r.reason = 'Ausdauer unter 8'
    r.task = 'Holt Luft'
    return halt(g, r)
  }
  // Inside an instance stay with the expedition instead of picking an overworld job.
  if (underground) {
    r.reason = 'Dungeon-Expedition'
    return expedition(g,r,underground,party,foes,fight)
  }
  r.reason = order ? 'Teamabsprache' : call ? 'Öffentlicher Ruf' : ''
  if (!order && r.returnHunt) {
    r.reason = 'Verstärkt den laufenden Bosskampf'
    return fight(boss)
  }
  if (!order && followToInn(g,r,leader)) return
  if (!order && !a.retrieval && joinExpedition(g,r,party,!call)) return
  if (a.retrieval) {
    if (a.retrieval.escort || r.guarded)
      recruit(controller, r, { id: a.retrieval.id, name: 'Gepäck bergen' }, party)
    if (retrieve(g, r, a, r.escorted)) { r.reason = 'Gepäck nach Niederlage'; return }
  }
  if (order && (order.place || r.mission.kind === 'wait')) {
    r.onMission = true
    if (order.place && dist(p,order.place)>2.5) {
      r.task = 'Unterwegs zum Treffpunkt'
      approach(g,r,order.place,2)
      return
    }
    r.task = 'Wartet auf das Team · ' + Math.ceil((r.mission.until-now)/1000) + ' s'
    return halt(g,r)
  }
  const hunted = teamQuarry(g,r,foes,eligible)
  if (hunted) {
    r.reason = 'Gemeinsame Jagd'
    return fight(hunted)
  }
  if (seekTeam(g, r, call, order)) return
  if (!order) recruit(controller, r, call, party)
  // A teammate's map position stays known behind a hill during a detour.
  const following = nearbyPlayer(g, p, leader, order ? Infinity : 1000, false)
  if (following && avoidBoss && dist(leader,boss) <= 38) {
    r.task = 'Wartet außerhalb des Bosskampfs'
    r.reason = skipBoss
    return halt(g,r)
  }
  if (following && !order) r.reason = 'Gemeinsamer Weg mit der Teamleitung'
  if (order && !following) return halt(g, r)
  if (following) {
    if (order?.call && dist(p, leader) > 14 && dist(leader, call.goal) >= 25 &&
        dist(p, call.goal) < dist(leader, call.goal)) {
      r.task = 'Wartet auf das Team · ' + call.name
      return halt(g, r)
    }
    const spacing = order ? r.style.follow : g.experience?.follow(p,r.style.follow) ?? r.style.follow
    if (dist(p, leader) > (order?.call ? 14 : spacing) && !(order?.call && dist(leader, call.goal) < 25)) {
      r.restUntil = 0
      r.onMission = true
      if (
        swimming(leader, g.elements.ice) &&
        lakeEdge(leader.x, leader.z) < 0 &&
        dist(p, leader) < 40 &&
        fishing(p)
      ) {
        r.task = 'Wartet am Ufer'
        return halt(g, r)
      }
      r.task = order ? 'Folgt dem Ruf' : 'Folgt der Teamleitung'
      return approach(g, r, leader, 3)
    }
    if (
      dist(p, leader) <= 6 && sight(p, leader) &&
      teamRole(g,p) !== 'damage' && leader.hp < maxima(leader).hp * r.style.heal &&
      p.mp > 20 &&
      p.book.includes('heal') &&
      !(p.cooldowns?.heal > now) &&
      p.bag.herb &&
      !(r.healAt > now)
    ) {
      r.healAt = now + 10000
      send('weapon', { item: 'magic' })
      return send('cast', { spell: 'heal', id: leader.id })
    }
  }
  if (order && !call) {
    r.task = 'Bleibt beim Rufer'
    return halt(g, r)
  }
  if (!order && r.companion?.until > now) {
    const partner = g.online.get(r.companion.id)?.p
    if (partner && close(partner, 36)) {
      if (dist(p, partner) > 3.6) {
        r.task = 'Begleitet einen Reisenden'
        return approach(g, r, partner, 2.5)
      }
      r.task = 'Begleitet einen Reisenden'
      return halt(g, r)
    }
    r.companion = null
  }
  if (!(r.learnAt > now)) {
    r.learnAt = now + 12000
    const scroll = Object.entries(spells).find(
      ([key, v]) => v.scroll && p.bag[v.scroll] && rank(p, 'magic') >= v.level && !p.book.includes(key),
    )
    if (scroll) send('learn', { spell: scroll[0] })
  }
  // Travel together on a specific call. Regroup before engaging.
  if (call) {
    if (call.camp) {
      r.onMission = true
      r.reason = 'Regionsruf'
      r.task = 'Unterwegs · ' + call.name
      if (dist(leader,call.goal) >= 25) return approach(g,r,call.goal,22)
      const enemy = distance(p,foes,m => (m.type === 'orc' || m.type === 'orcChief') &&
        dist(m,call.goal) <= 18 && !m.pet && !m.tamer && !m.owner && eligible(m))
      if (enemy) return fight(enemy)
      if (dist(p,call.goal) > 10) return approach(g,r,call.goal,8)
      r.task = 'Sichert das Lager · ' + call.goal.name
      return halt(g,r)
    }
    const target = call.boss ? call.goal : distance(p, g.events.targets(call.event)) || call.goal
    if (order && dist(leader, target) >= 25) {
      r.task = 'Unterwegs · ' + call.name
      r.onMission = true
      return approach(g, r, target, 22)
    }
    const partner = order || party.find((q) => close(q, 30))
    // After losing to this event, regroup before setting off again.
    const risky = danger(a, { ...target, eventId: call.event?.id }, now) ||
      (call.event && p.eventSetbacks?.[call.event.kind]>now && !order)
    if (!call.boss && risky && !following && !party.some(q => close(q, 18))) {
      r.task = 'Sucht mehr Verstärkung · ' + call.name
      return halt(g, r)
    }
    if (partner && (!leader || leader === p || (following && dist(leader, target) < 25))) {
      r.restUntil = 0
      r.onMission = true
      r.task = 'Unterwegs · ' + call.name
      if (target.hp > 0) return fight(target)
      if (target.type === 'loot' && target.eventId === call.id) {
        if (approach(g, r, target, 1.5)) act(0, target)
        return
      }
      return approach(g, r, target, 6)
    }
    if (
      !following &&
      !partner &&
      !(r.restUntil > now) &&
      (r.searchUntil > now || r.invitedAt + 45000 > now)
    ) {
      r.task = 'Sucht ein Team · ' + call.name
      if (!(r.invitedAt + 45000 > now) && !p.team && dist(p, target) > 27)
        return approach(g, r, target, 26)
      return halt(g, r)
    }
  }
  if (!call && !order && !a.retrieval) {
    if ((following || leader === p) && regroup(g,r,leader,party)) return
    if (!p.team && !r.companion && tavernBreak(g,r)) return
  }
  if (pause(controller, r, a, call)) return
  if (following) {
    // Stay in formation. Only make what we already have the supplies for.
    if (now >= r.supplyAt) {
      r.supplyAt = now + 30000
      const item = nextProject(p, a)?.item
      if (item && !Object.keys(missing(p, item)).length) {
        halt(g, r)
        r.task = 'Stellt ' + names[item] + ' her'
        r.equipAt = 0
        return send('craft', { item })
      }
    }
    r.task = 'Bleibt bei der Teamleitung'
    return halt(g, r)
  }
  // A short trip on a free turn. Never interrupt a specific request, the
  // party or a model instruction. Re-evaluate the stock and market on arrival.
  if (!p.team && !order && !r.guided && !a.retrieval && !r.companion &&
      now >= a.since + 60000 && !(r.marketAt > now) && r.intent !== 'trade') {
    if (!(r.checkMarket > now) && !r.marketTrip) {
      r.checkMarket = now + 30000
      const shop = distance(p, markets, unblocked)
      if (shop && dist(p,shop)<85 && sellSurplus(g,r,true))
        r.marketTrip = { shop, until:now+30000 }
    }
    if (r.marketTrip?.until > now && unblocked(r.marketTrip.shop)) {
      r.reason = 'Überschuss für den Markt'
      r.task = 'Auf dem Weg zum Markt'
      if (!approach(g,r,r.marketTrip.shop,3.5)) return
      r.marketTrip = null
      if (sellSurplus(g,r)) return
    }
    r.marketTrip = null
  }
  if (!call && !order && !r.guided && visitSmith(g, r, unblocked)) return
  if (g.martial && !call && !r.guided && study(g, r, unblocked)) return
  if(g.martial && !call && !order && !r.guided && !a.retrieval && rangeVisit(g,r,unblocked))return
  const quest = p.quests?.[0]
  if (now >= r.supplyAt && !r.guided && r.intent !== 'prepare') {
    r.supplyAt = now + 45000
    const project = nextProject(p, a)
    if (project) {
      r.intent = 'prepare'
      r.project = project
      r.rethink = now + 65000
      r.shore = null
    }
  }
  if (!r.intent || now >= r.rethink) {
    r.project = null
    r.turn++
    r.guided = false
    const goal = planGoal(a,p,!!r.attempt && r.intent === r.attempt)
    const training = r.turn > 1 && r.turn % 3 === 2
    r.attempt = training ? goal : null
    r.intent = training ? goal : r.turn === 1 || r.turn % 3 === 0 || (quest && r.turn % 2 === 0) ? 'quest' : interest(a, p)
    r.rethink = now + 70000
    r.path = null
    r.shore = null
    // A survey otherwise finishes in this tick, before the next route check.
    if ((r.intent === 'map' || r.intent === 'locks') && !call && !order && !a.retrieval &&
        joinExpedition(g,r,party)) return
  }
  const intent = r.intent
  r.reason = r.guided ? 'Modellvorschlag' : intent === 'prepare' ? 'Eigener Ausrüstungsbedarf' :
    r.attempt === intent ? 'Persönliches Vorhaben' : intent === 'quest' ? 'Auftragsrunde' :
    'Neigung ' + (a.weights[intent] || 0) + '/5'
  r.task =
    intent === 'prepare'
      ? 'Bereitet Ausrüstung vor'
      : intent === 'quest'
        ? 'Auftrag'
        : catalog[intent][0]
  function work(item, ingredient = false) {
    r.task = item === 'wheat' ? 'Erntet fremdes Getreide' : 'Sammelt ' + names[item]
    if (p.mount) return send('ride', { item: p.mount })
    if (item === 'fish') {
      if (!fishing(p)) {
        r.shore ??= shore(g, p)
        if (!r.shore) return finish()
        if (approach(g, r, r.shore, 0.45)) r.shore = null
        return
      }
      halt(g, r)
      if (s.work?.kind === 'fish' && now < s.work.biteAt) return
      const before = p.bag.fish
      act(6)
      if (before !== p.bag.fish && intent === 'fish') finish()
      return
    }
    const kind = Object.hasOwn(herbs, item) ? 'herb' : scraps[item] || item
    const wanted = intent === 'herb' && !ingredient ? 'all' : item
    const node = kind === 'herb' ? visibleHerb(g,p,wanted,unblocked) : distance(
      p,
      localObjects(p, 105),
      (o) =>
        o.type === kind &&
        unblocked(o) &&
        !(g.spent[o.id] > now) &&
        !g.events.protects(o),
    )
    if (kind === 'herb') {
      if (!node) return seekHerb(g,r,wanted,unblocked,finish)
      delete r.herbWalk
      r.task = 'Sammelt ' + names[node.plant]
    }
    if (!node) return finish()
    if (!approach(g, r, node, 1.9 + (node.r || 0))) return
    act(0, node)
    if (
      g.spent[node.id] > now &&
      !ingredient &&
      intent !== 'quest' &&
      (!r.project?.resource || p.bag[item] >= 2)
    )
      finish()
  }
  function make(item) {
    const recipe = recipes[item]
    if (!recipe) return finish()
    const need = Object.keys(missing(p, item))[0]
    if (need) {
      const offer = markets.some(m=>dist(m,p)<=3.5) && ingredient(g,p,need)
      if (offer) {
        halt(g,r)
        r.task = 'Kauft ' + names[need] + ' für ' + names[item] + ' am Spielermarkt'
        return send('take',{id:offer.id,item:need})
      }
      if (
        price[need] &&
        p.bag.gold >= price[need] &&
        !specialty.includes(need) &&
        markets.some((m) => dist(p, m) <= 3.5)
      ) {
        r.task = 'Kauft ' + names[need] + ' für ' + names[item]
        halt(g, r)
        return send('buy', { item: need })
      }
      return work(need, true)
    }
    if (recipe.skill === 'cooking' && !g.canCook(p)) return fire()
    r.task = 'Stellt ' + names[item] + ' her'
    halt(g, r)
    send('craft', { item })
    r.equipAt = 0
    if (intent !== 'quest' && !(intent === 'locks' && item === 'lockpick')) finish()
  }
  function fire() {
    if (!(p.bag.wood >= 2)) return work('wood', true)
    if (town(p) || swimming(p)) {
      const tree = distance(p, localObjects(p, 95), (o) => o.type === 'tree' && !safe(o) && unblocked(o))
      if (!tree) return finish()
      approach(g, r, tree, 1.4)
      return
    }
    r.task = 'Entzündet ein Lagerfeuer'
    halt(g, r)
    send('camp')
    if (intent === 'firemaking') finish()
  }
  function hunt(h) {
    const monster = distance(
      p,
      g.mobs,
      (m) =>
        eligible(m) &&
        (h ? m.type === h.type && dist(m, h) <= h.r : dist(p, m) < 125 && m.max < full.hp * r.style.hunt * (1 - 0.16 * (g.experience?.read(m).caution || 0))),
      !h && g.runecraft && a.missingRune ? m => runeQuarry(g, p, a, m) : undefined,
    )
    if (!monster) {
      // Travel to known hunting grounds without following an unseen animal.
      if (g.climate) {
        const grounds=h || distance(p,g.db.spawns,o=>species[o.type]?.dmg && !depthAt(o) &&
          !o.elite && !safe(o) && dist(p,o)>18 && dist(p,o)<125 && !(r.blocked.get(o.id)>now))
        if (grounds && dist(p,grounds)>12) return approach(g,r,grounds,9)
      }
      return finish()
    }
    const mode = weapons[intent]
      ? intent
      : ['focus', 'resist', 'evaluate', 'spirit', 'heal'].includes(intent)
        ? 'magic'
        : 'blade'
    if (!h && weapons[mode].item && !matching(p, mode)) return make(weapons[mode].item)
    if (p.hp < full.hp * 0.8 && needsBackup(g,r,monster)) {
      r.task = 'Erholt sich vor einer erneuten Jagd'
      r.restUntil = now + 8000
      return finish()
    }
    fight(monster, !h && intent === a.goal?.skill)
  }
  if (intent === 'prepare') {
    const project = (r.project ??= nextProject(p, a))
    if (!project) return finish()
    if (project.resource) return work(project.resource)
    if (project.item) return make(project.item)
    r.task = 'Besucht den Schmied'
    const shop = distance(p, markets, unblocked)
    if (!shop) return finish()
    if (approach(g, r, shop, 3.5)) {
      send('mend', { item: project.repair })
      finish()
    }
    return
  }
  if (intent === 'quest') {
    const city = homeRegion(p)
    if(!g.adventures && !quest && city && r.turn%3===0){
      const choice = preferredOrder(a,p,city,now)
      if(choice){
        const giver = contact({region:city,role:choice.role},g.quests.people)
        if (giver && unblocked(giver)) {
          r.task = 'Besucht ' + giver.name
          if (approach(g,r,giver,2.1)) send('quest',{ action:'commission',id:choice.key,npc:giver.id })
          return
        }
      }
    }
    const n = (quest?.region && contact(quest,g.quests.people)) || distance(p, g.quests.people, (o) => unblocked(o) && (quest ? quest.npc === o.id : !g.adventures || hasOffer(p,patrons.find(n=>n.id===o.id),now)))
    if (!n) return finish()
    if (!quest || readyForReward(quest, p.bag)) {
      r.task = (quest ? 'Liefert bei ' : 'Besucht ') + n.name
      if(quest?.region){
        if(!approach(g,r,n,2.1)) return
        send('quest',{action:'turnIn',id:quest.id,npc:n.id})
        return finish()
      }
      if (!approach(g, r, n, 2.1) || s.waiting) return
      if (!quest && !s.offers?.has(n.id)) return act(0, n)
      send('quest', {
        npc: n.id,
        id: quest?.id || s.offers.get(n.id).id,
        action: quest ? 'turnIn' : 'accept',
      })
      if (quest) finish()
      return
    }
    if(quest.scene) {
      const e=quest.scene
      const i=e.kind==='trap'?e.points.findIndex(o=>!o.disabled):e.code?.[e.step]??e.step
      const point=e.points[i]
      r.task=quest.title
      if(e.kind==='watch') {
        if(dist(p,point)<4) return approach(g,r,{x:point.x+6,z:point.z},1)
        return approach(g,r,point,9)
      }
      if(e.kind==='ward') return approach(g,r,point,3)
      if(e.kind==='escort' && e.started && !e.down) {
        if(dist(p,point)>12) return approach(g,r,point,5)
        if(dist(p,point)>7) return halt(g,r)
        return approach(g,r,e.home,1.8)
      }
      if(approach(g,r,point,1.8)) act(0,{id:'scene/'+quest.id+'/'+i})
      return
    }
    if (quest.count && (quest.done < quest.count || !(p.bag[quest.item] >= quest.count)))
      return recipes[quest.item] ? make(quest.item) : work(quest.item)
    if (quest.hunt && quest.hunt.kills < quest.hunt.count) return hunt(quest.hunt)
    if (quest.visit && !quest.visited) {
      const site = quest.site || patrons.find((o) => o.id === n.id).site
      r.task = 'Erkundet ' + site.title
      return approach(g, r, site, 4.5)
    }
    return finish()
  }
  if (intent === 'steal' && outlaw(a,p)==='Reumütig') return hunt()
  if (intent === 'steal' && a.ethic === 'evil') {
    const f = distance(p, farms)
    const animal = distance(p, g.farms.actors, (m) => m.holding === f && m.type !== 'farmer' && m.hp)
    if (dist(p, f) > 45) return approach(g, r, f, 6)
    if (animal && r.turn % 2) return fight(animal)
    return work('wheat')
  }
  if (scraps[intent] || intent === 'fish') return work(intent)
  if (intent === 'firemaking') return fire()
  if (workshops[intent])
    return make(
      intent === 'cooking'
        ? p.bag.meat
          ? 'roast'
          : p.bag.grain >= 2
            ? 'loaf'
            : 'bread'
        : workshops[intent],
    )
  if (intent === 'trade') {
    const shop = distance(p, markets, unblocked)
    if (!shop) return finish()
    if (!approach(g, r, shop, 3.5)) return
    if (sellSurplus(g,r)) return finish()
    if (p.bag.gold >= price.shield && !p.bag.shield) send('buy', { item: 'shield' })
    else if (p.bag.wood > 8 && !p.quests?.length) send('sell', { item: 'wood' })
    else if (p.bag.gold >= price.herb) send('buy', { item: 'herb' })
    return finish()
  }
  if (intent === 'locks') {
    if (!p.bag.lockpick) return make('lockpick')
    const chest = distance(
      p,
      localObjects(p, 120),
      (o) => o.type === 'cache' && !(g.spent[o.id] > now) && unblocked(o),
    )
    if (!chest) return finish()
    if (approach(g, r, chest, 2)) {
      act(0, chest)
      finish()
    }
    return
  }
  if (['ride', 'tame', 'lore', 'vet'].includes(intent)) {
    if (intent === 'vet' && p.pets.length) {
      if (!p.bag.fish) return work('fish')
      skill('vet')
      return finish()
    }
    if (intent === 'ride' && p.steeds.length) {
      if (!p.mount) send('ride', { item: p.steeds[0] })
      return finish()
    }
    const animal = distance(
      p,
      g.mobs,
      (m) =>
        m.hp > 0 &&
        species[m.type].tame && !m.tamer && !(m.trust?.until > now) &&
        !species[m.type].dmg &&
        !m.elite &&
        !m.eventId &&
        unblocked(m),
    )
    if (!animal) {
      const pasture=g.climate && distance(p,g.db.spawns,o=>species[o.type]?.tame && !depthAt(o) &&
        dist(p,o)>18 && !(r.blocked.get(o.id)>now))
      if (pasture) return approach(g,r,pasture,10)
      return finish()
    }
    const kind = species[animal.type]
    if (!(p.bag[kind.food] >= (kind.amount || 1)))
      return kind.food === 'bread' ? make('bread') : work(kind.food)
    directPet(g,r,a,'tame')
    if (approach(g, r, animal, 1.7)) {
      act(7, animal)
      finish()
    }
    return
  }
  if (intent === 'peace' || intent === 'discord') {
    const foe = distance(p, g.mobs, (m) => eligible(m) && canSingAt(m, intent) && dist(m, p) < 90)
    if (foe && !approach(g, r, foe, 8)) return
    if (foe) skill(intent)
    return finish()
  }
  if (['map', 'track', 'music', 'meditation', 'hide'].includes(intent)) {
    skill(intent)
    return finish()
  }
  if (intent === 'swim') {
    if (swimmerThreat() || p.sp <= 12 || p.hp <= full.hp * 0.6 || swimPractice(g, r)) finish()
    return
  }
  if (['stealth', 'climb'].includes(intent)) {
    if (intent === 'stealth' && !(p.hidden > now)) skill('hide')
    const site = distance(p, localObjects(p, 95), (o) => o.type === (intent === 'climb' ? 'peak' : 'relic'))
    if (!site || approach(g, r, site, 1.8)) finish()
    return
  }
  hunt()
}
