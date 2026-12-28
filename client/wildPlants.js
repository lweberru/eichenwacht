import * as T from './vendor/three.module.min.js'
import { random, localObjects } from './world.js'
import { outside, road, bridge, coast, bank, biome, woodAt, meadows, piers } from './land.js'
import { ground } from './relief.js'
import { pavingAt } from './streets.js'
import { atMillRace } from './millRace.js'
import { brookAt } from './springs.js'
import { farms, onFarm } from './farms.js'
import { plantGeometry, plantMaterial } from './undergrowth.js'

const side = 14
// One candidate per cell with a margin on every edge, independent of graphics quality.
export function wildPlant(i,j) {
  const rand = random(0x9e3779b9 ^ Math.imul(i,73856093) ^ Math.imul(j,19349663))
  const x = (i+0.22+0.56*rand())*side, z = (j+0.22+0.56*rand())*side, pos={x,z}
  if (outside(pos,2)) return
  const region = biome(x,z)
  const shore = z>154 && coast(x,z)<25 && region!=='bog'
  const open = (region==='orchard' || region==='wood') && !woodAt(pos,3)
  const meadow = open && meadows.some(m=>Math.hypot(m.x-x,m.z-z)<m.r)
  const kind = shore ? 'palm' : region==='steppe' ? 'column' : open ? 'hazel' : null
  if (!kind || rand() > (shore ? 0.9 : meadow ? 0.58 : open ? 0.24 : 0.38)) return
  if (bank(x,z)<1.9 || road(x,z)<1.7 || bridge(pos) || pavingAt(x,z,1.8) ||
      brookAt(x,z,true) || atMillRace(x,z) || farms.some(f=>onFarm(pos,f,2)) ||
      piers.some(o=>Math.abs(z-o.z)<4 && Math.abs(x-o.x)<11)) return
  if (localObjects(pos,12).some(o=>Math.hypot(o.x-x,o.z-z)<(o.r || 0)+(o.type==='tree'?4:2.4))) return
  if (Math.abs(ground(x+0.6,z)-ground(x-0.6,z))+Math.abs(ground(x,z+0.6)-ground(x,z-0.6))>0.6) return
  return {x,z,kind,scale:0.78+0.43*rand(),angle:rand()*Math.PI*2,tint:0.78+rand()*0.32}
}

// Three draws at most. Keep longer sight lines than for the grass at our feet.
export function wildPlants(scene) {
  const meshes = new Map(), matrix = new T.Matrix4(), sizes = new T.Vector3(), tint = new T.Color()
  let prevX,prevZ,quality,previousHomes=[],near
  return (p,outdoors,lite,homes)=>{
    for (const mesh of meshes.values()) mesh.visible = outdoors && mesh.count>0
    if (!outdoors) return
    const cx=Math.floor(p.x/side), cz=Math.floor(p.z/side)
    if (cx===prevX && cz===prevZ && lite===quality && previousHomes.length===homes.length &&
        homes.every((h,i)=>h.x===previousHomes[i].x && h.z===previousHomes[i].z && h.r===previousHomes[i].r)) return
    if (cx!==prevX || cz!==prevZ) {
      near=[]
      for(let i=cx-5;i<=cx+5;i++) for(let j=cz-5;j<=cz+5;j++){
        const plant=wildPlant(i,j)
        if(plant) near.push(plant)
      }
    }
    prevX=cx
    prevZ=cz
    quality=lite
    previousHomes=homes.map(({x,z,r})=>({x,z,r}))
    for(const mesh of meshes.values()) mesh.count=0
    for(const {kind,x,z,scale,angle,tint:v} of near) {
      if(homes.some(h=>Math.hypot(h.x-x,h.z-z)<(h.r||4)+2)) continue
      let mesh=meshes.get(kind)
      if(!mesh) {
        mesh = new T.InstancedMesh(plantGeometry(kind,lite),plantMaterial,121)
        mesh.name=kind
        mesh.count=0
        mesh.receiveShadow=true
        meshes.set(kind,mesh)
        scene.add(mesh)
      }
      matrix.makeRotationY(angle).scale(sizes.setScalar(scale))
      matrix.setPosition(x,ground(x,z),z)
      mesh.setMatrixAt(mesh.count,matrix)
      mesh.setColorAt(mesh.count++,tint.setRGB(v,v,v))
    }
    for(const mesh of meshes.values()) {
      mesh.visible=mesh.count>0
      if(!mesh.visible) continue
      mesh.geometry=plantGeometry(mesh.name,lite)
      mesh.castShadow=!lite
      mesh.boundingSphere=null
      mesh.instanceMatrix.needsUpdate=true
      mesh.instanceColor.needsUpdate=true
    }
  }
}
