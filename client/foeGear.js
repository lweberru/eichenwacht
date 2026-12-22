import * as T from './vendor/three.module.min.js'

export const foeWeapons = {
  orc: ['battle-axe'],
  orcChief: ['war-mace'],
  dreadKnight: ['sword-knight', 'shield-knight'],
  drowScout: ['bow-ranger'],
  drowBlade: ['sword-knight', 'rapier'],
  drowMage: ['staff-mage'],
  cultist: ['staff-mage'],
}

const { sin, cos, PI } = Math
const axis = new T.Vector3(0, 1, 0)
const unit = {
  rod: new T.CylinderGeometry(1, 1, 1, 7),
  spike: new T.ConeGeometry(1, 1, 7),
  gem: new T.OctahedronGeometry(1),
  crystal: new T.IcosahedronGeometry(1, 1),
  band: new T.TorusGeometry(1, 0.073, 6, 24),
}
const bronze = new T.MeshStandardMaterial({ color: 0xb17037, roughness: 0.39, metalness: 0.57 })
const iron = new T.MeshStandardMaterial({ color: 0x4f4850, roughness: 0.45, metalness: 0.52 })
const wood = new T.MeshStandardMaterial({ color: 0x865139, roughness: 0.84 })
const string = new T.MeshStandardMaterial({ color: 0xe9ca96, roughness: 0.81 })
const feather = new T.MeshStandardMaterial({ color: 0x653d88, roughness: 0.65 })
const light = (color) => new T.MeshBasicMaterial({ color })
const ice = light(0x9be5ff)
// One soft light falloff for both foci, including the dark dungeon scenes.
const gradient = new Uint8Array(64 * 64 * 4)
for (let i = 0; i < gradient.length / 4; i++) {
  const radius = Math.hypot(i % 64 - 31.5, Math.floor(i / 64) - 31.5) / 32
  gradient.set([255, 255, 255, 255 * Math.max(0, 1 - radius) ** 2.4], i * 4)
}
const haloMap = new T.DataTexture(gradient, 64, 64)
haloMap.magFilter = T.LinearFilter
haloMap.needsUpdate = true
const fires = [0xff6022, 0xb467ff].map((color, i) => ({
  core: light(i ? 0xf0cdff : 0xffdc87),
  edge: light(color),
  halo: new T.SpriteMaterial({ color, map: haloMap, depthWrite: false, blending: T.AdditiveBlending }),
}))

function piece(parent, shape, material, x, y = x, z = x) {
  const mesh = new T.Mesh(unit[shape], material)
  mesh.scale.set(x, y, z)
  parent.add(mesh)
  return mesh
}

function anchor(parent, name, x = 0, y = 0, z = 0) {
  const group = new T.Group()
  group.name = name
  group.position.set(x, y, z)
  parent.add(group)
  return group
}

function carry(parent, model, name, scale, grip, yaw = -PI / 2) {
  model.name = name
  model.rotation.y = yaw
  model.scale.setScalar(scale)
  model.position.set(-grip * scale, 0, 0).applyQuaternion(model.quaternion)
  model.traverse((part) => {
    if (part.isMesh) part.castShadow = part.receiveShadow = true
  })
  parent.add(model)
  return model
}

// The prop already has a fixed string. Omit just those faces on a shared
// derivative of the geometry, leaving the player bow and both nocks intact.
const bows = new WeakMap()
function removeString(prop) {
  prop.updateMatrixWorld(true)
  const inverse = prop.matrixWorld.clone().invert()
  prop.traverse((part) => {
    if (!part.isMesh) return
    const source = part.geometry
    if (!bows.has(source)) {
      const matrix = new T.Matrix4().multiplyMatrices(inverse, part.matrixWorld)
      const point = new T.Vector3()
      const thread = new Uint8Array(source.attributes.position.count)
      for (let i = 0; i < thread.length; i++) {
        part.getVertexPosition(i, point).applyMatrix4(matrix)
        if (point.x < -0.084 && Math.abs(point.y) < 0.475) thread[i] = 1
      }
      const kept = [], triangles = source.index.array
      for (let i = 0; i < triangles.length; i += 3) {
        const a = triangles[i], b = triangles[i + 1], c = triangles[i + 2]
        if (!(thread[a] || thread[b] || thread[c])) kept.push(a, b, c)
      }
      bows.set(source, source.clone().setIndex(kept))
    }
    part.geometry = bows.get(source)
  })
}

function archery(left, bow) {
  removeString(bow)
  carry(left, bow, 'bow-ranger', 1.18, 0.084)
  const nock = anchor(left, 'nock', -0.029, 0.047, -0.222)
  const arrow = anchor(nock, 'arrow')
  const shaft = piece(arrow, 'rod', wood, 0.008, 1.04, 0.008)
  shaft.rotation.x = PI / 2
  shaft.position.z = 0.52
  const head = piece(arrow, 'spike', iron, 0.027, 0.084, 0.027)
  head.rotation.x = PI / 2
  head.position.z = 1.078
  for (const a of [0, PI / 2]) {
    const vane = piece(arrow, 'gem', feather, 0.034, 0.006, 0.084)
    vane.position.z = 0.108
    vane.rotation.z = a
  }
  const fan = [-1, 1].map((s) => {
    const side = arrow.clone()
    side.name = 'volleyArrow'
    side.rotation.y = 0.23 * s
    nock.add(side)
    return side
  })
  const tip = anchor(nock, 'weaponTip', 0, 0, 1.12)
  const halves = [1, -1].map((sign) => {
    const cord = piece(left, 'rod', string, 0.005)
    cord.name = 'bowstring'
    return { cord, end: new T.Vector3(0, 0.597 * sign, -0.211) }
  })
  const diff = new T.Vector3()
  function update(draw, visible, volley = false) {
    arrow.visible = visible
    for (const side of fan) side.visible = visible && volley
    nock.position.z = -0.222 - draw * 0.588
    for (const { cord, end } of halves) {
      diff.subVectors(end, nock.position)
      cord.position.copy(nock.position).lerp(end, 0.5)
      cord.scale.y = diff.length()
      cord.quaternion.setFromUnitVectors(axis, diff.normalize())
    }
    return nock.position
  }
  update(0, false)
  return { tip, update }
}

function spellFocus(right, staff, fire) {
  carry(right, staff, 'staff-mage', 1.14, 0.061, 0)
  const tip = anchor(staff, 'weaponTip', -0.008, 0.927, 0.018)
  const { core, edge, halo } = fires[fire ? 0 : 1]
  // Enclose the player's blue stone inside the roots in the enemy's colour.
  piece(staff, 'crystal', edge, 0.068, 0.119, 0.069).position.set(-0.012, 0.743, 0.005)
  const jewel = piece(tip, 'gem', core, 0.067, 0.11, 0.067)
  jewel.name = fire ? 'ember' : 'amethyst'
  const aura = new T.Sprite(halo)
  tip.add(aura)
  const crown = anchor(tip, 'crown')
  if (fire) {
    const collar = piece(tip, 'band', bronze, 0.108)
    collar.rotation.x = PI / 2
    collar.position.y = -0.13
    for (let i = 0; i < 5; i++) {
      const tooth = piece(crown, 'spike', i % 2 ? bronze : iron, 0.026, 0.235, 0.026)
      const a = i * 2 * PI / 5
      tooth.position.set(0.1 * sin(a), -0.043, 0.1 * cos(a))
      tooth.rotation.set(0.3 * cos(a), 0, -0.3 * sin(a))
    }
  } else {
    for (const tilt of [0.58, -0.58]) {
      const ring = piece(crown, 'band', tilt > 0 ? edge : iron, 0.135, 0.165, 0.131)
      ring.rotation.y = tilt
    }
  }
  const flecks = Array.from({ length: 5 }, () => piece(tip, 'gem', edge, 0.014))
  function update(t, power) {
    const pulse = sin(t * (fire ? 17 : 4))
    const scale = 1 + 0.1 * pulse + power * 0.77
    aura.scale.setScalar(0.69 * scale)
    jewel.scale.set(0.069, 0.105 * scale, 0.069)
    jewel.rotation.y = t * 1.6
    crown.rotation.y = fire ? 0 : t * 1.4
    for (let i = 0; i < flecks.length; i++) {
      const a = t * 2.8 + i * 2 * PI / flecks.length
      const u = (t * 1.72 + i / flecks.length) % 1
      const r = fire ? 0.041 + 0.03 * u : scale * 0.135
      flecks[i].position.set(r * cos(a), fire ? 0.04 + u * 0.28 : 0.085 * sin(a * 2), r * sin(a))
      flecks[i].scale.setScalar((fire ? 1 - u : 0.84) * 0.021 * scale)
      if (fire) flecks[i].scale.y *= 2.1
    }
  }
  return { tip, update }
}

export function equipFoe(root, type, weapons, right, left) {
  const [main, off] = foeWeapons[type]
  let tip, update
  if (main === 'bow-ranger' || main === 'staff-mage') {
    const ranged = main === 'bow-ranger' ? archery(left, weapons[main]) :
      spellFocus(right, weapons[main], type === 'cultist')
    tip = ranged.tip
    update = ranged.update
  } else if (type === 'orcChief') {
    const mace = carry(right, weapons[main], main, 1.56, 0)
    tip = anchor(mace, 'weaponTip', -0.012, 0.802, 0.02)
    for (let i = 0; i < 6; i++) {
      const a = i * PI / 3
      const spike = piece(mace, 'spike', bronze, 0.043, 0.136, 0.043)
      spike.position.set(0.131 * sin(a), 0.646, 0.131 * cos(a))
      spike.rotation.set(PI / 2, 0, -a)
    }
  } else if (type === 'orc') {
    const axe = carry(right, weapons[main], main, 1.16, 0)
    tip = anchor(axe, 'weaponTip', 0.227, 0.742, 0)
  } else {
    const knight = type === 'dreadKnight'
    const sword = carry(right, weapons[main], main, knight ? 1.28 : 0.97, 0)
    tip = anchor(sword, 'weaponTip', 0, 0.966, 0)
    if (knight) {
      const shield = carry(left, weapons[off], off, 1.32, 0, 0)
      shield.position.z = 0.109
      const mark = piece(shield, 'gem', ice, 0.031, 0.089, 0.016)
      mark.position.set(0.051, 0.11, 0.093)
    } else {
      const rapier = carry(left, weapons[off], off, 0.78, 0.054)
      anchor(rapier, 'offhandTip', 0.052, 1.085, 0.001)
    }
  }
  root.weaponTip = () => tip.getWorldPosition(new T.Vector3())
  return update
}
