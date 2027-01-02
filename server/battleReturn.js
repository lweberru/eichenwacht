import { clear, nearby, dist, safe } from '../client/world.js'
import { bank } from '../client/land.js'
import { ground } from '../client/relief.js'
import { huntingGrounds, retreatRadius } from '../client/huntingGrounds.js'
import { depthAt, species } from '../client/depths.js'
import { quakeRadius } from './worldboss.js'

export function battleAtDeath(g,p,killer) {
  if (!killer?.id || g.arena || p.instance || p.room || depthAt(p)) return
  const readyAt = g.now + 8000
  if (killer === g.hunts.boss && killer.hp > 0 && killer.until > g.now &&
      dist(p,killer.base) <= 64)
    return { kind:'boss', id:killer.id, readyAt }
  const event = g.events.data.active
  if (event && event.expires > g.now && killer.eventId === event.id && event.members.includes(killer))
    return { kind:'event', id:event.id, readyAt }
}

// A death belongs to one appearance, even across a disconnect or a wave change.
export function activeBattle(g,d) {
  const b = d?.battle
  if (!b?.id || d.instance || g.arena) return
  if (b.kind === 'boss') {
    const m = g.hunts.boss
    if (m?.id === b.id && m.hp > 0 && m.until > g.now) return m
  } else if (b.kind === 'event') {
    const e = g.events.data.active
    if (e?.id === b.id && e.expires > g.now) return e
  }
}

// Only run the spatial search on a confirmed request, never on a snapshot.
export function battleReturn(g,d) {
  const encounter = activeBattle(g,d)
  if (!encounter || !(g.now >= d.battle.readyAt)) return
  const boss = d.battle.kind === 'boss'
  const center = boss ? encounter.base : d
  const site = boss && huntingGrounds.find(q => dist(q,center) < .1)
  const players = g.players
  const wave = g.hunts.quakes?.wave
  const hazards = [...g.hazards.zones, ...g.fields.active.map(f => f.area),
    ...Object.values(g.elements.blazes)]
  if (wave) hazards.push(wave)
  const mobs = g.mobs.filter(m => m.hp > 0 && dist(m,center) < 90 &&
    (m.elite || m.eventId || species[m.type]?.dmg))
  const candidates = []
  // Prefer one of the six cleared paths. Other angles cover older encounters
  // and a crowded rim. Event returns are local to the death, even for convoys.
  for (const r of boss ? [retreatRadius,36,40] : [28,34,40]) {
    for (let i=0; i<36; i++) {
      const a = (site?.angle || 0) + i * Math.PI / 18
      const q = { x:center.x+r*Math.cos(a), z:center.z+r*Math.sin(a) }
      candidates.push({...q, score:dist(d,q) + (site && i%6 ? 100 : 0)})
    }
  }
  for (const q of candidates.sort((a,b) => a.score-b.score)) {
    if (players.some(p => dist(p,q) < 2) ||
        mobs.some(m => dist(m,q) < (m.elite === 'boss' ? quakeRadius+4 : m.eventId ? 24 : 16)) ||
        hazards.some(h => dist(h,q) < (h.r || 4)+2) ||
        safe(q) || depthAt(q) || bank(q.x,q.z) < 2 ||
        !clear(q,nearby(q,g.db.homes),1.25) ||
        Math.hypot(ground(q.x+1,q.z)-ground(q.x,q.z),ground(q.x,q.z+1)-ground(q.x,q.z)) > .42) continue
    return {x:q.x,z:q.z,name:boss ? 'Weltboss' : 'Weltereignis'}
  }
  // Don't charge for a different destination or allow repeated expensive scans.
  d.battle.readyAt = g.now + 3000
  d.battle.blocked = true
}
