import { maxima, weapons, rank } from '../client/progression.js'
import { dist, spells, clear, nearby } from '../client/world.js'
import { sight, species } from '../client/depths.js'
import { remaining, taunt } from '../client/combat.js'
import { activeEnchants, spellMana } from '../client/enchanting.js'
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
    const score = (!melee(q) ? 4 : 0) + (fraction(q) < 0.45 ? 6 : 0) +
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
    q.book.includes('heal') && rank(q,'magic') >= spells.heal.level &&
    q.mp >= spellMana(spells.heal, activeEnchants(q)) &&
    Object.entries(spells.heal.cost).every(([k,n]) => q.bag[k] >= n) &&
    (q === patient || teamTarget(g,q,patient,10))
}

export function fieldSupport(g,r,party,m) {
  const {s} = r, {p} = s
  if (!g.martial || party.length < 2 || m.elite === 'boss' || !species[m.type]?.dmg ||
      !party.some(q => q.id === m.target) || p.mount || p.boat || p.silencedUntil > g.now) return false
  if (p.weapon === 'magic') {
    const patient = party.filter(q => (q === p || teamTarget(g,p,q,10)) &&
      !invisible(q,g.now) && fraction(q) < Math.min(0.78,r.style.heal)).sort((a,b)=>fraction(a)-fraction(b))[0]
    if (patient && party.find(q => medic(g,q,patient)) === p && !remaining(p,'heal',g.now)) {
      halt(g,r)
      const before = patient.hp
      g.handle(s,{op:'cast',spell:'heal',id:patient.id})
      if (patient.hp > before) {
        r.task = 'Kampf · Versorgt Verwundete'
        return true
      }
    }
  }
  if (melee(p) && fraction(p) > 0.55 && p.sp >= taunt.cost && dist(p,m) <= taunt.radius &&
      !(m.tauntReady > g.now) && !remaining(p,taunt.key,g.now) &&
      party.some(q=>q.id===m.target && !melee(q) && teamTarget(g,p,q,14))) {
    g.handle(s,{op:'skill',skill:'tactics'})
    if (s.next > g.now) {
      r.task = 'Kampf · Schützt die hintere Reihe'
      return true
    }
  }
  return false
}

// A short step toward cover, followed by a pause so that attacks still land.
export function fallBack(g,r,party,m) {
  const {s} = r, {p} = s
  if (party.length < 2 || !species[m.type]?.dmg || m.elite === 'boss' ||
      p.rootUntil > g.now || p.mount || p.boat || r.hazards?.length || r.withdrawAt > g.now ||
      dist(p,m) > 3.5 || m.target !== p.id) return false
  const wounded = fraction(p) < r.style.drink - 0.1
  if (melee(p) && !wounded) return false
  const guard = party.find(q=>teamTarget(g,p,q,10) && melee(q) && fraction(q)>0.55)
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
