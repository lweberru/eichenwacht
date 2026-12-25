import { expression } from './expressions.js'
import * as T from '../vendor/three.module.min.js'
import { instrumentTools } from '../models.js'
import { preloadAvatar } from '../realisticHero.js'
import { residentModel, residents3D } from '../residents3d.js'
import { arm, patronStyle, performanceFor } from '../tavernPlayers.js'

const { sin, cos, PI } = Math
const styleNames = ['shop.inn', 'mira', 'bent', 'lene', 'tamo', 'adelheid']
export async function company(scene, footfalls, { troupe, tables, friends, dance, sign }, venue) {
  const tools = instrumentTools()
  const styles = troupe.map(patronStyle).concat(styleNames.map((name) => residents3D[name]))
  const singer = troupe.findIndex((p) => p.action === 'tambourine')
  styles[singer].kit.look.cut = 2
  await Promise.all(styles.map(({ kit }) => preloadAvatar('', kit, kit.weapon)))
  const actors = styles.map((style, i) => {
    const actor = residentModel(troupe[i]?.id || styleNames[i - troupe.length], style)
    if (!actor) throw Error('Figur fehlt')
    // Mirror the seating plan while preserving handedness for the arm solver.
    actor.scale.x *= sign
    actor.traverse((n) => {
      n.castShadow = false
    })
    scene.add(actor)
    return actor
  })
  scene.patrons = actors
  for (const [i, p] of troupe.entries()) actors[i].voiceId = venue + '-' + p.id
  actors[troupe.length].voiceId = 'shop.inn'
  const voice = sing(actors[singer]),
    faces = actors.map((a, i) => expression(a, styles[i].kit, i)),
    roll = dice(scene, tools, tables)
  const band = troupe.map((p, i) => {
    const actor = actors[i]
    actor.position.set(p.x, p.seat == null ? 0.414 : 0.023, p.z)
    // The players around the empty place turn towards the newcomer.
    const turn = p.seat === 24 ? 0.37 : p.seat === 26 ? -0.39 : 0
    actor.rotation.y = p.a + turn
    const play = performanceFor(actor, p, i, tools)
    const right = arm(actor, 'r'),
      left = arm(actor, 'l')
    const prop = actor.children.at(-1)
    return (t, beat, applause) => {
      play(t, beat)
      if (p.action === 'flute') {
        prop.position.y -= 0.107
        right(-0.398, prop.position.y - 0.093, 0.335)
        left(-0.041, prop.position.y - 0.048, 0.283)
      }
      if (p.seat != null) {
        const clapping = applause > 0 && i % 3 !== 0
        prop.visible = !clapping
        if (!clapping && p.action === 'eat') {
          // Keep the spoon below the nose, even for the orc's longer jaw.
          const spoon = prop.position
          const raise = T.MathUtils.smoothstep(spoon.y, 0.95, 1.31)
          spoon.y -= 0.107 * raise
          spoon.z += 0.06 * raise
          right(spoon.x - 0.087, spoon.y - 0.082 * raise, spoon.z - 0.02 + 0.047 * raise)
        }
        if (clapping) {
          const dx = 0.045 + 0.15 * (1 + sin(17 * t + i)) * 0.5
          left(dx, 1.14, 0.42)
          right(-dx, 1.14, 0.42)
        }
      } else if (applause > 0) {
        actor.rotation.x = 0.22 * sin(PI * applause)
      } else actor.rotation.x = 0
    }
  })
  const [keeper, waitress, dancer, partner] = actors.slice(troupe.length)
  const { cached, cyl, oval, ring } = tools
  function cup(x, z) {
    cyl(0x99512e, x, 0.139, z, 0.087, 0.215)
    for (const y of [0.054, 0.216]) cyl(0xe4b963, x, y, z, 0.097, 0.022)
    oval(0xffdb8a, x, 0.246, z, 0.088, 0.023, 0.088)
    ring(0xc48844, x + 0.096, 0.143, z, 0.053)
  }
  const tray = cached('hirsch-tray', () => {
    cyl(0x99552b, 0, 0, 0, 0.355, 0.053, 1, 24)
    cyl(0xd29942, 0, 0.013, 0, 0.37, 0.025, 1, 24)
    cup(-0.12, 0)
    cup(0.115, 0.05)
  })
  const glass = cached('hirsch-glass', () => cup(0, 0))
  const jug = cached('hirsch-jug', () => {
    oval(0xb86737, 0, 0, 0, 0.117, 0.146, 0.117)
    cyl(0x773f27, 0, 0.151, 0, 0.078, 0.112)
    ring(0x9e542e, -0.126, 0.04, 0, 0.071)
  })
  const toast = friends.map(([x, z], i) => {
    const actor = actors[troupe.length + 4 + i],
      mug = glass.clone()
    actor.position.set(x, 0.023, z)
    const [otherX, otherZ] = friends[1 - i]
    actor.rotation.y = Math.atan2(otherX - x, otherZ - z)
    actor.add(mug)
    const grasp = arm(actor, 'r'),
      wave = arm(actor, 'l')
    return (t) => {
      const rise = T.MathUtils.smoothstep(cos(0.83 * t), 0.55, 0.997)
      actor.innActivity = {
        weight: 1,
        nod: 0.085 * cos(t * 4 + i),
        yaw: 0.08 * sin(t * 2 + i),
        gaze: 0.16 * cos(t * 0.8 + i),
        l: [0.2, 0.25, 0.24],
        r: [-0.2, 0.4, 0.32],
      }
      actor.animate(t, 0, 0)
      mug.position.set(-0.164 * (1 - rise), 1.01 + 0.36 * rise, 0.346 + 0.15 * rise)
      grasp(mug.position.x - 0.082, mug.position.y + 0.136, mug.position.z - 0.036)
      wave(0.272, 1.18 + 0.107 * sin(4 * t + i), 0.34)
    }
  })
  const cloth = cached('hirsch-cloth', () => oval(0xfaf0c5, 0, 0, 0, 0.115, 0.072, 0.077))
  keeper.add(cloth)
  const pour = new T.Mesh(new T.CylinderGeometry(0.013, 0.017, 1, 8), new T.MeshBasicMaterial({ color: 0xe9a33b }))
  pour.userData.disposable = true
  keeper.position.set(-4.33, 0.166, -2.61)
  keeper.rotation.y = 0.23
  keeper.add(glass, jug, pour)
  waitress.add(tray)
  waitress.strolling = true
  const serveRight = arm(waitress, 'r'),
    serveLeft = arm(waitress, 'l')
  const hold = arm(keeper, 'l'),
    tip = arm(keeper, 'r')
  const pair = [dancer, partner].map((a) => [arm(a, 'l'), arm(a, 'r')])
  const distance = new T.Vector3()
  let previous = -Infinity,
    stride = 0
  return (t, beat, applause, eye, dt, player) => {
    voice(beat?.syllable ?? 0)
    for (const pose of faces) pose(t)
    roll(t)
    for (const raise of toast) raise(t)
    for (const [i, play] of band.entries()) {
      // Far gestures are still phase-locked, even at a lower sampling rate.
      if (actors[i].position.distanceToSquared(eye) < 85 || t - previous > 0.078) play(t, beat, applause)
    }
    if (t - previous > 0.078) previous = t
    const k = T.MathUtils.smoothstep(sin(t * 0.92), -0.28, 0.51)
    keeper.animate(t, 0, 0)
    glass.position.set(0.13, 0.96, 0.466)
    jug.position.set(-0.252 + 0.14 * k, 1.03 + 0.376 * k, 0.45)
    jug.rotation.z = -1.52 * k
    pour.visible = k > 0.97
    pour.scale.y = 0.232
    pour.position.set(0.094, 1.311, 0.45)
    hold(0.23, 1.106, 0.439)
    const polish = sin(t * 0.92) < -0.44
    cloth.visible = polish
    if (polish) {
      cloth.position.set(0.03 + 0.051 * sin(8 * t), 1.111 + 0.056 * cos(8 * t), 0.503)
      tip(cloth.position.x - 0.066, cloth.position.y, 0.431)
    } else tip(jug.position.x - 0.113, jug.position.y, 0.406)
    // A continuous path around the aisle. Walking phase derives from distance.
    const u = t * 0.41 + PI
    const speed = 0.41 * Math.hypot(1.23 * cos(u), 2.94 * sin(u))
    stride += speed * 5.36 * dt
    waitress.position.set(0.15 + 1.23 * sin(u), 0.015, 2.38 + 2.94 * cos(u))
    waitress.rotation.y = Math.atan2(1.23 * cos(u), -2.94 * sin(u))
    waitress.visible =
      distance.subVectors(waitress.position, eye).setY(0).lengthSq() > 0.52 &&
      distance.subVectors(waitress.position, player).setY(0).lengthSq() > 0.46
    footfalls[0].copy(waitress.position)
    if (!waitress.visible) footfalls[0].x = 100
    waitress.animate(t, 1, 0, 0, 0, 0.84, stride)
    tray.position.set(0, 1.12 + 0.018 * sin(9.7 * t), 0.438)
    serveLeft(0.246, tray.position.y - 0.031, 0.397)
    serveRight(-0.246, tray.position.y - 0.031, 0.397)
    const a = beat ? beat.phase * 2 * PI : t * 2
    for (const [i, actor] of [dancer, partner].entries()) {
      const q = t * 0.63 + i * PI
      actor.position.set(dance[0] + 0.56 * sin(q), 0.028 + 0.028 * cos(2 * a), dance[1] + 0.56 * cos(q))
      footfalls[i + 1].copy(actor.position)
      actor.rotation.y = q + PI
      actor.strolling = true
      actor.animate(t, 0.5, 0, 0, 0, 0.46, a)
      pair[i][0](0.318, 1.3 + 0.088 * sin(a), 0.515)
      pair[i][1](-0.318, 1.3 + 0.088 * sin(a), 0.515)
    }
  }
}

// The elf's lower lip moves with the skinned mesh. The UV landmarks are the
// same as portraitMask; keep a separate shader key so other faces stay still.
function sing(elf) {
  const level = { value: 0 }
  elf.traverse((node) => {
    if (node.material?.name !== 'Mat_Face') return
    const mat = node.material,
      dye = mat.onBeforeCompile
    mat.customProgramCacheKey = () => 'hirsch-elf-voice'
    mat.onBeforeCompile = (shader) => {
      dye(shader)
      shader.uniforms.vowel = level
      shader.vertexShader =
        'uniform float vowel;\n' +
        shader.vertexShader.replace(
          '#include <begin_vertex>',
          `#include <begin_vertex>
        vec2 mouth=uv*200.-vec2(100.,125.);
        float lip=(1.-smoothstep(10.,31.,abs(mouth.x)))*smoothstep(-2.,6.,mouth.y)*(1.-smoothstep(9.,31.,mouth.y));
        transformed.y-=vowel*lip*.014;
        transformed.z+=vowel*lip*.002;`
        )
      shader.fragmentShader =
        'uniform float vowel;\n' +
        shader.fragmentShader.replace(
          '#include <color_fragment>',
          `#include <color_fragment>
        vec2 opening=(vMapUv*200.-vec2(100.,125.+1.2*vowel))/vec2(13.,.6+3.1*vowel);
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.034,.007,.006),vowel*(1.-smoothstep(.72,1.21,length(opening))));`
        )
    }
  })
  return (strength) => (level.value = strength)
}

function dice(scene, tools, tables) {
  const [x, z] = tables[4]
  const pieces = Array.from({ length: 3 }, (_, i) => {
    const die = tools.cached('hirsch-die', () => {
      tools.box(0xffedc4, 0, 0, 0, 0.082, 0.082, 0.082)
      for (const s of [-1, 1]) {
        tools.oval(0x291913, s * 0.042, 0, 0, 0.003, 0.008, 0.008)
        for (const a of [-1, 1]) {
          tools.oval(0x291913, a * 0.018, s * 0.042, a * 0.018, 0.008, 0.003, 0.008)
          tools.oval(0x291913, a * 0.018, a * 0.018, s * 0.042, 0.008, 0.008, 0.003)
        }
        tools.oval(0x291913, 0, 0, s * 0.042, 0.008, 0.008, 0.003)
      }
    })
    scene.add(die)
    return die
  })
  return (t) => {
    const f = Math.min(1, (t % 9) * 1.1)
    const bounce = Math.abs(sin(f * PI * 3)) * (1 - f)
    for (const [i, die] of pieces.entries()) {
      die.position.set(x - 0.26 + i * 0.18, 0.963 + 0.16 * bounce, z + 0.211 + 0.07 * sin(7 * i) + 0.23 * bounce)
      die.rotation.set(PI * (f * 2 + 0.5 * i), PI * f * 3 + i * 0.29, PI * f * 2)
    }
  }
}
