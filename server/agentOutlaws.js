import { dist } from '../client/world.js'
import { sight } from '../client/depths.js'
import { road } from '../client/land.js'
import { maxima } from '../client/progression.js'
import { relationship } from './agentBonds.js'

export function outlaw(a,p) {
  if (a.ethic!=='evil') return p.karma<0 ? 'Reumütig' : null
  const t=a.traits
  if (p.karma<0 && t.helpful>=4 && t.greed<=2) return 'Reumütig'
  if (t.grudge>=4) return 'Rivalenjäger'
  if (t.social>=4) return 'Bandit'
  if (t.social===1) return 'Einzelgänger'
  if (t.greed>=4 || t.risk<=2) return 'Opportunist'
  return 'Wegelagerer'
}

export function quarry(g,r,combatant) {
  const {p}=r.s, a=r.profile
  const role=outlaw(a,p)
  if (!role || role==='Reumütig') return
  let best,top=-Infinity
  for (const q of g.players) {
    if (q===p || q.aiGrace>g.now || q.aiAmbush>g.now || dist(q,p)>=10 || !combatant(q)) continue
    const known=relationship(a,q.id,g.now)
    if (known?.value>0) continue
    const hp=q.hp/maxima(q).hp
    const score = -dist(p,q) + (role==='Rivalenjäger' ? (known?.rivalry||0)*6 :
      role==='Opportunist' ? (1-hp)*15 :
      role==='Wegelagerer' ? (road(q.x,q.z)<0?8:0) :
      role==='Einzelgänger' ? (!q.team?8:0) : (p.team && q.team?5:0))
    if (score>top) {best=q;top=score}
  }
  return best
}

// Good companions only defend against an observed active AI attack. No
// retaliation against human players on hearsay or because of karma alone.
export function protectFriend(g,r,party,combatant) {
  if (r.profile.ethic!=='good' || !g.rules.pvp || party.length<2) return
  const p=r.s.p
  for (const ally of party) {
    if (ally===p || ally.automated || ally.death || dist(p,ally)>12 || !sight(p,ally)) continue
    const target=g.online.get(ally.id)
    if (!target || target.away || !(target.underAttackUntil>g.now)) continue
    for (const {s} of g.agents.active.values()) {
      if (s.attacks?.get(target)>g.now && s.p.karma < 0 && combatant(s.p) && !(s.p.aiGrace>g.now)) return s.p
    }
  }
}
