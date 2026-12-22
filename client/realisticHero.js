import * as T from './vendor/three.module.min.js'
import { GLTFLoader } from './vendor/GLTFLoader.js'
import { clone as cloneSkinned } from './vendor/SkeletonUtils.js'
import { outfits, skins, hairs } from './appearance.js'
import { gear, qualities } from './equipment.js'
import { runes } from './enchanting.js'
import { smoothStep, seatHeight } from './mounts.js'
import { animal } from './models.js'

const STORAGE_KEY = 'eichenwacht.avatars.1'
const { sin, cos, PI } = Math
const loader = new GLTFLoader()
const templates = new Map()
const loading = new Map()
const listeners = new Set()

const TIER_BASE = [0x788492, 0x569c6d, 0x458fc7, 0x7b52a8, 0xd49c3a, 0xe8607a]
const TIER_TRIM = [0x58626e, 0xd9a14a, 0xd0e8ff, 0xf6c94c, 0xffe488, 0xff98aa]
const TIER_GEM = [0xcbd5dc, 0x5ef08a, 0x4cc8ff, 0xd07cff, 0xffe478, 0xff708d]

const RUNE_SCRIPTS = {
  ember: ['ᚲ ᚱ ᚲ', '#ff7b33', '#ffd48a'],
  frost: ['ᛁ ᛇ ᛁ', '#58e4ff', '#d6fbff'],
  ward: ['ᛉ ᛟ ᛉ', '#ffd666', '#fff6c7'],
  focus: ['ᚨ ᛜ ᚨ', '#cb88ff', '#f3dcff'],
}

const runeMatCache = new Map()

function getStoredMode() {
  try {
    const v = globalThis.localStorage?.getItem(STORAGE_KEY)
    if (v === 'classic' || v === 'realistic') return v
  } catch {}
  return 'realistic'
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

function makeMat(color, { metalness = 0.1, roughness = 0.65, emissive = 0, emissiveIntensity = 0 } = {}) {
  return new T.MeshStandardMaterial({
    color,
    metalness,
    roughness,
    emissive: emissive ? new T.Color(emissive) : new T.Color(0x000000),
    emissiveIntensity,
    side: T.DoubleSide,
  })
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

function buildWeaponMesh(weapon, tier, runeId) {
  const g = new T.Group()
  const wt = tier || 0
  const rHex = runeId && runes[runeId]?.hex
  const trimCol = TIER_TRIM[wt] || TIER_TRIM[0]
  const gemCol = rHex || TIER_GEM[wt] || TIER_GEM[0]
  const edgeCol = wt ? parseInt(qualities[wt].color.slice(1), 16) : 0xd6e6f4
  const woodMat = makeMat(wt >= 4 ? 0x6b471b : wt >= 3 ? 0x352248 : 0x5c3922, { metalness: 0.08, roughness: 0.65 })
  const metalMat = makeMat(edgeCol, { metalness: 0.85, roughness: 0.22 })
  const trimMat = makeMat(trimCol, { metalness: 0.9, roughness: 0.2, emissive: wt >= 4 ? 0xffbe59 : 0, emissiveIntensity: wt >= 4 ? 0.35 : 0 })
  const gemMat = makeMat(gemCol, { metalness: 0.15, roughness: 0.1, emissive: gemCol, emissiveIntensity: 0.95 })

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
    const blades = wt >= 2 ? [1, -1] : [1]
    for (const s of blades) {
      add(new T.CylinderGeometry(0.16 + wt * 0.02, 0.13 + wt * 0.015, 0.035, 10, 1, false, 0, PI), metalMat, s * 0.08, 0.82, 0, 0, 0, s > 0 ? -PI / 2 : PI / 2)
    }
    if (wt >= 1) add(new T.ConeGeometry(0.035, 0.18, 6), trimMat, 0, 0.98, 0)
    if (wt >= 2) add(new T.OctahedronGeometry(0.055), gemMat, 0, 0.82, 0.03)
  } else if (weapon === 'mace') {
    add(new T.CylinderGeometry(0.02, 0.018, 0.92 + wt * 0.04, 8), woodMat, 0, 0.28, 0)
    add(new T.SphereGeometry(0.1 + wt * 0.012, 10, 8), metalMat, 0, 0.78, 0)
    const fl = wt >= 3 ? 8 : wt >= 2 ? 6 : 4
    for (let i = 0; i < fl; i++) add(new T.BoxGeometry(0.28 + wt * 0.03, 0.18, 0.025), wt >= 2 ? gemMat : metalMat, 0, 0.78, 0, 0, (i * PI) / fl, 0)
    if (wt >= 1) add(new T.ConeGeometry(0.04, 0.18, 6), trimMat, 0, 0.96, 0)
  } else if (weapon === 'archery') {
    add(new T.TorusGeometry(0.58 + wt * 0.03, 0.02, 8, 20, PI * 0.95), wt >= 3 ? trimMat : woodMat, -0.22, 0, 0, 0, 0, -PI * 0.475)
    add(new T.CylinderGeometry(0.005, 0.005, 1.15 + wt * 0.06, 6), wt >= 2 ? gemMat : makeMat(0xefe6cf), -0.18, 0, 0)
  } else if (weapon === 'crossbow') {
    add(new T.BoxGeometry(0.08, 0.07, 0.72), woodMat, 0, 0.08, 0.22)
    add(new T.BoxGeometry(0.68 + wt * 0.05, 0.035, 0.06), metalMat, 0, 0.1, 0.48)
    add(new T.CylinderGeometry(0.012, 0.012, 0.56, 6), trimMat, 0, 0.13, 0.28, PI / 2, 0, 0)
  } else if (weapon === 'fencing') {
    add(new T.CylinderGeometry(0.015, 0.014, 0.22, 8), woodMat, 0, 0, 0)
    add(new T.SphereGeometry(0.085 + wt * 0.012, 10, 8, 0, PI * 2, 0, PI * 0.55), trimMat, 0, 0.12, 0, PI, 0, 0)
    add(new T.ConeGeometry(0.024, 1.02 + wt * 0.06, 6), metalMat, 0, 0.64, 0)
    if (wt >= 1) add(new T.OctahedronGeometry(0.038), gemMat, 0, 0.14, 0.06)
  } else {
    // Sword (blade)
    const bl = 0.84 + wt * 0.07
    add(new T.CylinderGeometry(0.016, 0.015, 0.24, 8), woodMat, 0, 0, 0)
    add(new T.SphereGeometry(0.036, 8, 8), trimMat, 0, -0.13, 0)
    add(new T.BoxGeometry(0.24 + wt * 0.04, 0.04, 0.045), trimMat, 0, 0.13, 0)
    if (wt >= 2) {
      for (const s of [-1, 1]) add(new T.BoxGeometry(0.11, 0.035, 0.04), trimMat, s * 0.15, 0.17, 0, 0, 0, s * 0.45)
    }
    add(new T.BoxGeometry(0.065 + wt * 0.008, bl, 0.022), metalMat, 0, 0.14 + bl * 0.5, 0)
    add(new T.ConeGeometry(0.046 + wt * 0.006, 0.16, 4), metalMat, 0, 0.14 + bl + 0.08, 0, 0, PI / 4, 0)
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

function buildShieldMesh(tier, runeId) {
  const g = new T.Group()
  const st = tier || 0
  const r = 0.28 + st * 0.022
  const trimMat = makeMat(TIER_TRIM[st] || TIER_TRIM[0], { metalness: 0.9, roughness: 0.2 })
  const faceMat = makeMat(TIER_BASE[st] || TIER_BASE[0], { metalness: st >= 2 ? 0.8 : 0.25, roughness: 0.35 })
  const boss = new T.Mesh(new T.CylinderGeometry(r, r * 0.96, 0.032, 16), trimMat)
  boss.rotation.x = PI / 2
  const face = new T.Mesh(new T.CylinderGeometry(r - 0.03, r - 0.03, 0.038, 16), faceMat)
  face.rotation.x = PI / 2
  const stud = new T.Mesh(new T.SphereGeometry(0.06, 10, 8), trimMat)
  stud.position.z = 0.025
  g.add(boss, face, stud)
  if (st >= 2) {
    const bar1 = new T.Mesh(new T.BoxGeometry(0.04, r * 1.6, 0.045), trimMat)
    const bar2 = new T.Mesh(new T.BoxGeometry(r * 1.6, 0.04, 0.045), trimMat)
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

function buildHelmMesh(tier) {
  const g = new T.Group()
  const ht = tier || 0
  const baseMat = makeMat(TIER_BASE[ht], { metalness: 0.86, roughness: 0.24 })
  const trimMat = makeMat(TIER_TRIM[ht], { metalness: 0.92, roughness: 0.18 })
  const gemMat = makeMat(TIER_GEM[ht], { metalness: 0.15, roughness: 0.1, emissive: TIER_GEM[ht], emissiveIntensity: 0.9 })
  const dome = new T.Mesh(new T.SphereGeometry(0.118, 16, 12, 0, PI * 2, 0, PI * 0.62), baseMat)
  const brow = new T.Mesh(new T.CylinderGeometry(0.121, 0.124, 0.03, 16), trimMat)
  brow.position.y = -0.025
  g.add(dome, brow)
  if (ht >= 1) {
    const crest = new T.Mesh(new T.BoxGeometry(0.028, 0.055, 0.16), trimMat)
    crest.position.y = 0.115
    const gem = new T.Mesh(new T.OctahedronGeometry(0.026), gemMat)
    gem.position.set(0, -0.015, 0.125)
    g.add(crest, gem)
  }
  if (ht === 2) {
    for (const s of [-1, 1]) {
      const wing = new T.Mesh(new T.BoxGeometry(0.02, 0.11, 0.06), trimMat)
      wing.position.set(s * 0.135, 0.06, -0.01)
      wing.rotation.set(-0.35, 0, -s * 0.45)
      g.add(wing)
    }
  } else if (ht === 3) {
    for (const s of [-1, 1]) {
      const horn = new T.Mesh(new T.ConeGeometry(0.024, 0.16, 8), trimMat)
      horn.position.set(s * 0.12, 0.1, 0.01)
      horn.rotation.set(-0.2, 0, -s * 0.65)
      g.add(horn)
    }
  } else if (ht >= 4) {
    for (let i = -2; i <= 2; i++) {
      const a = i * 0.45
      const spire = new T.Mesh(new T.ConeGeometry(0.02, i === 0 ? 0.11 : 0.08, 6), trimMat)
      spire.position.set(sin(a) * 0.1, 0.11 + (i === 0 ? 0.015 : 0), cos(a) * 0.1)
      g.add(spire)
    }
  }
  return g
}

function buildPauldronMesh(tier, side) {
  const g = new T.Group()
  const st = tier || 0
  const baseMat = makeMat(TIER_BASE[st], { metalness: st >= 1 ? 0.85 : 0.2, roughness: 0.28 })
  const trimMat = makeMat(TIER_TRIM[st], { metalness: 0.92, roughness: 0.2 })
  const gemMat = makeMat(TIER_GEM[st], { metalness: 0.1, roughness: 0.1, emissive: TIER_GEM[st], emissiveIntensity: 0.9 })
  const cap = new T.Mesh(new T.SphereGeometry(0.092 + st * 0.008, 12, 8, 0, PI * 2, 0, PI * 0.58), baseMat)
  const rim = new T.Mesh(new T.TorusGeometry(0.092 + st * 0.008, 0.012, 6, 14), trimMat)
  rim.rotation.x = PI / 2
  g.add(cap, rim)
  if (st >= 2) {
    const ridge = new T.Mesh(new T.BoxGeometry(0.08, 0.022, 0.12), trimMat)
    ridge.position.set(side * 0.04, 0.04, 0)
    ridge.rotation.z = side * 0.4
    g.add(ridge)
  }
  if (st === 3) {
    const sp = new T.Mesh(new T.ConeGeometry(0.02, 0.1, 6), trimMat)
    sp.position.set(side * 0.05, 0.1, 0)
    sp.rotation.z = -side * 0.5
    g.add(sp)
  }
  if (st >= 4) {
    const w1 = new T.Mesh(new T.BoxGeometry(0.14, 0.02, 0.08), trimMat)
    w1.position.set(side * 0.09, 0.08, -0.02)
    w1.rotation.z = side * 0.65
    g.add(w1)
  }
  if (st >= 1) {
    const gem = new T.Mesh(new T.OctahedronGeometry(0.024), gemMat)
    gem.position.set(0, 0.03, 0.088)
    g.add(gem)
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

  // Scale height/width subtly by chosen race
  const heights = [1, 1.04, 0.85, 1.09]
  const widths = [1, 0.95, 1.1, 1.12]
  const race = look.race || 0
  bodyWrap.scale.set(widths[race], heights[race], widths[race])

  // Optional mount (reuses the full 3D horse with trot/gallop/jump!)
  const rider = kit.mount ? animal(kit.mount, true) : null
  if (rider) root.add(rider)

  // Gather equipped gear tiers & colors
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
  const skinCol = skins[look.skin] ?? 0xd88950
  const hairCol = hairs[look.hair] ?? 0x522611
  const hairChoice = (look.cut || 0) % 3

  // Map bones & configure modular sub-meshes
  const bones = new Map()
  const rest = new Map()
  const meshes = new Map()
  model.traverse((o) => {
    if (o.isBone) {
      bones.set(o.name, o)
      rest.set(o.name, o.quaternion.clone())
    }
    if (o.isMesh) {
      o.castShadow = true
      o.receiveShadow = true
      meshes.set(o.name, o)
    }
  })

  // Apply dynamic PBR materials & visibility per modular sub-mesh
  const setMesh = (name, visible, mat) => {
    const m = meshes.get(name)
    if (!m) return
    m.visible = visible
    if (visible && mat) m.material = mat
  }

  setMesh('Body', true, makeMat(skinCol, { metalness: 0.0, roughness: 0.56 }))
  setMesh('Eyes', true, makeMat(0x285678, { metalness: 0.0, roughness: 0.1 }))
  setMesh('Eyebrows', true, makeMat(hairCol, { metalness: 0.0, roughness: 0.65 }))
  for (let i = 0; i < 3; i++) {
    setMesh('Hair_' + i, !Object.hasOwn(pieceTiers, 'helm') && i === hairChoice, makeMat(hairCol, { metalness: 0.0, roughness: 0.58 }))
  }
  setMesh('Tunic', true, makeMat(outfitCol, { metalness: 0.02, roughness: 0.84 }))
  setMesh('Trousers', true, makeMat(Object.hasOwn(pieceTiers, 'legs') ? TIER_BASE[pieceTiers.legs] : 0x2b292e, { metalness: Object.hasOwn(pieceTiers, 'legs') && pieceTiers.legs >= 2 ? 0.65 : 0.04, roughness: 0.62 }))
  const bootCol = Object.hasOwn(pieceTiers, 'boots') ? TIER_BASE[pieceTiers.boots] : 0x422b1e
  const bootMat = makeMat(bootCol, { metalness: Object.hasOwn(pieceTiers, 'boots') && pieceTiers.boots >= 2 ? 0.65 : 0.08, roughness: 0.48 })
  setMesh('Shoes', true, bootMat)
  setMesh('BootShafts', true, bootMat)
  setMesh('Belt', true, makeMat(hasArmor ? TIER_TRIM[armorTier] : 0x3f2416, { metalness: hasArmor ? 0.65 : 0.1, roughness: 0.44 }))

  setMesh(
    'ArmorPlate',
    hasArmor,
    makeMat(TIER_BASE[armorTier], {
      metalness: 0.86,
      roughness: 0.24,
      emissive: armorTier >= 4 ? 0xffbe59 : 0,
      emissiveIntensity: armorTier >= 4 ? 0.22 : 0,
    }),
  )
  setMesh(
    'Gorget',
    Object.hasOwn(pieceTiers, 'gorget'),
    makeMat(TIER_BASE[pieceTiers.gorget || 0], { metalness: 0.85, roughness: 0.24 }),
  )
  setMesh(
    'Greaves',
    Object.hasOwn(pieceTiers, 'legs') && pieceTiers.legs >= 1,
    makeMat(TIER_BASE[pieceTiers.legs || 0], { metalness: 0.82, roughness: 0.26 }),
  )
  setMesh(
    'Bracers',
    Object.hasOwn(pieceTiers, 'bracers'),
    makeMat(TIER_BASE[pieceTiers.bracers || 0], { metalness: 0.84, roughness: 0.25 }),
  )
  setMesh(
    'Cloak',
    Object.hasOwn(pieceTiers, 'cloak') || outfit >= 2,
    makeMat(Object.hasOwn(pieceTiers, 'cloak') ? TIER_BASE[pieceTiers.cloak] : outfitCol, { metalness: 0.05, roughness: 0.82 }),
  )

  // Attach sculpted bone-mounted gear directly to the 53-bone skeleton!
  const bHead = bones.get('head')
  const bSpine3 = bones.get('spine_03')
  const bHandR = bones.get('hand_r')
  const bHandL = bones.get('hand_l')
  const bForeL = bones.get('lowerarm_l')
  const bUpL = bones.get('upperarm_l')
  const bUpR = bones.get('upperarm_r')
  const bRingL = bones.get('ring_01_l')

  if (bHead && Object.hasOwn(pieceTiers, 'helm')) {
    const helm = buildHelmMesh(pieceTiers.helm)
    helm.position.set(0, 0.095, 0.01)
    bHead.add(helm)
  }
  if (Object.hasOwn(pieceTiers, 'shoulders')) {
    if (bUpL) {
      const pL = buildPauldronMesh(pieceTiers.shoulders, 1)
      pL.position.set(0, 0.03, 0)
      bUpL.add(pL)
    }
    if (bUpR) {
      const pR = buildPauldronMesh(pieceTiers.shoulders, -1)
      pR.position.set(0, 0.03, 0)
      bUpR.add(pR)
    }
  }
  if (bSpine3 && Object.hasOwn(pieceTiers, 'amulet')) {
    const at = pieceTiers.amulet
    const am = new T.Group()
    const frame = new T.Mesh(new T.CylinderGeometry(0.038, 0.035, 0.014, 12), makeMat(TIER_TRIM[at], { metalness: 0.92, roughness: 0.18 }))
    frame.rotation.x = PI / 2
    const gem = new T.Mesh(new T.OctahedronGeometry(0.026), makeMat(TIER_GEM[at], { emissive: TIER_GEM[at], emissiveIntensity: 0.95 }))
    gem.position.z = 0.012
    am.add(frame, gem)
    am.position.set(0, 0.16, 0.148)
    bSpine3.add(am)
  }
  if (bSpine3 && hasArmor && kit.armorRune) {
    const plate = runePlate(kit.armorRune, 0.24, 0.095)
    if (plate) {
      plate.position.set(0, 0.05, 0.195)
      bSpine3.add(plate)
    }
  }
  if (bRingL && Object.hasOwn(pieceTiers, 'ring')) {
    const rt = pieceTiers.ring
    const rg = new T.Group()
    const band = new T.Mesh(new T.TorusGeometry(0.014, 0.004, 6, 12), makeMat(TIER_TRIM[rt], { metalness: 0.95, roughness: 0.15 }))
    band.rotation.x = PI / 2
    const gem = new T.Mesh(new T.OctahedronGeometry(0.011), makeMat(relicGlow || TIER_GEM[rt], { emissive: relicGlow || TIER_GEM[rt], emissiveIntensity: 1.0 }))
    gem.position.set(0, 0, 0.016)
    rg.add(band, gem)
    bRingL.add(rg)
  }

  let handWeapon = null
  if (weapon !== 'wrestle' && weapon !== 'gather') {
    const hostBone = weapon === 'archery' ? bHandL : bHandR
    if (hostBone) {
      handWeapon = buildWeaponMesh(weapon, kit.weaponTier || 0, kit.weaponRune)
      handWeapon.position.set(0, 0.06, 0)
      handWeapon.rotation.set(
        weapon === 'magic' ? PI - 0.22 : weapon === 'archery' ? PI * 0.5 : PI * 0.55,
        0,
        weapon === 'magic' ? -0.14 : -0.18,
      )
      hostBone.add(handWeapon)
    }
  }
  if (bForeL && kit.shieldTier !== undefined && weapon !== 'archery' && weapon !== 'crossbow') {
    const sh = buildShieldMesh(kit.shieldTier, kit.shieldRune)
    sh.position.set(-0.085, 0.14, 0.03)
    sh.rotation.set(0, -PI / 2, 0)
    bForeL.add(sh)
  }

  // Torch flame on left back when lit
  let flame = null
  if (kit.lit && bSpine3) {
    const torch = new T.Group()
    const stick = new T.Mesh(new T.CylinderGeometry(0.018, 0.015, 0.52, 7), makeMat(0x5c361e, { roughness: 0.8 }))
    flame = new T.Mesh(new T.ConeGeometry(0.06, 0.16, 7), new T.MeshBasicMaterial({ color: 0xffa438 }))
    flame.position.y = 0.31
    torch.add(stick, flame)
    torch.position.set(0.24, 0.24, -0.16)
    torch.rotation.z = -0.35
    bSpine3.add(torch)
  }

  // Periodic dancing light wisps for Legendary (tier 4) & Mythic (tier 5 / relic) items!
  const maxWearTier = Math.max(armorTier, kit.shieldTier || 0, ...Object.values(pieceTiers), relicGlow ? 5 : 0)
  let weaponWisp = null,
    bodyWisp = null
  if (handWeapon && (kit.weaponTier || 0) >= 4) {
    weaponWisp = dancingWisp((kit.weaponTier || 0) >= 5 ? 0xff8fa8 : 0xffe478)
    handWeapon.add(weaponWisp)
  }
  if (maxWearTier >= 4 && bSpine3) {
    bodyWisp = dancingWisp(maxWearTier >= 5 ? 0xff8fa8 : 0xffe478)
    bSpine3.add(bodyWisp)
  }

  // Reusable Euler/Quaternion helpers for smooth 60 FPS bone animation
  const tmpEuler = new T.Euler()
  const tmpQuat = new T.Quaternion()
  const poseBone = (name, rx = 0, ry = 0, rz = 0) => {
    const b = bones.get(name),
      base = rest.get(name)
    if (!b || !base) return
    tmpEuler.set(rx, ry, rz, 'XYZ')
    tmpQuat.setFromEuler(tmpEuler)
    b.quaternion.copy(base).multiply(tmpQuat)
  }

  // Expose compatible interface with classic hero(...)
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

    // Root body position & pitch (walking, running bounce, swimming tilt, mounted gallop/jump seat)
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
      bodyWrap.rotation.set(footRun * 0.22 + (jump > 0 ? 0.14 : 0), 0, 0)
    }

    // Spine & head breathing + running twist
    const breath = sin(t * 2.4) * 0.025
    poseBone('pelvis', 0, k * 0.08 * (1 - water), 0)
    poseBone('spine_01', breath + footRun * 0.08, -k * (0.08 + 0.1 * footRun), 0)
    poseBone('spine_02', breath + footRun * 0.06, -k * 0.06 + hit * 0.28, 0)
    poseBone('spine_03', breath, hit * 0.22, 0)
    poseBone('head', -footRun * 0.18 - rideRun * 0.16 + 0.03 * sin(t * 1.5), 0.07 * sin(t * 1.2), 0)

    // Arms: relaxed lowered heroic stance -> natural walk swing -> 95-deg bent running pump -> weapon slash / spell raise
    const swing = sin(phase) * effort * (1 - water) * (rider ? 0.15 : 1)
    const armAmp = 0.45 + 0.55 * footRun
    const slash = hit * 1.35
    if (water > 0.3) {
      const pull = sin(stroke)
      poseBone('upperarm_l', -0.4 + 0.5 * pull, 0, -0.8 + 0.5 * cos(stroke))
      poseBone('upperarm_r', -0.4 + 0.5 * pull, 0, 0.8 - 0.5 * cos(stroke))
      poseBone('lowerarm_l', -0.5, 0, 0)
      poseBone('lowerarm_r', -0.5, 0, 0)
    } else {
      const jumpLift = !rider && jump > 0 ? Math.min(1, jump / 1.2) : 0
      poseBone('upperarm_l', -swing * armAmp - jumpLift * 0.65, 0, -0.55 - jumpLift * 0.35)
      poseBone('upperarm_r', swing * armAmp - slash - jumpLift * 0.55, 0, 0.55 + jumpLift * 0.35)
      poseBone('lowerarm_l', -0.18 - footRun * 1.15 - (kit.shieldTier !== undefined ? 0.35 : 0), 0, -0.1)
      poseBone('lowerarm_r', -0.22 - footRun * 1.15 - hit * 0.45, 0, 0.1)
    }

    // Legs: walk stride, athletic running high knee + heel kick, mounted stirrup seat, mid-air jump tuck
    if (rider) {
      poseBone('thigh_l', -0.95, 0, -0.28)
      poseBone('thigh_r', -0.95, 0, 0.28)
      poseBone('calf_l', 0.92, 0, 0)
      poseBone('calf_r', 0.92, 0, 0)
    } else if (water > 0.3) {
      const kick = sin(stroke * 1.4)
      poseBone('thigh_l', 0.2 + 0.35 * kick, 0, 0)
      poseBone('thigh_r', 0.2 - 0.35 * kick, 0, 0)
      poseBone('calf_l', 0.35 + 0.25 * Math.max(0, -kick), 0, 0)
      poseBone('calf_r', 0.35 + 0.25 * Math.max(0, kick), 0, 0)
    } else if (jump > 0) {
      const amt = Math.min(1, jump / 1.2)
      poseBone('thigh_l', -0.82 * amt, 0, 0)
      poseBone('thigh_r', -0.32 * amt, 0, 0)
      poseBone('calf_l', 1.15 * amt, 0, 0)
      poseBone('calf_r', 0.55 * amt, 0, 0)
    } else {
      const legAmp = 0.52 + 0.48 * footRun
      const sL = sin(phase) * effort,
        sR = -sL
      poseBone('thigh_l', sL * legAmp, 0, 0)
      poseBone('thigh_r', sR * legAmp, 0, 0)
      poseBone('calf_l', Math.max(0, -cos(phase)) * effort * (0.65 + 0.85 * footRun), 0, 0)
      poseBone('calf_r', Math.max(0, cos(phase)) * effort * (0.65 + 0.85 * footRun), 0, 0)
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
