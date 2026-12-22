import * as T from './vendor/three.module.min.js'
import { GLTFLoader } from './vendor/GLTFLoader.js'
import { clone as cloneSkinned } from './vendor/SkeletonUtils.js'
import { outfits, skins, hairs } from './appearance.js'
import { colors as paletteColors } from './world.js'
import { gear, qualities } from './equipment.js'
import { runes } from './enchanting.js'
import { smoothStep, seatHeight } from './mounts.js'
import { animal } from './models.js'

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

export function preloadAvatar(kind) {
  if (typeof window === 'undefined' || typeof fetch === 'undefined') return
  if (templates.has(kind) || loading.has(kind)) return
  const p = loader
    .loadAsync('./art/avatars/hero-' + kind + '.glb')
    .then((gltf) => {
      templates.set(kind, gltf.scene)
      loading.delete(kind)
      for (const fn of listeners) fn()
    })
    .catch(() => {
      loading.delete(kind)
    })
  loading.set(kind, p)
}

export function isRealisticReady(kind) {
  if (avatarMode !== 'realistic') return false
  if (templates.has(kind)) return true
  preloadAvatar(kind)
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

export function realisticHero(variant = 'hero', tint = 0, weapon = 'blade', persona = '', kit = {}) {
  const look = kit.look || {}
  const female = look.gender === 1
  const kind = female ? 'female' : 'male'
  const template = templates.get(kind)
  if (!template) return null

  const root = new T.Group()
  const bodyWrap = new T.Group()
  const model = cloneSkinned(template)
  bodyWrap.add(model)
  root.add(bodyWrap)

  const heights = [1, 1.04, 0.85, 1.09]
  const widths = [1, 0.94, 1.12, 1.14]
  const race = look.race || 0
  const genderSlim = look.gender === 2 ? 0.96 : 1
  bodyWrap.scale.set(widths[race] * genderSlim, heights[race], widths[race] * genderSlim)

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
  const outfit = kit.outfit ?? 1
  const outfitCol = outfits[outfit]?.cloth ?? 0x264b59
  const accentHex = parseInt((paletteColors[tint] || '#0f8c94').slice(1), 16)
  const accentCss = hexStr(accentHex)
  const skinCol = skins[look.skin] ?? 0xd88950
  const hairCol = hairs[look.hair] ?? 0x522611
  const cut = look.cut || 0
  const hairChoice = cut % 4
  const hasHelm = Object.hasOwn(pieceTiers, 'helm')
  const helmTier = pieceTiers.helm || 0
  // Keep hair visible under ALL open headwear (ranger hood Tier 0, Valkyrie circlet Tier 2, Royal Crown Tier 4)!
  const hideTopHair = hasHelm && (helmTier === 1 || helmTier === 3)

  // Collect bones and compute EXACT root-space X/Y/Z axis vectors in each bone's local space!
  // This guarantees legs & arms ALWAYS swing straight forward/backward with ZERO sideways wobble!
  const bones = new Map()
  const rest = new Map()
  const axes = new Map()
  const meshes = new Map()
  model.updateMatrixWorld(true)
  const tmpQ = new T.Quaternion()
  model.traverse((o) => {
    if (o.isBone) {
      bones.set(o.name, o)
      rest.set(o.name, o.quaternion.clone())
      o.getWorldQuaternion(tmpQ)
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
      meshes.set(o.name, o)
    }
  })

  const setMesh = (name, visible, mat) => {
    const m = meshes.get(name)
    if (!m) return
    m.visible = visible
    if (visible && mat) m.material = mat
  }

  // 1. Skin with preserved facial vertex-color shading (lips, lashline, blush, AO) tinted cleanly by skinCol!
  const bodyMesh = meshes.get('Body')
  if (bodyMesh) {
    bodyMesh.visible = true
    bodyMesh.material = new T.MeshStandardMaterial({
      color: skinCol,
      roughness: 0.54,
      metalness: 0.0,
      vertexColors: Boolean(bodyMesh.geometry?.attributes?.color),
    })
  }

  // 2. Preserve REAL packed CC0 Eye texture (white sclera + iris + pupil), glossy!
  const eyeMesh = meshes.get('Eyes')
  if (eyeMesh && eyeMesh.material) {
    eyeMesh.material = eyeMesh.material.clone()
    eyeMesh.material.roughness = 0.06
    eyeMesh.material.metalness = 0.0
  }

  // 3. Preserve REAL packed CC0 Eyebrows & Eyelashes alpha-strand textures, tinted cleanly by hairCol!
  const browMesh = meshes.get('Eyebrows')
  if (browMesh && browMesh.material) {
    const bm = browMesh.material.clone()
    // Slightly deepen brow color so even light blonde/silver heroes have clear natural eyebrows!
    bm.color.setHex(hairCol).multiplyScalar(0.72)
    bm.alphaTest = 0.08
    bm.transparent = false
    bm.depthWrite = true
    bm.roughness = 0.62
    bm.side = T.DoubleSide
    browMesh.material = bm
  }
  const lashMesh = meshes.get('Eyelashes')
  if (lashMesh && lashMesh.material) {
    const lm = lashMesh.material.clone()
    lm.color.setHex(0x1b120e)
    lm.alphaTest = 0.22
    lm.transparent = false
    lm.depthWrite = true
    lm.side = T.DoubleSide
    lashMesh.material = lm
  }

  // 4. Preserve REAL packed CC0 Hair-Card alpha-strand textures, tinted cleanly by hairCol!
  for (let i = 0; i < 4; i++) {
    const hm = meshes.get('Hair_' + i)
    if (!hm) continue
    hm.visible = !hideTopHair && i === hairChoice
    if (hm.visible && hm.material) {
      const mat = hm.material.clone()
      mat.color.setHex(hairCol)
      mat.alphaTest = 0.3
      mat.transparent = false
      mat.depthWrite = true
      mat.roughness = 0.5
      mat.metalness = 0.04
      mat.side = T.DoubleSide
      hm.material = mat
    }
  }

  // 5. Layered Tunic + Split Riding Coat-Tails (laced, quilted medieval fabric texture!)
  const tunicMat = makeMat(outfitCol, {
    metalness: 0.02,
    roughness: 0.84,
    detail: 'tunic',
    trimHex: accentCss,
    bumpScale: 0.022,
  })
  setMesh('Tunic', true, tunicMat)
  setMesh('CoatTails', true, tunicMat)

  // 6. Full-Length Fitted Trousers (ALWAYS full length, NEVER looks like shorts!)
  const hasLegs = Object.hasOwn(pieceTiers, 'legs')
  const legTier = pieceTiers.legs || 0
  setMesh(
    'Trousers',
    true,
    makeMat(0x28272e, {
      metalness: 0.04,
      roughness: 0.82,
      detail: 'trousers',
      bumpScale: 0.018,
    }),
  )

  // 7. Tall Folded-Cuff Strapped Boots
  const hasBoots = Object.hasOwn(pieceTiers, 'boots')
  const bootTier = pieceTiers.boots || 0
  const bootMat = makeMat(hasBoots ? TIER_BASE[bootTier] : 0x452a1b, {
    metalness: hasBoots && bootTier >= 2 ? 0.72 : 0.1,
    roughness: hasBoots && bootTier >= 2 ? 0.3 : 0.54,
    detail: hasBoots && bootTier >= 2 ? 'armor' : 'leather',
    trimHex: hexStr(hasBoots ? TIER_TRIM[bootTier] : 0xc89548),
    bumpScale: 0.022,
  })
  setMesh('Shoes', true, bootMat)
  setMesh('BootShafts', true, bootMat)

  // 8. Double Leather Belt + Diagonal Cross-Body Baldric Strap
  const leatherStrapMat = makeMat(hasArmor ? 0x3b2316 : 0x4a2b19, {
    metalness: 0.12,
    roughness: 0.48,
    detail: 'leather',
    trimHex: hexStr(hasArmor ? TIER_TRIM[armorTier] : 0xd4a04a),
    bumpScale: 0.02,
  })
  setMesh('Belt', true, leatherStrapMat)
  setMesh('Baldric', true, leatherStrapMat)

  // 9. Heraldic Accent Sash & Sleeve Cuffs driven directly by player's chosen "Farbe" (tint)!
  setMesh(
    'Sash',
    true,
    makeMat(accentHex, {
      metalness: 0.06,
      roughness: 0.72,
      detail: 'cloak',
      trimHex: '#e8c47a',
      bumpScale: 0.016,
    }),
  )

  // 10. Sculpted Engraved ArmorPlate + Gorget + Layered Leg Armor (Greaves/Cuisses) + Bracers
  setMesh(
    'ArmorPlate',
    hasArmor,
    makeMat(TIER_BASE[armorTier], {
      metalness: 0.86,
      roughness: 0.24,
      detail: 'armor',
      trimHex: hexStr(TIER_TRIM[armorTier]),
      bumpScale: 0.026,
      emissive: armorTier >= 4 ? 0xffbe59 : 0,
      emissiveIntensity: armorTier >= 4 ? 0.18 : 0,
    }),
  )
  setMesh(
    'Gorget',
    Object.hasOwn(pieceTiers, 'gorget'),
    makeMat(TIER_BASE[pieceTiers.gorget || 0], {
      metalness: 0.86,
      roughness: 0.24,
      detail: 'armor',
      trimHex: hexStr(TIER_TRIM[pieceTiers.gorget || 0]),
    }),
  )
  setMesh(
    'Greaves',
    hasLegs,
    makeMat(TIER_BASE[legTier], {
      metalness: legTier >= 1 ? 0.84 : 0.18,
      roughness: legTier >= 1 ? 0.26 : 0.52,
      detail: legTier >= 1 ? 'armor' : 'leather',
      trimHex: hexStr(TIER_TRIM[legTier]),
      bumpScale: 0.022,
    }),
  )
  setMesh(
    'Bracers',
    Object.hasOwn(pieceTiers, 'bracers'),
    makeMat(TIER_BASE[pieceTiers.bracers || 0], {
      metalness: (pieceTiers.bracers || 0) >= 1 ? 0.84 : 0.16,
      roughness: (pieceTiers.bracers || 0) >= 1 ? 0.24 : 0.52,
      detail: (pieceTiers.bracers || 0) >= 1 ? 'armor' : 'leather',
      trimHex: hexStr(TIER_TRIM[pieceTiers.bracers || 0]),
    }),
  )

  // 11. Heavy Draped 9-Pleat Cloak — STRICTLY ONLY visible when a Cloak is equipped!
  const hasCloak = Object.hasOwn(pieceTiers, 'cloak')
  const cloakTier = pieceTiers.cloak || 0
  setMesh(
    'Cloak',
    hasCloak,
    makeMat(cloakTier === 0 ? accentHex : TIER_BASE[cloakTier], {
      metalness: 0.04,
      roughness: 0.86,
      detail: 'cloak',
      trimHex: hexStr(cloakTier >= 1 ? TIER_TRIM[cloakTier] : 0xd9b36c),
      bumpScale: 0.024,
    }),
  )

  // 12. Sculpted anatomical Beard sub-mesh on male when cut === 3 ('Bart')
  setMesh(
    'Beard',
    !female && cut === 3,
    makeMat(hairCol, { roughness: 0.58, detail: 'leather', bumpScale: 0.016 }),
  )

  const bHead = bones.get('head')
  const bPelvis = bones.get('pelvis')
  const bSpine1 = bones.get('spine_01')
  const bSpine3 = bones.get('spine_03')
  const bHandR = bones.get('hand_r')
  const bHandL = bones.get('hand_l')
  const bForeL = bones.get('lowerarm_l')
  const bUpL = bones.get('upperarm_l')
  const bUpR = bones.get('upperarm_r')
  const bCalfL = bones.get('calf_l')
  const bCalfR = bones.get('calf_r')
  const bRingL = bones.get('ring_01_l')

  // Compensate for the Blender rig's ~1.38x height scale so ALL bone-mounted gear renders at exact 1:1 anatomical scale!
  const rigScale = (bSpine3 || bHead)?.getWorldScale(new T.Vector3()).y || 1
  const invRig = 1 / rigScale
  const attach = (bone, obj, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => {
    if (!bone || !obj) return obj
    obj.scale.multiplyScalar(invRig)
    obj.position.set(x * invRig, y * invRig, z * invRig)
    obj.rotation.set(rx, ry, rz)
    bone.add(obj)
    return obj
  }

  // Pointed Elf ears when race === 1 ('Waldelf')
  if (bHead && race === 1) {
    const earMat = makeMat(skinCol, { roughness: 0.54 })
    for (const s of [-1, 1]) {
      attach(bHead, new T.Mesh(new T.ConeGeometry(0.018, 0.075, 6), earMat), s * 0.115, 0.03, -0.01, -0.2, 0, -s * 1.18)
    }
  }

  // Sculpted Non-Pot Helm / Ranger Hood / Valkyrie Circlet / Royal Crown
  if (bHead && hasHelm) {
    const helm = buildHelmMesh(helmTier, accentHex)
    attach(bHead, helm, 0, 0.125, 0.012)
  }

  // Multi-lame Articulated Pauldrons
  if (Object.hasOwn(pieceTiers, 'shoulders')) {
    if (bUpL) attach(bUpL, buildPauldronMesh(pieceTiers.shoulders, 1), 0, 0.04, 0)
    if (bUpR) attach(bUpR, buildPauldronMesh(pieceTiers.shoulders, -1), 0, 0.04, 0)
  }

  // Ornamental 3D contours: ornate belt buckle, strapped leather hip pouch, side dagger, heraldic front tabard strip!
  const brassMat = makeMat(hasArmor ? TIER_TRIM[armorTier] : 0xd4a04a, { metalness: 0.92, roughness: 0.2 })
  const accentClothMat = makeMat(accentHex, { roughness: 0.74, detail: 'cloak', trimHex: '#f0ce84' })
  if (bSpine1) {
    const beltAcc = new T.Group()
    const buckleFrame = new T.Mesh(new T.BoxGeometry(0.088, 0.064, 0.028), brassMat)
    buckleFrame.position.set(0, 0.025, 0.165)
    const buckleGem = new T.Mesh(
      new T.OctahedronGeometry(0.02),
      makeMat(hasArmor ? TIER_GEM[armorTier] : accentHex, {
        emissive: hasArmor ? TIER_GEM[armorTier] : 0,
        emissiveIntensity: 0.5,
      }),
    )
    buckleGem.position.set(0, 0.025, 0.18)
    const pouch = new T.Mesh(
      new T.BoxGeometry(0.082, 0.105, 0.064),
      makeMat(0x4b2916, { roughness: 0.62, detail: 'leather', trimHex: '#d4a04a' }),
    )
    pouch.position.set(0.195, -0.015, 0.05)
    const pouchClasp = new T.Mesh(new T.BoxGeometry(0.024, 0.028, 0.014), brassMat)
    pouchClasp.position.set(0.195, -0.008, 0.084)
    const scabbard = new T.Mesh(new T.CylinderGeometry(0.018, 0.011, 0.28, 6), makeMat(0x3a2012, { roughness: 0.6 }))
    scabbard.position.set(-0.185, -0.075, 0.065)
    scabbard.rotation.set(0.35, 0, -0.35)
    const hilt = new T.Mesh(new T.BoxGeometry(0.064, 0.018, 0.02), brassMat)
    hilt.position.set(-0.215, 0.032, 0.1)
    hilt.rotation.set(0.35, 0, -0.35)
    const tabard = new T.Mesh(new T.BoxGeometry(0.074, 0.26, 0.016), accentClothMat)
    tabard.position.set(0, -0.145, 0.158)
    beltAcc.add(buckleFrame, buckleGem, pouch, pouchClasp, scabbard, hilt, tabard)
    attach(bSpine1, beltAcc)
  }

  // Twin metallic cloak brooch clasps on front collarbones ONLY when wearing a Cloak!
  if (bSpine3 && hasCloak) {
    const claspMat = makeMat(TIER_TRIM[cloakTier], { metalness: 0.94, roughness: 0.18 })
    for (const s of [-1, 1]) {
      const brooch = new T.Mesh(new T.CylinderGeometry(0.026, 0.024, 0.012, 10), claspMat)
      attach(bSpine3, brooch, s * 0.13, 0.21, 0.145, PI / 2, 0, 0)
    }
  }

  // Layered armored hip tassets when wearing Chest Armor
  if (bPelvis && hasArmor) {
    const tMat = makeMat(TIER_BASE[armorTier], {
      metalness: 0.86,
      roughness: 0.24,
      detail: 'armor',
      trimHex: hexStr(TIER_TRIM[armorTier]),
    })
    for (const s of [-1, 1]) {
      const tg = new T.Group()
      const tasset = new T.Mesh(new T.BoxGeometry(0.14, 0.23, 0.024), tMat)
      const trim = new T.Mesh(new T.BoxGeometry(0.146, 0.024, 0.028), brassMat)
      trim.position.set(0, -0.105, 0.008)
      tg.add(tasset, trim)
      attach(bPelvis, tg, s * 0.165, -0.07, 0.145, -0.1, 0, s * 0.15)
    }
  }

  // Sculpted bevelled metallic knee-cops (poleyns) when wearing Leg Armor
  if (hasLegs) {
    const kMat = makeMat(TIER_TRIM[legTier], { metalness: 0.9, roughness: 0.2, detail: 'armor' })
    for (const kb of [bCalfL, bCalfR]) {
      if (!kb) continue
      const cop = new T.Mesh(new T.SphereGeometry(0.068, 10, 8), kMat)
      cop.scale.set(0.9, 1.15, 0.62)
      attach(kb, cop, 0, 0.025, 0.075)
    }
  }

  // Visible Amulet with golden frame & glowing gem
  if (bSpine3 && Object.hasOwn(pieceTiers, 'amulet')) {
    const at = pieceTiers.amulet
    const am = new T.Group()
    const frame = new T.Mesh(
      new T.CylinderGeometry(0.036, 0.032, 0.014, 12),
      makeMat(TIER_TRIM[at], { metalness: 0.92, roughness: 0.18 }),
    )
    frame.rotation.x = PI / 2
    const gem = new T.Mesh(
      new T.OctahedronGeometry(0.024),
      makeMat(TIER_GEM[at], { emissive: TIER_GEM[at], emissiveIntensity: 0.95 }),
    )
    gem.position.z = 0.012
    am.add(frame, gem)
    attach(bSpine3, am, 0, 0.19, 0.185)
  }

  // Engraved glowing Rune Script on Armor Chest
  if (bSpine3 && hasArmor && kit.armorRune) {
    const plate = runePlate(kit.armorRune, 0.26, 0.1)
    if (plate) attach(bSpine3, plate, 0, 0.07, 0.215)
  }

  // Visible Ring on left ring finger
  if (bRingL && Object.hasOwn(pieceTiers, 'ring')) {
    const rt = pieceTiers.ring
    const rg = new T.Group()
    const band = new T.Mesh(
      new T.TorusGeometry(0.016, 0.0045, 6, 12),
      makeMat(TIER_TRIM[rt], { metalness: 0.95, roughness: 0.15 }),
    )
    band.rotation.x = PI / 2
    const gem = new T.Mesh(
      new T.OctahedronGeometry(0.012),
      makeMat(relicGlow || TIER_GEM[rt], { emissive: relicGlow || TIER_GEM[rt], emissiveIntensity: 1.0 }),
    )
    gem.position.set(0, 0, 0.018)
    rg.add(band, gem)
    attach(bRingL, rg)
  }

  // Archer Quiver filled with feathered arrows slung diagonally across the back!
  if (bSpine3 && (weapon === 'archery' || weapon === 'crossbow')) {
    attach(bSpine3, buildQuiverMesh(accentHex), -0.09, 0.08, -0.205, 0.18, 0, 0.42)
  }

  // Bone-mounted Weapons & Shield at exact 1:1 heroic proportions!
  let handWeapon = null
  if (weapon !== 'wrestle' && weapon !== 'gather') {
    const hostBone = weapon === 'archery' ? bHandL : bHandR
    if (hostBone) {
      handWeapon = buildWeaponMesh(weapon, kit.weaponTier || 0, kit.weaponRune, accentHex)
      if (weapon === 'archery') {
        attach(hostBone, handWeapon, -0.06, 0.05, 0.04, 0.18, PI * 0.45, -0.22)
      } else if (weapon === 'magic') {
        attach(hostBone, handWeapon, 0, 0.06, 0, PI - 0.18, 0, -0.1)
      } else {
        attach(hostBone, handWeapon, 0, 0.06, 0, PI * 0.52, 0, -0.14)
      }
    }
  }
  if (bForeL && kit.shieldTier !== undefined && weapon !== 'archery' && weapon !== 'crossbow') {
    const sh = buildShieldMesh(kit.shieldTier, kit.shieldRune, accentHex)
    attach(bForeL, sh, -0.1, 0.16, 0.035, 0, -PI / 2, 0)
  }

  // Torch flame
  let flame = null
  if (kit.lit && bSpine3) {
    const torch = new T.Group()
    const stick = new T.Mesh(new T.CylinderGeometry(0.018, 0.015, 0.52, 7), makeMat(0x5c361e, { roughness: 0.8 }))
    flame = new T.Mesh(new T.ConeGeometry(0.06, 0.16, 7), new T.MeshBasicMaterial({ color: 0xffa438 }))
    flame.position.y = 0.31
    torch.add(stick, flame)
    attach(bSpine3, torch, 0.26, 0.26, -0.18, 0, 0, -0.35)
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
    attach(bSpine3, bodyWisp)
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
    const footRun = !rider && !climb ? Math.max(0, Math.min(1, run)) * effort * (1 - water) * (1 - Math.min(1, jump * 2)) : 0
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
      const bounce = footRun * (0.04 + 0.08 * Math.abs(sin(phase))) + 0.015 * effort * Math.abs(sin(phase))
      bodyWrap.position.set(0, bounce, 0)
      bodyWrap.rotation.set(footRun * 0.2 + (jump > 0 ? 0.14 : 0), 0, 0)
    }

    // Spine & head
    const breath = sin(t * 2.4) * 0.02
    poseWorld('pelvis', 0, k * 0.07 * (1 - water), 0)
    poseWorld('spine_01', breath + footRun * 0.08, -k * (0.07 + 0.08 * footRun), 0)
    poseWorld('spine_02', breath + footRun * 0.05, -k * 0.05 + hit * 0.26, 0)
    poseWorld('spine_03', breath, hit * 0.2, 0)
    poseWorld('head', -footRun * 0.16 - rideRun * 0.14 + 0.025 * sin(t * 1.5), 0.06 * sin(t * 1.2), 0)

    // Arms (clean world-axis forward/backward swing + relaxed lowered heroic stance)
    const swing = sin(phase) * effort * (1 - water) * (rider ? 0.12 : 1)
    const armAmp = 0.42 + 0.52 * footRun
    const slash = hit * 1.35
    if (water > 0.3) {
      const pull = sin(stroke)
      poseWorld('upperarm_l', -0.5 + 0.5 * pull, 0, -0.65 + 0.45 * cos(stroke))
      poseWorld('upperarm_r', -0.5 + 0.5 * pull, 0, 0.65 - 0.45 * cos(stroke))
      poseWorld('lowerarm_l', -0.45, 0, 0)
      poseWorld('lowerarm_r', -0.45, 0, 0)
    } else {
      const jumpLift = !rider && jump > 0 ? Math.min(1, jump / 1.2) : 0
      poseWorld('upperarm_l', -swing * armAmp - jumpLift * 0.6, 0, -0.48 - jumpLift * 0.3)
      poseWorld('upperarm_r', swing * armAmp - slash - jumpLift * 0.5, 0, 0.48 + jumpLift * 0.3)
      poseWorld('lowerarm_l', -0.18 - footRun * 1.05 - (kit.shieldTier !== undefined ? 0.38 : 0), 0, 0)
      poseWorld('lowerarm_r', -0.22 - footRun * 1.05 - hit * 0.42, 0, 0)
    }

    // Legs (100% pure world-X forward/backward pitch — ZERO sideways wobble!)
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
    } else if (jump > 0) {
      const amt = Math.min(1, jump / 1.2)
      poseWorld('thigh_l', -0.82 * amt, 0, 0)
      poseWorld('thigh_r', -0.3 * amt, 0, 0)
      poseWorld('calf_l', 1.15 * amt, 0, 0)
      poseWorld('calf_r', 0.55 * amt, 0, 0)
    } else {
      const legAmp = 0.48 + 0.44 * footRun
      const sL = sin(phase) * effort,
        sR = -sL
      poseWorld('thigh_l', sL * legAmp, 0, 0)
      poseWorld('thigh_r', sR * legAmp, 0, 0)
      // Knees ALWAYS bend backward (+pitchX) on the trailing/return phase!
      poseWorld('calf_l', Math.max(0, -cos(phase)) * effort * (0.62 + 0.85 * footRun), 0, 0)
      poseWorld('calf_r', Math.max(0, cos(phase)) * effort * (0.62 + 0.85 * footRun), 0, 0)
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
