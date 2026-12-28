import { clearShot } from '../client/cover.js'
import { meadows } from '../client/land.js'
import { dist, localObjects, names } from '../client/world.js'
import { areas, availablePlant } from './herbSearch.js'
import { approach, halt } from './navigation.js'

const habitat = {
  nettle:['wood','orchard'], sunleaf:['steppe','orchard'], bell:['wood'], ember:['steppe'],
  moss:['bog'], lotus:['bog'], lily:['frost'], rose:['beach'], root:['orchard','frost']
}

// Travel to a remembered patch or a suitable meadow. Never look up remote nodes.
export function destination(p,id,now,allowed) {
  const nearest = list => list.filter(o => dist(p,o)>18 && allowed(o))
    .sort((a,b) => dist(p,a)/(a.rich?2:1)-dist(p,b)/(b.rich?2:1))[0]
  return nearest(areas(p,now).filter(o => id==='all' || o.id===id).map(o=>({...o,id:'patch/'+o.x+'/'+o.z}))) ||
    nearest(meadows.filter(m => !habitat[id] || habitat[id].includes(m.biome)))
}

export function visibleHerb(g,p,id,allowed) {
  return localObjects(p,8.01).filter(o => (id==='all' || o.plant===id) && availablePlant(g,p,o) &&
    dist(p,o)<=8 && allowed(o) && clearShot(g,p,o)).sort((a,b) => dist(p,a)-dist(p,b))[0]
}

export function seekHerb(g,r,id,allowed,finish) {
  const {s} = r, {p} = s
  const clue = s.herbClue
  const task = id==='all' ? 'Kräutersuche' : 'Kräutersuche · ' + names[id]
  r.task = task
  if (s.search) return
  if (!(p.searchReady>g.now) && p.sp>=5 && !p.boat) {
    halt(g,r)
    delete r.herbWalk
    return g.handle(s,{op:'skill',skill:'forage',item:id})
  }
  // Estimate a heading from the same direction and distance bands as a human.
  if (!r.herbWalk || r.herbWalk.id!==id || r.herbWalk.ready!==p.searchReady) {
    const walk = r.herbWalk = {id,ready:p.searchReady}
    if (clue?.id===id && clue.until>g.now) {
      const angle = (clue.octant ?? (r.turn || 0)%8) * Math.PI/4
      const d = clue.band == null ? 16 : clue.band + 10
      walk.point = clue.area || {x:p.x+d*Math.sin(angle),z:p.z-d*Math.cos(angle)}
    } else walk.point = destination(p,id,g.now,allowed)
  }
  const point = r.herbWalk.point
  if (!point || !allowed(point) || approach(g,r,point,3)) {
    delete r.herbWalk
    return finish()
  }
}
