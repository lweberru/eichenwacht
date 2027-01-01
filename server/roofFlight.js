import { inflateRawSync } from 'node:zlib'
import { roofs } from './roofData.js'
import { altitude } from '../client/relief.js'
import { wet } from '../client/land.js'
import { overlaps } from '../client/townPlans.js'
import { nearby } from '../client/world.js'
import { maxFlight } from '../client/flight.js'

// The server needs no scene graph. The baker has already applied the actual
// facade, orientation and scale. Player houses face +Z at all three sizes.
const profiles = new Map(Object.entries(roofs).map(([id,[x,z,w,data]]) => {
  const grid = inflateRawSync(Buffer.from(data,'base64'))
  return [id,{x,z,w,h:grid.length/w,grid}]
}))
const profileFor = o => profiles.get(o.type === 'house' ? 'home'+(o.size || 0) : o.id)

// Sample the rider's immediate footprint, not the tallest feature on the lot.
function surface(profile, x, z) {
  const {x:x0,z:z0,w,h,grid} = profile
  const i = Math.floor(x*4)-x0, j = Math.floor(z*4)-z0
  let top = 0
  for (let v=Math.max(0,j-1); v<=Math.min(h-1,j+1); v++)
    for (let u=Math.max(0,i-1); u<=Math.min(w-1,i+1); u++)
      top = Math.max(top,grid[v*w+u])
  return top/10
}

function groundObject(o) {
  if (o.type === 'tree') return [6*o.s+1,'tree']
  if (o.type === 'rock') return [1.16*o.s+.8,'rock']
  if (o.type === 'wall') return [3*o.s+1,'wall']
  if (o.barrier || o.type === 'fence') return [o.cover ? o.cover+1 : 3.5,'wall']
  return [3.5,'object']
}

// 'below' alone determines whether a descent is blocked. Looking ahead
// allows the dragon to climb in time without treating a remote roof as local.
export function flightClearance(p, homes, dx=0, dz=0) {
  const ahead = dx || dz ? 16 : 0
  let floor = wet(p) ? 2 : 0, obstacle = floor ? 'water' : undefined
  let below = floor, under = obstacle
  const base = altitude(p)
  for (const o of nearby(p, homes, ahead+2)) {
    if (Math.abs(o.x-p.x)>ahead+10 || Math.abs(o.z-p.z)>ahead+10) continue
    const roof = profileFor(o)
    const [top,kind] = roof ? [maxFlight,'roof'] : groundObject(o)
    const offset = roof ? altitude(o)-base : 0
    for (let d=0; d<=ahead; d+=.5) {
      if (d && top-d <= floor) break
      const x=p.x+d*dx, z=p.z+d*dz
      let height
      if (roof) {
        const y = surface(roof,x-o.x,z-o.z)
        if (!y) continue
        height = Math.min(maxFlight, y+offset+.25)
      } else {
        // Only the trunk counts. Leaves are passable.
        if (!overlaps(o,x,z,.8)) continue
        height = top
      }
      if (!d && height>below) { below=height; under=kind }
      if (height-d>floor) { floor=height-d; obstacle=kind }
      if (!roof) break
    }
  }
  return { floor, obstacle, below, under }
}
