import * as T from './vendor/three.module.min.js'
import { encounterProp } from './encounterProps.js'
import { animal, hero } from './models.js'
import { beastReady } from './beasts.js'
import { residentModel, residentRevision } from './residents3d.js'

const people = { 'raid-watch':'kuno', lookout: 'kuno', guide: 'senn', sender: 'kuno', recipient: 'jorik', captive: 'lene' }
const wildlife = { hurt: 'fox', fox: 'fox' }

// The quest keeps its own ID, scope and interactions. Only the appearance is
// shared with wild animals and residents, including late arrivals of GLB files.
export function encounterRevision({ part, id, animal }) {
  if(part==='stable') return animal
  if (id === 'delivery/rescue') return residentRevision('brann')
  const beast = wildlife[part]
  if (beast) return beastReady(beast) ? beast : ''
  return people[part] ? residentRevision(people[part]) : ''
}

const shadow = new T.MeshBasicMaterial({color:0xb489ff,transparent:true,opacity:0.47,depthWrite:false})
const marker = new T.OctahedronGeometry()
const jade = new T.MeshStandardMaterial({ color: 0x2fd3ab, emissive: 0x147e77 })
const flame = new T.SphereGeometry(1, 10, 8)
const firelight = new T.MeshBasicMaterial({ color: 0xffc659 })
const aura = {
  mist:new T.MeshBasicMaterial({color:0x92e134,transparent:true,opacity:0.2,depthWrite:false}),
  rift:new T.MeshBasicMaterial({color:0xa362ff,transparent:true,opacity:0.53,depthWrite:false}),
  altar:new T.MeshBasicMaterial({color:0xff0022,transparent:true,opacity:0.39,depthWrite:false}),
}
const markers = { 'raid-gate':2.65,'raid-cannon':1.72,'raid-stone':1.96,'raid-web':1.96,'raid-nest':1.9,'raid-altar':1.98,'raid-mist':1.96,'raid-torch':1.82, fox: 1.41, hurt: 0.99, stone: 1.51, lantern: 1.93, flame: 1.84, chest: 1.25, cart: 1.41, rim: 1.32 }

export function encounterModel(o, revision = encounterRevision(o)) {
  const root = new T.Group()
  root.revision = revision
  const person = o.id === 'delivery/rescue' ? 'brann' : people[o.part]
  const beast = wildlife[o.part]
  let figure, fire
  if(o.part==='stable' || o.part==='raid-animal'){
    figure=animal(o.animal)
    root.disposeAvatar=()=>figure.disposeAvatar?.()
  } else if(o.part==='shade'){
    figure=hero('hero',o.index,o.weapon||'blade')
    figure.traverse(c=>{if(c.isMesh){c.material=shadow;c.castShadow=false}})
  } else if (person) {
    figure = (revision && residentModel(person)) || hero('npc', (o.index||0) + 1, 'wrestle', person)
    root.disposeAvatar = () => figure.disposeAvatar?.()
  } else if (beast) {
    figure = animal(beast)
    figure.resting = o.part === 'hurt'
  }
  if (figure) root.add(figure)
  const prop = ({ledger:'chest','raid-chest':'chest','raid-torch':'flame'})[o.part] || o.part
  const fortified=o.part==='raid-gate' && o.width>0
  if (fortified) {
    const gate=encounterProp('raid-bulwark')
    gate.scale.x=(o.width+1.6)/10
    root.add(gate)
  } else if (!figure || o.part === 'captive') root.add(encounterProp(prop, o.index))
  const glow=o.raid && aura[o.kind] && new T.Mesh(flame,aura[o.kind])
  if(glow) root.add(glow)
  const wheels = o.part === 'supplyCart' && encounterProp('supplyWheels')
  if (wheels) {
    wheels.position.y = 0.5
    root.add(wheels)
  }
  const lantern = o.part === 'lantern'
  if (lantern || prop === 'flame' || o.part === 'camp') {
    fire = new T.Mesh(flame, firelight)
    fire.scale.setScalar(lantern ? 0.106 : 0.2)
    fire.position.y = lantern ? 1.13 : 1.24
    root.add(fire)
  }
  const markerY = fortified ? 4.65 : person ? 2.53 : markers[o.part] || 1.04
  const spark = new T.Mesh(marker, jade)
  spark.scale.set(0.066, 0.13, 0.066)
  root.add(spark)
  let phase = 0, placed = false, weight = 0
  root.update = (v, t, dt, altitude) => {
    const distance = placed && !v.down ? Math.hypot(v.x-root.position.x,v.z-root.position.z) : 0
    const walk = distance > 0.0001 && distance < 3
    placed = true
    if (walk) {
      if (wheels) wheels.rotation.z -= distance / 0.5
      phase += v.part === 'guide' ? distance * 2 * Math.PI / 1.65 : dt * 12
    }
    weight += ((walk ? 1 : 0) - weight) * (1-Math.exp(-dt*22))
    root.position.set(v.x, altitude, v.z)
    root.rotation.y = (v.a || 0) - (v.part==='supplyCart'?Math.PI/2:0)
    if (figure) {
      figure.animate(t, Math.sin(phase)*weight, 0, 0, 0, weight, phase, 0, 0, 0, 0, 0)
      if (v.part === 'guide') {
        figure.rotation.z = v.down ? 1.32 : 0
        figure.position.y = v.down ? 0.25 : 0
      }
    }
    if (fire) {
      fire.visible = lantern || !!v.lit
      fire.scale.y = (lantern ? 0.16 : 0.32) * (1 + 0.18 * Math.sin(t * 7))
    }
    if(v.raid) {
      root.visible=!v.lit || v.kind==='torch' || v.kind==='cannon'
      if(v.kind==='ship') {
        root.position.y=0.07*Math.sin(t*1.8+v.z)
        root.rotation.z=0.025*Math.cos(t*1.5+v.z)
        root.rotation.y=Math.PI/2
      }
      if(glow) {
        const wave=0.08*Math.sin(t*3)
        glow.position.y=(v.kind==='mist'?0.38:v.kind==='rift'?1.53:1)+wave
        if(v.kind==='mist') glow.scale.set(4.85,0.54+wave,4.85)
        else if(v.kind==='rift') glow.scale.set(1.25,1.25,0.19+wave)
        else glow.scale.setScalar(0.56+wave)
      }
    }
    spark.visible = v.usable
    spark.rotation.y = t * 2
    spark.position.y = markerY + 0.11 * Math.sin(t * 3)
  }
  return root
}
