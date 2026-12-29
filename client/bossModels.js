import * as T from './vendor/three.module.min.js'
import { grain } from './surfaces.js'

// Boss regalia are attached in the bind pose, before the elite scale is applied.
// Only the boss receives a new skin attribute. Ordinary instances of the
// same species continue to share the unmodified GLB and its texture.
const { cos, sin, PI } = Math
const iron = new T.MeshStandardMaterial({ color: 0x68636a, roughness: 0.51, metalness: 0.28 })
const gold = new T.MeshStandardMaterial({ color: 0xcd8c3c, roughness: 0.43, metalness: 0.48 })
const silver = new T.MeshStandardMaterial({ color: 0x83909c, roughness: 0.45, metalness: 0.34 })
const ivory = new T.MeshStandardMaterial({ color: 0xffebcc, roughness: 0.56 })
const horn = new T.MeshStandardMaterial({ color: 0x312c4a, roughness: 0.52 })
const bark = new T.MeshStandardMaterial({ color: 0x623622, roughness: 0.87 })
const ice = new T.MeshStandardMaterial({
  color: 0x90dfff,
  roughness: 0.18,
  emissive: 0x236b91,
  transparent: true,
  opacity: 0.83,
})
const coal = new T.MeshStandardMaterial({ color: 0xff960c, emissive: 0xff4a03, emissiveIntensity: 2.4 })
const sap = new T.MeshStandardMaterial({ color: 0xcdf765, emissive: 0x6bbd21, emissiveIntensity: 1.65 })
let smoke
function wisp() {
  if (!smoke) {
    const data = new Uint8Array(64 * 64 * 4)
    for (let i = 0; i < 64 * 64; i++) {
      const x = ((i % 64) - 31.5) / 32,
        y = ((i >> 6) - 31.5) / 32
      const n = Math.max(0, 1 - x * x - y * y)
      const fade = n * n * (0.68 + 0.19 * sin(11 * x + 4 * y) + 0.13 * cos(16 * y + sin(7 * x) * 3))
      data.set([255, 255, 255, Math.round(255 * fade)], i * 4)
    }
    const map = new T.DataTexture(data, 64, 64)
    map.magFilter = map.minFilter = T.LinearFilter
    map.needsUpdate = true
    smoke = new T.SpriteMaterial({ map, color: 0x382d31, opacity: 0.52, depthWrite: false })
  }
  return new T.Sprite(smoke)
}
for (const material of [iron, gold, silver, bark, ice]) {
  material.onBeforeCompile = (shader) => {
    shader.uniforms.pitting = { value: grain() }
    shader.vertexShader =
      'varying vec3 relief;\n' +
      shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nrelief=position;')
    shader.fragmentShader =
      'uniform sampler2D pitting;varying vec3 relief;\n' +
      shader.fragmentShader.replace(
        '#include <color_fragment>',
        `#include <color_fragment>
        vec4 grit=texture2D(pitting,relief.xy*0.85+relief.z*vec2(0.27,0.44));
        diffuseColor.rgb*=max(0.12,1.+grit.r*1.35+grit.a*0.69-1.17);
      `
      )
  }
}
const shapes = {
  plate: new T.SphereGeometry(1, 24, 10, 0, 2 * PI, 0, PI * 0.57),
  orb: new T.SphereGeometry(1, 16, 10),
  band: new T.CylinderGeometry(1, 1, 1, 16),
  rim: new T.TorusGeometry(1, 0.11, 8, 24),
  crystal: new T.CylinderGeometry(0.06, 1, 1, 5),
  tusk: new T.ConeGeometry(1, 1, 11),
  ingot: new T.CylinderGeometry(1, 1, 1, 8),
  branch: new T.CylinderGeometry(0.52, 1, 1, 9),
}
function piece(parent, shape, mat, x, y, z, w, h, d, rx = 0, ry = 0, rz = 0) {
  const part = new T.Mesh(shapes[shape], mat)
  part.position.set(x, y, z)
  part.scale.set(w, h, d)
  part.rotation.set(rx, ry, rz)
  part.castShadow = true
  parent.add(part)
  return part
}
function recolor(root, type) {
  const skin = root.getObjectByProperty('isSkinnedMesh', true)
  const geometry = skin.geometry.clone(),
    position = geometry.attributes.position
  const colors = new Float32Array(position.count * 3)
  const p = new T.Vector3(),
    shade = new T.Color(),
    target = new T.Color()
  const clamp = (x) => Math.max(0, Math.min(1, x))
  for (let i = 0; i < position.count; i++) {
    skin.localToWorld(skin.getVertexPosition(i, p))
    const { x, y, z } = p
    const noise = sin(x * 74) * cos(z * 61) * 0.024 + sin(y * 39 + z * 13) * 0.031
    shade.setRGB(1, 1, 1)
    if (type === 'bear') {
      const mantle = clamp((y - 1.42 + noise - 0.21 * Math.abs(z)) * 4) * clamp((1.36 - z) * 5)
      shade.lerp(target.setRGB(1.76, 3.8, 6.42), mantle)
      if (z > 1.55 && x > 0 && Math.abs(y - 1.61 + 0.52 * x + noise * 0.26) < 0.019) shade.setRGB(2.4, 0.28, 0.17)
    } else if (type === 'dragon') {
      const split = Math.abs(x + 1.93 + (y - 2.61) * 0.66 + noise)
      if (split < 0.064 && y > 1.43) shade.setRGB(4.3, 1.6, 0.17)
      else shade.setRGB(0.79, 0.94, 1.14)
    } else if (type === 'wyrm') {
      const membrane = clamp((Math.abs(x) - 0.25) * 6)
      shade.setRGB(0.28, 0.33, 0.59).lerp(target.setRGB(0.84, 0.63, 2.1), membrane)
    } else if (type === 'treant' && Math.abs(x) > 0.78) {
      shade.setRGB(0.61, 0.91, 0.64)
    }
    shade.toArray(colors, 3 * i)
  }
  geometry.setAttribute('color', new T.BufferAttribute(colors, 3))
  skin.geometry = geometry
  skin.material.vertexColors = true
  if (type === 'dragon') {
    // The base dragon is naturally crimson. Give Rauchnarbe an ash-grey
    // hide before applying the wing scar, without modifying its shared map.
    skin.material.onBeforeCompile = shader => {
      shader.fragmentShader = shader.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
        float ash = dot(diffuseColor.rgb, vec3(0.32, 0.59, 0.09));
        diffuseColor.rgb = mix(vec3(ash), diffuseColor.rgb, 0.075);
      `)
    }
    skin.material.customProgramCacheKey = () => 'dragon-ash'
  }
  root.bossSkin = geometry
}

// Only one world boss can be active. A single batch of camera-facing
// crosses follows the displayed actor, even during network interpolation.
export function recoveryAura(scene) {
  const mesh = new T.InstancedMesh(new T.PlaneGeometry(), new T.ShaderMaterial({
    transparent: true, depthWrite: false,
    vertexShader: `
      varying vec2 vUV;
      void main() {
        vUV = uv;
        vec4 p = modelViewMatrix * instanceMatrix[3];
        p.xy += position.xy * instanceMatrix[0].x;
        gl_Position = projectionMatrix * p;
      }`,
    fragmentShader: `
      varying vec2 vUV;
      void main() {
        vec2 d = abs(2. * vUV - 1.);
        float core = 1. - smoothstep(.16, .24, min(d.x,d.y));
        core *= 1. - smoothstep(.5, .61, max(d.x,d.y));
        float glow = max(0., 1. - length(d));
        gl_FragColor = vec4(mix(vec3(.02,.77,.24), vec3(.56,1.,.72),core), .88*core + .52*glow*glow);
        #include <colorspace_fragment>
      }`
  }), 9)
  mesh.frustumCulled = mesh.visible = false
  const transform = new T.Matrix4()
  mesh.rise = (position, t, height, low) => {
    mesh.visible = true
    mesh.position.copy(position)
    mesh.count = low ? 4 : 9
    for (let i = 0; i < mesh.count; i++) {
      const age = (t * .46 + i / mesh.count) % 1
      const angle = i * 2.4 + t * .57
      const r = 1.15 + .35 * sin(age * PI)
      const size = .51 * sin(age * PI)
      transform.makeScale(size, size, size).setPosition(r * cos(angle), .18 + age * height, r * sin(angle))
      mesh.setMatrixAt(i, transform)
    }
    mesh.instanceMatrix.needsUpdate = true
  }
  scene.add(mesh)
  return mesh
}

export function bossInsignia(root, type) {
  if (!root.isRealisticBeast && !root.isRealisticFoe) return
  root.updateMatrixWorld(true)
  const bone = (name) => root.getObjectByName(name)
  const head = bone('head'),
    spine = bone('spine')
  if (['bear', 'dragon', 'wyrm', 'treant'].includes(type)) recolor(root, type)
  const signs = [-1, 1]
  if (type === 'dragon') {
    // The embers follow the breathing and the hot throat follows the head.
    piece(head, 'orb', coal, 0, -0.13, 1.13, 0.149, 0.076, 0.186)
    const ash = [],
      smokeTrail = []
    for (const sign of signs)
      for (let i = 0; i < 5; i++) {
        const fragment = piece(spine, 'orb', coal, sign * (0.39 - 0.035 * i), 0.25, -0.25 * i, 0.026, 0.049, 0.026)
        ash.push(fragment)
        if (i % 2 === 0) {
          const puff = wisp()
          puff.position.set(fragment.position.x, 0.5, fragment.position.z)
          spine.add(puff)
          smokeTrail.push(puff)
        }
      }
    root.updateBoss = (t) => {
      for (let i = 0; i < smokeTrail.length; i++) {
        const age = (t * 0.52 + i * 0.39) % 1,
          p = smokeTrail[i]
        p.position.y = 0.43 + age * 1.41
        p.position.z = -(i % 3) * 0.37 - 0.44 * age
        p.scale.setScalar((0.55 + age) * sin(PI * age))
      }
      for (let i = 0; i < ash.length; i++) {
        const age = (t * 0.76 + i * 0.49) % 1,
          p = ash[i]
        p.position.y = 0.44 + age * 1.07
        p.position.z = -(i % 5) * 0.21 - 0.38 * age
        p.scale.setScalar(0.022 * sin(PI * age))
      }
    }
  } else if (type === 'golem') {
    piece(spine, 'orb', coal, 0, 0.17, 0.431, 0.207, 0.22, 0.081)
    piece(spine, 'rim', iron, 0, 0.17, 0.473, 0.222, 0.228, 0.171)
    for (let k = -2; k <= 2; k++)
      piece(spine, 'band', iron, k * 0.063, 0.17, 0.513, 0.017, 0.43 - 0.028 * k * k, 0.018)
    const hand = bone('handR')
    piece(hand, 'ingot', iron, 0, -0.05, 0, 0.29, 0.79, 0.28, PI / 2)
    for (const sign of signs) {
      piece(hand, 'ingot', gold, 0, -0.05, 0.3 * sign, 0.314, 0.066, 0.3, PI / 2)
      piece(hand, 'ingot', silver, 0, -0.05, 0.405 * sign, 0.322, 0.164, 0.31, PI / 2)
      piece(hand, 'ingot', iron, 0, -0.05, 0.489 * sign, 0.272, 0.022, 0.265, PI / 2)
      piece(hand, 'ingot', silver, 0, -0.05, 0.509 * sign, 0.243, 0.041, 0.231, PI / 2)
      piece(hand, 'rim', gold, 0, -0.05, 0.53 * sign, 0.141, 0.141, 0.108)
      for (let i = 0; i < 8; i++) {
        const a = (i * PI) / 4
        piece(hand, 'orb', iron, 0.284 * cos(a), 0.276 * sin(a) - 0.05, 0.402 * sign, 0.045, 0.047, 0.05)
      }
    }
  } else if (type === 'troll') {
    const shoulder = bone('armL')
    piece(shoulder, 'band', bark, 0.12, 0.196, -0.14, 0.26, 1.49, 0.26, PI / 2)
    for (const z of [-0.74, 0.24, 0.48]) piece(shoulder, 'band', iron, 0.12, 0.196, z, 0.28, 0.093, 0.28, PI / 2)
    piece(shoulder, 'ingot', silver, 0.12, 0.196, 0.61, 0.31, 0.21, 0.31, PI / 2)
    piece(shoulder, 'rim', iron, 0.12, 0.196, 0.719, 0.22, 0.22, 0.2)
    for (let i = 0; i < 6; i++)
      piece(
        shoulder,
        'crystal',
        ice,
        0.12 + 0.155 * cos((i * PI) / 3),
        0.196 + 0.155 * sin((i * PI) / 3),
        0.758,
        0.087,
        0.242,
        0.087,
        1.42 + 0.24 * cos((i * PI) / 3)
      )
    for (let i = -2; i <= 2; i++)
      piece(
        shoulder,
        'crystal',
        ice,
        0.12 + 0.12 * i,
        0.38,
        0.42,
        0.1,
        0.31 + cos(i) * 0.19,
        0.093,
        0.4,
        0,
        -i * 0.3
      )
  } else if (type === 'wyrm') {
    for (const sign of signs)
      piece(head, 'tusk', ivory, 0.065 * sign, -0.038, 0.353, 0.024, 0.112, 0.023, PI - 0.27)
    for (let i = 0; i < 6; i++)
      piece(
        bone('neck'),
        'tusk',
        horn,
        0,
        0.031 + i * 0.046,
        -0.095 + 0.032 * i,
        0.042,
        0.156 + 0.016 * i,
        0.046,
        -0.96
      )
  } else if (type === 'orcChief') {
    // This skeleton uses rolled local axes. Fit the armour in model space
    // and parent it back onto the correct joint without losing its pose.
    const armour = new T.Group()
    root.add(armour)
    for (let i = 0; i < 3; i++) {
      const w = 0.276 - i * 0.011
      piece(armour, 'plate', i === 1 ? gold : iron, 0.378, 2.107 + i * 0.044, 0.033, w, 0.184, w, 0, 0, -0.16)
    }
    for (let i = -1; i <= 1; i++) {
      piece(
        armour,
        'tusk',
        ivory,
        0.43 + i * 0.121,
        2.38 - i * i * 0.05,
        0.02,
        0.068,
        0.34,
        0.07,
        0.09,
        0,
        -0.25 - i * 0.32
      )
      piece(armour, 'branch', gold, 0.37 + i * 0.065, 2.184, 0.283, 0.018, 0.095, 0.019, 0, 0, -0.37)
    }
    bone('upperarm_l').attach(armour)
    const cuff = new T.Group()
    root.add(cuff)
    for (let i = 0; i < 3; i++)
      piece(cuff, 'ingot', i === 1 ? gold : iron, -0.65, 1.34 - i * 0.047, 0.113, 0.119, 0.061, 0.127)
    bone('hand_r').attach(cuff)
    const emblem = new T.Group()
    root.add(emblem)
    piece(emblem, 'rim', gold, 0, 1.87, 0.336, 0.139, 0.141, 0.118)
    for (const sign of signs)
      piece(emblem, 'branch', ivory, 0.045 * sign, 1.87, 0.35, 0.025, 0.144, 0.025, 0, 0, sign * 0.6)
    bone('spine_03').attach(emblem)
  } else if (type === 'drake') {
    for (let i = -3; i <= 3; i++)
      piece(
        head,
        'crystal',
        ice,
        0.066 * i,
        0.19,
        0.039,
        0.067,
        0.57 - 0.073 * Math.abs(i),
        0.071,
        -0.5,
        0,
        -i * 0.29
      )
    for (const side of ['L', 'R'])
      for (let i = -1; i <= 1; i++)
        piece(bone('paw0' + side), 'crystal', ice, 0.039 * i, -0.091, 0.04, 0.029, 0.162, 0.028, 2.49, 0, i * 0.2)
  } else if (type === 'bear') {
    for (let i = 0; i < 17; i++) {
      const v = i / 16
      piece(
        spine,
        'tusk',
        silver,
        0.131 * cos(i * 2.7),
        0.43 + 0.17 * sin(v * PI),
        -0.55 + 1.36 * v,
        0.086,
        0.19 + 0.15 * sin(v * PI),
        0.115,
        -1.19
      )
    }
    for (const side of ['L', 'R'])
      for (let i = -2; i <= 2; i++)
        piece(bone('pawF' + side), 'tusk', ivory, i * 0.048, -0.07, 0.21, 0.024, 0.18, 0.025, 2.07)
  } else if (type === 'treant') {
    piece(spine, 'orb', sap, 0, 0.455, 0.384, 0.112, 0.253, 0.108)
    for (const sign of signs) {
      for (let i = 0; i < 5; i++) {
        piece(
          head,
          'branch',
          bark,
          sign * (0.2 + 0.13 * i),
          0.651 + 0.097 * i,
          -0.25,
          0.101 - i * 0.013,
          0.54,
          0.122 - i * 0.016,
          -0.14,
          0,
          -sign * 0.92
        )
        piece(
          head,
          'branch',
          bark,
          sign * (0.245 + 0.13 * i),
          0.816 + 0.106 * i,
          -0.244,
          0.043,
          0.294,
          0.047,
          -0.32,
          0,
          -0.29 * sign
        )
        piece(head, 'orb', sap, sign * (0.282 + 0.13 * i), 0.936 + 0.106 * i, -0.285, 0.038, 0.074, 0.033)
      }
    }
  }
}
