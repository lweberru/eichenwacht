import { farms } from '../client/farms.js'
import { east } from '../client/land.js'
import { ports, settlements } from '../client/provinces.js'
import { clear, nearby, safe, dist } from '../client/world.js'
import { districts } from '../client/townPlans.js'

const offset = (p,a,r) => ({x:p.x+Math.sin(a)*r,z:p.z+Math.cos(a)*r})
const shuffle = list => {
  const arr = [...list]
  for(let i=arr.length-1;i>0;i--){
    const j = Math.floor(Math.random()*(i+1))
    ;[arr[i],arr[j]]=[arr[j],arr[i]]
  }
  return arr
}

// Every spawn has a walkable path to the common defence area. Store only endpoints.
function field(g,p) {
  const obstacles = nearby(p,g.db.homes,17)
  const open = q => !safe(q) && clear(q,obstacles,0.54)
  if (!open(p)) return
  const paths = []
  for(let i=0;i<32 && paths.length<10;i++) {
    const a = i * 2.4
    const end = offset(p,a,12)
    if (paths.some(q=>dist(q,end)<3.2)) continue
    let r = 0.5
    while (r <= 12 && open(offset(p,a,r))) r += 0.5
    if (r > 12) paths.push(end)
  }
  if (paths.length >= 7) return { x:p.x, z:p.z, paths }
}

// Local axes follow the gate, with positive depth pointing out of Lichtfurt.
// Reserve ten straight lanes (including reinforcements) once per siege.
export function siegeFront(g,gate) {
  if(gate.width<7) return
  const side=Math.sign(gate.horizontal?gate.z:gate.x)
  const a=gate.horizontal ? (side>0?0:Math.PI) : side*Math.PI/2
  // The protected market extends past the north arch.
  const apron=gate.horizontal && side<0 ? 5.3 : 2.85
  const point=(x,z)=>offset(offset(gate,a,z+apron),a+Math.PI/2,x)
  const centre=point(0,0), obstacles=nearby(centre,g.db.homes,52)
  const free=p=>!safe(p) && clear(p,obstacles,.58)
  const watches=[point(-1.35,.4),point(1.35,.4)]
  if(!free(centre) || !watches.every(free)) return
  // Leave the central road open. Do not build through trees, portals or abutments.
  for(const s of [-1,1]) for(let i=0;i<=9;i++){
    if(!clear(point(s*(2.15+i*.3),-i*.11),obstacles,.32)) return
  }
  const paths=[],posts=[]
  // Shield bearers, archers, shaman, ram, warlord, then three reserve archers.
  for(const [x,z,depth] of [[-1.1,1.3,31],[1.1,1.3,32],[-1.85,7,36],[1.85,7,37],
      [0,10,40],[0,1.85,37],[0,3.8,38],[-1,8,40],[1,8,40],[0,6,41]]) {
    const post=point(x,z)
    if(!free(post)) return
    let found=false
    search: for(const shift of [0,-3,3,-6,5]) for(let i=0;i<=24;i++) {
      const across=(x||1)*2.1+(i%2?-1:1)*Math.ceil(i/2)*1.5
      if(Math.abs(across)>20 || depth+shift<30 || depth+shift>44) continue
      const end=point(across,depth+shift)
      if(paths.some(p=>dist(p,end)<2.15)) continue
      const steps=Math.ceil(dist(post,end)/.35)
      let j=1
      for(;j<=steps;j++) {
        const f=j/steps
        if(!free({x:post.x+(end.x-post.x)*f,z:post.z+(end.z-post.z)*f})) break
      }
      if(j<=steps) continue
      paths.push(end)
      posts.push(post)
      found=true
      break search
    }
    if(!found) return
  }
  return {...centre,gate:{x:gate.x,z:gate.z,width:gate.width},watches,paths,posts}
}

export function battlefield(g,kind) {
  if(kind==='walls') {
    for(const gate of shuffle(districts[0].gateways)) {
      const front=siegeFront(g,gate)
      if(front) return front
    }
    return
  }
  const portsOnly = kind==='pirates'
  const bases = portsOnly ? ports.slice(2) : kind==='wolves' ? farms :
    kind==='winter' ? [settlements[1],settlements[6]] :
    settlements.slice(1)
  for(const base of shuffle(bases)) {
    for(let i=0;i<48;i++) {
      const z=base.z+(i%2?1:-1)*(29+Math.floor(i/2))
      const p=portsOnly ? {x:east(z)-8-i%6,z} :
        offset(base,i*2.4,(kind==='wolves'?15:base.r+22)+Math.floor(i/4))
      const site=field(g,p)
      if(!site) continue
      if(portsOnly) site.coast = Math.max(east(p.z),east(p.z-7),east(p.z+7))
      return site
    }
  }
}

export function along(e,index,ratio=1) {
  const end=e.paths[index % e.paths.length]
  return {x:e.x+(end.x-e.x)*ratio,z:e.z+(end.z-e.z)*ratio}
}
