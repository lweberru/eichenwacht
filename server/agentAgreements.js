import { supportProblem } from './combat.js'
// Build capabilities from live server objects. The model only sees their keys.
// Neither target identity nor location can be supplied by a chat completion.
import { doorway, inviteInside, visitObstacle } from './agentVisits.js'
import { camps } from '../client/frontier.js'
import { depthAt, species } from '../client/depths.js'
import { dist } from '../client/world.js'
import { maxima } from '../client/progression.js'
import { combatTime } from '../client/survival.js'
import { options } from './agentTeamPlans.js'
import { canHeal, qualified, teamRole } from './teamRoles.js'
import { bossConcern } from './agentHunts.js'
import { concealed } from './karma.js'
import { sameRegion } from './region.js'

const gathering = ['wood','ore','fish','herb']
const outside = s => !s.p.room && !depthAt(s.p) && !s.p.trip && !s.match && !s.away && !s.p.jail && !s.p.death
const roles = { tank:'tank', healer:'heal', damage:'damage' }

export function situationKey(g) {
  const e = g.events.data.active
  return JSON.stringify([e?.id,e?.wave,e?.arrival,g.hunts.boss?.id])
}

export function capabilities(g, sender, channel, r) {
  const {s} = r, p = s.p, q = sender.p
  const allowed = new Map()
  if (q.room && (channel==='team' || channel==='guild') && p[channel] && p[channel]===q[channel]) {
    const door = doorway(g,q)
    if (!visitObstacle(g,r,sender,door)) allowed.set('enter',{target:door,team:p[channel]})
    return allowed
  }
  if (!outside(sender) || !outside(s) || concealed(g,q) || concealed(g,p) || r.profile.retrieval ||
      p.stunnedUntil > g.now || s.taming || s.art) return allowed
  const team = channel === 'team' && p.team && p.team === q.team
  if (channel === 'region' && !s.invite && !g.teams.applications.has(p.id)) {
    if (!q.team && !(sender.invite?.until > g.now) && !(s.invitedAt > g.now) &&
        g.teams.canInvite(s,sender) && (!p.team || g.teams.contact(sender,p.team)?.leader === s)) allowed.set('invite',{})
    if (q.team && !p.team && !(s.requestAfter > g.now) && g.teams.contact(s,q.team)?.leader === sender)
      allowed.set('apply',{team:q.team})
  }
  if (p.team && !team || r.mission && r.mission.caller !== q.id || r.sideHunt && r.sideHunt.caller !== q.id) return allowed
  if (r.mission?.caller === q.id || r.sideHunt?.caller === q.id) allowed.set('cancel',{})
  if (team) {
    if (canHeal(p) && teamRole(g,p) !== 'damage' && !p.mount && !(s.next > g.now) &&
        !(p.cooldowns?.heal > g.now) && q.hp < maxima(q).hp && !supportProblem(g,p,q)) allowed.set('heal',{})
    for (const [key,role] of Object.entries(roles)) {
      if (qualified(p,role) && (role === 'damage' || !g.teams.members(p).some(m => m !== p && teamRole(g,m) === role)))
        allowed.set(key,{role})
    }
  }
  if (combatTime(p,g.now) || p.hp < maxima(p).hp*.45 || p.sp < 8) return allowed
  allowed.set('follow',{})
  allowed.set('meet',{})
  allowed.set('wait',{})
  allowed.set('rest',{})
  if (!p.team && !r.mission) for (const key of gathering) allowed.set(key,{})
  const e = g.events.data.active, boss = g.hunts.boss
  if (e?.expires > g.now) {
    allowed.set('event',{target:e.id})
    if (team && dist(p,e)<=40 && dist(q,e)<=40 && e.arrival>g.now+12000)
      allowed.set('untilWave',{arrival:e.arrival})
  }
  if (boss?.hp > 0 && boss.until > g.now && team && !bossConcern(g,p,g.teams.members(p),true)) allowed.set('boss',{target:boss.id})
  const camp = camps.reduce((a,b) => dist(q,a) <= dist(q,b) ? a : b)
  allowed.set('camp',{target:'camp:'+camp.id,label:camp.name})
  if (team) {
    const { nearby, danger, e:local } = options(g,r,sender)
    if (!danger && (!local || local.arrival >= g.now+20000)) {
      for (const m of nearby) {
        const key = 'hunt:'+m.type
        if (!allowed.has(key) && allowed.size < 22) allowed.set(key,{label:species[m.type].name,type:m.type,ids:[],event:local?.id,wave:local?.wave})
        allowed.get(key)?.ids.push(m.id)
      }
    }
  }
  return allowed
}

// Only short, observable milestones may precede another step.
export function validSteps(steps, allowed) {
  return Array.isArray(steps) && steps.length > 0 && steps.length <= 3 &&
    new Set(steps).size === steps.length && steps.every((key,i) => allowed.has(key) &&
      (i === steps.length-1 || ['wait','rest','untilWave','meet','heal'].includes(key) || key.startsWith('hunt:'))) &&
    (steps.length === 1 || !steps.some(k => ['invite','apply','cancel','enter'].includes(k)))
}

function perform(g, r, plan) {
  const {sender,channel,steps,seconds} = plan
  const {s} = r, q = sender.p, p = s.p
  const {key,data} = steps[0]
  const live = capabilities(g,sender,channel,r).get(key)
  if (!live || live.target !== data.target || live.team !== data.team) return false
  if (key === 'enter') {
    if (!inviteInside(g,r,sender,live.target,channel)) return false
  } else if (key === 'invite') {
    g.handle(s,{op:'team',action:'invite',id:q.id})
    if (sender.invite?.owner !== p.id) return false
    g.agents.invited.set(q.id,g.now+900000)
  } else if (key === 'apply') {
    g.handle(s,{op:'team',action:'requestJoin',id:q.team})
    if (g.teams.applications.get(p.id)?.team !== q.team) return false
  } else if (key === 'heal') {
    const hp = q.hp
    g.handle(s,{op:'cast',spell:'heal',id:q.id})
    if (s.art?.id === 'heal' && s.art.target === q) plan.healing = s.art
    else if (q.hp <= hp) return false
  } else if (live.role) {
    s.teamRole = { team:p.team, key:live.role }
  } else if (live.ids) {
    const ids = live.ids.filter(id => data.ids.includes(id))
    if (!ids.length || data.event !== live.event || data.wave !== live.wave) return false
    plan.until = Math.min(g.now+45000, live.event ? g.events.data.active.arrival-10000 : Infinity)
    r.sideHunt = { caller:q.id, team:p.team, ids, type:live.type, event:live.event, wave:live.wave, until:plan.until }
    plan.hunt = r.sideHunt
  } else if (gathering.includes(key)) {
    r.companion = null
    r.restUntil = 0
    r.intent = key
    r.guided = true
    r.path = null
    r.rethink = r.planAt = g.now+45000
  } else {
    delete r.sideHunt
    delete r.mission
    r.companion = null
    if (key !== 'cancel') {
      const duration = key === 'wait' ? seconds : key === 'rest' ? 35 : key === 'meet' ? 180 : 300
      plan.until = key==='untilWave' ? live.arrival-10000 : g.now+duration*1000
      r.mission = { caller:q.id, team:p.team, guild:channel==='guild'?q.guild:undefined,
        channel, en:sender.lang==='en', kind:['rest','untilWave'].includes(key)?'wait':key, until:plan.until,
        target:live.target, place:key==='meet'?{x:q.x,z:q.z}:undefined }
      plan.mission = r.mission
    }
  }
  r.revision++
  r.next = g.now
  plan.revision = r.revision
  delete r.itinerary
  if (steps.length > 1) r.itinerary = plan
  return true
}

export function agree(g,r,sender,channel,steps,seconds,allowed) {
  if (!validSteps(steps,allowed)) return false
  return perform(g,r,{sender,channel,team:r.s.p.team,callerTeam:sender.p.team,guild:sender.p.guild,
    steps:steps.map(key=>({key,data:allowed.get(key)})),seconds,expires:g.now+900000,world:situationKey(g)})
}

export function advance(g,r) {
  const plan = r.itinerary
  if (!plan) return
  const {sender,channel,mission,hunt,until,steps} = plan
  const p = r.s.p, q = sender.p
  function stop() {
    if (mission && r.mission === mission) delete r.mission
    if (hunt && r.sideHunt === hunt) delete r.sideHunt
    delete r.itinerary
    if (r.dialogStats) r.dialogStats.result = 'changed'
  }
  if (g.now >= plan.expires || plan.revision !== r.revision || !outside(sender) || !outside(r.s) ||
      g.online.get(q.id) !== sender || p.team !== plan.team || q.team !== plan.callerTeam ||
      channel === 'guild' && (q.guild !== plan.guild || p.guild !== plan.guild) ||
      channel === 'region' && !sameRegion(sender,r.s) || concealed(g,q) || concealed(g,p) ||
      situationKey(g) !== plan.world || r.profile.retrieval || p.hp < maxima(p).hp*.45 ||
      mission && r.mission !== mission || hunt && r.sideHunt && r.sideHunt !== hunt) return stop()
  if (plan.healing) {
    if (r.s.art === plan.healing) return
    if (!plan.healing.completed) return stop()
    delete plan.healing
  }
  const key = steps[0].key
  if (key === 'meet' && dist(p,mission.place)>2.5) {
    if (g.now >= until) stop()
    return
  }
  if (hunt && r.sideHunt && g.now < until || ['wait','rest','untilWave'].includes(key) && g.now < until) return
  if (combatTime(p,g.now)) return stop()
  if (mission) delete r.mission
  if (hunt) delete r.sideHunt
  delete plan.mission
  delete plan.hunt
  steps.shift()
  if (!perform(g,r,plan)) stop()
}
