import { bindDoors } from '../client/cells.js'
import { depthAt, floorAt, sight, species } from '../client/depths.js'
import { activated, complete } from '../client/labyrinth.js'
import { clear, localObjects, portals, dist } from '../client/world.js'
import { maxima, weapons } from '../client/progression.js'
import { approach, halt } from './navigation.js'
import { combatTime } from '../client/survival.js'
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
    const target={x:goal.x,z:goal.z}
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
export function joinExpedition(g,r,party) {
  const {s}=r,{p}=s
  if (!p.team || p.mount || p.boat || p.karma<0 || r.depthAt>g.now || combatTime(p,g.now)) return false
  const leader=party[0]
  if (!leader || !g.connected(leader.id) || leader.death) return false
  let gate
  if (leader!==p && leader.instance===g.instances.keyFor(p)) {
    gate=entrance.find(o=>dist(o,p)<24 && depthAt(o.dest)===depthAt(leader))
  } else if (leader===p && party.length>=2 && party.every(q=>q.automated && !q.death &&
    !q.jail && !q.room && !q.trip && !combatTime(q,g.now) && !g.agents.active.get(q.id)?.profile.retrieval && !q.boat && !q.mount && q.karma>=0 && g.connected(q.id) &&
    dist(p,q)<12 && q.hp>maxima(q).hp*0.8 && q.sp>=30 &&
    (weapons[q.weapon].group!=='magic' || q.mp>=25) && (weapons[q.weapon].group!=='ranged'||q.bag.arrow>=12))) {
    gate=entrance.find(o=>dist(o,p)<14)
  }
  if (!gate) return false
  r.task='Betritt mit dem Team den Dungeon'
  if (approach(g,r,gate,2.4)) {
    g.handle(s,{op:'act',key:0,id:gate.id})
    if (p.instance) {
      r.tripTeam=p.team
      r.returning=false
      r.floorSince=g.now
    }
  }
  return true
}

export function expedition(g,r,floor,party,foes,fight) {
  const {s}=r,{p}=s
  const here=party.filter(q=>q!==p && g.connected(q.id) && !q.death && samePlane(p,q))
  const human=here.find(q=>!q.automated)
  const leader=party[0]
  const gates=portals.filter(o=>depthAt(o)===floor)
  const up=gates.find(o=>!o.down), down=gates.find(o=>o.down)
  const interact = (o,label) => {
    r.task=label
    if (!o) return halt(g,r)
    if (walkFloor(g,r,o,2.4)) {
      g.handle(s,{op:'act',key:0,id:o.id})
      if (!depthAt(p)) {
        r.depthAt=g.now+300000
        r.returning=r.tripTeam=null
      }
    }
  }
  const next=leader && leader!==p && leader.instance===p.instance && g.connected(leader.id) && !leader.death &&
    down && depthAt(leader)===depthAt(down.dest)
  if (next && !r.returning) {
    if (complete(p,floor)) return interact(down,'Folgt dem Team zur nächsten Ebene')
    const seal = localObjects({x:floor.x,z:0},80).find(o=>o.type==='seal' && !activated(p,floor.x,o.index))
    return interact(seal,'Holt ein fehlendes Siegel nach')
  }
  const guide=human || (here.includes(leader) && leader)
  if (guide) {
    r.task='Begleitet das Team im Dungeon'
    const seal = localObjects(p,7).find(o=>o.type==='seal' && !activated(p,floor.x,o.index) &&
      dist(p,o)<=6 && sight(p,o) && dist(guide,o)<5)
    if (seal) return interact(seal,'Hilft beim Siegel')
    if (dist(p,guide)>4) return walkFloor(g,r,guide,2.5)
    return halt(g,r)
  }
  if (leader===p && r.tripTeam===p.team && party.length>1 && party.every(q=>q.automated) && !r.returning) {
    r.floorSince ??= g.now
    if (!here.length && g.now-r.floorSince<20000) {
      r.task='Wartet am Eingang'
      return halt(g,r)
    }
    if (here.length && g.now-r.floorSince < 360000 && p.hp>maxima(p).hp*0.35) {
      const boss=foes.find(m=>species[m.type]?.dungeonBoss || m.type==='warden')
      if (boss && dist(p,boss) < 18) return fight(boss)
      const sites=localObjects({x:floor.x,z:0},80)
      const seal=sites.find(o=>o.type==='seal' && !activated(p,floor.x,o.index))
      if (seal) return interact(seal,'Auf dem Weg zum Siegel')
      if (down && here.every(q=>complete(q,floor))) {
        interact(down,'Steigt tiefer hinab')
        if (depthAt(p)!==floor) r.floorSince=g.now
        return
      }
      const vault=sites.find(o=>o.vault)
      if (vault && dist(p,vault)>3) return interact(vault,'Erkundet die Schatzkammer')
    }
    r.returning=true
  }
  r.floorSince=undefined
  return interact(up,'Verlässt den Dungeon')
}
