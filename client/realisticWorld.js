import * as T from './vendor/three.module.min.js'
import { GLTFLoader } from './vendor/GLTFLoader.js'
import { getAvatarMode, onAvatarReady } from './realisticHero.js'

const loader = new GLTFLoader()
const templates = new Map()
const loading = new Map()
const listeners = new Set()

const BUILDING_FILES = {
  bakery: 'bakery.glb',
  tavern: 'tavern.glb',
  smithy: 'smithy.glb',
  tailor: 'tailor.glb',
  herbalist: 'herbalist.glb',
  'house-small': 'house-small.glb',
  'house-tall': 'house-tall.glb',
  streetlamp: 'streetlamp.glb',
}

function hashId(id = '') {
  let h = 0
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) | 0
  return Math.abs(h)
}

export function onWorld3dReady(fn) {
  listeners.add(fn)
  const off = onAvatarReady(fn)
  return () => {
    listeners.delete(fn)
    off()
  }
}

export function buildingKeyFor(o) {
  if (!o) return null
  if (o.type === 'lamp') return 'streetlamp'
  if (o.type === 'tailor') return 'tailor'
  if (o.type === 'inn') return 'tavern'
  if (o.type === 'district') {
    return (o.r || 0) >= 2.6 || hashId(o.id) % 2 === 0 ? 'house-tall' : 'house-small'
  }
  if (o.type === 'venue') {
    if (o.kind === 'baker') return 'bakery'
    if (o.kind === 'inn') return 'tavern'
    if (o.kind === 'forge') return 'smithy'
    if (o.kind === 'herbs') return 'herbalist'
  }
  return null
}

export function preloadBuilding(key) {
  if (typeof window === 'undefined' || typeof fetch === 'undefined') return
  const file = BUILDING_FILES[key]
  if (!file || templates.has(key) || loading.has(key)) return
  const p = loader
    .loadAsync('./art/buildings/' + file)
    .then((gltf) => {
      templates.set(key, gltf.scene)
      loading.delete(key)
      for (const fn of listeners) fn()
    })
    .catch(() => {
      loading.delete(key)
    })
  loading.set(key, p)
}

export function realisticPropKey(o) {
  if (getAvatarMode() !== 'realistic') return null
  const key = buildingKeyFor(o)
  if (!key) return null
  if (templates.has(key)) return key
  preloadBuilding(key)
  return null
}

export function realisticProp(key, o) {
  const tpl = templates.get(key)
  if (!tpl) return null
  const group = new T.Group()
  const model = tpl.clone(true)
  model.traverse((c) => {
    if (c.isMesh) {
      c.castShadow = true
      c.receiveShadow = true
      if (c.material) {
        c.material = c.material.clone()
        c.material.side = T.DoubleSide
      }
    }
  })
  group.add(model)
  // Match classic object placement & orientation
  group.position.set(o.x, 0, o.z)
  group.rotation.y = o.a || 0
  // Add a warm glowing lantern core inside each 3D streetlamp (toggled OFF by day, warm ON at night!)
  if (key === 'streetlamp') {
    const bulbMat = new T.MeshBasicMaterial({ color: 0xffc864 })
    const bulb = new T.Mesh(new T.SphereGeometry(0.16, 10, 8), bulbMat)
    bulb.position.set(0.55, 2.52, 0)
    bulb.visible = false
    group.add(bulb)
    group.lampBulb = bulb
  }
  group.isRealistic3d = true
  return group
}
