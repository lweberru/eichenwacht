import * as T from './vendor/three.module.min.js'
import { windMaterial } from './townMotion.js'
import { t, language } from './i18n.js'

// Screen printing is shared by all nearby instances of the same inscription.
// Only the front of the wooden panel carries print. The plain reverse, frame
// and brackets live in the existing building or street geometry batch.
const plane = new T.PlaneGeometry(1,1)
const prints = new Map()
function lettering(labels) {
  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = 112*labels.length
  const c = canvas.getContext('2d')
  for (const label of labels) {
    drawName(c,label)
    c.translate(0,112)
  }
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 4
  return map
}
function drawName(c,label) {
  const wash = c.createLinearGradient(0,0,0,112)
  wash.addColorStop(0,'#472512')
  wash.addColorStop(.33,'#713c22')
  wash.addColorStop(1,'#482513')
  c.fillStyle = wash
  c.fillRect(0,0,512,112)
  // Deterministic wavy grain, picked out in the recesses of the board.
  for (let i=0;i<38;i++) {
    c.strokeStyle = i%2 ? '#f69c4e21' : '#280d0342'
    c.beginPath()
    for (let x=0;x<=512;x+=8)
      c.lineTo(x,3*i+Math.sin(.034*x+i*.31)*1.8+Math.sin(.01*x-i)*2.1)
    c.stroke()
  }
  c.strokeStyle='#e2a04c'
  c.lineWidth=2.5
  c.strokeRect(6,6,500,100)
  c.fillStyle='#ffcd75'
  for (const x of [19,493]) {
    c.beginPath()
    c.moveTo(x,45)
    c.lineTo(x+7,56)
    c.lineTo(x,67)
    c.lineTo(x-7,56)
    c.fill()
  }
  c.textAlign='center'
  c.textBaseline='middle'
  c.font='bold 68px Georgia, serif'
  const text = t(label)
  const words = text.split(' ')
  const two = words.length > 1 && c.measureText(text).width>535
  const last = two ? words.pop() : null
  const lines = two ? [words.join(' '),last] : [text]
  for (const [i,line] of lines.entries()) {
    c.font='bold '+(two ? 45 : Math.max(49,Math.min(68,Math.floor(68*510/c.measureText(line).width))))+'px Georgia, serif'
    const y = two ? 37+44*i : 60
    c.fillStyle='#210d07'
    c.fillText(line,256,y+3,440)
    c.fillStyle='#ffe2a1'
    c.fillText(line,256,y,440)
  }
}

export function plankFace(label,w,h) {
  let material = prints.get(label)
  if (!material) {
    material = new T.MeshLambertMaterial({emissive:0x160e06})
    prints.set(label,material)
  }
  const mesh = new T.Mesh(plane,material)
  mesh.name = label
  mesh.scale.set(w,h,1)
  mesh.receiveShadow = true
  mesh.onBeforeRender = () => {
    if (material.userData.lang === language()) return
    material.map?.dispose()
    material.map = lettering([label])
    material.userData.lang = language()
    material.needsUpdate = true
  }
  return mesh
}

// Surveyed verges of the actual coach roads. Each yaw looks out of town,
// turned slightly towards the arriving traveller. No collision or spawn data.
export const approaches = [
  [[8.876,-45.318,3.303],[-10.635,42.967,-.159],[58.729,8.422,.676]],
  [[-22.482,-283.446,2.09],[-73.424,-222.51,-.453]],
  [[185.872,96.792,-1.605],[220.677,133.951,-.703]],
  [[-76.878,213.541,1.236],[-147.847,162.884,-1.835]],
  [[-233.372,-27.798,.801],[-300.012,-69.243,-1.247]],
  [[-442.789,-31.744,1.85],[-543.638,-29.674,-.79],[-450.388,-93.522,2.94]],
  [[-292.995,-549.694,2.244],[-292.736,-462.142,-.055]],
  [[215.245,-216.648,-3.072]],
  [[263.037,247.399,-1.946]],
  [[263.252,-482.981,-.507]],
]

export function welcomeSigns(scene,city,name,piece,ground) {
  for (const [x,z,a] of approaches[city]) {
    const y = ground(x,z)
    const timber = (color,u,height,w,h,d) => {
      const px=x+Math.cos(a)*u, pz=z-Math.sin(a)*u
      piece(color,px,y-ground(px,pz)+height,pz,w,h,d,a)
    }
    for (const s of [-1,1]) {
      timber(0x613920,s*1.35,1.02,.185,3.05,.2)
      timber(0x354046,s*1.35,2.52,.23,.09,.24)
      timber(0xc8934c,s*1.35,2.61,.14,.12,.15)
      timber(0x354046,s*1.35,1.24,.21,.115,.22)
    }
    timber(0x472218,0,1.94,3.29,.88,.25)
    for (const s of [-1,1]) timber(0xb67536,0,1.94+s*.426,3.42,.09,.31)
    const face = plankFace(name,3.23,.78)
    face.position.set(x+.131*Math.sin(a),y+1.94,z+.131*Math.cos(a))
    face.rotation.y = a
    scene.add(face)
  }
}

// One draw for all visible trade names. Keep the texture when walking around
// town and only update the vertices if the set of façades changes.
export function shopSigns(scene) {
  const geo = new T.BufferGeometry()
  const mat = windMaterial(new T.MeshLambertMaterial({emissive:0x160e06}), true)
  const mesh = new T.Mesh(geo,mat)
  mesh.visible = mesh.frustumCulled = false
  mesh.receiveShadow = true
  scene.add(mesh)
  const rows = new Map(), point = new T.Vector3(), visible = []
  let previous = [], lang, dirty
  function finish() {
    mesh.visible = !!visible.length
    if (!mesh.visible) { previous = []; return }
    if (lang === language() && visible.length === previous.length && visible.every((m,i)=>previous[i]===m)) {
      visible.length = 0
      return
    }
    previous = visible.splice(0)
    for (const {board} of previous) {
      if (!rows.has(board.label)) {
        rows.set(board.label,rows.size)
        dirty = true
      }
    }
    if (dirty || lang !== language()) {
      mat.map?.dispose()
      mat.map = lettering([...rows.keys()])
      mat.needsUpdate = true
      lang = language()
      dirty = false
    }
    const pos = [], uv = [], swing = []
    for (const trim of previous) {
      const {x,y,z,w,h,label,hinge} = trim.board
      trim.updateWorldMatrix(true,false)
      for (const i of [0,1,3,0,3,2]) {
        const u = i%2, v = i>>1
        point.set(x+(u-.5)*w,y+(v-.5)*h,z).applyMatrix4(trim.matrixWorld)
        pos.push(point.x,point.y,point.z)
        swing.push(hinge ? y+(v-.5)*h-hinge.y : 0, hinge ? z-hinge.z : 0)
        uv.push(u,1-(rows.get(label)+1-v)/rows.size)
      }
    }
    geo.dispose()
    geo.deleteAttribute('normal')
    geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
    geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    geo.setAttribute('swing',new T.Float32BufferAttribute(swing,2))
    geo.computeVertexNormals()
  }
  return {add:trim=>visible.push(trim), finish}
}
