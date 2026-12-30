import { bindDoors } from '../client/cells.js'
import { depthAt, floorAt, floors, sight, species } from '../client/depths.js'
import { activated, complete } from '../client/labyrinth.js'
import { clear, localObjects, markets, portals, price, dist } from '../client/world.js'
import { maxima, weapons } from '../client/progression.js'
import { approach, halt } from './navigation.js'
import { combatTime } from '../client/survival.js'
import { availableCell } from './cells.js'
import { lock } from './dungeons.js'
import { samePlane } from './instances.js'

// Use the same one-metre grid as the dungeon renderer. Search incrementally,
// with the player's actual doors and pillars. A new destination cancels the job.
function* plan(p, floor, goal, reach, doors) {
  const tiles = new Map()
  const obstacles = new Map()
  const blocks = localObjects({x:floor.x,z:0},80).filter(o=>o.r && o.type!=='cellGate')
  const index = (x,z) => (Math.floor(x)-floor.x+80)*160+Math.floor(z)+80
  for (const o of blocks) {
    for(let i=Math.floor(o.x-o.r-1);i<=o.x+o.r+1;i++)
      for(let j=Math.floor(o.z-o.r-1);j<=o.z+o.r+1;j++) {
        const k=index(i,j)
        if (!obstacles.has(k)) obstacles.set(k,[])
        obstacles.get(k).push(o)
      }
  }
  const queue = [{x:Math.floor(p.x)+0.5,z:Math.floor(p.z)+0.5}]
  tiles.set(index(p.x,p.z),true)
  for(let i=0;i<queue.length && i<25600;i++) {
    if (i && i%280===0) yield
    const here = queue[i]
    if (dist(here,goal)<=reach && sight(here,goal)) {
      const steps=[]
      for(let n=here;n.prev;n=n.prev) steps.push({x:n.x,z:n.z})
      return steps.reverse()
    }
    for (const [dx,dz] of [[1,0],[0,1],[-1,0],[0,-1]]) {
      const x=here.x+dx,z=here.z+dz,k=index(x,z)
      if (tiles.has(k)) continue
      tiles.set(k,true)
      if (!floorAt(floor,x,z,0.35)) continue
      const q = {x,z,prev:here}
      if (doors?.size) bindDoors(q,doors)
      if (!clear(q,obstacles.get(k)||[],0.35) || !sight(here,q)) continue
      queue.push(q)
    }
  }
}

// Never walk diagonally through a corner even when a waypoint is skipped.
export function walkFloor(g,r,goal,reach=2) {
  const {s}=r,{p}=s, floor=depthAt(p)
  if (dist(p,goal)<=reach && sight(p,goal)) {
    r.floorPath=null
    halt(g,r)
    return true
  }
  let path=r.floorPath
  if (!path || path.floor!==floor || dist(goal,path.goal)>2 || path.at+15000<g.now) {
    const target={x:goal.x,z:goal.z,id:goal.id}
    path=r.floorPath={goal:target,floor,at:g.now,search:plan(p,floor,target,reach,g.instances.active.get(p.instance)?.doors)}
  }
  if (path.search) {
    const next=path.search.next()
    if (!next.done) {
      halt(g,r)
      return false
    }
    path.search=null
    path.steps=next.value || []
  }
  while(path.steps.length && dist(p,path.steps[0])<0.24) path.steps.shift()
  const next=path.steps[0]
  if (!next || dist(p,next)>2 || !sight(p,next)) {
    r.floorPath=null
    return approach(g,r,goal,reach)
  }
  g.handle(s,{op:'move',dx:next.x-p.x,dz:next.z-p.z,...next,stop:0.02})
  return false
}

const entrance = portals.filter(o=>!depthAt(o) && depthAt(o.dest))
function leadsTo(floor,target) {
  for (let d=floor; d; d=d.next && floors.find(q=>q.x===d.next)) {
    if (d===target) return true
  }
  return false
}

function ready(g,q) {
  const group=weapons[q.weapon].group
  return q.automated && !q.death && !q.jail && !q.room && !q.trip && !combatTime(q,g.now) &&
    !g.agents.active.get(q.id)?.profile.retrieval && !q.boat && q.karma>=0 && g.connected(q.id) &&
    q.hp>maxima(q).hp*0.8 && q.sp>=30 && (group!=='magic' || q.mp>=25) &&
    (group!=='ranged' || q.bag.arrow>=12)
}

export function joinExpedition(g,r,party,free=true) {
  const {s}=r,{p}=s
  if (p.boat || p.karma<0 || combatTime(p,g.now)) return false
  const leader=party[0]
  const guide=party.find(q=>q!==p && (!q.automated || q===leader) && q.instance===g.instances.keyFor(p) &&
    g.connected(q.id) && !q.death && depthAt(q))
  let gate
  if (guide) {
    // The party may already have taken the first stairs.
    const dest=depthAt(guide)
    gate=entrance.find(o=>dist(o,p)<45 && leadsTo(depthAt(o.dest),dest))
  } else {
    if (!free || r.depthAt>g.now || (p.team && leader!==p) || !ready(g,p)) return false
    const searching=r.rethink>g.now && (r.intent==='locks' || r.intent==='map')
    const solo=!p.team
    if (solo && !searching) return false
    if (!solo && (party.length<2 || !party.every(q=>ready(g,q) && !q.instance && dist(p,q)<20))) return false
    const combat=Math.max(...Object.keys(weapons).map(k=>p.skills[k] || 0))
    gate=entrance.find(o=>dist(o,p)<(searching ? 135 : 30) && !r.blocked.has(o.id) &&
      combat >= (depthAt(o.dest).grade-1)*15 + (solo ? 15 : 0))
    if (gate && !p.bag.lockpick && !p.bag.ore && !(r.pickShopAt>g.now) && p.bag.gold>=price.lockpick &&
        markets.some(o=>dist(p,o)<3.5)) {
      r.pickShopAt=g.now+30000
      halt(g,r)
      g.handle(s,{op:'buy',item:'lockpick'})
      return true
    }
    if (gate && r.intent==='locks' && !p.bag.lockpick && !p.bag.ore) return false
  }
  if (!gate) return false
  r.reason='Dungeon-Expedition'
  r.task=guide ? 'Folgt dem Team in den Dungeon' : 'Unterwegs · ' + depthAt(gate.dest).name
  if (p.mount) {
    g.handle(s,{op:'ride',item:p.mount})
    return true
  }
  if (approach(g,r,gate,2.4)) {
    g.handle(s,{op:'act',key:0,id:gate.id})
    if (p.instance) {
      r.exploring=guide ? null : p.instance
      r.survey=null
      r.returning=false
      r.floorSince=g.now
      r.floorPath=null
    }
  }
  return true
}

// Only consider visible objects. Never inspect a closed cell's contents to
// decide whether to risk opening it. A short claim prevents duplicate walks.
function searchRoom(g,r,guide,here) {
  const {s}=r,{p}=s
  if (combatTime(p,g.now) || p.hp<maxima(p).hp*0.6 || (guide && dist(p,guide)>10)) return false
  let best, score=Infinity
  for (const o of localObjects(p,11)) {
    const gate=o.type==='cellGate', free=o.type==='reliquary'
    if (!gate && !free && o.type!=='cache') continue
    if (gate && here.some(q=>dist(p,q)<12 && (combatTime(q,g.now) || q.hp<maxima(q).hp*0.5))) continue
    if (!free && !p.bag.lockpick && !p.bag.ore) continue
    const d=dist(p,o)
    if (d>10 || (guide && dist(o,guide)>(gate ? 5 : 10)) || r.blocked.has(o.id) ||
        g.instances.isSpent(p,o) || !availableCell(p,o) || !sight(p,o) || lock(g,p,o)) continue
    if (here.some(q=> {
      const job=g.online.get(q.id)?.chestJob
      return job?.id===o.id && job.until>g.now
    })) continue
    const value=d+(gate ? 12 : free ? -10 : 0)
    if (value<score) { best=o; score=value }
  }
  if (!best) return false
  if (s.chestJob?.id!==best.id || s.chestJob.until<=g.now)
    s.chestJob={id:best.id,start:g.now}
  const job=s.chestJob
  job.until=g.now+900
  const gate=best.type==='cellGate'
  r.task=gate ? 'Untersucht ein Zellentor' : 'Birgt einen Schatz'
  if (g.now-job.start>9000) {
    r.blocked.set(best.id,g.now+30000)
    delete s.chestJob
    r.floorPath=null
    return false
  }
  if (!walkFloor(g,r,best,2.2)) return true
  // Give a nearby human first choice and avoid springing ambushes in passing.
  if (guide && !guide.automated && g.now-job.start<(gate ? 2100 : 900)) return true
  if (best.type!=='reliquary' && !p.bag.lockpick) {
    r.task='Fertigt Dietriche für die Expedition'
    g.handle(s,{op:'craft',item:'lockpick'})
  } else {
    g.handle(s,{op:'act',key:0,id:best.id})
    if (!g.instances.isSpent(p,best)) r.blocked.set(best.id,g.now+30000)
    delete s.chestJob
  }
  return true
}

export function expedition(g,r,floor,party,foes,fight) {
  const {s}=r,{p}=s
  const live=party.filter(q=>q!==p && g.connected(q.id) && !q.death && q.instance===p.instance)
  const here=live.filter(q=>samePlane(p,q))
  const leader=party[0]
  const guide=live.find(q=>!q.automated && q===leader) || live.find(q=>!q.automated) || live.find(q=>q===leader)
  const gates=portals.filter(o=>depthAt(o)===floor)
  const up=gates.find(o=>!o.down), down=gates.find(o=>o.down)
  const interact = (o,label) => {
    r.task=label
    if (!o) return halt(g,r)
    if (walkFloor(g,r,o,2.4)) {
      g.handle(s,{op:'act',key:0,id:o.id})
      if (depthAt(p)!==floor) {
        r.floorSince=g.now
        r.floorPath=null
        delete s.chestJob
      }
      if (!depthAt(p)) {
        r.depthAt=g.now+300000
        r.returning=r.exploring=null
      }
    }
  }
  const missingSeal=()=>localObjects({x:floor.x,z:0},80).find(o=>o.type==='seal' && !activated(p,floor.x,o.index))
  const guard=foes.find(m=>m.cellGuard && dist(p,m)<9)
  if (guard && !r.returning) return fight(guard)
  if (guide && (!r.returning || !guide.automated)) {
    if (down && leadsTo(depthAt(down.dest),depthAt(guide))) {
      if (complete(p,floor)) return interact(down,'Folgt dem Team zur nächsten Ebene')
      return interact(missingSeal(),'Holt ein fehlendes Siegel nach')
    }
    if (!samePlane(p,guide)) return interact(up,'Folgt dem Team nach oben')
    r.task='Begleitet das Team im Dungeon'
    const seal = localObjects(p,7).find(o=>o.type==='seal' && !activated(p,floor.x,o.index) &&
      dist(p,o)<=6 && sight(p,o) && dist(guide,o)<5)
    if (seal) return interact(seal,'Hilft beim Siegel')
    if (searchRoom(g,r,guide,here)) return
    if (dist(p,guide)>4 || !sight(p,guide)) return walkFloor(g,r,guide,2.5)
    return halt(g,r)
  }
  const solo=!p.team && p.instance==='solo:'+p.id
  if (p.instance && r.exploring===p.instance && (solo || leader===p && party.length>1 && party.every(q=>q.automated)) && !r.returning) {
    r.floorSince ??= g.now
    if (!solo && !here.length && g.now-r.floorSince<20000) {
      r.task='Wartet am Eingang'
      return halt(g,r)
    }
    if ((solo || here.length) && g.now-r.floorSince<360000 && p.hp>maxima(p).hp*0.35) {
      const boss=foes.find(m=>species[m.type]?.dungeonBoss || m.type==='warden')
      if (boss && dist(p,boss)<18) return fight(boss)
      // A self-directed expedition can use the same timed clue as a human.
      // Keep it to one survey per floor and never take a human team on a detour.
      if (r.survey!==floor && (r.intent==='map' || r.intent==='locks') && !combatTime(p,g.now)) {
        r.survey=floor
        r.task='Vermisst die Ebene'
        g.handle(s,{op:'skill',skill:'map'})
        return
      }
      if (searchRoom(g,r,null,here)) return
      if (r.survey===floor && s.trail?.cache && g.trail(s) && (p.bag.lockpick || p.bag.ore) &&
          !r.blocked.has(s.trail.id) && dist(p,s.trail)>3) {
        r.task='Folgt einer Schatzspur'
        return walkFloor(g,r,s.trail,2.4)
      }
      const seal=missingSeal()
      if (seal) return interact(seal,'Auf dem Weg zum Siegel')
      if (down && !solo && here.every(q=>complete(q,floor))) return interact(down,'Steigt tiefer hinab')
      const vault=localObjects({x:floor.x,z:0},80).find(o=>o.vault)
      if (vault && !g.instances.isSpent(p,vault) && dist(p,vault)>3)
        return interact(vault,'Erkundet die Schatzkammer')
    }
  }
  r.returning=true
  return interact(up,'Verlässt den Dungeon')
}
