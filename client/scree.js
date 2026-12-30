import * as T from './vendor/three.module.min.js'
import { random, localObjects } from './world.js'
import { ground } from './relief.js'
import { road, bank, westWall, northWall, biome } from './land.js'
import { pavingAt } from './streets.js'
import { brookAt } from './springs.js'

// One reusable batch. Lay plates across the slope and spill small fragments
// below them, anchored to the same metre grid as the walking surface.
export function scree(scene) {
  const shape=new T.IcosahedronGeometry(1)
  const pos=shape.attributes.position
  for(let i=0;i<pos.count;i++) {
    const x=pos.getX(i), y=pos.getY(i), z=pos.getZ(i)
    pos.setXYZ(i,x+.21*y,Math.min(.46,y)+.125*x-.08*z,z+.13*x)
  }
  shape.computeVertexNormals()
  const rockMaterial=new T.MeshLambertMaterial()
  const rocks=new T.InstancedMesh(shape,rockMaterial,416)
  const turn=new T.Matrix4(),scale=new T.Vector3(),matrix=new T.Matrix4(),color=new T.Color()
  rocks.visible=rocks.castShadow=false
  rocks.receiveShadow=true
  rocks.name='Geröll'
  scene.add(rocks)
  let cx,cz,quality
  return (p,outdoors,lite)=>{
    if(!outdoors){rocks.visible=false;return}
    const u=Math.floor(p.x/10), v=Math.floor(p.z/10)
    if(u===cx && v===cz && quality===lite){rocks.visible=rocks.count>0;return}
    cx=u;cz=v;quality=lite
    const limit=lite?145:416,range=lite?27:42
    const center={x:u*10+5,z:v*10+5}
    const peaks=localObjects(center,range+10).filter(o=>o.type==='peak')
    for(let i=-range;i<range;i+=9) {
      const along=Math.floor((center.z+i)/9)*9, across=Math.floor((center.x+i)/9)*9
      if(Math.abs(westWall(along)-center.x)<range)peaks.push({x:westWall(along)+6,z:along,r:6})
      if(Math.abs(northWall(across)-center.z)<range)peaks.push({x:across,z:northWall(across)+6,r:6})
    }
    const distance=o=>(center.x-o.x)**2+(center.z-o.z)**2
    peaks.sort((a,b)=>distance(a)-distance(b))
    let count=0
    for(const peak of peaks){
      if(distance(peak)>range*range||count>=limit)break
      const rand=random((peak.x*7823+peak.z*48791)|0)
      // Split the silhouette at the crest with a line of uplifting slabs,
      // partly buried, each with a different rake and exposed edge.
      const axis=rand()*Math.PI
      for(let i=0;i<5 && count<limit;i++){
        const d=(i-2)*.52
        const x=peak.x+d*Math.cos(axis),z=peak.z+d*Math.sin(axis)
        const y=ground(x,z)
        const w=.43+.53*rand(), h=.49+.47*rand()
        if(road(x,z)<2 || bank(x,z)<3 || pavingAt(x,z,2) ||
           Math.abs(ground(x+.6,z)-ground(x-.6,z))+Math.abs(ground(x,z+.6)-ground(x,z-.6))<.56)continue
        matrix.makeRotationZ(.35+.37*rand()).premultiply(turn.makeRotationY(-axis))
        matrix.scale(scale.set(w,h,w*.66))
        matrix.setPosition(x,y-h*.19,z)
        rocks.setMatrixAt(count,matrix)
        const hue=biome(x,z)
        color.setHex(hue==='frost'?0x777e8d:hue==='steppe'?0x996c58:0x736962)
        rocks.setColorAt(count++,color.multiplyScalar(.65+.45*rand()))
      }
      for(let patch=0;patch<6 && count<limit;patch++){
        const a=rand()*6.283, d=peak.r*(.28+rand()*1.39)
        const x=peak.x+d*Math.cos(a),z=peak.z+d*Math.sin(a)
        const dx=ground(x-.5,z)-ground(x+.5,z),dz=ground(x,z-.5)-ground(x,z+.5)
        const slope=Math.hypot(dx,dz)
        if(slope<.24||road(x,z)<2.9||bank(x,z)<5||pavingAt(x,z,3)||brookAt(x,z))continue
        const hue=biome(x,z), stone=hue==='frost'?0x777f8c:hue==='steppe'?0xa66b4c:0x786f65
        const ux=dx/slope,uz=dz/slope
        for(let i=0;i<10 && count<limit;i++){
          const length=i<2?i*.31:.38+rand()*1.52
          const cross=(rand()-.5)*(.87+length*.74)
          const px=x+ux*length-uz*cross,pz=z+uz*length+ux*cross
          const size=i<2 ? .37+rand()*.65:.07+.24*rand()**2
          const thick=size*(.32+.24*rand())
          const tint=.56+rand()*.78
          if((lite && i>4)||road(px,pz)<size+.32||pavingAt(px,pz,size))continue
          const y=ground(px,pz)
          if(Math.abs(ground(px+.24*ux,pz+.24*uz)-y)<.036)continue
          matrix.makeRotationY(Math.atan2(ux,uz)+.21*Math.sin(px*6))
          matrix.scale(scale.set(size,thick,size*.56))
          matrix.setPosition(px,y-.08*thick,pz)
          rocks.setMatrixAt(count,matrix)
          rocks.setColorAt(count++,color.setHex(stone).multiplyScalar(tint))
        }
      }
    }
    rocks.count=count
    rocks.visible=count>0
    if(count){
      rocks.instanceMatrix.needsUpdate=rocks.instanceColor.needsUpdate=true
      rocks.computeBoundingSphere()
    }
  }
}
