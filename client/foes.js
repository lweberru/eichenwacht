import * as T from './vendor/three.module.min.js'
import { GLTFLoader } from './vendor/GLTFLoader.js'
import { clone as cloneSkinned } from './vendor/SkeletonUtils.js'
import { bindFoe, foeWeapons } from './foeMotion.js'

export const foeTypes = Object.freeze(Object.keys(foeWeapons))
const requiredBones = [
  'pelvis', 'spine_01', 'spine_02', 'spine_03', 'neck_01', 'head',
  ...['l', 'r'].flatMap((side) =>
    ['clavicle', 'upperarm', 'lowerarm', 'hand', 'thigh', 'calf', 'foot'].map((joint) => joint + '_' + side)),
]
const loader = new GLTFLoader()
const templates = new Map(), pending = new Map(), retryAt = new Map(), gear = new Map()

// The face has its own detailed texture. At the temples UV1 samples the
// underlying skin atlas and UV2 carries the artist's feathered border.
function blendFace(face, atlas) {
  const mat = face.material
  const { uv1, uv2 } = face.geometry.attributes
  if (!atlas || !mat.map || !uv1 || !uv2) return
  mat.defines = { ...mat.defines, USE_UV1: 1, USE_UV2: 1 }
  mat.customProgramCacheKey = () => 'foe-portrait'
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.bodyAtlas = { value: atlas }
    shader.vertexShader = 'varying vec3 portrait;\n' + shader.vertexShader.replace(
      '#include <uv_vertex>', '#include <uv_vertex>\nportrait = vec3(uv1, uv2.x);')
    shader.fragmentShader = 'uniform sampler2D bodyAtlas; varying vec3 portrait;\n' +
      shader.fragmentShader.replace('#include <map_fragment>',
        'diffuseColor *= mix(texture2D(bodyAtlas, portrait.xy), texture2D(map, vMapUv), portrait.z);')
  }
}

async function load(path, body) {
  const { scene } = await loader.loadAsync('./art/' + path + '.glb')
  const bones = new Set()
  let mesh, face, atlas
  scene.traverse((part) => {
    if (!part.isMesh) return
    mesh = part
    part.castShadow = part.receiveShadow = true
    if (!part.isSkinnedMesh) return
    for (const bone of part.skeleton.bones) bones.add(bone.name)
    if (part.material.name === 'Mat_Face') face = part
    if (part.material.name === 'Material_0') atlas = part.material.map
  })
  if (!mesh || (body && !requiredBones.every((bone) => bones.has(bone))))
    throw new Error('Invalid opponent model ' + path)
  if (face) blendFace(face, atlas)
  return scene
}

export function foeWeapon(id) {
  if (!gear.has(id)) gear.set(id, load('weapons/' + id, false).catch((error) => {
    gear.delete(id)
    throw error
  }))
  return gear.get(id)
}

function failed(type) {
  templates.delete(type)
  retryAt.set(type, Date.now() + 15000)
  return false
}

// Swap the entire fighter in one frame, never an unarmed intermediate pose.
export function preloadFoe(type) {
  if (templates.has(type)) return Promise.resolve(true)
  if (pending.has(type)) return pending.get(type)
  if (!foeTypes.includes(type) || typeof window === 'undefined' || typeof fetch === 'undefined' ||
      retryAt.get(type) > Date.now()) return Promise.resolve(false)
  const task = Promise.all([load('foes/' + type, true), ...foeWeapons[type].map(foeWeapon)])
    .then(([rig, ...weapons]) => {
      templates.set(type, { rig, weapons })
      retryAt.delete(type)
      return true
    })
    .catch(() => failed(type))
    .finally(() => pending.delete(type))
  pending.set(type, task)
  return task
}

export function foeReady(type) {
  if (!foeTypes.includes(type)) return false
  if (templates.has(type)) return true
  if (!pending.has(type) && !(retryAt.get(type) > Date.now())) preloadFoe(type)
  return false
}

export function realisticFoe(type, bow) {
  const template = templates.get(type)
  if (!template) return null
  const root = new T.Group()
  try {
    const rig = cloneSkinned(template.rig)
    const weapons = bow && type === 'orc' ? { 'bow-ranger': bow.clone(true) }
      : Object.fromEntries(foeWeapons[type].map((id, i) => [id, template.weapons[i].clone(true)]))
    root.add(rig)
    bindFoe(root, rig, type, weapons)
    if (!root.animate || !root.weaponTip) throw new Error('Missing opponent animation')
    root.isRealisticFoe = true
    root.beastTargets = [rig.getObjectByName('head')]
    root.beastHitRadius = 0.39
    return root
  } catch {
    root.disposeFoe?.()
    failed(type)
    return null
  }
}

// Only the visual effect waits for the bowstring or staff. The server already
// started the 160 ms flight when the attack arrived, so subtract the wind-up.
export function releaseFoeShot(actor, magic, now) {
  const { event, began } = actor.foeShot
  const elapsed = Math.max(0, (now - began) * 1000)
  if (!actor.foeRelease && elapsed < event.flight * 0.6 && (actor.isRealisticFoe || actor.isMonsterRig)) return
  actor.foeShot = null
  const fx = actor.role === 'drowScout' ? 'arrow' : 'bolt'
  const flight = Math.max(1, event.flight - elapsed)
  magic.cast({ ...event, fx, flight }, actor, now, actor.weaponTip?.())
}

// A scout's special attack is a telegraphed cone. Aim its three arrows
// inside that same sector without producing three separate hit indicators.
export function releaseVolley(actor, magic, now, clock, sector) {
  if (!sector || sector.until <= clock) return
  const origin = actor.weaponTip()
  for (const spread of [-0.23, 0, 0.23]) {
    const angle = sector.a + spread
    const x = sector.x + Math.sin(angle) * sector.r
    const z = sector.z + Math.cos(angle) * sector.r
    magic.cast({ fx: 'arrow', flight: sector.until - clock, x, z }, actor, now, origin)
  }
}

const { sin, cos, PI } = Math
const sides = [-1, 1]
const steel = 0x5c6366,
  leather = 0x4a2d21,
  iron = 0x313236,
  bronze = 0xad7c3d,
  bone = 0xbcb19a,
  dark = 0x1e191c

function axe() {
  const blade = new T.Shape()
  blade.moveTo(-0.055, -0.104)
  blade.lineTo(0.079, -0.112)
  blade.quadraticCurveTo(0.184, -0.138, 0.29, -0.398)
  blade.bezierCurveTo(0.449, -0.176, 0.471, 0.167, 0.278, 0.353)
  blade.quadraticCurveTo(0.16, 0.073, -0.055, 0.091)
  blade.closePath()
  return new T.ExtrudeGeometry(blade, {
    depth: 0.056,
    bevelSegments: 2,
    bevelThickness: 0.012,
    bevelSize: 0.014,
    curveSegments: 12,
  })
}
// Armoured beasts and the dead have separate silhouettes, with shoulder
// rotation independent of the skull, hands and shin bones.
export function sentinel(type, root, { form, sweep, oval, part, cyl, lump, shape }) {
  const chief = type === 'orcChief',
    orc = chief || type === 'orc',
    skeleton = type === 'skeleton',
    king = type === 'warden',
    stone = type === 'golem',
    ghost = type === 'wraith'
  const hide = orc ? (chief ? 0x616746 : 0x687454) : stone ? 0x545e5d : ghost ? 0x343543 : bone
  const armour = chief || king ? bronze : stone ? hide : steel
  const ember = orc ? 0xffab2e : 0x74e2ef
  const name = 'sentry-' + type
  const piece = (parent, x, y, z, id, draw) => part(parent, x, y, z, name + id, draw)
  const h = ghost ? 1.52 : 1.04
  const body = piece(root, 0, h, 0, 'body', () => {
    if (skeleton) {
      form('spine', bone, [
        [-0.184, 0.061, 0.072, -0.088],
        [0.32, 0.052, 0.054, -0.171],
        [0.61, 0.045, 0.053, -0.119],
        [0.727, 0.061, 0.064],
      ])
      for (const s of sides) {
        oval(bone, 0.112 * s, 0.013, -0.033, 0.092, 0.146, 0.112, 0.213, 0, s * 0.626)
        sweep(
          'hip' + s,
          bone,
          [
            [0.13 * s, -0.074, 0.042],
            [0.083 * s, -0.12, 0.084],
            [0, -0.071, 0.102],
          ],
          0.044,
          0.027,
        )
        for (let i = 0; i < 7; i++) {
          const r = 0.162 + 0.113 * sin(i * 0.494)
          sweep(
            'rib' + i + s,
            bone,
            [
              [0, 0.049, -0.133],
              [s * r, 0.046, -0.034],
              [s * r * 0.77, 0, 0.127],
              [0.018 * s, 0.024, 0.153],
            ],
            0.023,
            0.014,
            0,
            0.217 + i * 0.054,
          )
        }
      }
      oval(bone, 0, 0.475, 0.147, 0.046, 0.16, 0.031)
    } else {
      form(
        name + 'body',
        orc ? hide : iron,
        [
          [-0.212, 0.281, 0.199],
          [0.031, 0.277, 0.225],
          [0.284, 0.318, 0.249],
          [0.492, 0.448, 0.273],
          [0.618, 0.483, 0.291],
          [0.716, 0.435, 0.229, -0.058],
          [0.834, 0.24, 0.17, -0.104],
          [0.892, 0.09, 0.078, -0.087],
        ],
        0.054,
        30,
      )
      if (!ghost) {
        for (let i = 0; i < 4; i++) {
          const y = 0.153 + i * 0.116
          form(
            'scale' + i,
            i % 2 ? iron : armour,
            [
              [y, 0.331 + i * 0.046, 0.281 + i * 0.019],
              [y + 0.033, 0.337 + i * 0.046, 0.287 + i * 0.019],
              [y + 0.144, 0.336 + i * 0.049, 0.273 + i * 0.016],
            ],
            0.017,
          )
        }
        oval(armour, 0, 0.48, 0.347, 0.114, 0.137, 0.03)
        lump(king ? 0xb72226 : ember, 0, 0.493, 0.385, 0.066, 0.094, 0.035)
      }
      const y = ghost ? -0.937 : -0.389
      form(
        'tattered' + ghost,
        king ? 0x621c27 : ghost ? 0x272736 : leather,
        [
          [y, ghost ? 0.649 : 0.392, ghost ? 0.486 : 0.271, -0.05],
          [-0.213, 0.366, 0.266],
          [0.08, 0.307, 0.245],
          [0.159, 0.317, 0.234],
        ],
        0.103,
        36,
      )
      form('belt', dark, [
        [0.068, 0.357, 0.293],
        [0.195, 0.336, 0.263],
      ])
      for (let i = -4; i <= 4; i++)
        lump(armour, 0.357 * sin(i * 0.338), 0.131, 0.291 * cos(i * 0.338), 0.027)
      if (ghost)
        for (let i = 0; i < 13; i++) {
          const a = i * 2.4
          sweep(
            'shred',
            0x44404c,
            [
              [0, 0, 0],
              [0.091, -0.483, -0.043],
              [-0.083, -0.813, -0.27],
            ],
            0.094,
            0.002,
            0.438 * sin(a),
            -0.406 + 0.152 * cos(i),
            0.317 * cos(a),
            0.149,
            a,
          )
        }
    }
  })
  const head = piece(body, 0, skeleton ? 0.848 : 0.872, orc ? 0.24 : 0.113, 'head', () => {
    form('skull' + orc, hide, [
      [-0.219, 0.085, 0.097, 0.063],
      [-0.181, 0.162, 0.159, 0.059],
      [-0.088, 0.201, 0.202, 0.037],
      [-0.02, 0.216, 0.213, 0.009],
      [0.098, 0.214, 0.221],
      [0.211, 0.159, 0.168, -0.034],
      [0.262, 0.042, 0.053, -0.063],
    ])
    if (orc) {
      oval(hide, 0, -0.116, 0.17, 0.182, 0.113, 0.139)
      oval(dark, 0, -0.089, 0.289, 0.147, 0.013, 0.024)
      oval(0x515536, 0, -0.005, 0.227, 0.082, 0.061, 0.067)
    } else if (!stone) {
      oval(dark, 0, -0.049, 0.229, 0.036, 0.05, 0.024)
      for (let i = -3; i <= 3; i++) oval(bone, 0.027 * i, -0.126, 0.231, 0.013, 0.034, 0.021)
    }
    for (const s of sides) {
      oval(dark, 0.097 * s, 0.055, 0.184, 0.073, 0.052, 0.04, 0, s * 0.441, s * 0.234)
      oval(ember, 0.099 * s, 0.055, ghost ? 0.244 : 0.216, 0.035, 0.011, 0.015, 0, s * 0.441, s * 0.234)
      if (orc || stone || king)
        oval(hide, 0.11 * s, 0.108, 0.174, 0.121, 0.034, 0.057, 0, s * 0.446, s * 0.286)
      if (orc) {
        oval(dark, 0.033 * s, 0.004, 0.287, 0.013, 0.011, 0.01)
        sweep(
          'ivory' + s,
          bone,
          [
            [0.116 * s, -0.141, 0.267],
            [0.127 * s, -0.058, 0.309],
            [0.139 * s, 0.049, 0.336],
          ],
          0.037,
          0.001,
        )
        sweep(
          'tip' + s,
          hide,
          [
            [0.153 * s, 0.046, -0.026],
            [0.246 * s, 0.054, -0.053],
            [0.331 * s, 0.166, -0.163],
          ],
          0.067,
          0.002,
        )
      }
      if (chief || king)
        sweep(
          'helmHorn' + s,
          bronze,
          [
            [0.158 * s, 0.227, 0.024],
            [0.27 * s, 0.316, -0.035],
            [0.373 * s, 0.479, -0.157],
            [0.365 * s, 0.697, -0.179],
          ],
          0.079,
          0.004,
        )
    }
    if (!skeleton) {
      form(
        'helm',
        ghost ? hide : iron,
        [
          [0.123, 0.243, 0.251],
          [0.179, 0.241, 0.247],
          [0.264, 0.2, 0.208],
          [0.311, 0.116, 0.174],
          [0.331, 0.026, 0.047],
        ],
        0.037,
        20,
      )
      cyl(armour, 0, 0.155, 0, 0.251, 0.041, 1, 24)
      if (king || chief)
        for (let i = -3; i <= 3; i++)
          cyl(
            armour,
            0.18 * sin(i * 0.496),
            0.307,
            0.188 * cos(i * 0.496),
            0.043,
            0.362 - Math.abs(i) * 0.041,
            0.051,
            8,
          )
    }
    if (ghost) {
      oval(0x282639, 0, 0.058, -0.043, 0.339, 0.421, 0.301)
      oval(0x101524, 0, 0.04, 0.143, 0.228, 0.273, 0.097)
    }
  })
  const legs = [],
    arms = []
  for (const s of sides) {
    if (!ghost) {
      const hip = piece(body, s * (skeleton ? 0.134 : 0.19), -0.091, 0, 'leg', () => {
        if (skeleton)
          sweep(
            'femur',
            bone,
            [
              [0, 0, 0],
              [0, -0.23, -0.025],
              [0, -0.463, 0.044],
            ],
            0.048,
            0.038,
          )
        else
          form(
            'foeLeg',
            stone ? hide : leather,
            [
              [-0.512, 0.111, 0.101, 0.084],
              [-0.373, 0.148, 0.165, 0.053],
              [-0.131, 0.154, 0.181],
              [0.104, 0.141, 0.129],
            ],
            0.049,
          )
        oval(armour, 0, -0.445, 0.1, skeleton ? 0.061 : 0.142, 0.129, 0.101)
      })
      const shin = piece(hip, 0, -0.421, 0.059, 'shin', () => {
        if (skeleton)
          for (const j of sides) cyl(bone, 0.019 * j, -0.225, -0.033, 0.022, 0.453, 1.12, 8, 0.112)
        else
          form('greaves', armour, [
            [-0.449, 0.102, 0.107, -0.048],
            [-0.312, 0.114, 0.123, -0.051],
            [-0.15, 0.152, 0.151, -0.053],
            [-0.063, 0.128, 0.124],
          ])
        if (skeleton) {
          oval(bone, 0, -0.431, 0.017, 0.067, 0.053, 0.106)
          for (let i = -2; i <= 2; i++) oval(bone, 0.023 * i, -0.472, 0.121, 0.015, 0.022, 0.111, 0.152)
        } else {
          form('warBoot', iron, [
            [-0.526, 0.134, 0.21, 0.062],
            [-0.454, 0.139, 0.207, 0.052],
            [-0.384, 0.127, 0.158, 0.014],
            [-0.318, 0.107, 0.116, -0.032],
          ])
          form('welt', dark, [
            [-0.543, 0.145, 0.218, 0.057],
            [-0.497, 0.146, 0.219, 0.056],
          ])
        }
      })
      legs.push({ hip, shin, s })
    }
    const arm = piece(body, (skeleton ? 0.319 : 0.479) * s, 0.588, 0, 'arm' + s, () => {
      if (skeleton) {
        oval(bone, 0, 0, 0, 0.076, 0.087, 0.081)
        sweep(
          'humerus',
          bone,
          [
            [0, 0, 0],
            [0, -0.254, 0],
            [0, -0.408, -0.031],
          ],
          0.044,
          0.034,
        )
        for (const j of sides)
          sweep(
            'radius',
            bone,
            [
              [0, 0, 0],
              [0, -0.14, 0.097],
              [0, -0.234, 0.252],
            ],
            0.021,
            0.021,
            j * 0.026,
            -0.407,
            0,
          )
      } else {
        form(
          'foeArm',
          hide,
          [
            [-0.498, 0.121, 0.131],
            [-0.36, 0.135, 0.158],
            [-0.189, 0.177, 0.201],
            [0.012, 0.189, 0.21],
            [0.124, 0.033, 0.042],
          ],
          0.052,
        )
        form(
          'vambrace',
          iron,
          [
            [-0.717, 0.132, 0.148, 0.261],
            [-0.586, 0.183, 0.192, 0.149],
            [-0.423, 0.172, 0.177, 0.032],
          ],
          0.043,
        )
        for (let j = 0; j < 3; j++) {
          const y = j * 0.106 - 0.139
          form(
            'plate' + j,
            armour,
            [
              [y, 0.246 - 0.026 * j, 0.253],
              [y + 0.097, 0.22 - 0.02 * j, 0.217],
              [y + 0.165, 0.114, 0.152],
              [y + 0.171, 0.028, 0.049],
            ],
            0.032,
          )
          if (!ghost)
            cyl(
              j === 1 ? bone : iron,
              s * (0.184 - j * 0.051),
              y + 0.195,
              0,
              0.063,
              0.366,
              0.05,
              8,
              0,
              0,
              -s * 0.55,
            )
        }
      }
      const size = skeleton ? 0.076 : 0.142
      oval(hide, 0, -0.709, 0.306, size, size, size)
      for (let i = -1; i <= 1; i++)
        oval(hide, i * size * 0.48, -0.77, 0.361, size * 0.29, 0.091, size * 0.468, 0.31)
      if (s === 1 && !ghost && !stone) {
        cyl(leather, 0, -0.58, 0.36, 0.043, 1.187, 1, 10, 0.638)
        if (orc) {
          shape('crescent', axe, steel, 0.028, -0.149, 0.676, 1, 1, 1, 0, -PI / 2)
          oval(iron, 0, -0.139, 0.681, 0.079, 0.151, 0.078, -0.313)
          for (const j of sides) lump(bronze, j * 0.077, -0.12, 0.688, 0.022)
        } else {
          cyl(steel, 0.181, 0.268, 0.951, 0.062, 1.178, 0.044, 6, 0.638, 0, -0.328)
          cyl(bronze, 0, -0.219, 0.617, 0.033, 0.383, 1, 8, 0, 0, PI / 2)
        }
      } else if (orc && s < 0) {
        cyl(iron, 0, -0.572, 0.486, 0.394, 0.103, 1, 24, PI / 2)
        cyl(leather, 0, -0.572, 0.547, 0.337, 0.025, 1, 24, PI / 2)
        oval(armour, 0, -0.572, 0.571, 0.142, 0.142, 0.078)
        for (let i = 0; i < 14; i++)
          lump(bronze, 0.366 * sin(i * 0.449), -0.572 + 0.366 * cos(i * 0.449), 0.551, 0.019)
      }
    })
    arms.push({ arm, s })
  }
  root.scale.setScalar(king ? 1.42 : chief ? 1.35 : stone ? 1.31 : 1.03)
  root.animate = (t, k, hit, water, stroke, effort = 0, phase = t * 6) => {
    const swing = k * 0.98 - 0.18 * effort * cos(phase)
    body.position.y =
      h + (ghost ? 0.146 * sin(t * 2) : 0.026 * effort - 0.065 * k * k) + 0.012 * sin(t * 2.7)
    body.rotation.y = 0.097 * k - hit * 0.39
    body.rotation.x = 0.066 + 0.241 * hit
    head.rotation.x = -0.114 + 0.077 * sin(t * 2.1)
    head.rotation.y = 0.134 * sin(t * 1.49)
    for (const { hip, shin, s } of legs) {
      const lift = Math.max(0, -s * cos(phase)) ** 2 * effort
      hip.rotation.x = s * k * 0.507 - 0.131 - lift * 0.44
      shin.rotation.x = 0.181 + lift * 0.85
    }
    for (const { arm, s } of arms) {
      arm.rotation.z = s * (0.138 + 0.033 * sin(t * 2.3))
      arm.rotation.x = -s * swing * 0.387 - (s > 0 ? hit * 1.407 : hit * 0.287)
    }
  }
  return root
}
