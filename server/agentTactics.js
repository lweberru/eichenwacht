import { singleReach } from '../client/arcana.js'
import { supportProblem } from './combat.js'
import { specialist, teamRole, mayTank, canHeal } from './teamRoles.js'
import { maxima, weapons } from '../client/progression.js'
import { clearShot } from '../client/cover.js'
import { bossMedic } from './agentMartial.js'
import { dist, clear, nearby, safe } from '../client/world.js'
import { sight, species } from '../client/depths.js'
import { remaining, taunt } from '../client/combat.js'
import { teamTarget } from './warrior.js'
import { invisible } from './karma.js'
import { halt } from './navigation.js'

const fraction = p => p.hp / maxima(p).hp
const melee = p => weapons[p.weapon]?.group === 'melee'

// Only monsters already seen by this character and attacking a nearby ally.
// A threat to the rear line or a wounded ally beats finishing a soft target.
export function partyThreat(g,p,party,foes,reachable,fallback) {
  if (party.length < 2 || !foes.length || (fallback && !foes.includes(fallback))) return fallback
  let best = fallback, top = -Infinity
  for (const m of foes) {
    if (!m.target || !species[m.type]?.dmg || dist(p,m) >= 18 || !reachable(m)) continue
    const q = party.find(x => x.id === m.target)
    if (!q || !(q === p || teamTarget(g,p,q,22))) continue
    const holding = m.elite && q === p && melee(p) && mayTank(g,p,party,m)
    const score = (holding ? 3 : 0) + (!melee(q) ? 4 : 0) + (fraction(q) < 0.45 ? 6 : 0) +
      (m.hp < m.max * 0.3 ? 2 : 0) - m.hp / (m.max || m.hp) - dist(q,m) / 100
    if (score > top) {
      best = m
      top = score
    }
  }
  return best
}

function medic(g,q,patient) {
  const healer = g.online.get(q.id)
  return q.automated && healer && !healer.away && !healer.match && !healer.art && !q.mount && !q.boat &&
    q.weapon === 'magic' && q.hp > 0 && !q.death && !q.jail && !q.trip && !q.room &&
    !(q.stunnedUntil > g.now || q.silencedUntil > g.now) &&
    teamRole(g,q) !== 'damage' && canHeal(q) &&
    !supportProblem(g,q,patient)
}

function fieldMedic(g,party,patient) {
  const lead = specialist(g,party,'heal',patient,singleReach)
  return lead && medic(g,lead,patient) ? lead : party.find(q => medic(g,q,patient))
}

export function fieldSupport(g,r,party,m) {
  const {s} = r, {p} = s
  if (!g.martial || party.length < 2 || m.elite === 'boss' || !species[m.type]?.dmg ||
      !party.some(q => q.id === m.target) || p.mount || p.boat || p.silencedUntil > g.now) return false
  if (p.weapon === 'magic') {
    const solidarity = Math.max(0, g.experience?.read(m).solidarity || 0)
    const threshold = teamRole(g,p) === 'heal' ? 0.8 : Math.min(0.78,r.style.heal)
    const patient = party.filter(q => !supportProblem(g,p,q) && fraction(q) < threshold + (q === p ? 0 : 0.08 * solidarity)).sort((a,b)=>fraction(a)-fraction(b))[0]
    if (patient && fieldMedic(g,party,patient) === p && !remaining(p,'heal',g.now)) {
      halt(g,r)
      const before = patient.hp
      g.handle(s,{op:'cast',spell:'heal',id:patient.id})
      if (patient.hp > before || (s.art?.id === 'heal' && s.art.target === patient)) {
        r.task = 'Kampf · Versorgt Verwundete'
        return true
      }
    }
  }
  if (melee(p) && mayTank(g,p,party,m) && fraction(p) > 0.55 && p.sp >= taunt.cost && dist(p,m) <= taunt.radius &&
      !(m.tauntReady > g.now) && !remaining(p,taunt.key,g.now) &&
      party.some(q=>q.id===m.target && (!melee(q) || teamRole(g,p) === 'tank') && teamTarget(g,p,q,14))) {
    g.handle(s,{op:'skill',skill:'tactics'})
    if (s.next > g.now) {
      r.task = 'Kampf · Schützt die hintere Reihe'
      return true
    }
  }
  return false
}

// Anchor the line on the ally who actually holds the monster. Keep the
// formation loose so small movements of the tank do not interrupt attacks.
export function takePosition(g, r, party, m, foes = []) {
  const {s} = r, {p} = s
  if (party.length < 2 || melee(p) || p.mount || p.boat || p.rootUntil > g.now ||
      s.pendingCast || r.hazards?.length || !species[m.type]?.dmg || m.target === p.id) return false
  // Do not reorganise the line around each small add being shot.
  const target = m
  if (!m.elite) m = foes.find(o => o.elite && o.target === m.target && dist(p,o) < 18) || m
  const tank = party.find(q => q.id === m.target)
  if (!tank || !melee(tank) || !teamTarget(g,p,tank,18) || invisible(tank,g.now)) return false
  const d = dist(tank,m)
  if (d < 0.3 || d > 3.5 || !clearShot(g,tank,m)) return false
  const dx = (tank.x-m.x)/d, dz = (tank.z-m.z)/d
  const healer = m.elite === 'boss' ? bossMedic(g,m,party) : fieldMedic(g,party,tank)
  const line = party.filter(q => q !== healer && !melee(q) && (q === p || teamTarget(g,p,q,18)))
  const slot = line.indexOf(p)
  const back = p === healer ? 7 : 5
  const side = p === healer ? 0.85 : (slot%2 ? 1 : -1) * (2.6 + 1.7*Math.floor(slot/2))
  const to = { x:tank.x+dx*back+dz*side, z:tank.z+dz*back-dx*side }
  if (dist(p,to) < 1.2 || !clearShot(g,to,target) || (p === healer && !clearShot(g,to,tank))) return false
  // Skirt the enemy on the nearer flank if coming from the wrong side.
  const behind = (p.x-tank.x)*dx+(p.z-tank.z)*dz
  const lateral = (p.x-tank.x)*dz-(p.z-tank.z)*dx
  const flank = Math.sign(lateral || side)*3.5
  const goal = behind < -0.5
    ? { x:tank.x+dz*flank+dx, z:tank.z-dx*flank+dz }
    : to
  if (behind < -d && Math.abs(lateral) < 3) {
    goal.x = p.x + dz*(flank-lateral)
    goal.z = p.z - dx*(flank-lateral)
  }
  const length = dist(goal,p)
  const blocks = nearby(p,g.db.homes,length+2)
  const steps = Math.ceil(length/0.4)
  for (let i=1;i<=steps;i++) {
    const q = {x:p.x+(goal.x-p.x)*i/steps,z:p.z+(goal.z-p.z)*i/steps}
    if (!clear(q,blocks) || !sight(p,q) || safe(q) || dist(q,m)<Math.min(1.5,dist(p,m))) return false
  }
  r.path = r.via = r.check = null
  r.task = p === healer ? 'Kampf · Hält Heilreichweite' : 'Kampf · Sichert die hintere Reihe'
  g.handle(s,{op:'move',facing:Math.atan2(m.x-p.x,m.z-p.z),dx:goal.x-p.x,dz:goal.z-p.z,...goal,stop:0.35})
  return true
}

// A short step toward cover, followed by a pause so that attacks still land.
export function fallBack(g,r,party,m) {
  const {s} = r, {p} = s
  if (party.length < 2 || !species[m.type]?.dmg || m.elite === 'boss' ||
      p.rootUntil > g.now || p.mount || p.boat || r.hazards?.length || r.withdrawAt > g.now ||
      dist(p,m) > 3.5 || m.target !== p.id) return false
  const caution = g.experience?.read(m).caution || 0
  const wounded = fraction(p) < r.style.drink - 0.1 + 0.12 * caution
  if (melee(p) && !wounded) return false
  const guard = party.find(q=>teamTarget(g,p,q,10) && melee(q) && fraction(q)>0.55 && mayTank(g,q,party,m))
  if (!guard) return false
  const d = Math.max(0.1,dist(guard,m))
  const x = guard.x + (guard.x-m.x)*2.5/d, z = guard.z + (guard.z-m.z)*2.5/d
  if (Math.hypot(x-m.x,z-m.z) < dist(p,m)+1 || Math.hypot(x-p.x,z-p.z)>7) return false
  const blocks = nearby(p,g.db.homes,9)
  for(let i=1;i<=16;i++) {
    const q = {x:p.x+(x-p.x)*i/16,z:p.z+(z-p.z)*i/16}
    if (!clear(q,blocks) || !sight(p,q) || dist(q,m)<Math.min(1,dist(p,m))) return false
  }
  r.withdrawAt = g.now + 6000
  r.task = 'Kampf · Geht hinter der Front in Deckung'
  r.path = null
  g.handle(s,{op:'move',facing:Math.atan2(m.x-p.x,m.z-p.z),dx:x-p.x,dz:z-p.z,x,z,stop:0.45})
  return true
}
