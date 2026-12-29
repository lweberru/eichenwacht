import * as T from './vendor/three.module.min.js'
import { GLTFLoader } from './vendor/GLTFLoader.js'
import { clone as cloneSkinned } from './vendor/SkeletonUtils.js'
import { relatives, dressBeast } from './rareBeasts.js'
import { bindBeast } from './beastMotion.js'
import { bindMonster, monsterTypes } from './monsterMotion.js'
import { foeWeapon } from './foes.js'

const hitRadius = {
  pinto: 0.53, dun: 0.53, frostmare: 0.53, wolf: 0.36, fox: 0.28, boar: 0.42,
  bear: 0.53, stag: 0.48, hare: 0.21, cow: 0.53, pig: 0.34,
}
export const beastTypes = Object.freeze([...Object.keys(hitRadius),...Object.keys(relatives)])
const supported = new Set([...beastTypes, ...monsterTypes])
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
// without changing the game scene.
export function preloadBeast(type) {
  type = relatives[type] || type
  if (templates.has(type)) return Promise.resolve(true)
  if (pending.has(type)) return pending.get(type)
  if (!supported.has(type) || typeof window === 'undefined' || typeof fetch === 'undefined' ||
      retryAt.get(type) > Date.now()) return Promise.resolve(false)
  const monster = monsterTypes.includes(type)
  const folder = monster ? 'monsters' : 'animals'
  const blade = type === 'skeleton' || type === 'warden'
  const task = Promise.all([loader.loadAsync('./art/' + folder + '/' + type + '.glb'),
    blade ? foeWeapon('sword-knight') : null]).then(([{ scene }, sword]) => {
    const bones = new Set()
    scene.traverse((part) => {
      if (!part.isMesh) return
      part.castShadow = part.receiveShadow = true
      if (part.isSkinnedMesh) for (const bone of part.skeleton.bones) bones.add(bone.name)
    })
    const needed = monster ? ['rootbone', 'spine', 'head'] : requiredBones
    if (!needed.every((bone) => bones.has(bone))) return failed(type)
    if (sword) {
      const grip = scene.getObjectByName('handR')
      const carried = sword.clone(true)
      carried.name = 'graveSword'
      carried.scale.setScalar(type === 'warden' ? 1.15 : 0.9)
      carried.position.set(-0.02, -0.035, 0.08)
      grip.add(carried)
    }
    templates.set(type, scene)
    retryAt.delete(type)
    return true
  }).catch(() => failed(type)).finally(() => pending.delete(type))
  pending.set(type, task)
  return task
}

export function beastReady(type) {
  type = relatives[type] || type
  if (!supported.has(type)) return false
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
  const base = relatives[type] || type
  const template = templates.get(base)
  if (!template) return null
  try {
    const root = new T.Group()
    const rig = cloneSkinned(template)
    root.add(rig)
    if (monsterTypes.includes(type)) bindMonster(root, rig, type)
    else {
      bindBeast(root, rig, base, saddled)
      if (base !== type) dressBeast(type,rig)
    }
    if (typeof root.animate !== 'function') throw new Error('Missing animal animation')
    root.bodyType = base
    root.isRealisticBeast = true
    // Both bones follow the rendered skin, including turns and swimming.
    root.beastTargets = [rig.getObjectByName('head'), rig.getObjectByName(root.isMonsterRig ? 'spine' : 'tail')]
    root.beastHitRadius = hitRadius[base] ?? 0.4
    return root
  } catch {
    failed(base)
    return null
  }
}
