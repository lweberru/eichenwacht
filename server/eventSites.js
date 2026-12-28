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

export function battlefield(g,kind) {
  const portsOnly = kind==='pirates'
  const bases = portsOnly ? ports.slice(2) : kind==='wolves' ? farms :
    kind==='walls' ? districts[0].gateways : kind==='winter' ? [settlements[1],settlements[6]] :
    settlements.slice(1)
  for(const base of shuffle(bases)) {
    for(let i=0;i<48;i++) {
      const z=base.z+(i%2?1:-1)*(29+Math.floor(i/2))
      const p=portsOnly ? {x:east(z)-8-i%6,z} :
        offset(base,i*2.4,(kind==='walls'?7:kind==='wolves'?15:base.r+22)+Math.floor(i/4))
      const site=field(g,p)
      if(!site) continue
      if(portsOnly) site.coast = Math.max(east(p.z),east(p.z-7),east(p.z+7))
      if(kind==='walls') site.gate={x:base.x,z:base.z}
      return site
    }
  }
}

export function along(e,index,ratio=1) {
  const end=e.paths[index % e.paths.length]
  return {x:e.x+(end.x-e.x)*ratio,z:e.z+(end.z-e.z)*ratio}
}
