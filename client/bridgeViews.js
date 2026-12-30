import { Box3, Vector3, Group, BufferGeometry, Float32BufferAttribute } from './vendor/three.module.min.js'
import { realisticProp, realisticPropKey } from './realisticWorld.js'

import { propBuilder } from './inventoryProps.js'
import { crown, arch } from './bridgeProfile.js'

const bridge = { type: 'bridge', x: 0, z: 0 }

// The model runs along X. Tributaries use a local Z axis along the road.
// Keep the walking surface at the same height as feet and camera in view.js.
export function fitBridge(model, classic, stream) {
  const size = new Box3().setFromObject(model).getSize(new Vector3())
  const span = stream ? 2 * stream.halfLen : 10.8
  const width = stream ? 4.5 : 3.65
  model.scale.set(span / size.x, 1, width / size.z)
  model.position.copy(classic.position)
  model.position.y += 0.204 - 0.905
  model.rotation.y = stream ? stream.a + Math.PI / 2 : 0
  const half=span/2
  model.traverse(m=>{
    if(!m.isMesh) return
    const source=m.geometry
    if(!arches.has(source)) arches.set(source,new Map())
    const cache=arches.get(source)
    if(!cache.has(crown(half))) {
      // The GLB uses normalized, interleaved shorts. Displace a private float
      // position buffer, leaving the shared source and its UVs intact.
      const g=new BufferGeometry()
      for(const [name,attr] of Object.entries(source.attributes)) g.setAttribute(name,attr)
      g.setIndex(source.index)
      const p=source.attributes.position
      const xyz=new Float32Array(p.count*3)
      for(let i=0;i<p.count;i++){
        const x=p.getX(i)
        xyz[i*3]=x
        xyz[i*3+1]=p.getY(i)+arch(x*m.scale.x/size.x*2,half)/m.scale.y
        xyz[i*3+2]=p.getZ(i)
      }
      g.setAttribute('position',new Float32BufferAttribute(xyz,3))
      cache.set(crown(half),g)
    }
    m.geometry=cache.get(crown(half))
  })
  return model
}
const arches=new WeakMap()

// Cut triangles that straddle the centre, including long rails. Keep the
// original UVs, colours and normals. All oak crossings share one pair.
const cuts = new WeakMap()
function leaves(source,axis) {
  if(cuts.get(source)) return cuts.get(source)
  const attrs=Object.entries(source.attributes)
  const pos=source.attributes.position
  const indices=source.index
  const result=[-1,1].map(side=>{
    const ids=[], vertices=[], mapped=new Map()
    const value=i=>side*pos.getComponent(i,axis)
    function add(i,j=i,t=0) {
      if(i===j && mapped.has(i)) return mapped.get(i)
      const id=vertices.length
      vertices.push({i,j,t})
      if(i===j) mapped.set(i,id)
      return id
    }
    const count=indices?.count ?? pos.count
    for(let i=0;i<count;i+=3) {
      const corners=indices ? [indices.getX(i),indices.getX(i+1),indices.getX(i+2)] : [i,i+1,i+2]
      const face=[]
      for(let j=0;j<3;j++){
        const a=corners[j], b=corners[(j+1)%3], da=value(a), db=value(b)
        if(da>=0) face.push(add(a))
        if(da*db<0) face.push(add(a,b,da/(da-db)))
      }
      for(let k=2;k<face.length;k++) ids.push(face[0],face[k-1],face[k])
    }
    const g=new BufferGeometry()
    for(const [name,attr] of attrs) {
      const data=new Float32Array(vertices.length*attr.itemSize)
      let n=0
      for(const {i,j,t} of vertices) for(let k=0;k<attr.itemSize;k++) {
        const a=attr.getComponent(i,k)
        data[n++]=t ? a+(attr.getComponent(j,k)-a)*t : a
      }
      g.setAttribute(name,new Float32BufferAttribute(data,attr.itemSize))
    }
    return g.setIndex(ids)
  })
  cuts.set(source,result)
  return result
}

export function liftDeck(model,stream,classic) {
  const alongZ=stream && classic
  const root=new Group()
  root.position.copy(model.position)
  root.rotation.copy(model.rotation)
  const half=stream?.halfLen || 5.4
  const pivots=[-1,1].map((side,i)=>{
    const pivot=new Group(), deck=model.clone()
    pivot.position.set(alongZ?0:side*half,.204-model.position.y,alongZ?side*half:0)
    deck.position.copy(pivot.position).negate()
    deck.rotation.set(0,0,0)
    deck.traverse(m=>{if(m.isMesh) m.geometry=leaves(m.geometry,alongZ?2:0)[i]})
    pivot.add(deck)
    root.add(pivot)
    return pivot
  })
  root.lift=level=>{
    const angle=level*1.41*(alongZ?-1:1)
    pivots[0].rotation[alongZ?'x':'z']=angle
    pivots[1].rotation[alongZ?'x':'z']=-angle
  }
  return root
}

// Begin lifting about 1.5 s before a fast ship arrives. Distance drives
// the easing, so a change of course reverses the movement without a timer.
export function liftAt(crossing,boats) {
  const {x,z}=crossing.classic.position
  const {s=1,c=0,halfLen=5.4}=crossing.stream || {}
  let level=0
  for(const b of boats) {
    const dx=b.x-x,dz=b.z-z
    if(Math.abs(dx)>24 || Math.abs(dz)>24) continue
    const along=Math.abs(dx*s+dz*c), gap=Math.abs(dz*s-dx*c)
    if(along>halfLen+3) continue
    const reach=b.crew?.length ? (21-gap)/15 : (6-gap)/2
    const t=Math.max(0,Math.min(1,reach,(halfLen+3-along)/3))
    level=Math.max(level,t*t*(3-2*t))
  }
  return level
}

// The banks and hinge pins remain in place when the timber deck lifts.
function bearings() {
  const {box,rod,finish}=propBuilder('bridge-piers')
  for(const s of [-1,1]) {
    const x=s*5.4
    box(0x5b5751,x,-.32,0,1.05,.84,3.98)
    for(const f of [-1,1]) {
      const z=1.94*f
      box(0x776b5a,x,-.08,z,.9,.82,.57)
      box(0x9f9077,x,.35,z,.97,.15,.65)
      box(0x393435,x,.55,z,.51,.28,.46)
      rod(0x524640,x,.42,z,.32,.5).rotation.x=Math.PI/2
      rod(0xb78a45,x,.42,z+f*.23,.18,.13).rotation.x=Math.PI/2
    }
  }
  return finish()
}

// Keep the existing crossing while the shared asset loads or if it fails.
// Switching the graphics setting reuses both sets without duplicating collision.
export function bridgeViews(scene, crossings) {
  const supports=bearings()
  for(const {classic,stream} of crossings) {
    const base=supports.clone()
    base.position.copy(classic.position)
    if(stream) {
      base.rotation.y=stream.a+Math.PI/2
      base.scale.set(stream.halfLen/5.4,1,4.5/3.65)
    }
    scene.add(base)
  }
  return (boats=[],viewer) => {
    const key = realisticPropKey(bridge)
    for (const crossing of crossings) {
      const { classic, stream } = crossing
      if (key && !crossing.oak) {
        crossing.oak = fitBridge(realisticProp(key, bridge), classic, stream)
        // Prepare the shared cut during idle time before a boat arrives.
        if(globalThis.requestIdleCallback) {
          const model=crossing.oak
          model.traverse(m=>{
            if(m.isMesh && !cuts.has(m.geometry)) {
              cuts.set(m.geometry,null)
              requestIdleCallback(()=>{
                if(!cuts.get(m.geometry)) leaves(m.geometry,0)
              })
            }
          })
        }
      }
      let next = key ? crossing.oak : classic
      const local=viewer && Math.abs(viewer.x-classic.position.x)<90 && Math.abs(viewer.z-classic.position.z)<90
      const level=local && boats.length ? liftAt(crossing,boats) : 0
      if(level>0) {
        const slot=key?'oakLift':'classicLift'
        next=crossing[slot] ??= liftDeck(next,stream,!key)
        next.lift(level)
      }
      if(next===crossing.current) continue
      if (crossing.current) scene.remove(crossing.current)
      scene.add(next)
      crossing.current = next
    }
  }
}
