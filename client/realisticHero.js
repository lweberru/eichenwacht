import { keepsakeModel, dressMount } from './keepsakeModels.js'
import { mantleColors } from './keepsakes.js'
import { parkSeatTop } from './civic.js'
import { avatarFit } from './avatarFit.js'
import { weaponEffect, socketEffect, combineEffects } from './runeEffects.js'
import { runeItems, runeScript } from './runeLore.js'
import * as T from './vendor/three.module.min.js'
import { combatModels, gradedWeapon } from './weaponGrades.js'
import { GLTFLoader } from './vendor/GLTFLoader.js'
import { clone as cloneSkinned } from './vendor/SkeletonUtils.js'
import { loadEffects } from './effectModels.js'
import { avatarDyes, cloakBraid } from './avatarColors.js'
import { colors as paletteColors } from './world.js'
import { gear, qualities } from './equipment.js'
import { runes } from './enchanting.js'
import { smoothStep, seatHeight } from './mounts.js'
import { attachFlightRig } from './skyDragon.js'
import { animal, transport } from './models.js'
import { realisticBeast } from './beasts.js'
import { notifyAvatarReady } from './avatarReady.js'
export { onAvatarReady } from './avatarReady.js'
import { jumpGesture, rigLeg, seatFlex } from './locomotion.js'
import { attackPhase } from './motion.js'
import { bodyVariant, hairMaterial } from './portrait.js'
import { attachRegalia, drawInscription } from './avatarRegalia.js'

const { sin, cos, PI } = Math
const loader = new GLTFLoader()
const templates = new Map()
const loading = new Map()

const TIER_BASE = [0x687482, 0x3e7a54, 0x3474a8, 0x5c3c86, 0xb88428, 0xc84862]
const TIER_TRIM = [0x8b95a0, 0xd4a04a, 0xc8e4ff, 0xf2c64c, 0xffe488, 0xff98aa]
const TIER_GEM = [0xcbd5dc, 0x5ef08a, 0x4cc8ff, 0xd07cff, 0xffe478, 0xff708d]

const RUNE_SCRIPTS = {
  ember: ['ᚲ ᚱ ᚲ', '#ff7b33', '#ffd48a'],
  frost: ['ᛁ ᛇ ᛁ', '#58e4ff', '#d6fbff'],
  ward: ['ᛉ ᛟ ᛉ', '#ffd666', '#fff6c7'],
  focus: ['ᚨ ᛜ ᚨ', '#cb88ff', '#f3dcff'],
}

const runeMatCache = new Map()
const detailTexCache = new Map()

const peoples = ['', 'elf-', 'dwarf-', 'orc-']
const HERO_FILES = Object.create(null)
for (const prefix of peoples)
  for (const style of ['ranger', 'knight', 'mage'])
    for (const suffix of ['', '-f']) {
      const name = prefix + style + suffix
      HERO_FILES[name] = 'hero-' + name + '.glb'
    }
const weaponModels = { ...combatModels, pick: 'pickaxe', rod: 'fishing-rod', cloak: 'cloak', 'wood-axe': 'wood-axe' }
export async function weaponTemplate(mode) {
  const key = Object.hasOwn(weaponModels, mode) ? weaponModels[mode] : mode
  if (!Object.values(weaponModels).includes(key)) return
  await loadTemplate(key, './art/weapons/' + key + '.glb')
  return templates.get(key)
}

function heldModel(kit, weapon = kit.weapon) {
  return kit.workTool === 'axe' ? 'wood-axe' : weaponModels[weapon]
}

export function resolveHeroKey(kind, kit = {}, weapon = '') {
  const female = kind === 'female' || kit?.look?.gender === 1
  const hasArmor = kit?.armorTier !== undefined
  const w = kit?.poseWeapon || weapon || kit?.weapon || ''
  const role = hasArmor ? 'knight' : w === 'magic' || (kit?.outfit ?? 0) >= 3 ? 'mage' : 'ranger'
  const prefix = peoples[kit.look?.race] ?? ''
  return prefix + role + (female ? '-f' : '')
}

// Loading a stranger's body must not rebuild characters that are already walking.
export function avatarRevision(kit) {
  return [
    resolveHeroKey('', kit),
    kit.workTool || '',
    templates.has(heldModel(kit)),
    kit.shieldTier !== undefined && templates.has('shield-knight'),
    !!(kit.mantle || kit.accessories?.includes('cloak')) && templates.has('cloak'),
  ].join('/')
}

// In the donor A-pose, some fingertips and sleeves were closer to belt
// pouches than to their own forearm. Follow mesh edges below the armpits
// to separate those surfaces before the first clone uses the shared skin.
function separateSleeves(model, key) {
  const race = Math.max(0, peoples.findIndex((prefix) => prefix && key.startsWith(prefix)))
  const cut = [0.68, 0.66, 0.55, 0.61][race]
  model.traverse((part) => {
    if (!part.isSkinnedMesh || part.material.name !== 'Material_0') return
    const { position: p, skinIndex: ids, skinWeight: weights } = part.geometry.attributes
    if (!part.geometry.index || !p || !ids || !weights) return
    const bones = part.skeleton.bones.map((b) => b.name)
    const arm = bones.map((name) => /arm|hand|thumb|index|middle|ring|pinky/.test(name))
    const parent = Int32Array.from({ length: p.count }, (_, i) => i)
    const island = (i) => {
      while (parent[i] !== i) i = parent[i] = parent[parent[i]]
      return i
    }
    const join = (i, j) => { parent[island(i)] = island(j) }
    const seams = new Map()
    const below = (i) => p.getY(i) < cut * 2 - 1
    for (let i = 0; i < p.count; i++) {
      if (!below(i)) continue
      // The exporter duplicates quantized positions at UV seams.
      const xyz = p.getX(i) + p.getY(i) * 65536 + p.getZ(i) * 4294967296
      if (seams.has(xyz)) join(i, seams.get(xyz))
      else seams.set(xyz, i)
    }
    const triangles = part.geometry.index.array
    for (let i = 0; i < triangles.length; i += 3) {
      for (let j = 0; j < 3; j++) {
        const a = triangles[i + j], b = triangles[i + (j + 1) % 3]
        if (below(a) && below(b)) join(a, b)
      }
    }
    const torso = new Set(), sleeves = new Set()
    for (let i = 0; i < p.count; i++) {
      if (!below(i)) continue
      if (Math.abs(p.getX(i)) < 0.15) torso.add(island(i))
      if (Math.abs(p.getX(i)) > 0.42) sleeves.add(island(i))
    }
    const kept = [0, 0, 0, 0]
    for (let i = 0; i < p.count; i++) {
      if (!below(i)) continue
      const group = island(i), limb = sleeves.has(group)
      if (limb === torso.has(group)) continue
      // Fade back into the original shoulder blend near the armpit.
      const retain = smoothStep((p.getY(i) + 1) / 2, cut - 0.036, cut)
      let sum = 0, mixed = false
      for (let j = 0; j < 4; j++) {
        const weight = weights.getComponent(i, j)
        const keep = arm[ids.getComponent(i, j)] === limb
        if (!keep && weight > 0) mixed = true
        kept[j] = keep ? weight : weight * retain
        sum += kept[j]
      }
      if (!mixed) continue
      if (sum) weights.setXYZW(i, kept[0] / sum, kept[1] / sum, kept[2] / sum, kept[3] / sum)
      else {
        const side = p.getX(i) > 0 ? 'l' : 'r'
        const wrist = [0.52, 0.5, 0.4, 0.46][race]
        const segment = p.getY(i) < wrist * 2 - 1 ? 'hand_' : 'lowerarm_'
        ids.setX(i, bones.indexOf(limb ? segment + side : 'pelvis'))
        weights.setXYZW(i, 1, 0, 0, 0)
      }
    }
  })
}

const retryAt = new Map()
function loadTemplate(key, url) {
  if (templates.has(key) || retryAt.get(key) > Date.now()) return
  if (!loading.has(key)) {
    const job = loader.loadAsync(url).then(
      (gltf) => {
        if (HERO_FILES[key]) separateSleeves(gltf.scene, key)
        templates.set(key, gltf.scene)
        loading.delete(key)
        retryAt.delete(key)
        notifyAvatarReady()
      },
      () => {
        loading.delete(key)
        retryAt.set(key, Date.now() + 15000)
      },
    )
    loading.set(key, job)
  }
  return loading.get(key)
}

export function preloadAvatar(kind, kit = {}, weapon = '') {
  if (typeof window === 'undefined' || typeof fetch === 'undefined') return
  const modelKey = HERO_FILES[kind] ? kind : resolveHeroKey(kind, kit, weapon)
  const held = heldModel(kit, weapon || kit.weapon)
  return Promise.all([
    loadTemplate(modelKey, './art/avatars/' + HERO_FILES[modelKey]),
    held && loadTemplate(held, './art/weapons/' + held + '.glb'),
    kit.shieldTier !== undefined && loadTemplate('shield-knight', './art/weapons/shield-knight.glb'),
    (kit.mantle || kit.accessories?.includes('cloak')) && loadTemplate('cloak', './art/weapons/cloak.glb'),
  ])
}

export function isRealisticReady(kind, kit = {}, weapon = '') {
  const modelKey = HERO_FILES[kind] ? kind : resolveHeroKey(kind, kit, weapon)
  const ready = templates.has(modelKey)
  const held = heldModel(kit, weapon || kit.weapon)
  const missing = (key) => !templates.has(key) && !loading.has(key) && !(retryAt.get(key) > Date.now())
  if ((!ready && missing(modelKey)) || (held && missing(held)) ||
    (kit.shieldTier !== undefined && missing('shield-knight')) ||
    ((kit.mantle || kit.accessories?.includes('cloak')) && missing('cloak'))) preloadAvatar(modelKey, kit, weapon)
  return ready
}

// High-detail procedural RPG PBR textures (albedo detail + bump map) painted once per style.
// Costs 0 KB of network download and eliminates smooth "Playmobil" plastic look completely!
function getDetailPair(kind, trimHex = '#d9a44a') {
  if (typeof document === 'undefined') return { map: null, bump: null }
  const key = kind + ':' + trimHex
  if (detailTexCache.has(key)) return detailTexCache.get(key)

  const S = 256
  const cMap = document.createElement('canvas')
  const cBump = document.createElement('canvas')
  cMap.width = cMap.height = cBump.width = cBump.height = S
  const gm = cMap.getContext('2d')
  const gb = cBump.getContext('2d')

  gm.fillStyle = '#e6e6e6'
  gm.fillRect(0, 0, S, S)
  gb.fillStyle = '#808080'
  gb.fillRect(0, 0, S, S)

  if (kind === 'armor') {
    // Forged steel + interlocking chainmail band at collar/waist + engraved medieval filigree & rivets!
    for (let i = 0; i < 600; i++) {
      const x = (i * 53) % S,
        y = (i * 97) % S
      gm.fillStyle = i % 2 ? 'rgba(255,255,255,0.06)' : 'rgba(20,25,35,0.09)'
      gm.beginPath()
      gm.arc(x, y, 2 + (i % 4), 0, PI * 2)
      gm.fill()
      gb.fillStyle = i % 2 ? 'rgba(180,180,180,0.22)' : 'rgba(80,80,80,0.22)'
      gb.beginPath()
      gb.arc(x, y, 2 + (i % 4), 0, PI * 2)
      gb.fill()
    }
    // Segmented horizontal fauld plate seams near bottom (v = 0..0.28 -> y = 185..256)
    for (const y of [192, 214, 236]) {
      gm.fillStyle = 'rgba(25,28,36,0.55)'
      gm.fillRect(0, y, S, 4)
      gm.fillStyle = trimHex
      gm.fillRect(0, y - 3, S, 3)
      gb.fillStyle = '#252525'
      gb.fillRect(0, y, S, 4)
      gb.fillStyle = '#ececec'
      gb.fillRect(0, y - 3, S, 3)
    }
    // Subtle chainmail rings near top neckline
    gm.strokeStyle = 'rgba(30,35,44,0.45)'
    gb.strokeStyle = '#c8c8c8'
    gm.lineWidth = 1.4
    gb.lineWidth = 1.4
    for (let y = 6; y < 38; y += 7) {
      for (let x = (y % 14) / 2; x < S; x += 8) {
        gm.beginPath()
        gm.arc(x, y, 3.2, 0, PI * 2)
        gm.stroke()
        gb.beginPath()
        gb.arc(x, y, 3.2, 0, PI * 2)
        gb.stroke()
      }
    }
    // Engraved medieval breastplate V-filigree & border scrollwork centered at front (u = 0.5 -> x = 128)
    gm.strokeStyle = trimHex
    gb.strokeStyle = '#f4f4f4'
    gm.lineWidth = 4
    gb.lineWidth = 4
    gm.beginPath()
    gm.moveTo(86, 46)
    gm.quadraticCurveTo(128, 72, 170, 46)
    gm.moveTo(96, 78)
    gm.lineTo(128, 152)
    gm.lineTo(160, 78)
    gm.moveTo(128, 56)
    gm.lineTo(128, 178)
    gm.stroke()
    gb.beginPath()
    gb.moveTo(86, 46)
    gb.quadraticCurveTo(128, 72, 170, 46)
    gb.moveTo(96, 78)
    gb.lineTo(128, 152)
    gb.lineTo(160, 78)
    gb.moveTo(128, 56)
    gb.lineTo(128, 178)
    gb.stroke()
    // Rivets along border
    for (let x = 12; x < S; x += 18) {
      for (const y of [44, 184]) {
        gm.fillStyle = trimHex
        gm.beginPath()
        gm.arc(x, y, 2.6, 0, PI * 2)
        gm.fill()
        gb.fillStyle = '#ffffff'
        gb.beginPath()
        gb.arc(x, y, 2.6, 0, PI * 2)
        gb.fill()
      }
    }
  } else if (kind === 'tunic') {
    // Quilted medieval leather/cloth weave + central laced front + stitched seams + hem embroidery!
    for (let y = 0; y < S; y += 6) {
      for (let x = 0; x < S; x += 6) {
        const alt = ((x + y) / 6) % 2 === 0
        gm.fillStyle = alt ? 'rgba(255,255,255,0.06)' : 'rgba(15,15,20,0.08)'
        gm.fillRect(x, y, 3, 3)
        gb.fillStyle = alt ? '#989898' : '#6c6c6c'
        gb.fillRect(x, y, 3, 3)
      }
    }
    // Quilted diamond gambeson stitching
    gm.strokeStyle = 'rgba(20,18,16,0.22)'
    gb.strokeStyle = '#505050'
    gm.lineWidth = 1.5
    gb.lineWidth = 1.5
    for (let i = -S; i < S * 2; i += 28) {
      gm.beginPath()
      gm.moveTo(i, 0)
      gm.lineTo(i + S, S)
      gm.moveTo(i, S)
      gm.lineTo(i + S, 0)
      gm.stroke()
      gb.beginPath()
      gb.moveTo(i, 0)
      gb.lineTo(i + S, S)
      gb.moveTo(i, S)
      gb.lineTo(i + S, 0)
      gb.stroke()
    }
    // Front center laced jerkin opening (x = 128)
    gm.fillStyle = 'rgba(18,14,12,0.52)'
    gm.fillRect(121, 18, 14, 195)
    gm.strokeStyle = trimHex
    gb.strokeStyle = '#f0f0f0'
    gm.lineWidth = 2.5
    gb.lineWidth = 2.5
    for (let y = 32; y < 195; y += 18) {
      gm.beginPath()
      gm.moveTo(118, y)
      gm.lineTo(138, y + 11)
      gm.moveTo(138, y)
      gm.lineTo(118, y + 11)
      gm.stroke()
      gb.beginPath()
      gb.moveTo(118, y)
      gb.lineTo(138, y + 11)
      gb.moveTo(138, y)
      gb.lineTo(118, y + 11)
      gb.stroke()
    }
    // Decorative collar & bottom hem border
    gm.fillStyle = trimHex
    gm.fillRect(0, 236, S, 10)
    gm.fillRect(0, 6, S, 7)
    gb.fillStyle = '#e0e0e0'
    gb.fillRect(0, 236, S, 10)
  } else if (kind === 'leather') {
    // Weathered full-grain leather + stitched borders + crossed straps!
    for (let i = 0; i < 1400; i++) {
      const x = (i * 41) % S,
        y = (i * 83) % S
      gm.fillStyle = i % 3 ? 'rgba(255,240,220,0.06)' : 'rgba(20,10,5,0.14)'
      gm.fillRect(x, y, 2, 2)
      gb.fillStyle = i % 3 ? '#969696' : '#646464'
      gb.fillRect(x, y, 2, 2)
    }
    // Strapped leather wraps + metallic buckle rivets
    for (const y of [48, 128, 208]) {
      gm.fillStyle = 'rgba(20,10,4,0.45)'
      gm.fillRect(0, y, S, 14)
      gm.strokeStyle = trimHex
      gm.setLineDash([6, 5])
      gm.lineWidth = 2
      gm.beginPath()
      gm.moveTo(0, y + 3)
      gm.lineTo(S, y + 3)
      gm.moveTo(0, y + 11)
      gm.lineTo(S, y + 11)
      gm.stroke()
      gm.setLineDash([])
      gb.fillStyle = '#dcdcdc'
      gb.fillRect(0, y, S, 14)
    }
  } else if (kind === 'cloak') {
    // Heavy woven wool fabric + ornate embroidered hem border!
    for (let y = 0; y < S; y += 3) {
      for (let x = 0; x < S; x += 3) {
        const v = (x + y * 2) % 6 === 0
        gm.fillStyle = v ? 'rgba(255,255,255,0.06)' : 'rgba(10,12,15,0.09)'
        gm.fillRect(x, y, 2, 2)
        gb.fillStyle = v ? '#989898' : '#686868'
        gb.fillRect(x, y, 2, 2)
      }
    }
    // Subtle vertical fold depth shading
    for (let x = 0; x < S; x += 28) {
      const gr = gm.createLinearGradient(x, 0, x + 28, 0)
      gr.addColorStop(0, 'rgba(0,0,0,0.16)')
      gr.addColorStop(0.5, 'rgba(255,255,255,0.06)')
      gr.addColorStop(1, 'rgba(0,0,0,0.16)')
      gm.fillStyle = gr
      gm.fillRect(x, 0, 28, S)
    }
    // Ornate medieval embroidered hem trim along bottom (v = 0 -> y = 230..256)
    gm.fillStyle = 'rgba(15,12,10,0.42)'
    gm.fillRect(0, 224, S, 32)
    gm.fillStyle = trimHex
    gm.fillRect(0, 226, S, 4)
    gm.fillRect(0, 248, S, 4)
    gm.strokeStyle = trimHex
    gm.lineWidth = 2.5
    for (let x = 8; x < S; x += 16) {
      gm.beginPath()
      gm.moveTo(x, 232)
      gm.lineTo(x + 7, 239)
      gm.lineTo(x, 246)
      gm.lineTo(x - 7, 239)
      gm.closePath()
      gm.stroke()
    }
    gb.fillStyle = '#e0e0e0'
    gb.fillRect(0, 226, S, 26)
  } else {
    // Trousers / cloth weave with seam lines
    for (let y = 0; y < S; y += 4) {
      for (let x = 0; x < S; x += 4) {
        const alt = ((x + y) / 4) % 2 === 0
        gm.fillStyle = alt ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.09)'
        gm.fillRect(x, y, 2, 2)
        gb.fillStyle = alt ? '#949494' : '#6e6e6e'
        gb.fillRect(x, y, 2, 2)
      }
    }
    gm.strokeStyle = 'rgba(12,12,14,0.35)'
    gm.lineWidth = 2
    gm.strokeRect(126, 0, 4, S)
  }

  const map = new T.CanvasTexture(cMap)
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.colorSpace = T.SRGBColorSpace
  map.needsUpdate = true
  const bump = new T.CanvasTexture(cBump)
  bump.wrapS = bump.wrapT = T.RepeatWrapping
  bump.needsUpdate = true
  const pair = { map, bump }
  detailTexCache.set(key, pair)
  return pair
}

function makeMat(
  color,
  {
    metalness = 0.1,
    roughness = 0.65,
    emissive = 0,
    emissiveIntensity = 0,
    detail = null,
    trimHex = '#d9a44a',
    bumpScale = 0.022,
  } = {},
) {
  const mat = new T.MeshStandardMaterial({
    color,
    metalness,
    roughness,
    emissive: emissive ? new T.Color(emissive) : new T.Color(0x000000),
    emissiveIntensity,
    side: T.DoubleSide,
  })
  if (detail) {
    const { map, bump } = getDetailPair(detail, trimHex)
    if (map) mat.map = map
    if (bump) {
      mat.bumpMap = bump
      mat.bumpScale = bumpScale
    }
  }
  return mat
}

function hexStr(n) {
  return '#' + (n & 0xffffff).toString(16).padStart(6, '0')
}

// Geometry is immutable. Opacity, position and animation phase belong to the wearer.
const scriptPlane = new T.PlaneGeometry(1, 1)
const sparkCore = new T.OctahedronGeometry(0.048)
const sparkHalo = new T.TorusGeometry(0.088, 0.009, 6, 16)
const sparkMote = new T.OctahedronGeometry(0.024)
const torchShaft = new T.CylinderGeometry(0.018, 0.015, 0.52, 7)
const torchTip = new T.ConeGeometry(0.06, 0.16, 7)

function runePlate(runeId, w, h) {
  const spec = RUNE_SCRIPTS[runeId] || runeScript(runeItems[runeId])
  if (!spec) return null
  if (!runeMatCache.has(runeId)) {
    let tex = null
    if (typeof document !== 'undefined') {
      const c = document.createElement('canvas')
      c.width = 256
      c.height = 96
      const g = c.getContext('2d')
      drawInscription(g, spec)
      tex = new T.CanvasTexture(c)
      tex.needsUpdate = true
    }
    runeMatCache.set(
      runeId,
      new T.MeshBasicMaterial({
        map: tex,
        color: tex ? 0xffffff : runes[runeId]?.hex || 0xffdf78,
        transparent: true,
        opacity: 0.94,
        blending: T.AdditiveBlending,
        depthWrite: false,
        side: T.DoubleSide,
      }),
    )
  }
  const mesh = new T.Mesh(scriptPlane, runeMatCache.get(runeId))
  mesh.scale.set(w,h,1)
  return mesh
}

function dancingWisp(colorHex) {
  const group = new T.Group()
  const mat = new T.MeshBasicMaterial({
    color: colorHex,
    transparent: true,
    opacity: 0,
    blending: T.AdditiveBlending,
    depthWrite: false,
  })
  const core = new T.Mesh(sparkCore, mat)
  const halo = new T.Mesh(sparkHalo, mat)
  group.add(core, halo)
  const trail = []
  for (let i = 0; i < 4; i++) {
    const m = new T.Mesh(sparkMote, mat)
    group.add(m)
    trail.push(m)
  }
  group.userData = { core, halo, trail, mat }
  return group
}

// Coordinates in metres in the exported prop's own frame, before the
// grip rotates with the wrist. The origin of an asymmetric model lies
// between its extremes, so it need not coincide with the shaft.
const mounts = {
  'bow-ranger': { yaw: -PI / 2, grip: [0.084, 0, 0], rune: [0.092, 0.195, 0.023, 0.156, 0.069] },
  'sword-knight': { yaw: -PI / 2, tip: [0, 0.966, 0], rune: [0, 0.4, 0.014, 0.3, 0.107] },
  'staff-mage': { grip: [0.061, 0, 0], tip: [0, 0.885, 0.025], rune: [-0.036, 0.36, 0.05, 0.23, 0.105, true] },
  'battle-axe': { yaw: -PI / 2, tip: [0.227, 0.742, 0], rune: [0.113, 0.721, 0.029, 0.236, 0.103] },
  'war-mace': { yaw: -PI / 2, tip: [-0.012, 0.802, 0.02], rune: [0, 0.375, 0.032, 0.22, 0.088] },
  rapier: { yaw: -PI / 2, grip: [0.054, 0, 0], tip: [0.052, 1.085, 0.001], rune: [0.055, 0.41, 0.012, 0.19, 0.069] },
  crossbow: { yaw: PI, tip: [0, 0.672, 0.066], rune: [0, 0.296, 0.047, 0.19, 0.073, true] },
  'wood-axe': { yaw: -PI / 2, tip: [0.313, 0.654, 0] },
  pickaxe: { yaw: -PI / 2, tip: [0.355, 0.799, 0] },
  'fishing-rod': { tip: [0.015, 2.132, 0.005], width: 0.6 },
}

function engrave(model, rune, [x, y, depth, width, height, side], shield = false) {
  const plate = runePlate(rune, width, height)
  if (!plate) return
  // Float the lettering just above the raised bow jewel and shield bezel.
  if (model.getObjectByName('weaponOrnaments')) {
    if (shield) {
      y = 0.159
      depth = 0.069
    } else if (model.name === 'bow-ranger') depth = 0.044
  }
  plate.name = shield ? 'shieldRune' : 'weaponRune'
  plate.rotation.z = shield ? 0 : PI / 2
  plate.rotation.y = side ? PI / 2 : 0
  plate.position.set(x + (side ? depth : 0), y, side ? 0 : depth)
  model.add(plate)
  if (!shield) {
    const reverse = plate.clone()
    reverse.position.set(x - (side ? depth : 0), y, side ? 0 : -depth)
    reverse.rotation.y += PI
    model.add(reverse)
  }
}

function projectile(bolt) {
  const arrow = new T.Group()
  arrow.name = bolt ? 'bolt' : 'arrow'
  loadEffects()?.then((shapes) => {
    if (!shapes) return
    const model = new T.Mesh(bolt ? shapes.quarrel : shapes.arrow,
      new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide, roughness: 0.41 }))
    model.position.z = 0.465
    model.rotation.x = PI / 2
    model.scale.set(0.65, 0.93, 0.65)
    arrow.add(model)
  })
  if (bolt) arrow.scale.z = 0.6
  return arrow
}

function buildWeaponMesh(weapon, tier, runeId, accentHex) {
  const g = new T.Group()
  const wt = tier || 0
  const rHex = runeId && runes[runeId]?.hex
  const trimCol = TIER_TRIM[wt] || TIER_TRIM[0]
  const gemCol = rHex || TIER_GEM[wt] || TIER_GEM[0]
  const edgeCol = wt ? parseInt(qualities[wt].color.slice(1), 16) : 0xd6e6f4
  const gripMat = makeMat(accentHex || 0x5c3922, { metalness: 0.06, roughness: 0.65, detail: 'leather', bumpScale: 0.014 })
  const woodMat = makeMat(wt >= 4 ? 0x6b471b : wt >= 3 ? 0x352248 : 0x5c3922, {
    metalness: 0.08,
    roughness: 0.62,
    detail: 'leather',
    bumpScale: 0.012,
  })
  const metalMat = makeMat(edgeCol, { metalness: 0.88, roughness: 0.2, detail: 'armor', trimHex: hexStr(trimCol), bumpScale: 0.012 })
  const trimMat = makeMat(trimCol, {
    metalness: 0.92,
    roughness: 0.18,
    emissive: wt >= 4 ? 0xffbe59 : 0,
    emissiveIntensity: wt >= 4 ? 0.35 : 0,
  })
  const gemMat = makeMat(gemCol, { metalness: 0.15, roughness: 0.08, emissive: gemCol, emissiveIntensity: 0.95 })

  const add = (geo, mat, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) => {
    const m = new T.Mesh(geo, mat)
    m.position.set(x, y, z)
    m.rotation.set(rx, ry, rz)
    m.scale.set(sx, sy, sz)
    g.add(m)
    return m
  }

  if (weapon === 'magic') {
    add(new T.CylinderGeometry(0.018, 0.015, 1.48 + wt * 0.05, 10), woodMat, 0, 0.38, 0)
    add(new T.CylinderGeometry(0.022, 0.022, 0.18, 10), gripMat, 0, 0.02, 0)
    if (wt >= 1) {
      for (const y of [-0.15, 0.35, 0.88, 1.05]) add(new T.CylinderGeometry(0.025, 0.025, 0.035, 10), trimMat, 0, y, 0)
    }
    if (wt === 0) {
      add(new T.CylinderGeometry(0.012, 0.014, 0.24, 6), woodMat, -0.05, 1.15, 0, 0, 0, 0.42)
      add(new T.CylinderGeometry(0.012, 0.014, 0.22, 6), woodMat, 0.05, 1.14, 0, 0, 0, -0.38)
      add(new T.OctahedronGeometry(0.048), gemMat, 0, 1.14, 0)
    } else if (wt === 1) {
      add(new T.BoxGeometry(0.28, 0.045, 0.045), trimMat, 0, 1.08, 0)
      add(new T.ConeGeometry(0.072, 0.28, 6), gemMat, 0, 1.24, 0)
    } else if (wt === 2) {
      for (const s of [-1, 1]) {
        add(new T.TorusGeometry(0.14, 0.018, 6, 12, PI * 0.85), trimMat, s * 0.04, 1.24, 0, 0, 0, s > 0 ? -0.4 : PI - 0.4)
        add(new T.OctahedronGeometry(0.038), gemMat, s * 0.16, 1.38, 0)
      }
      add(new T.OctahedronGeometry(0.088), gemMat, 0, 1.26, 0)
    } else if (wt === 3) {
      add(new T.BoxGeometry(0.36, 0.05, 0.05), trimMat, 0, 1.12, 0)
      for (const s of [-1, 1]) add(new T.CylinderGeometry(0.014, 0.02, 0.36, 8), trimMat, s * 0.16, 1.3, 0)
      add(new T.TorusGeometry(0.16, 0.02, 8, 18), trimMat, 0, 1.3, 0)
      add(new T.OctahedronGeometry(0.11), gemMat, 0, 1.3, 0)
    } else {
      add(new T.TorusGeometry(0.2, 0.024, 8, 20), trimMat, 0, 1.34, 0)
      for (let i = 0; i < 8; i++) {
        const a = (i * PI) / 4
        add(new T.ConeGeometry(0.022, 0.14, 4), trimMat, cos(a) * 0.24, 1.34 + sin(a) * 0.24, 0, 0, 0, a - PI / 2)
      }
      add(new T.OctahedronGeometry(0.12), gemMat, 0, 1.34, 0)
    }
  } else if (weapon === 'axe') {
    add(new T.CylinderGeometry(0.02, 0.018, 1.12 + wt * 0.05, 8), woodMat, 0, 0.34, 0)
    add(new T.CylinderGeometry(0.024, 0.023, 0.2, 8), gripMat, 0, 0.04, 0)
    const blades = wt >= 2 ? [1, -1] : [1]
    for (const s of blades) {
      add(
        new T.CylinderGeometry(0.16 + wt * 0.02, 0.13 + wt * 0.015, 0.035, 10, 1, false, 0, PI),
        metalMat,
        s * 0.08,
        0.82,
        0,
        0,
        0,
        s > 0 ? -PI / 2 : PI / 2,
      )
    }
    if (wt >= 1) add(new T.ConeGeometry(0.035, 0.18, 6), trimMat, 0, 0.98, 0)
    if (wt >= 2) add(new T.OctahedronGeometry(0.055), gemMat, 0, 0.82, 0.03)
  } else if (weapon === 'mace') {
    add(new T.CylinderGeometry(0.02, 0.018, 0.92 + wt * 0.04, 8), woodMat, 0, 0.28, 0)
    add(new T.CylinderGeometry(0.024, 0.023, 0.18, 8), gripMat, 0, 0.02, 0)
    add(new T.SphereGeometry(0.1 + wt * 0.012, 10, 8), metalMat, 0, 0.78, 0)
    const fl = wt >= 3 ? 8 : wt >= 2 ? 6 : 4
    for (let i = 0; i < fl; i++)
      add(new T.BoxGeometry(0.28 + wt * 0.03, 0.18, 0.025), wt >= 2 ? gemMat : metalMat, 0, 0.78, 0, 0, (i * PI) / fl, 0)
    if (wt >= 1) add(new T.ConeGeometry(0.04, 0.18, 6), trimMat, 0, 0.96, 0)
  } else if (weapon === 'archery') {
    // Sleek medieval recurve longbow with leather-wrapped grip & taut bowstring!
    const br = 0.52 + wt * 0.025
    add(new T.TorusGeometry(br, 0.017, 8, 22, PI * 0.94), wt >= 3 ? trimMat : woodMat, -br * 0.42, 0, 0, 0, 0, -PI * 0.47)
    add(new T.CylinderGeometry(0.021, 0.021, 0.14, 8), gripMat, br * 0.58, 0, 0)
    add(new T.CylinderGeometry(0.004, 0.004, br * 1.98, 6), wt >= 2 ? gemMat : makeMat(0xefe6cf), -br * 0.36, 0, 0)
  } else if (weapon === 'crossbow') {
    add(new T.BoxGeometry(0.08, 0.07, 0.72), woodMat, 0, 0.08, 0.22)
    add(new T.BoxGeometry(0.68 + wt * 0.05, 0.035, 0.06), metalMat, 0, 0.1, 0.48)
    add(new T.CylinderGeometry(0.012, 0.012, 0.56, 6), trimMat, 0, 0.13, 0.28, PI / 2, 0, 0)
  } else if (weapon === 'rod') {
    // Sculpted medieval fishing rod with brass reel & line guides
    add(new T.CylinderGeometry(0.015, 0.018, 0.42, 8), gripMat, 0, 0.08, 0)
    add(new T.CylinderGeometry(0.005, 0.013, 1.85, 8), woodMat, 0, 1.2, 0)
    add(new T.CylinderGeometry(0.042, 0.042, 0.032, 10), trimMat, 0, 0.24, 0.04, 0, 0, PI / 2)
    for (const y of [0.55, 1.05, 1.55, 2.05]) add(new T.TorusGeometry(0.014, 0.003, 6, 10), trimMat, 0, y, 0.016)
  } else if (weapon === 'pick') {
    // Curved iron-headed mining pickaxe
    add(new T.CylinderGeometry(0.018, 0.016, 1.05, 8), woodMat, 0, 0.34, 0)
    add(new T.CylinderGeometry(0.024, 0.024, 0.14, 8), trimMat, 0, 0.84, 0)
    for (const s of [-1, 1]) {
      add(new T.ConeGeometry(0.036, 0.36, 6), metalMat, 0, 0.82, s * 0.19, s * (PI * 0.56), 0, 0)
    }
  } else if (weapon === 'fencing') {
    add(new T.CylinderGeometry(0.015, 0.014, 0.22, 8), gripMat, 0, 0, 0)
    add(new T.SphereGeometry(0.085 + wt * 0.012, 10, 8, 0, PI * 2, 0, PI * 0.55), trimMat, 0, 0.12, 0, PI, 0, 0)
    add(new T.ConeGeometry(0.024, 1.02 + wt * 0.06, 6), metalMat, 0, 0.64, 0)
    if (wt >= 1) add(new T.OctahedronGeometry(0.038), gemMat, 0, 0.14, 0.06)
  } else {
    // Broadsword / Knight's Greatsword with fuller groove, ornate crossguard, pommel & leather grip
    const bl = 0.88 + wt * 0.07
    add(new T.CylinderGeometry(0.017, 0.015, 0.24, 8), gripMat, 0, 0, 0)
    add(new T.OctahedronGeometry(0.036), trimMat, 0, -0.13, 0)
    add(new T.BoxGeometry(0.26 + wt * 0.04, 0.04, 0.045), trimMat, 0, 0.13, 0)
    if (wt >= 2) {
      for (const s of [-1, 1]) add(new T.BoxGeometry(0.11, 0.035, 0.04), trimMat, s * 0.16, 0.17, 0, 0, 0, s * 0.45)
    }
    add(new T.BoxGeometry(0.068 + wt * 0.008, bl, 0.02), metalMat, 0, 0.14 + bl * 0.5, 0)
    add(new T.BoxGeometry(0.018, bl * 0.78, 0.025), trimMat, 0, 0.14 + bl * 0.42, 0)
    add(new T.ConeGeometry(0.048 + wt * 0.006, 0.16, 4), metalMat, 0, 0.14 + bl + 0.08, 0, 0, PI / 4, 0)
    if (wt >= 1) add(new T.OctahedronGeometry(0.042), gemMat, 0, 0.14, 0.03)
  }

  if (runeId) {
    const plate = runePlate(runeId, 0.34, 0.11)
    if (plate) {
      plate.position.set(0, weapon === 'magic' ? 0.65 : 0.52, 0.03)
      plate.rotation.set(0, 0, PI / 2)
      g.add(plate)
    }
  }
  return g
}

function buildShieldMesh(tier, runeId, accentHex) {
  const g = new T.Group()
  const st = tier || 0
  const r = 0.28 + st * 0.022
  const trimCol = TIER_TRIM[st] || TIER_TRIM[0]
  const trimMat = makeMat(trimCol, { metalness: 0.92, roughness: 0.18 })
  const faceMat = makeMat(st === 0 ? accentHex || TIER_BASE[0] : TIER_BASE[st], {
    metalness: st >= 2 ? 0.82 : 0.25,
    roughness: 0.32,
    detail: st >= 2 ? 'armor' : 'leather',
    trimHex: hexStr(trimCol),
  })
  const boss = new T.Mesh(new T.CylinderGeometry(r, r * 0.96, 0.032, 16), trimMat)
  boss.rotation.x = PI / 2
  const face = new T.Mesh(new T.CylinderGeometry(r - 0.03, r - 0.03, 0.038, 16), faceMat)
  face.rotation.x = PI / 2
  const stud = new T.Mesh(new T.SphereGeometry(0.06, 10, 8), trimMat)
  stud.position.z = 0.025
  g.add(boss, face, stud)
  if (st >= 1) {
    const bar1 = new T.Mesh(new T.BoxGeometry(0.036, r * 1.65, 0.045), trimMat)
    const bar2 = new T.Mesh(new T.BoxGeometry(r * 1.65, 0.036, 0.045), trimMat)
    g.add(bar1, bar2)
  }
  if (runeId) {
    const plate = runePlate(runeId, 0.32, 0.13)
    if (plate) {
      plate.position.z = 0.045
      g.add(plate)
    }
  }
  return g
}

function buildPauldronMesh(tier, side) {
  const g = new T.Group()
  const st = tier || 0
  const trimCol = TIER_TRIM[st]
  const baseMat = makeMat(TIER_BASE[st], {
    metalness: st >= 1 ? 0.86 : 0.22,
    roughness: st >= 1 ? 0.24 : 0.52,
    detail: st >= 1 ? 'armor' : 'leather',
    trimHex: hexStr(trimCol),
  })
  const trimMat = makeMat(trimCol, { metalness: 0.92, roughness: 0.18 })
  const gemMat = makeMat(TIER_GEM[st], { metalness: 0.1, roughness: 0.08, emissive: TIER_GEM[st], emissiveIntensity: 0.95 })
  // Multi-lame articulated medieval pauldron (3 overlapping plates + bevelled trim!)
  const upper = new T.Mesh(new T.SphereGeometry(0.088 + st * 0.008, 12, 8, 0, PI * 2, 0, PI * 0.52), baseMat)
  const mid = new T.Mesh(new T.CylinderGeometry(0.084 + st * 0.007, 0.095 + st * 0.007, 0.044, 12, 1, true), baseMat)
  mid.position.y = -0.024
  const low = new T.Mesh(new T.CylinderGeometry(0.088 + st * 0.007, 0.098 + st * 0.007, 0.036, 12, 1, true), baseMat)
  low.position.y = -0.06
  const rim = new T.Mesh(new T.TorusGeometry(0.095 + st * 0.007, 0.011, 6, 14), trimMat)
  rim.rotation.x = PI / 2
  rim.position.y = -0.076
  g.add(upper, mid, low, rim)
  if (st >= 1) {
    const ridge = new T.Mesh(new T.BoxGeometry(0.08, 0.024, 0.125), trimMat)
    ridge.position.set(side * 0.038, 0.046, 0)
    ridge.rotation.z = side * 0.42
    g.add(ridge)
  }
  if (st === 3) {
    const sp = new T.Mesh(new T.ConeGeometry(0.018, 0.11, 6), trimMat)
    sp.position.set(side * 0.05, 0.1, 0)
    sp.rotation.z = -side * 0.5
    g.add(sp)
  }
  if (st >= 4) {
    const w1 = new T.Mesh(new T.BoxGeometry(0.145, 0.018, 0.075), trimMat)
    w1.position.set(side * 0.09, 0.078, -0.02)
    w1.rotation.z = side * 0.65
    g.add(w1)
  }
  if (st >= 1) {
    const gem = new T.Mesh(new T.OctahedronGeometry(0.022), gemMat)
    gem.position.set(0, 0.025, 0.088)
    g.add(gem)
  }
  return g
}

function buildQuiverMesh(accentHex) {
  const g = new T.Group()
  const leatherMat = makeMat(0x4b2916, { roughness: 0.62, detail: 'leather', trimHex: '#d4a04a' })
  const trimMat = makeMat(0xd4a04a, { metalness: 0.88, roughness: 0.24 })
  const shaftMat = makeMat(0x8e633b, { roughness: 0.72 })
  const fletchMat = makeMat(accentHex || 0xd6d1c2, { roughness: 0.82 })
  const tube = new T.Mesh(new T.CylinderGeometry(0.052, 0.036, 0.48, 10), leatherMat)
  const rim = new T.Mesh(new T.TorusGeometry(0.052, 0.008, 6, 12), trimMat)
  rim.rotation.x = PI / 2
  rim.position.y = 0.23
  g.add(tube, rim)
  for (let i = 0; i < 6; i++) {
    const a = (i * PI * 2) / 6
    const r = i === 0 ? 0 : 0.025
    const arrow = new T.Mesh(new T.CylinderGeometry(0.005, 0.005, 0.26, 6), shaftMat)
    arrow.position.set(cos(a) * r, 0.34 + (i % 2) * 0.02, sin(a) * r)
    arrow.rotation.set(cos(a) * 0.08, 0, sin(a) * 0.08)
    const fletch = new T.Mesh(new T.BoxGeometry(0.034, 0.08, 0.004), fletchMat)
    fletch.position.set(cos(a) * r, 0.44 + (i % 2) * 0.02, sin(a) * r)
    fletch.rotation.y = a
    g.add(arrow, fletch)
  }
  return g
}

export function realisticHero(variant = 'hero', tint = 0, weapon = 'blade', persona = '', kit = {}) {
  const look = kit.look || {}
  const heroKey = resolveHeroKey(look.gender === 1 ? 'female' : 'male', kit, weapon)
  const template = templates.get(heroKey)
  if (!template) return null

  const fit = avatarFit(heroKey, look.gender === 2)
  const root = new T.Group()
  const bodyWrap = new T.Group()
  const model = cloneSkinned(template)
  if (look.gender === 2) model.traverse(part => {
    if (part.isSkinnedMesh) part.geometry = bodyVariant(part.geometry)
  })
  bodyWrap.add(model)
  root.add(bodyWrap)

  const heights = [1, 1.055, 0.82, 1.09]
  const widths = [1, 0.98, 1, 1.12]
  const race = look.race || 0
  const genderScale = look.gender === 2 ? 0.97 : 1
  bodyWrap.scale.set(widths[race] * genderScale, heights[race] * genderScale, widths[race] * genderScale)

  const vehicle = kit.vehicle && transport(root, kit.vehicle)
  const sitting = !!(vehicle || kit.boat || kit.innSeat)
  const rider = !sitting && kit.mount
    ? (kit.realisticMount && realisticBeast(kit.mount, true)) || animal(kit.mount, true)
    : null
  if (rider) root.add(rider)
  if (rider?.isSkywing) attachFlightRig(root, bodyWrap, rider)
  if (rider && kit.harness) dressMount(rider)

  const pieceTiers = {}
  let relicGlow = 0
  for (const id of kit.accessories?.split(',') || []) {
    const v = gear[id]
    if (v) {
      pieceTiers[v.place] = v.tier || 0
      if (v.glow) relicGlow = v.glow
    }
  }
  const hasArmor = kit.armorTier !== undefined
  const armorTier = kit.armorTier || 0
  const accentHex = parseInt((paletteColors[tint] || '#0f8c94').slice(1), 16)

  // Collect bones and compute EXACT root-space X/Y/Z axis vectors in each bone's local space!
  // The GLB, maps, ornaments and shader geometry outlive any one actor.
  // Keep the original material references even if concealment replaces them.
  const owned = new Set()
  root.disposeAvatar = () => {
    for (const material of owned) material.dispose()
    owned.clear()
  }
  const bones = new Map()
  const rest = new Map()
  const axes = new Map()
  bodyWrap.updateWorldMatrix(true, true)
  // Exclude the race's non-uniform scale when reading rest rotations.
  const toBody = bodyWrap.matrixWorld.clone().invert()
  const localBone = (bone) => new T.Matrix4().multiplyMatrices(toBody, bone.matrixWorld)
  const tmpQ = new T.Quaternion()
  let face, body
  model.traverse((o) => {
    if (o.isBone) {
      bones.set(o.name, o)
      rest.set(o.name, o.quaternion.clone())
      localBone(o).decompose(new T.Vector3(), tmpQ, new T.Vector3())
      const inv = tmpQ.clone().invert()
      axes.set(o.name, {
        x: new T.Vector3(1, 0, 0).applyQuaternion(inv).normalize(),
        y: new T.Vector3(0, 1, 0).applyQuaternion(inv).normalize(),
        z: new T.Vector3(0, 0, 1).applyQuaternion(inv).normalize(),
      })
    }
    if (o.isMesh) {
      o.castShadow = true
      o.receiveShadow = true
      if (o.material) {
        o.material = o.material.clone()
        owned.add(o.material)
        o.material.side = T.DoubleSide
        if (o.material.name === 'Mat_Face') face = o
        if (o.material.name === 'Material_0') body = o
      }
    }
  })

  const accentDye = { value: new T.Vector4() }
  const dyes = avatarDyes(body, face, heroKey, accentDye, { ...pieceTiers, armor: kit.armorTier }, fit)
  // Measure before attaching gear and before applying the first pose.
  const joint = (name) => new T.Vector3().setFromMatrixPosition(localBone(bones.get(name)))
  const legs = ['l', 'r'].map((side) =>
    rigLeg(joint('thigh_' + side), joint('calf_' + side), joint('foot_' + side)),
  )
  const neck = joint('head').multiply(bodyWrap.scale)
  const hip = (rider || sitting) && joint('pelvis').multiply(bodyWrap.scale)
  // The park planks sit higher than tavern stools. Align the thigh joints
  // with the board once per model, accounting for the scaled leg thickness.
  const parkHeight = kit.parkSeat && hip
    ? parkSeatTop + hip.y - joint('thigh_l').y * bodyWrap.scale.y + 0.17 * bodyWrap.scale.y
    : 0
  const bSpine3 = bones.get('spine_03')
  const bHandR = bones.get('hand_r')
  const bHandL = bones.get('hand_l')
  // Store the fitted grip in each hand's bind space, before posing. An
  // animated wrist origin can be well outside the visible glove.
  root.pathBones = {
    chest: bSpine3, left: bHandL, right: bHandR,
    leftPalm: fit.palm[1].clone().applyMatrix4(localBone(bHandL).invert()),
    rightPalm: fit.palm[0].clone().applyMatrix4(localBone(bHandR).invert()),
  }

  // The gloves can be offset from the rig, even on bodies sharing a skeleton.
  const palm = left => fit.palm[left ? 1 : 0].clone().sub(joint(left ? 'hand_l' : 'hand_r'))

  // World-aligned bone attachment helper (compensates for both rig scale & bone roll!)
  const attachWorld = (bone, obj, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => {
    if (!bone || !obj) return obj
    const wq = new T.Quaternion(), scale = new T.Vector3()
    localBone(bone).decompose(new T.Vector3(), wq, scale)
    const wrap = new T.Group()
    wrap.quaternion.copy(wq).invert()
    wrap.scale.setScalar(1 / scale.y)
    obj.position.set(x, y, z)
    obj.rotation.set(rx, ry, rz)
    wrap.add(obj)
    bone.add(wrap)
    return obj
  }

  const isBow = weapon === 'archery'
  const isCrossbow = weapon === 'crossbow'
  const isRod = weapon === 'rod'
  const hasShield = bHandL && kit.shieldTier !== undefined && !kit.workTool &&
    !['archery', 'crossbow', 'rod', 'pick', 'gather'].includes(weapon)
  // Query each palm and sole after posing. These points stay in the horse's
  // coordinates even when the preview or an entire mounted player turns.
  function tackPoint(name, offset) {
    const marker = attachWorld(bones.get(name), new T.Object3D(), ...offset.toArray())
    const point = new T.Vector3()
    return () => rider.worldToLocal(marker.getWorldPosition(point))
  }
  const tack = rider?.updateTack && ['l', 'r'].map((side) => {
    const foot = 'foot_' + side
    return {
      hand: tackPoint('hand_' + side, palm(side === 'l')),
      sole: tackPoint(foot, new T.Vector3(0, -joint(foot).y - 0.012, 0.105)),
    }
  })
  // Unarmed fighters have no weapon mesh. Keep a palm anchor for martial
  // effects only, so ordinary punches never get a sword trail.
  if (bHandR && weapon === 'wrestle') {
    const fist = attachWorld(bHandR, new T.Object3D(), ...palm(false).toArray())
    const point = new T.Vector3()
    root.fist = () => fist.getWorldPosition(point)
  }
  const host = isBow ? bHandL : bHandR
  const restPitch = isBow ? 0 : weapon === 'magic' ? 0.24 : isRod ? 1.82 : PI * 0.48
  let grip, handWeapon, nockedArrow
  if (host && weapon !== 'wrestle' && weapon !== 'gather') {
    grip = new T.Group()
    grip.name = 'grip'
    attachWorld(host, grip, ...palm(isBow).toArray(), restPitch)
    const key = heldModel(kit, weapon)
    const template = templates.get(key)
    const rune = kit.workTool ? undefined : kit.weaponRune
    const tip = new T.Object3D()
    tip.name = 'weaponTip'
    if (template) {
      const mount = mounts[key]
      handWeapon = gradedWeapon(template, key, kit.weaponTier)
      if (!kit.workTool) root.pathBones.weapon = handWeapon
      handWeapon.name = key
      handWeapon.rotation.y = mount.yaw || 0
      if (mount.width) handWeapon.scale.set(mount.width, 1, mount.width)
      if (mount.grip) handWeapon.position.fromArray(mount.grip).negate().applyQuaternion(handWeapon.quaternion)
      if (mount.rune && rune) engrave(handWeapon, rune, mount.rune)
      if (mount.tip) tip.position.fromArray(mount.tip)
    } else {
      handWeapon = buildWeaponMesh(weapon, kit.weaponTier || 0, rune, accentHex)
      handWeapon.name = 'fallback-' + weapon
      if (isCrossbow) handWeapon.rotation.x = -PI / 2
      if (isBow) {
        handWeapon.rotation.y = -PI / 2
        handWeapon.position.z = -(0.52 + (kit.weaponTier || 0) * 0.025) * 0.58
      }
      tip.position.set(0, isRod ? 2.12 : weapon === 'magic' ? 1.05 : isCrossbow ? 0.13 : 0.96, isCrossbow ? 0.56 : 0)
    }
    root.runeEffect = weaponEffect(handWeapon, weapon, rune, template ? 'prop' : 'simple')
    grip.add(handWeapon)
    if (isBow) {
      tip.position.set(0.02, 0.03, 0.46)
      grip.add(tip)
    } else handWeapon.add(tip)
    if (isBow || isCrossbow) {
      nockedArrow = projectile(isCrossbow)
      nockedArrow.visible = false
      if (isCrossbow) {
        // The bolt points down the stock and ends exactly at the launch point.
        nockedArrow.rotation.x = -PI / 2
        nockedArrow.position.copy(tip.position).applyQuaternion(handWeapon.quaternion).add(handWeapon.position)
        nockedArrow.position.y -= 0.465 * nockedArrow.scale.z
      }
      grip.add(nockedArrow)
      root.pathBones.arrow = nockedArrow
    }
    root.weaponGrip = () => grip.getWorldPosition(new T.Vector3())
    root.weaponTip = () => tip.getWorldPosition(new T.Vector3())
  }
  let heldShield
  if (hasShield) {
    const shield = templates.get('shield-knight')
    const sh = shield
      ? gradedWeapon(shield, 'shield', kit.shieldTier)
      : buildShieldMesh(kit.shieldTier, kit.shieldRune, accentHex)
    heldShield = sh
    sh.name = 'shield'
    if (shield && kit.shieldRune) engrave(sh, kit.shieldRune, [0.051, 0.145, 0.05, 0.31, 0.108], true)
    // Keep the boss above the clenched hand and its decorated face upright.
    const strap = palm(true).add(new T.Vector3(0.104, -0.118, 0.086))
    attachWorld(bHandL, sh, ...strap.toArray(), 0.94, 0.62, 0.51)
  }

  // Compensate for bone roll and for the entire arm chain, not just elbow
  // pitch. Targets are local to the character, so turning also turns the shot.
  const aimAngles = new T.Euler(0, 0, 0, 'YXZ')
  const aimRotation = new T.Quaternion(), parentRotation = new T.Quaternion()
  function aim(weight, pitch, yaw = 0, roll = 0) {
    if (!grip || weight <= 0) return
    parentRotation.identity()
    for (let node = grip.parent; node !== bodyWrap; node = node.parent) parentRotation.premultiply(node.quaternion)
    aimRotation.setFromEuler(aimAngles.set(pitch, yaw + (root.aimTwist || 0), roll))
    grip.quaternion.slerp(parentRotation.invert().multiply(aimRotation), weight)
  }

  // A cosmetic mantle may supply the mesh without equipping a stat-bearing cloak.
  let cloakPivot = null
  const drape = rider ? { value: 0 } : null
  if (bSpine3 && (kit.mantle || Object.hasOwn(pieceTiers, 'cloak'))) {
    const cloakTpl = templates.get('cloak')
    if (cloakTpl) {
      const ct = pieceTiers.cloak || 0
      const cloakTint = mantleColors[kit.mantle] || [0x4c6044, 0x457d5e, 0x3b6fa3, 0x5c3e84, 0x9c2832, 0xb83854][ct] || accentHex
      cloakPivot = new T.Group()
      const cm = cloakTpl.clone(true)
      cm.traverse((c) => {
        if (c.isMesh && c.material) {
          c.material = c.material.clone()
          owned.add(c.material)
          c.material.color.setHex(cloakTint)
          if (c.material.map) cloakBraid(c.material, accentDye, drape)
          c.material.roughness = 0.86
          c.material.metalness = 0.04
          c.material.side = T.DoubleSide
          c.castShadow = false
          c.receiveShadow = true
        }
      })
      // Pivot at the actual shoulder line. The exported hem is 1.433 m
      // below the pivot, and the mantle extends ~0.17 m behind it.
      const shoulder = fit.shoulder + .023
      const anchor = new T.Vector3(0, shoulder, fit.back + .065).sub(joint('spine_03'))
      cm.name = 'cloak'
      cm.scale.set(fit.across * 2.38, (shoulder - fit.height * .215) / 1.433, .72)
      cloakPivot.add(cm)
      attachWorld(bSpine3, cloakPivot, ...anchor.toArray())
    }
  }

  if (kit.souvenir && bSpine3) {
    const pin=keepsakeModel(kit.souvenir)
    const tilt=kit.souvenir==='lute'?-.62:0
    if (cloakPivot) {
      pin.position.set(0,-.39,-.22)
      pin.rotation.z=tilt
      cloakPivot.add(pin)
    } else {
      const anchor=new T.Vector3(0,fit.shoulder-.38,fit.back-.052).sub(joint('spine_03'))
      attachWorld(bSpine3,pin,...anchor.toArray(),0,0,tilt)
    }
  }

  attachRegalia({
    fit, race, tiers: pieceTiers,
    relicGlow, bones, joint, attachWorld,
    hat: kit.hat, cut: look.cut, hood: heroKey === 'ranger',
    inscription: hasArmor && kit.armorRune && runePlate(kit.armorRune, 0.24, 0.095),
  })
  if (kit.armorRune || kit.amuletRune || kit.bracersRune || kit.bootsRune) {
    // Bind once in the neutral pose. Subsequent animation is inherited from the skeleton.
    const sockets = []
    function bind(id, slot, bone, delta, size) {
      if (!runeItems[id]?.tier || !bones.has(bone)) return
      const anchor = attachWorld(bones.get(bone), new T.Group(), ...delta.toArray())
      sockets.push(socketEffect(anchor, id, slot, size))
    }
    for (const [i, side] of ['r', 'l'].entries()) {
      if (kit.bracersRune) bind(kit.bracersRune, 2, 'lowerarm_'+side,
        fit.cuff[i].clone().sub(joint('lowerarm_'+side)), .25)
      if (kit.bootsRune) bind(kit.bootsRune, 3, 'calf_'+side,
        fit.shin[i].clone().sub(joint('calf_'+side)), .28)
    }
    const chest = model.getObjectByName('armorRune'), pendant = model.getObjectByName('amulet')
    bind(kit.armorRune, 1, 'spine_03', chest?.position || new T.Vector3(0,-.1,.22), .51)
    bind(kit.amuletRune, 4, 'spine_03', pendant?.position || new T.Vector3(0,.06,.24), .255)
    combineEffects(root, sockets)
  }
  const hairpiece = model.getObjectByName('hairpiece')
  root.setDyes = (skin, hair, cloth, accent) => {
    dyes(skin, hair, cloth, accent)
    if (hairpiece) hairpiece.material = hairMaterial(hair)
  }
  root.setDyes(look.skin, look.hair, kit.outfit, tint)

  // Torch flame on back when lit
  let flame = null
  if (kit.lit && bSpine3) {
    const torch = new T.Group()
    const stick = new T.Mesh(torchShaft, makeMat(0x5c361e, { roughness: 0.8 }))
    flame = new T.Mesh(torchTip, new T.MeshBasicMaterial({ color: 0xffa438 }))
    flame.position.y = 0.31
    owned.add(stick.material)
    owned.add(flame.material)
    torch.add(stick, flame)
    attachWorld(bSpine3, torch, 0.24, 0.24, -0.18, 0, 0, -0.35)
  }

  // Periodic dancing light wisps for Legendary & Mythic gear
  const maxWearTier = Math.max(armorTier, kit.shieldTier || 0, ...Object.values(pieceTiers), relicGlow ? 5 : 0)
  let weaponWisp = null,
    bodyWisp = null
  if (handWeapon && (kit.weaponTier || 0) >= 4) {
    weaponWisp = dancingWisp((kit.weaponTier || 0) >= 5 ? 0xff8fa8 : 0xffe478)
    owned.add(weaponWisp.userData.mat)
    handWeapon.add(weaponWisp)
  }
  if (maxWearTier >= 4 && bSpine3) {
    bodyWisp = dancingWisp(maxWearTier >= 5 ? 0xff8fa8 : 0xffe478)
    owned.add(bodyWisp.userData.mat)
    attachWorld(bSpine3, bodyWisp)
  }

  // Cache only small attachments. No traversal, mesh creation or shader
  // switching when a remote avatar moves across a detail threshold.
  const fine = [], jewelry = []
  root.traverse(node => {
    if (node.name === 'weaponOrnaments') fine.push(node)
    if (['amulet', 'ring', 'chain'].includes(node.name)) jewelry.push(node)
  })
  let detailed = true, showJewelry = true
  root.gearDetail = distance => {
    const near = distance <= (detailed ? 18 : 15)
    const middle = distance <= (showJewelry ? 26 : 23)
    if (near !== detailed) {
      detailed = near
      for (const piece of fine) piece.visible = near
    }
    if (middle !== showJewelry) {
      showJewelry = middle
      for (const piece of jewelry) piece.visible = middle
    }
  }

  // Exact world-axis bone rotation helper so legs & arms ALWAYS swing cleanly forward/backward!
  const qX = new T.Quaternion(),
    qY = new T.Quaternion(),
    qZ = new T.Quaternion()
  const poseWorld = (name, pitchX = 0, yawY = 0, rollZ = 0) => {
    const b = bones.get(name),
      base = rest.get(name),
      ax = axes.get(name)
    if (!b || !base || !ax) return
    b.quaternion.copy(base)
    if (yawY) {
      qY.setFromAxisAngle(ax.y, yawY)
      b.quaternion.multiply(qY)
    }
    if (pitchX) {
      qX.setFromAxisAngle(ax.x, pitchX)
      b.quaternion.multiply(qX)
    }
    if (rollZ) {
      qZ.setFromAxisAngle(ax.z, rollZ)
      b.quaternion.multiply(qZ)
    }
  }

  // Blend from the actual gait, including the current stride and equipment pose.
  const prior = new T.Quaternion()
  function strokePose(weight, name, pitch, roll = 0) {
    const bone = bones.get(name)
    prior.copy(bone.quaternion)
    poseWorld(name, pitch, 0, roll)
    if (weight < 1) bone.quaternion.slerp(prior, 1 - weight)
  }

  root.talk = () => {}
  root.animate = (
    t,
    k,
    hit,
    water = 0,
    stroke = 0,
    effort = 0,
    phase = t * 6,
    seat = 1,
    jump = 0,
    climb = false,
    run = 0,
    jumpPhase = 0,
  ) => {
    if (root.motion && (t - root.motion.began) * 1000 >= root.motion.ms) root.motion = null
    const bench = vehicle?.(t, k, effort, phase)
    if (sitting) k = effort = run = water = jump = 0
    const arc = !rider && jump > 0 ? jumpGesture(jumpPhase || 0.5) : null
    const sit = rider ? smoothStep(seat, 0.32, 0.83) : 0
    const reach = rider ? sin(PI * smoothStep(seat, 0.08, 0.98)) : 0
    const airborne = arc?.blend || 0
    const groundStride = effort * (1 - water) * (1 - airborne)
    const footRun = !rider && !climb ? Math.min(1, Math.max(0, run)) * groundStride : 0
    const pelvisY = root.strolling ? -0.024 - 0.042 * sin(phase) ** 2 : -0.084 + 0.049 * sin(phase) ** 2 + footRun * 0.024
    const rideRun = rider ? Math.max(0, Math.min(1, run)) * effort : 0
    const flex = rider ? seatFlex(phase, effort, rideRun, jump) * sit : 0
    const approach = rider ? 1 - smoothStep(seat, 0, 0.31) : 0
    if (rider) rider.travel = root.travel
    if (rider?.isSkywing) {
      rider.air = root.flightHeight || 0
      rider.spread = root.wingSpread || 0
    }
    const saddle = rider?.animate(t, k, 0, 0, 0, effort + approach * 0.52, phase, run, jump, jumpPhase)

    if (flame) {
      flame.scale.y = 0.9 + 0.18 * sin(t * 14)
      flame.rotation.z = 0.12 * cos(t * 11)
    }

    if (sitting) {
      // The private deck already follows the water at +0.36 in the world view.
      const seatY = vehicle ? bench + 1.17 : parkHeight || 0.552
      bodyWrap.position.set(0, seatY - hip.y, (parkHeight ? 0.045 : 0) - hip.z)
      bodyWrap.rotation.set(0, 0, kit.vehicle === 'port' ? 0.038 * sin(t * 1.7) : 0)
    } else if (rider) {
      rider.position.set(1.05 * (1 - sit), 0, -1.65 * approach)
      // Register the measured pelvis with the saddle across different heights.
      // Bend the upper body, keeping the hips between the pommel and cantle.
      const rise = saddle + (rider.isRealisticBeast ? 0.69 : 0.84) - hip.y + flex
      bodyWrap.position.set(0, rise * seatHeight(seat), -(hip.z + 0.13) * sit)
      bodyWrap.rotation.set(0, 0, 0)
    } else {
      const strideY = pelvisY * groundStride * bodyWrap.scale.y
      const tilt = water * 1.15
      // Rotate about the upper body, keeping the head above the surface for every rig.
      const rise = water ? neck.y * (1 - cos(tilt)) + neck.z * sin(tilt) +
        water * (0.25 - neck.y + 0.05 * sin(t * 3)) : 0
      bodyWrap.position.set(0, strideY - (root.wade || 0) + rise, water ? -0.68 * neck.y * sin(tilt) : 0)
      bodyWrap.rotation.set(tilt, 0, 0)
    }

    // Compute smooth attack & distinct one-handed work/activity animations!
    const atk = root.motion ? attackPhase(root.motion, t) : null
    const work = Boolean(root.motion?.work)
    const workWeapon = work ? root.motion?.weapon || weapon : null
    const workU = work && atk ? atk.u : 0
    // Smooth windup -> strike -> follow-through curve (zero abrupt jerky jumps!)
    const smoothBell = work ? sin(workU * PI) : 0
    const windup = work && atk ? atk.load : 0
    const strike = work && atk ? atk.hit : 0
    const rodRest = -0.48 + 0.04 * sin(t * 1.8)

    const melee = !work && !isBow && !isCrossbow && !isRod && handWeapon && atk
    const bowShot = !work && isBow && atk ? atk : null
    const bowActive = !work ? (bowShot ? bowShot.active : isBow && hit > 0.02 ? hit : 0) : 0
    const bowDraw = !work ? (bowShot ? bowShot.load : isBow && hit > 0.02 ? hit : 0) : 0
    const bowRecoil = !work && bowShot ? bowShot.hit : 0
    const xbowActive = !work ? (isCrossbow && atk ? atk.active : isCrossbow && hit > 0.02 ? hit : 0) : 0
    const backswing = root.motion?.art === 'N06' && root.motion.step === 2 ? -1 : 1
    const twist = work || isBow ? 0 : isCrossbow ? 0.34 * xbowActive :
      melee ? backswing * (-0.31 * melee.load + (melee.thrust ? 0.49 : 0.38) * melee.hit) : hit * 0.46
    if (melee?.spin && !rider && water < 0.25) bodyWrap.rotation.y = 2 * PI * smoothStep(melee.u, 0.17, 0.9)
    const preparing = root.preparing
    const loadArt = root.charge || 0
    const settingTrap = preparing === 'F04' || preparing === 'F17' || preparing === 'F22'
    const pitch = preparing === 'F08' ? 0.22 : preparing === 'F24' ? -0.5 : 0
    const fortress = root.stance === 'N18'
    if (preparing === 'N16') bodyWrap.rotation.y = 6 * PI * loadArt
    if (root.stance === 'N14') bodyWrap.rotation.z = sin(t * 5) * 0.14
    if (root.stagger) bodyWrap.rotation.z = 0.09 * sin(t * 11) * root.staggerWeight
    if (preparing === 'F09') bodyWrap.rotation.x -= airborne * 0.24
    if (preparing === 'N15') bodyWrap.rotation.x += airborne * 0.24
    const task = !rider && water < 0.3 && effort < 0.15 ? root.activity : null
    const taskW = task?.weight || 0
    const sneak = !rider && water < 0.3 ? root.sneak || 0 : 0

    // Smooth crouch for flower/herb picking ('gather'), stealth, and crouching activities!
    const gatherCrouch = workWeapon === 'gather' ? smoothBell * 0.44 : weapon === 'gather' && hit > 0.02 ? hit * 0.36 : 0
    const squat = Math.max(
      preparing === 'F12' ? (bowActive + xbowActive) * 0.5 : 0,
      settingTrap ? 0.8 * sin(PI * loadArt) : 0,
      fortress ? 0.54 : 0,
      root.stagger === 'N22' ? 0.83 * root.staggerWeight : 0,
      sneak * 0.28, (task?.squat || 0) * taskW, gatherCrouch,
    )
    if (!rider && water <= 0.25 && squat > 0.01) {
      bodyWrap.position.y -= squat * 0.46
      bodyWrap.rotation.x += squat * 0.36
    }

    // Spine & head:
    // - Archery turns torso RIGHT (-yaw) so the LEFT bow shoulder aims DEAD STRAIGHT along +Z toward the target!
    // - Woodcutting twists torso smoothly right on windup, then left-forward into the side chop!
    // - Mining leans gently back on windup, then smoothly forward into the downward pick strike!
    // - Herb picking bends gently forward toward the flower!
    const breath = sin(t * 2.4) * 0.02
    const bowYaw = -bowActive * 0.56
    const workPitch =
      workWeapon === 'gather'
        ? smoothBell * 0.52
        : workWeapon === 'pick'
          ? -0.18 * windup + 0.36 * strike
          : workWeapon === 'axe'
            ? -0.08 * windup + 0.22 * strike
            : workWeapon === 'rod'
              ? -0.18 * windup + 0.16 * strike
              : 0
    const workYaw =
      workWeapon === 'axe'
        ? -0.45 * windup + 0.48 * strike
        : workWeapon === 'pick'
          ? -0.22 * windup + 0.2 * strike
          : workWeapon === 'gather'
            ? -0.14 * smoothBell
            : 0
    const taskPitch = (task?.pitch || 0) * taskW * 0.55
    const taskYaw = (task?.yaw || 0) * taskW
    const aimTurn = root.aimTwist || 0
    const lean = rider ? effort * 0.08 + rideRun * 0.2 + Math.min(1, jump / 0.5) * 0.26 + reach * 0.43 : 0
    poseWorld('pelvis', squat * 0.28, rider ? 0 : k * (root.strolling ? 0.008 : 0.07) * (1 - water) + bowYaw * 0.3 + workYaw * 0.25 + taskYaw * 0.25, 0)
    poseWorld(
      'spine_01',
      breath + (root.preparing === 'N03' ? 0.38 : 0) + footRun * 0.115 + airborne * 0.08 + workPitch * 0.4 + taskPitch * 0.45 + lean,
      -k * (rider ? 0.014 : 0.07 + 0.08 * footRun) + bowYaw * 0.32 + workYaw * 0.35 + taskYaw * 0.35 + aimTurn * 0.3,
      0,
    )
    poseWorld(
      'spine_02',
      breath + footRun * 0.05 + workPitch * 0.35 + taskPitch * 0.35,
      -k * (rider ? 0.01 : 0.05) + twist * 0.56 + bowYaw * 0.34 + workYaw * 0.25 + taskYaw * 0.25 + aimTurn * 0.35,
      0,
    )
    poseWorld(
      'spine_03',
      breath + workPitch * 0.25 + taskPitch * 0.2,
      twist * 0.44 + bowYaw * 0.34 + workYaw * 0.15 + aimTurn * 0.35,
      0,
    )
    poseWorld(
      'head',
      -0.78 * water - footRun * 0.14 - rideRun * 0.14 + 0.025 * sin(t * 1.5) + (workWeapon === 'gather' ? smoothBell * 0.35 : 0) + (task?.nod || 0) * taskW * 0.5,
      0.06 * sin(t * 1.2) - bowYaw * 1.18 - twist * 0.7 - workYaw * 0.4 + (task?.gaze || 0) * taskW * 0.4,
      0,
    )

    if (grip) grip.rotation.set(restPitch, 0, 0)

    // Arms: Archery straight along +Z, distinct one-handed Woodcutting / Mining / Flower-Picking / Fishing, Shield guard, Swim, Walk/Run!
    const swing = sin(phase - 0.12) * (root.along ?? 1) * groundStride * (rider ? 0.12 : 1)
    const armAmp = root.strolling ? 0.21 : 0.36 + 0.25 * footRun
    const slash = !isBow && !isCrossbow && !work ? hit * 1.35 : 0
    if (bowActive > 0.02) {
      // Right-handed archery stance aligned DEAD STRAIGHT to +Z:
      // Torso turned RIGHT (-bowYaw), left bow arm extends straight forward (+Z, yaw +0.72 cancels torso turn!),
      // right drawing hand pulls string & arrow cleanly back to right cheek along -Z!
      poseWorld('upperarm_l', (-1.48 + pitch) * bowActive, 0.72 * bowActive, -0.1)
      poseWorld('lowerarm_l', -0.05 * bowActive, 0, 0)
      poseWorld(
        'upperarm_r',
        -1.15 * bowActive + 0.35 * bowDraw,
        0.58 * bowActive - 0.35 * bowDraw - 0.18 * bowRecoil,
        0.85 * bowActive + 0.25 * bowDraw,
      )
      poseWorld('lowerarm_r', -0.35 * bowActive - 0.45 * bowDraw, 1.32 * bowDraw + 0.2 * bowRecoil, 0)
      if (nockedArrow) {
        nockedArrow.visible = bowDraw > 0.08 && !bowShot?.drive
        nockedArrow.position.set(0.02, 0.03, 0.235 - 0.24 * bowDraw)
      }
      aim(bowActive, pitch)
    } else if (xbowActive > 0.02) {
      const recoil = atk?.through || 0
      poseWorld('upperarm_l', -0.95 * xbowActive, -0.78 * xbowActive, -0.13)
      poseWorld('lowerarm_l', -0.96 * xbowActive, -0.48 * xbowActive)
      poseWorld('upperarm_r', -0.38 * xbowActive + 0.14 * recoil, 0.16 * xbowActive, -0.24 * xbowActive)
      poseWorld('lowerarm_r', -1.95 * xbowActive, 0.79 * xbowActive)
      aim(xbowActive, PI / 2 + pitch - 0.09 * recoil)
      if (nockedArrow) nockedArrow.visible = xbowActive > 0.15 && !atk?.drive
    } else if (workWeapon === 'gather') {
      // Fluid ONE-HANDED flower / herb picking:
      // Right hand reaches smoothly down to pluck the flower & lifts toward belt; left hand counter-balances calmly!
      const pluck = sin(workU * PI * 2) * 0.18
      poseWorld('upperarm_r', -0.95 * smoothBell + pluck, 0.18 * smoothBell, 0.12)
      poseWorld('lowerarm_r', -0.35 * smoothBell - Math.max(0, -pluck) * 0.9, 0.2 * smoothBell, 0)
      poseWorld('upperarm_l', 0.28 * smoothBell, 0, -0.36 * smoothBell - 0.14)
      poseWorld('lowerarm_l', -0.45 * smoothBell, 0, 0)
      if (nockedArrow) nockedArrow.visible = false
    } else if (workWeapon === 'axe') {
      // Fluid ONE-HANDED side-diagonal woodcutting chop:
      // Right hand sweeps smoothly out to the right-side, then chops diagonally across into the trunk; left arm counter-balances!
      poseWorld('upperarm_r', -1.15 * windup - 0.92 * strike, -0.78 * windup + 0.12 * strike, 0.88 * windup + 0.12 * strike)
      poseWorld('lowerarm_r', -0.75 * windup - 0.28 * strike, 0.08 * strike, 0)
      poseWorld('upperarm_l', 0.35 * windup - 0.25 * strike, 0, -0.32 - 0.22 * smoothBell)
      poseWorld('lowerarm_l', -0.42 - 0.25 * smoothBell, 0, 0)
      aim(windup + strike, 0.34 + 1.06 * (atk?.drive || 0), -1.17 * windup - 0.68 * strike, -0.76)
      if (nockedArrow) nockedArrow.visible = false
    } else if (workWeapon === 'pick') {
      // Fluid ONE-HANDED mining pickaxe swing:
      // Right arm lifts smoothly above right shoulder, then drives pickaxe downward onto the ore vein; left arm counter-balances!
      poseWorld('upperarm_r', -2.15 * windup - 0.35 * strike, -0.18 * windup + 0.14 * strike, 0.38 * windup + 0.14 * strike)
      poseWorld('lowerarm_r', -0.82 * windup - 0.22 * strike, 0, 0)
      poseWorld('upperarm_l', 0.32 * windup - 0.15 * strike, 0, -0.28 - 0.26 * smoothBell)
      poseWorld('lowerarm_l', -0.38 - 0.32 * smoothBell, 0, 0)
      aim(windup + strike, -1.02 + 3.09 * (atk?.drive || 0), 0.52 * strike)
      if (nockedArrow) nockedArrow.visible = false
    } else if (workWeapon === 'rod') {
      // Fluid ONE-HANDED fishing cast / reel-in tug: left arm relaxes slightly outward for balance!
      const reel = root.motion?.slot === 1
      poseWorld(
        'upperarm_r',
        rodRest - (reel ? 0.95 * smoothBell : 1.25 * windup + 0.65 * strike),
        -0.08 - 0.02 * smoothBell,
        0.12 + 0.04 * smoothBell,
      )
      poseWorld('lowerarm_r', -0.36 - 0.55 * windup - 0.25 * strike, 0, 0)
      poseWorld('upperarm_l', 0.05 + 0.13 * smoothBell, 0, -0.16 - 0.22 * smoothBell)
      poseWorld('lowerarm_l', -0.22 - 0.1 * smoothBell, 0, 0)
      aim(windup + strike, reel ? 0.67 + 0.24 * strike : -0.48 + 1.95 * (atk?.drive || 0), 0.25 * strike)
      if (nockedArrow) nockedArrow.visible = false
    } else if (isRod && effort < 0.25) {
      // Idle fishing rod hold: relaxed one-handed right rod hold + gentle bobbing, left arm relaxed at side!
      poseWorld('upperarm_r', rodRest, -0.08, 0.12)
      poseWorld('lowerarm_r', -0.36, 0, 0)
      poseWorld('upperarm_l', 0.05, 0, -0.16)
      poseWorld('lowerarm_l', -0.22, 0, 0)
      if (nockedArrow) nockedArrow.visible = false
    } else if (taskW > 0.05) {
      // All 39 crafting / meditation / eating / drinking / flute / lute / smithing / tracking poses from activityPose.js!
      const rT = task.r || [-0.29, 0.26, 0.41]
      const lT = task.l || [0.29, 0.26, 0.41]
      poseWorld('upperarm_r', (-0.45 - rT[2] * 1.15 - rT[1] * 0.55) * taskW, rT[0] * 0.7 * taskW, 0.18 * taskW)
      poseWorld('lowerarm_r', (-0.55 - rT[1] * 0.95) * taskW, 0.35 * taskW, 0)
      poseWorld('upperarm_l', (-0.45 - lT[2] * 1.15 - lT[1] * 0.55) * taskW, lT[0] * 0.7 * taskW, -0.18 * taskW)
      poseWorld('lowerarm_l', (-0.55 - lT[1] * 0.95) * taskW, -0.35 * taskW, 0)
      if (nockedArrow) nockedArrow.visible = false
    } else {
      if (nockedArrow) nockedArrow.visible = false
      const sweep = arc?.pitch || 0
      const spread = arc ? 0.30 * arc.lift + 0.09 * arc.wind : 0
      const elbow = -0.2 - footRun * 0.66 - airborne * 0.17
      if (hasShield) {
        poseWorld('upperarm_l', -0.36 - swing * armAmp * 0.22 + sweep * 0.72, 0.12, -0.3 - spread)
        poseWorld('lowerarm_l', -1.02 - footRun * 0.18 + airborne * 0.52, 0.42, 0)
      } else {
        poseWorld('upperarm_l', -swing * armAmp + sweep, 0, -0.14 - spread)
        poseWorld('lowerarm_l', elbow, 0, 0)
      }
      if (settingTrap) {
        poseWorld('upperarm_r', -0.68 * squat, -0.26, 0.18)
        poseWorld('lowerarm_r', -0.38 * squat)
      } else if (fortress || preparing === 'N07') {
        const push = fortress ? 0.3 : loadArt
        // Lead with the shield, both forearms, or brace the weapon across
        // the chest. Keep the equipped model in hand for all three variants.
        const braced = !hasShield && weapon !== 'wrestle'
        poseWorld('upperarm_l', -0.75 - push * 0.64, braced ? -0.38 : 0.2, -0.24)
        poseWorld('lowerarm_l', -1.13 + push * 0.76, braced ? -0.63 : 0.35)
        poseWorld('upperarm_r', -0.52 - (hasShield ? 0 : push * 0.68), -0.46, 0.1)
        poseWorld('lowerarm_r', -0.91 + (braced ? push * 0.46 : 0), -0.33)
        if (braced) aim(1, 1.21, 1.38)
      } else if (preparing === 'N17') {
        poseWorld('upperarm_r', -0.32 - 1.03 * loadArt, -0.33, 0.28)
        poseWorld('lowerarm_r', -1.12 + loadArt)
      } else if (preparing === 'N05' || preparing === 'N11' || preparing === 'N12') {
        const feint = preparing === 'N05' ? sin(PI * loadArt) : 0
        const lift = preparing === 'N12' ? 1.48 : 0.56
        poseWorld('upperarm_r', -lift * loadArt - feint * 0.67, -0.24 - feint * 0.42, 0.28)
        poseWorld('lowerarm_r', -0.43 - loadArt * 0.5)
        aim(loadArt, preparing === 'N11' ? 1.79 : -0.24, -0.42)
      } else if (preparing === 'N16') {
        poseWorld('upperarm_r', -0.94, -0.3, 0.82)
        poseWorld('lowerarm_r', -0.33)
        aim(1, 1.39)
      } else if (preparing === 'N13' || preparing === 'N19') {
        poseWorld('upperarm_r', -1.4 * loadArt, -0.23, 0.42)
        poseWorld('lowerarm_r', -1.3 * loadArt)
      } else if (preparing === 'N23' || preparing === 'N22' || preparing === 'N24') {
        poseWorld('upperarm_r', -1.85 * loadArt, -0.14, 0.2)
        poseWorld('lowerarm_r', -0.75 * loadArt)
        aim(loadArt, -0.56)
      } else if (melee) {
        const { load, hit: drive, active, thrust, heavy, guard, spin, slot } = melee
        const caster = weapon === 'magic'
        const overhead = heavy || weapon === 'mace'
        const raise = thrust ? 0.24 : overhead ? 1.71 : guard ? 0.72 : 1.05
        const extend = thrust ? 1.32 : caster ? 1.05 : overhead ? 0.74 : 0.94
        const pull = thrust ? 1.23 : overhead ? 0.75 : 0.49
        poseWorld('upperarm_r',
          (swing * armAmp + sweep) * (1 - active) - raise * load - extend * drive,
          (overhead ? -0.13 : -0.53) * load + 0.17 * drive,
          0.14 + spread - (spin ? 0.75 : 0.22) * load,
        )
        poseWorld('lowerarm_r', elbow * (1 - active) - pull * load - (thrust ? 0.12 : 0.28) * drive)
        const low = weapon === 'mace' && slot >= 1
        const start = caster ? -0.43 : thrust ? 1.15 : overhead ? -0.62 : guard ? 0.36 : 0.77
        const finish = caster ? 1.08 : low ? 2.13 : weapon === 'axe' ? 1.47 : 1.65
        const chop = !overhead && weapon === 'axe'
        aim(active, start + (finish - start) * melee.drive, backswing * ((overhead || thrust ? -0.12 : -0.74) * load +
          (thrust ? -0.04 : chop ? -0.47 : 0.16) * drive), chop ? -0.59 : 0)
      } else {
        poseWorld('upperarm_r', swing * armAmp + sweep - slash, 0, 0.14 + spread)
        poseWorld('lowerarm_r', elbow - hit * 0.42, 0, 0)
      }
    }

    // Reset the ankles on transitions to swimming and riding.
    poseWorld('foot_l')
    poseWorld('foot_r')
    if (sitting) {
      for (const side of ['l', 'r']) {
        poseWorld('thigh_' + side, -1.43, 0, side === 'l' ? 0.14 : -0.14)
        poseWorld('calf_' + side, parkHeight ? 1.31 : 1.46)
      }
    } else if (rider) {
      const step = sin(PI * smoothStep(seat, 0.12, 0.62))
      const sweep = sin(PI * smoothStep(seat, 0.35, 0.95))
      const spread = [0.55, 0.64, 0.5, 0.45][race] + (look.gender === 1 ? 0.07 : 0)
      poseWorld('thigh_l', -0.73 * sit + flex + 0.54 * sweep, 0, spread * sit + 1.18 * sweep)
      poseWorld('thigh_r', -0.73 * sit + flex - 1.1 * step, 0, -spread * sit - 0.26 * step)
      poseWorld('calf_l', 0.95 * sit - 2 * flex + 0.45 * sweep, 0, -0.32 * sit)
      poseWorld('calf_r', 0.95 * sit - 2 * flex + 0.8 * step, 0, 0.32 * sit)
      const hold = !hasShield && !work
      // Rest a drawn weapon to the outside of the neck. A real strike
      // still controls grip, elbow and shoulder through its existing pose.
      if (grip && !work && !bowActive && !xbowActive) {
        const rest = sit * (1 - Math.min(1, melee?.active || hit || 0))
        if (isBow) {
          poseWorld('upperarm_l', -0.22 * rest, 0, -0.14 + 0.22 * rest)
          poseWorld('lowerarm_l', -0.2 - 0.14 * rest)
        } else {
          grip.rotation.y -= 0.32 * rest
          grip.rotation.x -= (weapon === 'magic' ? 0.16 : 0.43) * rest
          if (!melee) {
            poseWorld('upperarm_r', -0.14 * rest, 0, 0.14 - 0.23 * rest)
            poseWorld('lowerarm_r', -0.2 - 0.12 * rest)
          }
        }
      }
      if (hold && !bowActive && !xbowActive) {
        const side = isBow ? 'r' : 'l', sign = isBow ? -1 : 1
        poseWorld('upperarm_' + side, -0.27 * sit - 1.1 * reach, 0, sign * (-0.14 - 0.08 * sit))
        poseWorld('lowerarm_' + side, -0.2 - 0.84 * sit, -sign * 0.35 * sit)
      }
      if (tack && seat > 0.5) {
        const release = smoothStep(Math.max(bowActive, xbowActive), 0, 0.18)
        rider.updateTack(
          hold && !isBow ? tack[0].hand() : undefined,
          hold && isBow ? tack[1].hand() : undefined,
          tack[0].sole(),
          tack[1].sole(),
          smoothStep(seat, 0.54, 0.94) * (1 - release),
          smoothStep(seat, 0.76, 0.98),
          smoothStep(seat, 0.5, 0.87),
        )
      }
    } else {
      const depthScale = root.strolling ? root.scale.z * bodyWrap.scale.z : bodyWrap.scale.y
      const travel = Math.min(0.52, (root.travel ?? (0.34 + 0.15 * footRun)) / depthScale)
      const crouch = squat * (1 - groundStride) * (1 - airborne)
      for (let i = 0; i < 2; i++) {
        const side = i ? 'r' : 'l'
        const leg = legs[i](phase + i * PI, travel, footRun, pelvisY, root.strolling, root.along, root.across)
        poseWorld('thigh_' + side, leg.thigh * groundStride - crouch * 1.15 - airborne * (i ? 0.28 : 0.78),
          0, leg.lateral * groundStride + crouch * (i ? 0.08 : -0.08))
        poseWorld('calf_' + side, leg.calf * groundStride + crouch * 1.55 + airborne * (i ? 0.52 : 1.1), 0, 0)
        poseWorld('foot_' + side, leg.foot * groundStride + airborne * 0.18, 0, -leg.lateral * groundStride)
      }
    }

    if (grip) grip.visible = water < 0.35
    if (heldShield) heldShield.visible = water < 0.35
    if (water > 0 && !rider && !sitting) {
      const pull = 0.5 + 0.5 * cos(stroke)
      const spread = 0.12 + 0.83 * (0.5 + 0.5 * sin(stroke))
      strokePose(water, 'upperarm_l', -1.42 - 1.23 * pull, -spread)
      strokePose(water, 'upperarm_r', -1.42 - 1.23 * pull, spread)
      strokePose(water, 'lowerarm_l', -0.12 - 0.77 * (1 - pull))
      strokePose(water, 'lowerarm_r', -0.12 - 0.77 * (1 - pull))
      const kick = sin(stroke * 1.4)
      strokePose(water, 'thigh_l', -0.08 + 0.16 * kick)
      strokePose(water, 'thigh_r', -0.08 - 0.16 * kick)
      strokePose(water, 'calf_l', 0.20 + 0.28 * Math.max(0, -kick))
      strokePose(water, 'calf_r', 0.20 + 0.28 * Math.max(0, kick))
      if (nockedArrow && water > 0.3) nockedArrow.visible = false
    }

    if (cloakPivot) {
      // The shoulders carry the cloak. Its hem trails the stride and eases back on landing.
      const speedBillow = effort * 0.12 + footRun * 0.21 + rideRun * 0.24 + airborne * 0.19
      // A shorter or wider torso leaves a different gap above the cantle.
      if (drape) drape.value = sit * (race === 2 ? 0.81 : race === 3 ? 0.92 : 1) * (1 - 0.49 * rideRun)
      const billow = rider ? speedBillow * (1 - 0.82 * sit) : speedBillow
      cloakPivot.rotation.x = 0.06 + billow + 0.018 * sin(phase - 0.8) * groundStride
      cloakPivot.rotation.y = 0.045 * sin(phase - 0.6) * groundStride
    }

    // Periodic dancing legendary/mythic light wisps
    if (weaponWisp) {
      const cycle = (t % 4.6) / 4.6
      const pulse = cycle < 0.56 ? sin((cycle / 0.56) * PI) : 0
      const u = cycle / 0.56
      const { core, halo, trail, mat: wMat } = weaponWisp.userData
      weaponWisp.visible = detailed && pulse > 0.01
      if (weaponWisp.visible) {
        wMat.opacity = 0.88 * pulse
        const ang = u * PI * 4.5
        const ySpan = 0.15 + u * 0.95
        const rad = 0.14 + 0.04 * sin(u * PI * 2)
        core.position.set(cos(ang) * rad, ySpan, sin(ang) * rad)
        halo.position.copy(core.position)
        halo.rotation.set(t * 2.2, t * 1.7, 0)
        for (let i = 0; i < trail.length; i++) {
          const ta = ang - (i + 1) * 0.48
          trail[i].position.set(cos(ta) * rad * 0.9, Math.max(0.05, ySpan - (i + 1) * 0.08), sin(ta) * rad * 0.9)
          trail[i].scale.setScalar(1 - i * 0.18)
        }
      }
    }
    if (bodyWisp) {
      const cycle = ((t + 1.9) % 5.4) / 5.4
      const pulse = cycle < 0.52 ? sin((cycle / 0.52) * PI) : 0
      const u = cycle / 0.52
      const { core, halo, trail, mat: bMat } = bodyWisp.userData
      bodyWisp.visible = detailed && pulse > 0.01
      if (bodyWisp.visible) {
        bMat.opacity = 0.72 * pulse
        const ang = u * PI * 3.2
        const yPos = -0.15 + 0.52 * sin(u * PI)
        const rad = 0.34 + 0.05 * sin(u * PI * 2)
        core.position.set(cos(ang) * rad, yPos, sin(ang) * rad)
        halo.position.copy(core.position)
        halo.rotation.set(t * 1.9, t * 2.4, 0)
        for (let i = 0; i < trail.length; i++) {
          const ta = ang - (i + 1) * 0.36
          trail[i].position.set(cos(ta) * rad, yPos - (i + 1) * 0.04, sin(ta) * rad)
          trail[i].scale.setScalar(1 - i * 0.2)
        }
      }
    }
  }
  return root
}
