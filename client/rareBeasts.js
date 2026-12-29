import * as T from './vendor/three.module.min.js'
import { mergeGeometries } from './vendor/BufferGeometryUtils.js'

// Reuse the animated skeleton and fur texture. One shared draw per moving ornament.
export const relatives = { moonhorn:'frostmare', embermane:'dun', mistfox:'fox', starstag:'stag' }
const tints = { moonhorn:0x9fe5ff, embermane:0x8e412f, mistfox:0x8cceff, starstag:0x9475dd }
const coats = new Map(), ornaments = new Map()
const finish = new T.MeshStandardMaterial({vertexColors:true,metalness:.22,roughness:.48})

function ornament(type) {
  if (ornaments.has(type)) return ornaments.get(type)
  const parts = []
  function beam(start,end,r,s,color) {
    const a = new T.Vector3(...start), b = new T.Vector3(...end)
    const shape = new T.CylinderGeometry(s,r,a.distanceTo(b),8)
    shape.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),b.clone().sub(a).normalize()))
    shape.translate(...a.lerp(b,.5).toArray())
    const tint = new T.Color(color)
    const colors = new T.BufferAttribute(new Float32Array(shape.attributes.position.count*3),3)
    for (let i=0;i<colors.count;i++) colors.setXYZ(i,tint.r,tint.g,tint.b)
    parts.push(shape.setAttribute('color',colors))
  }
  const gold = 0xffc457, ice = 0x98faff, pearl = 0xfff4df
  if (type==='moonhorn') {
    for(let i=0;i<9;i++){
      const point = j => [0,.16+j*.07,.16+j*.04]
      beam(point(i),point(i+1),(9-i)*.012,(8-i)*.012,i%3===0?gold:pearl)
    }
  }
  for(const s of [-1,1]) {
    const mirror = ([x,y,z]) => [s*x,y,z]
    const rod = (a,b,...rest) => beam(mirror(a),mirror(b),...rest)
    if(type==='mistfox') {
      const curve = new T.CatmullRomCurve3([[0,0,0],[.2,.025,-.23],[.31,.1,-.46],[.34,.22,-.57],[.28,.34,-.62]]
        .map(p => new T.Vector3(...mirror(p))))
      const plume = new T.TubeGeometry(curve,24,1,10,false)
      const pos = plume.attributes.position
      const color = new T.BufferAttribute(new Float32Array(pos.count*3),3)
      for (let i=0;i<pos.count;i++) {
        const t = Math.floor(i/11)/24
        const axis = curve.getPointAt(t)
        const r = .004 + .044*(1-t) + .11*Math.sin(t*Math.PI)**.78
        const point = new T.Vector3().fromBufferAttribute(pos,i).lerp(axis,1-r)
        pos.setXYZ(i,point.x,point.y,point.z)
        const c = new T.Color(0x302a5c).lerp(new T.Color(0x6399d6),t*t)
        if(t>.7) c.lerp(new T.Color(ice),(t-.7)/.3)
        color.setXYZ(i,c.r,c.g,c.b)
      }
      plume.computeVertexNormals()
      parts.push(plume.setAttribute('color',color))
    } else if(type==='embermane') {
      const curve = [[.1,.11,.08],[.25,.22,.07],[.34,.36,-.09],[.31,.38,-.29],[.2,.46,-.44],[.15,.59,-.48]]
      for(let i=0;i<5;i++) rod(curve[i],curve[i+1],.026*(5-i),.024*(4-i),[gold,0x54211b,0x8c3222,0xff6824,gold][i])
      for(let j=0;j<3;j++) rod([.12,.06,-.12*j],[.28,.35-j*.055,-.26-.16*j],.072,0,0xef5719)
    } else {
      const crown = type==='starstag'
      for(let i=0;i<(crown?5:3);i++) {
        const x = .085+i*(crown?.091:.036)
        const tip = (crown?.59:.31)+.13*Math.sin(i*1.35)
        const a = [x*.7,.13,.115], b = [x,.25,.13], c = [x*1.26,tip,(crown?-.07:.09)]
        rod(a,b,.04,.055,crown?0x845cad:gold)
        rod(b,c,.061,0,i%2 ? pearl : ice)
      }
    }
  }
  const geometry = mergeGeometries(parts)
  ornaments.set(type,geometry)
  return geometry
}

export function accent(type,bone) {
  const mesh = new T.Mesh(ornament(type),finish)
  mesh.name = type + '-crest'
  mesh.castShadow = true
  bone.add(mesh)
}

export function dressBeast(type,rig) {
  rig.traverse(part => {
    if (!part.isSkinnedMesh) return
    if (!coats.has(type)) {
      const coat = part.material.clone()
      coat.color.set(tints[type])
      coat.emissive.set({moonhorn:0x071325,embermane:0x190401,mistfox:0x123064,starstag:0x170933}[type])
      coats.set(type,coat)
    }
    part.material = coats.get(type)
  })
  accent(type,rig.getObjectByName(type==='mistfox'?'tail':'head'))
}
