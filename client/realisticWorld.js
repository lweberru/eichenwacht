import { isRegional,regionalBuilding } from './regionalBuildings.js'
import { dressFront, squareDetails } from './frontages.js'
import { fitLandmark } from './siteScale.js'
import { fitEntrance, raiseGroundFloor, upperFloorLift } from './facades.js'
import * as T from './vendor/three.module.min.js'
import { GLTFLoader } from './vendor/GLTFLoader.js'
import { dwellings, fitHouse } from './homes3d.js'
import { residentModel, residentRevision } from './residents3d.js'
import { captiveLook, cellCaptive, windmillRotor, doorway, doorstep, model as makeProp } from './models.js'
import { lightWindows } from './windowLights.js'
import { assembledSite, landmarkKey, makeSite, sites } from './landmarkModels.js'
import { campsite, kindle } from './campsite.js'

const loader = new GLTFLoader()
const templates = new Map()
const loading = new Map()

const BUILDING_FILES = {
  ...Object.fromEntries(Object.keys(sites).filter(key => !assembledSite(key)).map(key => [key, key + '.glb'])),
  bivouac: 'bivouac.glb',
  bakery: 'bakery.glb',
  tavern: 'tavern.glb',
  smithy: 'smithy.glb',
  tailor: 'tailor.glb',
  herbalist: 'herbalist.glb',
  'house-small': 'house-small.glb',
  'house-tall': 'house-tall.glb',
  stall: 'stall.glb',
  well: 'well.glb',
  palace: 'palace.glb',
  barn: 'barn.glb',
  post: 'post.glb',
  woodshop: 'woodshop.glb',
  watchtower: 'watchtower.glb',
  'orc-lodge': 'orc-lodge.glb',
  'drow-house': 'drow-house.glb',
  'rune-ruin': 'rune-ruin.glb',
  'oak-bridge': 'oak-bridge.glb',
  windmill: 'windmill.glb',
  streetlamp: 'streetlamp.glb',
}

// Reserve the directional shadow pass for landmarks in dense settlements.
const CAST_SHADOW_KEYS = new Set([
  'bakery',
  'tavern',
  'smithy',
  'tailor',
  'herbalist',
  'palace',
  'barn',
  'post',
  'woodshop',
  'watchtower',
  'orc-lodge',
  'drow-house',
  'rune-ruin',
  'windmill',
])

function hashId(id = '') {
  let h = 0
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) | 0
  return Math.abs(h)
}

export function buildingKeyFor(o) {
  if (!o) return null
  if (o.parcel) return o.parcel.key==='hall'?'house-tall':o.parcel.key
  const site = landmarkKey(o)
  if (site) return site
  if (o.type === 'brazier') return o.until && o.shelter ? 'bivouac' : 'firepit'
  if (o.type === 'house') return (dwellings[o.size] || dwellings[0]).key
  if (o.type === 'lamp') return 'streetlamp'
  if (o.type === 'tailor') return 'tailor'
  if (o.type === 'inn') return 'tavern'
  if (o.type === 'stall') return 'stall'
  if (o.type === 'well') return 'well'
  if (o.type === 'palace') return 'palace'
  if (o.type === 'hall') return 'house-tall'
  if (o.type === 'barn' || o.type === 'farm') return 'barn'
  if (o.type === 'watch' || o.type === 'tower' || o.type === 'keep') return 'watchtower'
  if (o.type === 'lodge') return 'orc-lodge'
  if (o.type === 'mill') return 'windmill'
  if (o.type === 'drowHouse') return 'drow-house'
  if (o.type === 'ruin') return 'rune-ruin'
  if (o.type === 'bridge') return 'oak-bridge'
  if (o.type === 'district') {
    return (o.r || 0) >= 2.6 || hashId(o.id) % 2 === 0 ? 'house-tall' : 'house-small'
  }
  if (o.type === 'venue') {
    if (o.kind === 'baker') return 'bakery'
    if (o.kind === 'inn') return 'tavern'
    if (o.kind === 'forge') return 'smithy'
    if (o.kind === 'herbs') return 'herbalist'
    if (o.kind === 'post' || o.kind === 'jewels') return 'post'
    if (o.kind === 'wood' || o.kind === 'fish' || o.kind === 'port') return 'woodshop'
  }
  return null
}

export function preloadBuilding(key) {
  if (templates.has(key)) return
  if (assembledSite(key) || key === 'firepit') {
    templates.set(key, makeSite(key))
    return
  }
  if (typeof window === 'undefined' || typeof fetch === 'undefined') return
  const file = BUILDING_FILES[key]
  if (!file || templates.has(key)) return
  if (loading.has(key)) return loading.get(key)
  const p = loader
    .loadAsync('./art/buildings/' + file)
    .then((gltf) => {
      const cast = CAST_SHADOW_KEYS.has(key) || Object.hasOwn(sites, key) || key === 'bivouac'
      const box = new T.Box3().setFromObject(gltf.scene)
      const extent = box.getSize(new T.Vector3())
      gltf.scene.userData.footprint = Math.max(extent.x, extent.z)
      if (key === 'bivouac') {
        const size = box.getSize(new T.Vector3())
        gltf.scene.scale.multiplyScalar(Math.min(2.42 / size.x, 1.76 / size.z))
      } else if (Object.hasOwn(sites, key)) {
        // Fit the painted skin to the existing collision area. Quest and
        // interaction distances are unchanged even for very deep meshes.
        const width = key.endsWith('beacon') ? 4.46 : key.endsWith('gate') && key !== 'glass-gate' ? 4.8
          : key === 'shipwreck' || key === 'oak-shrine' ? 5.2 : 3.78
        const size = box.getSize(new T.Vector3())
        const ratio = Math.min(1, width / Math.max(size.x, size.z))
        gltf.scene.scale.set(ratio, Math.max(ratio, 0.79), ratio)
      }
      gltf.scene.traverse((c) => {
        if (c.isMesh) {
          c.castShadow = cast
          c.receiveShadow = true
          if (c.material) {
            c.material.side = key === 'bivouac' ? T.DoubleSide : T.FrontSide
            raiseGroundFloor(c, key, gltf.scene.scale)
            lightWindows(c.material, key)
          }
        }
      })
      if (key === 'observatory') {
        const wheel = makeSite(key)
        wheel.name = 'astrolabe'
        const wide = new T.Box3().setFromObject(gltf.scene).max.x
        wheel.position.set(0.58 * wide / gltf.scene.scale.x, 0, 0.77 * wide / gltf.scene.scale.z)
        wheel.rotation.set(-0.33, 0.54, 0.23)
        wheel.position.y = -new T.Box3().setFromObject(wheel, true).min.y - 0.012
        gltf.scene.add(wheel)
      }
      if (key.endsWith('-beacon'))
        gltf.scene.userData.peak = new T.Box3().setFromObject(gltf.scene, true).max.y
      templates.set(key, gltf.scene)
      loading.delete(key)
    })
    .catch(() => {
      loading.delete(key)
    })
  loading.set(key, p)
  return p
}

export function realisticPropKey(o) {
  if (o.type === 'captive') return residentRevision(captiveLook(o)) || null
  const key = buildingKeyFor(o)
  if (!key) return null
  if (isRegional(o) || templates.has(key)) return key
  preloadBuilding(key)
  if (templates.has(key)) return key
  if (key === 'bivouac') {
    preloadBuilding('firepit')
    return 'firepit'
  }
  return null
}

const sharedBulbGeo = new T.SphereGeometry(0.16, 8, 6)
const sharedBulbMat = new T.MeshBasicMaterial({ color: 0xffc864 })

export function realisticProp(key, o) {
  if (o.type === 'captive') {
    const npc = residentModel(captiveLook(o))
    return npc && cellCaptive(o, npc)
  }
  if (isRegional(o)) return regionalBuilding(o)
  if (key === 'firepit' || key === 'bivouac') {
    preloadBuilding('firepit')
    return campsite(templates.get('firepit'), key === 'bivouac' && templates.get(key), o)
  }
  const tpl = templates.get(key)
  if (!tpl) return null
  const group = new T.Group()
  // Instances share geometry and material, including their GPU textures.
  const model = tpl.clone(true)
  group.add(model)
  group.position.set(o.x, 0, o.z)
  group.rotation.y = o.a || 0
  const home = o.type === 'house' && (dwellings[o.size] || dwellings[0])
  // Scale the shared roofs to their actual parcel. A row of small houses
  // otherwise has eaves crossing the alley and hiding adjacent doorways.
  if (!o.parcel && (o.type === 'district' || o.type === 'venue' || o.type === 'inn')) {
    model.scale.multiplyScalar(Math.min(1, (2.05 * o.r) / model.userData.footprint))
  }
  fitLandmark(model, key, o)
  fitEntrance(group, model, key, o, doorway)
  if (o.type === 'hall') {
    model.scale.set(0.94, 0.78, 0.84)
    model.position.z = -0.57
    const tower = makeProp({ type: 'hall', style: o.style, x: 0, z: 0 })
    group.add(tower)
    group.setHour = tower.setHour
  }
  if (home || (o.parcel && !['windmill', 'well', 'stall'].includes(key))) {
    if(o.type==='hall'){
      model.scale.setScalar(1)
      const tower=group.children[1]
      tower.position.z+=1.54
      tower.scale.set(1.16,1.32,1.16)
    }
    const scale = profile(model, home || o.parcel)
    if(group.door){
      group.door.position.x*=scale
      group.door.position.z*=scale
    }
  }
  if (o.parcel) dressFront(group, model, key, o)
  if (home) fitHouse(group, model, o, doorstep)
  if (key === 'south-beacon') {
    const basket = new T.Group()
    basket.position.y = model.userData.peak - 0.74
    basket.scale.setScalar(1.86)
    group.add(basket)
    group.updateFire = kindle(basket, o)
    group.signal = model.userData.peak + 0.06
  } else if (key === 'harbor-beacon') {
    group.signal = model.userData.peak * 0.76
  }
  if (key === 'windmill') {
    group.rotor = windmillRotor()
    group.rotor.position.y += upperFloorLift(key)
    group.rotor.position.x *= model.scale.x
    group.rotor.position.z *= model.scale.z
    group.rotor.scale.setScalar(1.13)
    group.add(group.rotor)
  }
  if (key === 'streetlamp') {
    const bulb = new T.Mesh(sharedBulbGeo, sharedBulbMat)
    bulb.position.set(0.55, 2.52, 0)
    bulb.visible = false
    group.add(bulb)
    group.lampBulb = bulb
  }
  if (o.type === 'arch' || upperFloorLift(key) || ['district', 'venue', 'inn', 'house', 'hall', 'palace', 'barn', 'farm', 'tailor'].includes(o.type))
    group.structureHeight = new T.Box3().setFromObject(group).max.y
  if (key === 'stall' || key === 'well' || key === 'palace') {
    group.fittings = squareDetails(key)
    group.add(group.fittings)
  }
  group.isRealistic3d = true
  return group
}

const fitted = new WeakMap()
// Adapt a private copy once per profile. Never change the live template,
// original window coordinates or the full-size door attached to the group.
function profile(model, lot) {
  const shape = lot.row ? 'row' + lot.joinLeft + lot.joinRight : lot.key + '/' + lot.width
  const mesh=model.getObjectByProperty('isMesh',true)
  const cache=fitted.get(mesh.geometry) || new Map()
  fitted.set(mesh.geometry,cache)
  const stored=cache.get(shape)
  if(stored){
    let i=0
    model.traverse(part=>{
      if(!part.isMesh)return
      part.geometry=stored.geometries[i++]
      part.castShadow=true
    })
    return stored.scale
  }
  const geometries=[]
  model.updateMatrixWorld(true)
  const size = new T.Box3().setFromObject(model).getSize(new T.Vector3())
  const tall = lot.key === 'house-tall' || lot.key === 'hall'
  // The shop floor keeps its door, counter and canopy. Give the living
  // floor above it 3.1 m and translate the attic and roof together.
  const shop = ['bakery', 'post', 'tailor'].includes(lot.key)
  const scale = (lot.row ? 7.5 : lot.width) / size.x
  const p = new T.Vector3()
  model.traverse((part) => {
    if (!part.isMesh) return
    const geometry = (part.geometry = part.geometry.clone())
    geometries.push(geometry)
    const vertices = geometry.attributes.position
    const inverse = part.matrixWorld.clone().invert()
    for (let i = 0; i < vertices.count; i++) {
      p.fromBufferAttribute(vertices, i).applyMatrix4(part.matrixWorld)
      // Both 1.7 m upper storeys gain 1.35 m. Keep roof pitch and eaves together.
      if (tall) p.y += Math.max(0, Math.min(1, (p.y - 3.6) / 3.4)) * 2.7
      if (shop) p.y += 0.75 * T.MathUtils.clamp((p.y - 3.65) / 2.35, 0, 1)
      if (lot.row && (p.x < 0 ? lot.joinLeft : lot.joinRight)) {
        // Extend the plaster to the party wall. Stop the roof at this seam.
        const side = Math.abs(p.x)
        const edge = Math.min(
          lot.width / 2 - 0.03,
          side * scale + 0.79 * T.MathUtils.smoothstep(side, 1.58, 2.03),
        )
        p.x = Math.sign(p.x) * edge
      } else p.x *= scale
      p.z *= scale
      p.applyMatrix4(inverse)
      vertices.setXYZ(i, p.x, p.y, p.z)
    }
    geometry.computeBoundingBox()
    geometry.computeBoundingSphere()
    geometry.computeVertexNormals()
    part.castShadow = true
  })
  cache.set(shape,{geometries,scale})
  return scale
}
