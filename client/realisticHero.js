import * as T from './vendor/three.module.min.js'
import { GLTFLoader } from './vendor/GLTFLoader.js'
import { clone as cloneSkinned } from './vendor/SkeletonUtils.js'
import { outfits, skins, hairs } from './appearance.js'
import { colors as paletteColors } from './world.js'
import { gear, qualities } from './equipment.js'
import { runes } from './enchanting.js'
import { smoothStep, seatHeight } from './mounts.js'
import { animal } from './models.js'
import { jumpGesture, rigLeg } from './locomotion.js'
import { attackPhase } from './motion.js'

const STORAGE_KEY = 'eichenwacht.avatars.2'
const { sin, cos, PI } = Math
const loader = new GLTFLoader()
const templates = new Map()
const loading = new Map()
const listeners = new Set()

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

function getStoredMode() {
  try {
    const v = globalThis.localStorage?.getItem(STORAGE_KEY)
    if (v === 'classic' || v === 'realistic') return v
  } catch {}
  return 'classic'
}

let avatarMode = getStoredMode()

export const getAvatarMode = () => avatarMode
export function setAvatarMode(mode) {
  avatarMode = mode === 'classic' ? 'classic' : 'realistic'
  try {
    globalThis.localStorage?.setItem(STORAGE_KEY, avatarMode)
  } catch {}
  for (const fn of listeners) fn()
}
export function onAvatarReady(fn) {
  listeners.add(fn)
  return () => listeners.delete(fn)
}

const peoples = ['', 'elf-', 'dwarf-', 'orc-']
const HERO_FILES = Object.create(null)
for (const prefix of peoples)
  for (const style of ['ranger', 'knight', 'mage'])
    for (const suffix of ['', '-f']) {
      const name = prefix + style + suffix
      HERO_FILES[name] = 'hero-' + name + '.glb'
    }
const WEAPON_FILES = {
  'bow-ranger': 'bow-ranger.glb',
  'sword-knight': 'sword-knight.glb',
  'shield-knight': 'shield-knight.glb',
  'staff-mage': 'staff-mage.glb',
  cloak: 'cloak.glb',
}

export function resolveHeroKey(kind, kit = {}, weapon = '') {
  const female = kind === 'female' || kit?.look?.gender === 1
  const hasArmor = kit?.armorTier !== undefined
  const w = weapon || kit?.weapon || ''
  const role = hasArmor ? 'knight' : w === 'magic' || (kit?.outfit ?? 0) >= 3 ? 'mage' : 'ranger'
  const prefix = peoples[kit.look?.race] ?? ''
  return prefix + role + (female ? '-f' : '')
}

// Loading a stranger's body must not rebuild characters that are already walking.
export function avatarRevision(kit) {
  const held = { blade: 'sword-knight', magic: 'staff-mage', archery: 'bow-ranger' }[kit.weapon]
  return [
    resolveHeroKey('', kit),
    templates.has(held),
    kit.shieldTier !== undefined && templates.has('shield-knight'),
    !!kit.accessories?.includes('cloak') && templates.has('cloak'),
  ].join('/')
}

const retryAt = new Map()
function loadTemplate(key, url) {
  if (templates.has(key) || retryAt.get(key) > Date.now()) return
  if (!loading.has(key)) {
    const job = loader.loadAsync(url).then(
      (gltf) => {
        templates.set(key, gltf.scene)
        loading.delete(key)
        retryAt.delete(key)
        for (const fn of listeners) fn()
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
  return Promise.all([
    loadTemplate(modelKey, './art/avatars/' + HERO_FILES[modelKey]),
    ...Object.entries(WEAPON_FILES).map(([key, file]) => loadTemplate(key, './art/weapons/' + file)),
  ])
}

export function isRealisticReady(kind, kit = {}, weapon = '') {
  if (avatarMode !== 'realistic') return false
  const modelKey = HERO_FILES[kind] ? kind : resolveHeroKey(kind, kit, weapon)
  if (templates.has(modelKey)) return true
  preloadAvatar(modelKey, kit, weapon)
  return false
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

function runePlate(runeId, w, h) {
  const spec = RUNE_SCRIPTS[runeId]
  if (!spec) return null
  if (!runeMatCache.has(runeId)) {
    let tex = null
    if (typeof document !== 'undefined') {
      const c = document.createElement('canvas')
      c.width = 256
      c.height = 96
      const g = c.getContext('2d')
      g.clearRect(0, 0, c.width, c.height)
      g.textAlign = 'center'
      g.textBaseline = 'middle'
      g.font = 'bold 58px Georgia, serif'
      g.shadowColor = spec[1]
      g.shadowBlur = 18
      g.fillStyle = spec[1]
      g.fillText(spec[0], 128, 50)
      g.shadowBlur = 6
      g.fillStyle = spec[2]
      g.fillText(spec[0], 128, 50)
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
  return new T.Mesh(new T.PlaneGeometry(w, h), runeMatCache.get(runeId))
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
  const core = new T.Mesh(new T.OctahedronGeometry(0.048), mat)
  const halo = new T.Mesh(new T.TorusGeometry(0.088, 0.009, 6, 16), mat)
  group.add(core, halo)
  const trail = []
  const moteGeo = new T.OctahedronGeometry(0.024)
  for (let i = 0; i < 4; i++) {
    const m = new T.Mesh(moteGeo, mat)
    group.add(m)
    trail.push(m)
  }
  group.userData = { core, halo, trail, mat }
  return group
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

// Non-pot sculpted medieval fantasy headwear!
// Tier 0: Open-face woodland ranger hood / brow circlet (face & bangs stay visible!)
// Tier 1: Swept open-face knight sallet / barbute with bevelled brow & cheekguards
// Tier 2: Valkyrie winged silver circlet (full hair shines beneath!)
// Tier 3: Gothic angular dark-steel horned helm
// Tier 4: Regal open filigreed Royal Crown (full hair shines beneath!)
function buildHelmMesh(tier, accentHex) {
  const g = new T.Group()
  const ht = tier || 0
  const trimCol = TIER_TRIM[ht]
  const baseMat = makeMat(TIER_BASE[ht], { metalness: 0.88, roughness: 0.22, detail: 'armor', trimHex: hexStr(trimCol) })
  const trimMat = makeMat(trimCol, { metalness: 0.94, roughness: 0.16 })
  const gemMat = makeMat(TIER_GEM[ht], { metalness: 0.15, roughness: 0.08, emissive: TIER_GEM[ht], emissiveIntensity: 0.95 })

  if (ht === 0) {
    // Open-face sculpted medieval woodland ranger hood framing the face naturally (inspired by archer reference!)
    const hoodMat = makeMat(0x2d4330, { metalness: 0.04, roughness: 0.86, detail: 'cloak', trimHex: '#c89b50' })
    const cowl = new T.Mesh(new T.SphereGeometry(0.145, 16, 12, -PI * 0.25, PI * 1.5, 0, PI * 0.72), hoodMat)
    cowl.rotation.y = PI * 0.5
    cowl.position.set(0, -0.02, -0.02)
    cowl.scale.set(1.06, 1.18, 1.24)
    const peak = new T.Mesh(new T.ConeGeometry(0.088, 0.14, 8), hoodMat)
    peak.position.set(0, 0.08, -0.105)
    peak.rotation.x = -0.88
    const rim = new T.Mesh(new T.TorusGeometry(0.132, 0.012, 6, 18, PI * 1.25), makeMat(0x5b3b22, { roughness: 0.65 }))
    rim.position.set(0, -0.015, 0.055)
    rim.rotation.set(0.18, 0, -PI * 0.125)
    g.add(cowl, peak, rim)
    return g
  }

  if (ht === 2) {
    // Valkyrie Winged Silver Circlet (open top — full hair flows beneath!)
    const band = new T.Mesh(new T.TorusGeometry(0.105, 0.012, 8, 20), trimMat)
    band.rotation.x = PI / 2
    band.position.y = 0.032
    const peak = new T.Mesh(new T.ConeGeometry(0.03, 0.075, 4), trimMat)
    peak.position.set(0, 0.062, 0.105)
    const gem = new T.Mesh(new T.OctahedronGeometry(0.024), gemMat)
    gem.position.set(0, 0.036, 0.116)
    g.add(band, peak, gem)
    for (const s of [-1, 1]) {
      for (let i = 0; i < 3; i++) {
        const feather = new T.Mesh(new T.BoxGeometry(0.014, 0.125 - i * 0.024, 0.035), i === 0 ? trimMat : baseMat)
        feather.position.set(s * (0.115 + i * 0.012), 0.055 + i * 0.02, -0.01 - i * 0.032)
        feather.rotation.set(-0.48 - i * 0.12, 0, -s * (0.36 + i * 0.1))
        g.add(feather)
      }
    }
    return g
  }

  if (ht >= 4) {
    // Regal Open Filigreed Royal Crown (open top — full hair shines beneath!)
    const circlet = new T.Mesh(new T.CylinderGeometry(0.106, 0.102, 0.04, 20, 1, true), trimMat)
    circlet.position.y = 0.048
    const rimLo = new T.Mesh(new T.TorusGeometry(0.103, 0.0085, 6, 20), trimMat)
    rimLo.rotation.x = PI / 2
    rimLo.position.y = 0.028
    const rimHi = rimLo.clone()
    rimHi.position.y = 0.068
    g.add(circlet, rimLo, rimHi)
    for (let i = 0; i < 7; i++) {
      const a = (i * PI * 2) / 7
      const front = i === 0
      const spire = new T.Mesh(new T.ConeGeometry(front ? 0.022 : 0.015, front ? 0.1 : 0.068, 4), trimMat)
      spire.position.set(sin(a) * 0.102, 0.068 + (front ? 0.048 : 0.034), cos(a) * 0.102)
      g.add(spire)
    }
    const gem = new T.Mesh(new T.OctahedronGeometry(0.026), gemMat)
    gem.position.set(0, 0.048, 0.114)
    g.add(gem)
    return g
  }

  // Tier 1 & 3: Sculpted swept open-face Gothic Sallet / Barbute (angular swept crown + tail + cheekguards, NOT a pot!)
  const skull = new T.Mesh(new T.ConeGeometry(0.116, 0.175, 8), baseMat)
  skull.position.set(0, 0.095, -0.008)
  skull.scale.set(0.96, 1.0, 1.12)
  const tail = new T.Mesh(new T.BoxGeometry(0.16, 0.075, 0.08), baseMat)
  tail.position.set(0, -0.005, -0.095)
  tail.rotation.x = 0.45
  const browL = new T.Mesh(new T.BoxGeometry(0.105, 0.026, 0.028), trimMat)
  browL.position.set(0.046, 0.022, 0.108)
  browL.rotation.set(0, -0.45, 0.18)
  const browR = browL.clone()
  browR.position.x = -0.046
  browR.rotation.set(0, 0.45, -0.18)
  const nasal = new T.Mesh(new T.BoxGeometry(0.016, 0.072, 0.022), trimMat)
  nasal.position.set(0, -0.012, 0.118)
  const ridge = new T.Mesh(new T.BoxGeometry(0.02, 0.055, 0.2), trimMat)
  ridge.position.set(0, 0.145, -0.015)
  const gem = new T.Mesh(new T.OctahedronGeometry(0.02), gemMat)
  gem.position.set(0, 0.028, 0.122)
  g.add(skull, tail, browL, browR, nasal, ridge, gem)
  for (const s of [-1, 1]) {
    const cheek = new T.Mesh(new T.BoxGeometry(0.022, 0.095, 0.085), baseMat)
    cheek.position.set(s * 0.096, -0.032, 0.035)
    cheek.rotation.set(0.15, s * 0.28, -s * 0.16)
    g.add(cheek)
  }
  if (ht === 3) {
    for (const s of [-1, 1]) {
      const h1 = new T.Mesh(new T.ConeGeometry(0.024, 0.17, 8), trimMat)
      h1.position.set(s * 0.11, 0.1, 0.01)
      h1.rotation.set(-0.22, 0, -s * 0.72)
      g.add(h1)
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

// The front portrait keeps fine details around the eyes. Near the throat
// and temples blend into the UV atlas that wraps around the whole head.
function blendPortrait(mesh, atlas) {
  if (!mesh?.geometry.attributes.uv2 || !mesh.geometry.attributes.uv1 || !atlas) return
  const mat = mesh.material
  mat.defines = { ...mat.defines, USE_UV1: 1, USE_UV2: 1 }
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.bodyAtlas = { value: atlas }
    shader.vertexShader = 'varying vec3 portrait;\n' + shader.vertexShader.replace(
      '#include <uv_vertex>',
      '#include <uv_vertex>\nportrait = vec3(uv1, uv2.x);',
    )
    shader.fragmentShader = 'uniform sampler2D bodyAtlas;\nvarying vec3 portrait;\n' + shader.fragmentShader.replace(
      '#include <map_fragment>',
      'diffuseColor *= mix(texture2D(bodyAtlas, portrait.xy), texture2D(map, vMapUv), portrait.z);',
    )
  }
}

export function realisticHero(variant = 'hero', tint = 0, weapon = 'blade', persona = '', kit = {}) {
  const look = kit.look || {}
  const heroKey = resolveHeroKey(look.gender === 1 ? 'female' : 'male', kit, weapon)
  const template = templates.get(heroKey)
  if (!template) return null

  const root = new T.Group()
  const bodyWrap = new T.Group()
  const model = cloneSkinned(template)
  bodyWrap.add(model)
  root.add(bodyWrap)

  const heights = [1, 1.055, 0.82, 1.09]
  const widths = [1, 0.98, 1, 1.12]
  const race = look.race || 0
  const genderScale = look.gender === 2 ? 0.97 : 1
  bodyWrap.scale.set(widths[race] * genderScale, heights[race] * genderScale, widths[race] * genderScale)

  const rider = kit.mount ? animal(kit.mount, true) : null
  if (rider) root.add(rider)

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
  const bones = new Map()
  const rest = new Map()
  const axes = new Map()
  bodyWrap.updateWorldMatrix(true, true)
  // Exclude the race's non-uniform scale when reading rest rotations.
  const toBody = bodyWrap.matrixWorld.clone().invert()
  const localBone = (bone) => new T.Matrix4().multiplyMatrices(toBody, bone.matrixWorld)
  const tmpQ = new T.Quaternion()
  let face, atlas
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
        o.material.side = T.DoubleSide
        if (o.material.name === 'Mat_Face') face = o
        if (o.material.name === 'Material_0') atlas = o.material.map
      }
    }
  })

  blendPortrait(face, atlas)
  // Measure before attaching gear and before applying the first pose.
  const joint = (name) => new T.Vector3().setFromMatrixPosition(localBone(bones.get(name)))
  const legs = ['l', 'r'].map((side) =>
    rigLeg(joint('thigh_' + side), joint('calf_' + side), joint('foot_' + side)),
  )
  const bSpine3 = bones.get('spine_03')
  const bHandR = bones.get('hand_r')
  const bHandL = bones.get('hand_l')
  const bForeL = bones.get('lowerarm_l')

  // Palm centres measured in the bind pose, relative to full model height.
  // The wrist joint alone leaves the grip floating above short forearms.
  const [palmX, palmY, palmZ] = [
    look.gender === 1 ? [0.254, 0.493, 0.061] : [0.25, 0.488, 0.059],
    [0.206, 0.468, 0.037],
    [0.24, 0.369, 0.039],
    [0.237, 0.43, 0.038],
  ][race]
  const palm = (left) => new T.Vector3(left ? palmX : -palmX, palmY, palmZ)
    .multiplyScalar(look.gender === 1 ? 2.3 : 2.4)
    .sub(joint(left ? 'hand_l' : 'hand_r'))

  // World-aligned bone attachment helper (compensates for both rig scale & Blender bone roll!)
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

  // Bone-mounted 3D Weapons (real Hunyuan3D Bow + procedural weapons/tools), Nocked Arrow & Shield!
  let handWeapon = null
  let bowAimWrap = null
  let nockedArrow = null
  let tipNode = null
  const hasShield = Boolean(
    bForeL && kit.shieldTier !== undefined && !['archery', 'crossbow', 'rod', 'pick', 'gather'].includes(weapon),
  )
  const isBow = weapon === 'archery'
  const isCrossbow = weapon === 'crossbow'
  const isRod = weapon === 'rod'
  const isPick = weapon === 'pick'
  if (weapon !== 'wrestle' && weapon !== 'gather') {
    const hostBone = isBow ? bHandL : bHandR
    if (hostBone) {
      const bowTpl = isBow && templates.get('bow-ranger')
      if (bowTpl) {
        // Dedicated aim-compensation group so raising the left arm keeps the 3D bow DEAD VERTICAL and the arrow HORIZONTAL!
        bowAimWrap = new T.Group()
        handWeapon = bowTpl.clone(true)
        // The bow's mesh origin sits between string and handle.
        handWeapon.position.set(0, 0, -0.084)
        handWeapon.rotation.set(0.08, -PI * 0.5, 0.04)
        bowAimWrap.add(handWeapon)
        // Visible nocked arrow that appears & slides cleanly backward along the draw axis during full draw!
        nockedArrow = new T.Group()
        const shaft = new T.Mesh(
          new T.CylinderGeometry(0.0065, 0.0065, 0.82, 6),
          makeMat(0x8e633b, { roughness: 0.72 }),
        )
        shaft.rotation.x = PI / 2
        const tip = new T.Mesh(new T.ConeGeometry(0.02, 0.07, 6), makeMat(0xdce6f0, { metalness: 0.88, roughness: 0.22 }))
        tip.rotation.x = PI / 2
        tip.position.z = 0.43
        const fletch = new T.Mesh(new T.BoxGeometry(0.04, 0.004, 0.11), makeMat(0xd85a36, { roughness: 0.8 }))
        fletch.position.z = -0.35
        const fletch2 = fletch.clone()
        fletch2.rotation.z = PI / 2
        nockedArrow.add(shaft, tip, fletch, fletch2)
        nockedArrow.visible = false
        bowAimWrap.add(nockedArrow)
        tipNode = new T.Object3D()
        tipNode.position.set(0.02, 0.04, 0.46)
        bowAimWrap.add(tipNode)
        attachWorld(hostBone, bowAimWrap, ...palm(true).toArray())
      } else {
        const wTpl =
          weapon === 'blade'
            ? templates.get('sword-knight')
            : weapon === 'magic'
              ? templates.get('staff-mage')
              : null
        if (wTpl) {
          handWeapon = wTpl.clone(true)
          const grip = palm(false)
          if (weapon === 'magic') grip.x -= 0.057
          attachWorld(hostBone, handWeapon, ...grip.toArray(), weapon === 'magic' ? 0.24 : PI * 0.48)
        } else {
          handWeapon = buildWeaponMesh(weapon, kit.weaponTier || 0, kit.weaponRune, accentHex)
          attachWorld(
            hostBone,
            handWeapon,
            ...palm(false).toArray(),
            weapon === 'magic' ? 0.28 : isCrossbow ? 0 : isRod ? PI * 0.58 : PI * 0.48,
            0,
            0,
          )
        }
        tipNode = new T.Object3D()
        tipNode.position.set(
          0,
          isRod ? 2.12 : weapon === 'magic' ? 1.05 : isCrossbow ? 0.12 : 0.96,
          isCrossbow ? 0.56 : 0,
        )
        handWeapon.add(tipNode)
      }
    }
  }
  if (hasShield) {
    const shTpl = templates.get('shield-knight')
    const sh = shTpl ? shTpl.clone(true) : buildShieldMesh(kit.shieldTier, kit.shieldRune, accentHex)
    // Mount cleanly OUTSIDE the left forearm/wrist with generous clearance so ZERO arm or fingers ever poke through the shield!
    attachWorld(bForeL, sh, 0.22, -0.15, 0.14, 0.06, PI * 0.42, -0.08)
  }

  // Expose exact 3D weapon/bow tip world position so arrows, bolts & spell trails launch directly from the bow/weapon!
  const tipWorld = new T.Vector3()
  if (tipNode) {
    root.weaponTip = () => {
      root.updateMatrixWorld(true)
      return tipNode.getWorldPosition(tipWorld).clone()
    }
  }

  // Removable 3D medieval pleated Cloak — STRICTLY ONLY visible when a Cloak is equipped!
  let cloakPivot = null
  if (bSpine3 && Object.hasOwn(pieceTiers, 'cloak')) {
    const cloakTpl = templates.get('cloak')
    if (cloakTpl) {
      const ct = pieceTiers.cloak || 0
      const cloakTint = [0x4c6044, 0x457d5e, 0x3b6fa3, 0x5c3e84, 0x9c2832, 0xb83854][ct] || accentHex
      cloakPivot = new T.Group()
      const cm = cloakTpl.clone(true)
      cm.traverse((c) => {
        if (c.isMesh && c.material) {
          c.material = c.material.clone()
          c.material.color.setHex(cloakTint)
          c.material.roughness = 0.86
          c.material.metalness = 0.04
          c.material.side = T.DoubleSide
          c.castShadow = false
          c.receiveShadow = true
        }
      })
      // Drape cleanly across shoulders & down back without clipping chest!
      cm.scale.set(0.92, 0.96, 0.72)
      cm.position.set(0, 0.04, -0.15)
      cloakPivot.add(cm)
      attachWorld(bSpine3, cloakPivot, 0, 0.28, -0.02)
    }
  }

  // Engraved glowing Rune Script on Armor Chest
  if (bSpine3 && hasArmor && kit.armorRune) {
    const plate = runePlate(kit.armorRune, 0.24, 0.095)
    if (plate) attachWorld(bSpine3, plate, 0, 0.08, 0.22)
  }

  // Torch flame on back when lit
  let flame = null
  if (kit.lit && bSpine3) {
    const torch = new T.Group()
    const stick = new T.Mesh(new T.CylinderGeometry(0.018, 0.015, 0.52, 7), makeMat(0x5c361e, { roughness: 0.8 }))
    flame = new T.Mesh(new T.ConeGeometry(0.06, 0.16, 7), new T.MeshBasicMaterial({ color: 0xffa438 }))
    flame.position.y = 0.31
    torch.add(stick, flame)
    attachWorld(bSpine3, torch, 0.24, 0.24, -0.18, 0, 0, -0.35)
  }

  // Periodic dancing light wisps for Legendary & Mythic gear
  const maxWearTier = Math.max(armorTier, kit.shieldTier || 0, ...Object.values(pieceTiers), relicGlow ? 5 : 0)
  let weaponWisp = null,
    bodyWisp = null
  if (handWeapon && (kit.weaponTier || 0) >= 4) {
    weaponWisp = dancingWisp((kit.weaponTier || 0) >= 5 ? 0xff8fa8 : 0xffe478)
    handWeapon.add(weaponWisp)
  }
  if (maxWearTier >= 4 && bSpine3) {
    bodyWisp = dancingWisp(maxWearTier >= 5 ? 0xff8fa8 : 0xffe478)
    attachWorld(bSpine3, bodyWisp)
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
    const arc = !rider && jump > 0 ? jumpGesture(jumpPhase || 0.5) : null
    const airborne = arc?.blend || 0
    const groundStride = effort * (1 - water) * (1 - airborne)
    const footRun = !rider && !climb ? Math.min(1, Math.max(0, run)) * groundStride : 0
    const pelvisY = -0.084 + 0.049 * sin(phase) ** 2 + footRun * 0.024
    const rideRun = rider ? Math.max(0, Math.min(1, run)) * effort : 0
    const approach = rider ? 1 - smoothStep(seat, 0, 0.31) : 0
    const saddle = rider?.animate(t, k, 0, 0, 0, effort + approach * 0.52, phase, run, jump, jumpPhase)

    if (flame) {
      flame.scale.y = 0.9 + 0.18 * sin(t * 14)
      flame.rotation.z = 0.12 * cos(t * 11)
    }

    if (rider) {
      rider.position.set(1.05 * (1 - smoothStep(seat, 0.32, 0.83)), 0, -1.65 * approach)
      const mountJump = Math.min(1, jump / 0.5)
      bodyWrap.position.set(
        0,
        (saddle - 0.52 + 0.03 * effort * sin(phase * 2) + rideRun * 0.07 + mountJump * 0.08) * seatHeight(seat),
        -0.12 + rideRun * 0.08 + mountJump * 0.1,
      )
      bodyWrap.rotation.set(effort * 0.09 + rideRun * 0.24 + mountJump * 0.3, 0, 0)
    } else if (water > 0.25) {
      bodyWrap.position.set(0, -0.82 * water + 0.05 * sin(t * 3), 0)
      bodyWrap.rotation.set(water * 1.15, 0, 0)
    } else {
      // Lean from the spine. Rotating around the soles sends the hips forward
      // and makes one leg sink while the opposite foot floats above ground.
      bodyWrap.position.set(0, pelvisY * groundStride * bodyWrap.scale.y, 0)
      bodyWrap.rotation.set(0, 0, 0)
    }

    // Compute smooth attack & distinct one-handed work/activity animations!
    const atk = root.motion ? attackPhase(root.motion, t) : null
    const work = Boolean(root.motion?.work)
    const workWeapon = work ? root.motion?.weapon || weapon : null
    const workU = work && root.motion?.ms ? Math.max(0, Math.min(1, ((t - root.motion.began) * 1000) / root.motion.ms)) : 0
    // Smooth windup -> strike -> follow-through curve (zero abrupt jerky jumps!)
    const smoothBell = work ? sin(workU * PI) : 0
    const windup = work ? Math.pow(sin(Math.min(1, workU / 0.45) * PI), 1.3) * (workU < 0.45 ? 1 : 0) : 0
    const strike = work && workU >= 0.35 ? sin(((workU - 0.35) / 0.65) * PI) : 0

    const bowShot = !work && isBow && atk ? atk : null
    const bowActive = !work ? (bowShot ? bowShot.active : isBow && hit > 0.02 ? hit : 0) : 0
    const bowDraw = !work ? (bowShot ? bowShot.load : isBow && hit > 0.02 ? hit : 0) : 0
    const bowRecoil = !work && bowShot ? bowShot.hit : 0
    const xbowActive = !work ? (isCrossbow && atk ? atk.active : isCrossbow && hit > 0.02 ? hit : 0) : 0
    const task = !rider && water < 0.3 && effort < 0.15 ? root.activity : null
    const taskW = task?.weight || 0
    const sneak = !rider && water < 0.3 ? root.sneak || 0 : 0

    // Smooth crouch for flower/herb picking ('gather'), stealth, and crouching activities!
    const gatherCrouch = workWeapon === 'gather' ? smoothBell * 0.44 : weapon === 'gather' && hit > 0.02 ? hit * 0.36 : 0
    const squat = Math.max(sneak * 0.28, (task?.squat || 0) * taskW, gatherCrouch)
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
    poseWorld('pelvis', squat * 0.28, k * 0.07 * (1 - water) + bowYaw * 0.3 + workYaw * 0.25 + taskYaw * 0.25, 0)
    poseWorld(
      'spine_01',
      breath + footRun * 0.115 + airborne * 0.08 + workPitch * 0.4 + taskPitch * 0.45,
      -k * (0.07 + 0.08 * footRun) + bowYaw * 0.32 + workYaw * 0.35 + taskYaw * 0.35,
      0,
    )
    poseWorld(
      'spine_02',
      breath + footRun * 0.05 + workPitch * 0.35 + taskPitch * 0.35,
      -k * 0.05 + (!isBow && !work ? hit * 0.26 : 0) + bowYaw * 0.34 + workYaw * 0.25 + taskYaw * 0.25,
      0,
    )
    poseWorld(
      'spine_03',
      breath + workPitch * 0.25 + taskPitch * 0.2,
      (!isBow && !work ? hit * 0.2 : 0) + bowYaw * 0.34 + workYaw * 0.15,
      0,
    )
    poseWorld(
      'head',
      -footRun * 0.14 - rideRun * 0.14 + 0.025 * sin(t * 1.5) + (workWeapon === 'gather' ? smoothBell * 0.35 : 0) + (task?.nod || 0) * taskW * 0.5,
      0.06 * sin(t * 1.2) - bowYaw * 1.18 - workYaw * 0.4 + (task?.gaze || 0) * taskW * 0.4,
      0,
    )

    // Keep bow & nocked arrow DEAD VERTICAL & aimed straight along +Z when raising the left bow arm!
    if (bowAimWrap) {
      bowAimWrap.rotation.set(1.48 * bowActive, 0, 0)
    }

    // Arms: Archery straight along +Z, distinct one-handed Woodcutting / Mining / Flower-Picking / Fishing, Shield guard, Swim, Walk/Run!
    const swing = sin(phase - 0.12) * groundStride * (rider ? 0.12 : 1)
    const armAmp = 0.36 + 0.25 * footRun
    const slash = !isBow && !isCrossbow && !work ? hit * 1.35 : 0
    if (water > 0.3) {
      const pull = sin(stroke)
      poseWorld('upperarm_l', -0.5 + 0.5 * pull, 0, -0.65 + 0.45 * cos(stroke))
      poseWorld('upperarm_r', -0.5 + 0.5 * pull, 0, 0.65 - 0.45 * cos(stroke))
      poseWorld('lowerarm_l', -0.45, 0, 0)
      poseWorld('lowerarm_r', -0.45, 0, 0)
      if (nockedArrow) nockedArrow.visible = false
    } else if (bowActive > 0.02) {
      // Right-handed archery stance aligned DEAD STRAIGHT to +Z:
      // Torso turned RIGHT (-bowYaw), left bow arm extends straight forward (+Z, yaw +0.72 cancels torso turn!),
      // right drawing hand pulls string & arrow cleanly back to right cheek along -Z!
      poseWorld('upperarm_l', -1.48 * bowActive, 0.72 * bowActive, -0.1)
      poseWorld('lowerarm_l', -0.05 * bowActive, 0, 0)
      poseWorld(
        'upperarm_r',
        -1.15 * bowActive + 0.35 * bowDraw,
        0.58 * bowActive - 0.35 * bowDraw - 0.18 * bowRecoil,
        0.85 * bowActive + 0.25 * bowDraw,
      )
      poseWorld('lowerarm_r', -0.35 * bowActive - 0.45 * bowDraw, 1.32 * bowDraw + 0.2 * bowRecoil, 0)
      if (nockedArrow) {
        nockedArrow.visible = bowDraw > 0.08 && bowRecoil < 0.22
        nockedArrow.position.set(0.02, 0.03, 0.28 - 0.24 * bowDraw)
      }
    } else if (xbowActive > 0.02) {
      poseWorld('upperarm_l', -1.15 * xbowActive, 0.35 * xbowActive, -0.25)
      poseWorld('lowerarm_l', -0.55 * xbowActive, 0.4 * xbowActive, 0)
      poseWorld('upperarm_r', -1.25 * xbowActive, -0.12 * xbowActive, 0.2)
      poseWorld('lowerarm_r', -0.45 * xbowActive, -0.25 * xbowActive, 0)
      if (nockedArrow) nockedArrow.visible = false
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
      poseWorld('upperarm_r', -1.15 * windup - 0.92 * strike, -0.78 * windup + 0.65 * strike, 0.88 * windup + 0.12 * strike)
      poseWorld('lowerarm_r', -0.75 * windup - 0.28 * strike, 0.32 * strike, 0)
      poseWorld('upperarm_l', 0.35 * windup - 0.25 * strike, 0, -0.32 - 0.22 * smoothBell)
      poseWorld('lowerarm_l', -0.42 - 0.25 * smoothBell, 0, 0)
      if (nockedArrow) nockedArrow.visible = false
    } else if (workWeapon === 'pick') {
      // Fluid ONE-HANDED mining pickaxe swing:
      // Right arm lifts smoothly above right shoulder, then drives pickaxe downward onto the ore vein; left arm counter-balances!
      poseWorld('upperarm_r', -2.15 * windup - 0.35 * strike, -0.18 * windup + 0.14 * strike, 0.38 * windup + 0.14 * strike)
      poseWorld('lowerarm_r', -0.82 * windup - 0.22 * strike, 0, 0)
      poseWorld('upperarm_l', 0.32 * windup - 0.15 * strike, 0, -0.28 - 0.26 * smoothBell)
      poseWorld('lowerarm_l', -0.38 - 0.32 * smoothBell, 0, 0)
      if (nockedArrow) nockedArrow.visible = false
    } else if (workWeapon === 'rod') {
      // Fluid ONE-HANDED fishing cast / reel-in tug: left arm relaxes slightly outward for balance!
      const reel = root.motion?.slot === 1
      poseWorld(
        'upperarm_r',
        reel ? -0.55 - 0.95 * smoothBell : -0.45 - 1.25 * windup - 0.65 * strike,
        -0.1,
        0.16,
      )
      poseWorld('lowerarm_r', -0.38 - 0.55 * windup - 0.25 * strike, 0, 0)
      poseWorld('upperarm_l', 0.18 * smoothBell, 0, -0.24 - 0.14 * smoothBell)
      poseWorld('lowerarm_l', -0.32, 0, 0)
      if (nockedArrow) nockedArrow.visible = false
    } else if (isRod && effort < 0.25) {
      // Idle fishing rod hold: relaxed one-handed right rod hold + gentle bobbing, left arm relaxed at side!
      poseWorld('upperarm_r', -0.48 + 0.04 * sin(t * 1.8), -0.08, 0.12)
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
      poseWorld('upperarm_r', swing * armAmp + sweep - slash, 0, 0.14 + spread)
      poseWorld('lowerarm_r', elbow - hit * 0.42, 0, 0)
    }

    // Reset the ankles on transitions to swimming and riding.
    poseWorld('foot_l')
    poseWorld('foot_r')
    if (rider) {
      poseWorld('thigh_l', -0.95, 0, -0.26)
      poseWorld('thigh_r', -0.95, 0, 0.26)
      poseWorld('calf_l', 0.92, 0, 0)
      poseWorld('calf_r', 0.92, 0, 0)
    } else if (water > 0.3) {
      const kick = sin(stroke * 1.4)
      poseWorld('thigh_l', 0.2 + 0.32 * kick, 0, 0)
      poseWorld('thigh_r', 0.2 - 0.32 * kick, 0, 0)
      poseWorld('calf_l', 0.35 + 0.25 * Math.max(0, -kick), 0, 0)
      poseWorld('calf_r', 0.35 + 0.25 * Math.max(0, kick), 0, 0)
    } else {
      const travel = Math.min(0.52, (root.travel ?? (0.34 + 0.15 * footRun)) / bodyWrap.scale.y)
      const crouch = squat * (1 - groundStride) * (1 - airborne)
      for (let i = 0; i < 2; i++) {
        const side = i ? 'r' : 'l'
        const leg = legs[i](phase + i * PI, travel, footRun, pelvisY)
        poseWorld('thigh_' + side, leg.thigh * groundStride - crouch * 1.15 - airborne * (i ? 0.28 : 0.78),
          0, crouch * (i ? 0.08 : -0.08))
        poseWorld('calf_' + side, leg.calf * groundStride + crouch * 1.55 + airborne * (i ? 0.52 : 1.1), 0, 0)
        poseWorld('foot_' + side, leg.foot * groundStride + airborne * 0.18)
      }
    }

    if (cloakPivot) {
      // The shoulders carry the cloak. Its hem trails the stride and eases back on landing.
      const speedBillow = effort * 0.12 + footRun * 0.21 + rideRun * 0.24 + airborne * 0.19
      cloakPivot.rotation.x = 0.06 + speedBillow + 0.018 * sin(phase - 0.8) * groundStride
      cloakPivot.rotation.y = 0.045 * sin(phase - 0.6) * groundStride
    }

    // Periodic dancing legendary/mythic light wisps
    if (weaponWisp) {
      const cycle = (t % 4.6) / 4.6
      const pulse = cycle < 0.56 ? sin((cycle / 0.56) * PI) : 0
      const u = cycle / 0.56
      const { core, halo, trail, mat: wMat } = weaponWisp.userData
      weaponWisp.visible = pulse > 0.01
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
      bodyWisp.visible = pulse > 0.01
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
