import * as T from './vendor/three.module.min.js'
import { GLTFLoader } from './vendor/GLTFLoader.js'
import { clone as cloneSkinned } from './vendor/SkeletonUtils.js'
import { getAvatarMode } from './avatarMode.js'
import { bindBeast } from './beastMotion.js'

const hitRadius = {
  pinto: 0.53, dun: 0.53, frostmare: 0.53, wolf: 0.36, fox: 0.28, boar: 0.42,
  bear: 0.53, stag: 0.48, hare: 0.21, cow: 0.53, pig: 0.34,
}
export const beastTypes = Object.freeze(Object.keys(hitRadius))
const requiredBones = [
  'spine', 'neck', 'head', 'jaw', 'earL', 'earR', 'mane', 'tail', 'tailTip',
  ...['FL', 'FR', 'BL', 'BR'].flatMap((side) => ['upper' + side, 'lower' + side, 'paw' + side]),
]
const templates = new Map(), pending = new Map(), retryAt = new Map()
const loader = new GLTFLoader()

function failed(type) {
  templates.delete(type)
  retryAt.set(type, Date.now() + 15000)
  return false
}

// Only fetch the animals in view. The gallery can also request one explicitly
// without switching the graphics mode of the game.
export function preloadBeast(type) {
  if (templates.has(type)) return Promise.resolve(true)
  if (pending.has(type)) return pending.get(type)
  if (!beastTypes.includes(type) || typeof window === 'undefined' || typeof fetch === 'undefined' ||
      retryAt.get(type) > Date.now()) return Promise.resolve(false)
  const task = loader.loadAsync('./art/animals/' + type + '.glb').then(({ scene }) => {
    const bones = new Set()
    scene.traverse((part) => {
      if (!part.isMesh) return
      part.castShadow = part.receiveShadow = true
      if (part.isSkinnedMesh) for (const bone of part.skeleton.bones) bones.add(bone.name)
    })
    if (!requiredBones.every((bone) => bones.has(bone))) return failed(type)
    templates.set(type, scene)
    retryAt.delete(type)
    return true
  }).catch(() => failed(type)).finally(() => pending.delete(type))
  pending.set(type, task)
  return task
}

export function beastReady(type) {
  if (!beastTypes.includes(type) || getAvatarMode() !== 'realistic') return false
  if (templates.has(type)) return true
  if (!pending.has(type) && !(retryAt.get(type) > Date.now())) preloadBeast(type)
  return false
}

export function beastKeyFor(entity) {
  const type = entity.type !== 'player' ? entity.type
    : entity.vehicle === 'post' ? 'dun' : entity.saddle?.type || entity.mount
  return beastReady(type) ? type : null
}

export function realisticBeast(type, saddled = false) {
  const template = templates.get(type)
  if (!template) return null
  try {
    const root = new T.Group()
    const rig = cloneSkinned(template)
    root.add(rig)
    bindBeast(root, rig, type, saddled)
    if (typeof root.animate !== 'function') throw new Error('Missing animal animation')
    root.isRealisticBeast = true
    // Both bones follow the rendered skin, including turns and swimming.
    root.beastTargets = [rig.getObjectByName('head'), rig.getObjectByName('tail')]
    root.beastHitRadius = hitRadius[type]
    return root
  } catch {
    failed(type)
    return null
  }
}
