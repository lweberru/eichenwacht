import { handFire } from './handFire.js'
import { weaponContours } from './runeEffects.js'
import { Vector3 } from './vendor/three.module.min.js'

// Painted after combat cues. Reuse their instanced geometry and ribbon buffer.
// Keep references only for this frame, including when a player disappears.
const { cos, sin, PI } = Math
const tau = PI * 2
const tint = {
  flame: 0xff7621, frost: 0x7ae1ff, storm: 0xb097ff, blood: 0xe82048, light: 0xffdb66,
  assault: 0xff4326, guard: 0x6bbaff, sniper: 0xe4f6ff, trapper: 0x84ef61,
}
export function pathEffects(fx, actors) {
  const chest = new Vector3(), left = new Vector3(), right = new Vector3(), point = new Vector3()
  const samples = Array.from({ length: 13 }, () => new Vector3())
  const nearest = [], distances = []
  const fire = fx.batch && handFire(fx)
  const origin = new Vector3()
  // Sample the same mounted model contours as the runes, including curved bow limbs.
  function trace(out, mesh, contour, u, offset) {
    const x = u * (contour.length - 1), i = Math.min(Math.floor(x), contour.length - 2)
    const a = contour[i], b = contour[i + 1]
    return out.set(a[0] + (b[0] - a[0]) * (x-i), a[1] + (b[1] - a[1]) * (x-i), offset).applyMatrix4(mesh.matrixWorld)
  }
  function paint(actor, q, t, sparse, fade, detail) {
    const { stage, paths } = q.pathGlow
    const yaw = actor.rotation.y
    const clock = t + actor.id * 0.317
    const bones = actor.pathBones
    if (bones?.chest) bones.chest.getWorldPosition(chest)
    else chest.copy(actor.position).y += q.mount ? 2.12 : 1.32
    if (paths.includes('flame') || paths.includes('storm')) {
      // localToWorld refreshes the animated ancestor chain, including the saddle
      // and flight pivot, before the renderer updates the scene for this frame.
      if (bones?.left) bones.left.localToWorld(left.copy(bones.leftPalm || origin))
      else left.set(.36,-.28,.13).applyQuaternion(actor.quaternion).add(chest)
      if (bones?.right) bones.right.localToWorld(right.copy(bones.rightPalm || origin))
      else right.set(-.36,-.28,.13).applyQuaternion(actor.quaternion).add(chest)
    }
    const power = fade * (.3 + stage * .16) / Math.sqrt(paths.length)
    const size = (.017 + stage * .006) / Math.sqrt(paths.length)
    const count = Math.max(2, Math.ceil((stage + 2) * (sparse ? .55 : 1) / paths.length))
    for (let k = 0; k < paths.length; k++) {
      const id = paths[k], color = tint[id], phase = clock + k * PI
      const peak = stage === 4 && !sparse
      if (id === 'storm') {
        // Short forked arcs follow the fitted palms, including on horseback.
        const pulse = phase % 1.7
        if (pulse > .22 + stage * .055) continue
        for (let branch = 0; branch < (peak ? 2 : 1); branch++) {
          fx.ribbon(color, size * 1.25, power, u => {
            const j = Math.round(u * 8)
            const p = samples[j].lerpVectors(left, right, u)
            const a = j * 7.1 + Math.floor(phase * 23) * 2.43 + branch * 3
            p.y += sin(u * PI) * (sin(a) * .1 + .11 + branch * .09)
            const reach = sin(u * PI) * .37
            p.x += sin(yaw) * reach
            p.z += cos(a) * .055 * sin(u * PI) + cos(yaw) * reach
            return p
          }, 8)
        }
        fx.star(left, color, power, size, size * 2, size, phase)
        continue
      }
      if (id === 'assault' || id === 'sniper') {
        const bow = id === 'sniper', mesh = bones?.weapon
        const contour = mesh && weaponContours[q.weapon]
        const gleam = .5 + .5 * sin(phase * 3)
        const pulse = bow ? .24 + .76 * gleam ** 3 : .63 + .33 * gleam
        if (contour) {
          mesh.updateWorldMatrix(true, false)
          const side = .027
          for (const offset of [-side, side]) {
            fx.ribbon(color, size * 1.5, power * pulse, u =>
              trace(samples[Math.round(u * 8)], mesh, contour, u, offset), 8)
            trace(point, mesh, contour, gleam, offset)
            fx.star(point, color, power, size, size * (1 + pulse * 2), size, phase, phase)
          }
          if (bow && bones.arrow?.visible) {
            bones.arrow.getWorldPosition(point)
            fx.star(point, color, power, size, size * 2, size, phase)
          }
          if (peak) {
            trace(point, mesh, contour, .98, 0)
            fx.star(point, color, power * pulse, .04, .095, .04, phase, PI / 2)
          }
        } else {
          const grip = actor.weaponGrip?.() || bones?.right?.getWorldPosition(right)
            || right.set(-.36,-.28,.13).applyQuaternion(actor.quaternion).add(chest)
          const tip = actor.weaponTip?.() || chest
          fx.ribbon(color, size, power * pulse, u => samples[Math.round(u * 6)].lerpVectors(grip, tip, u), 6)
          fx.star(tip, color, power, size, size * 2, size, phase)
        }
        continue
      }
      if (id === 'flame') {
        fire(left, right, stage, power, phase, detail, t)
        continue
      }
      if (id === 'frost' || id === 'trapper' || id === 'blood') {
        const red = id === 'blood', cold = id === 'frost'
        const pulse = red ? (.6 + .4 * sin(phase * 4)) : 1
        for (let j = 0; j < (peak ? 2 : 1); j++) {
          fx.ribbon(color, size * (red ? 2.5 : 4.5), power * pulse * (red ? .47 : .28), u => {
            const a = phase * .95 + j * PI + u * (red ? 4.7 : 3.9)
            const r = .41 + .06 * sin(phase * 2 + u * 5)
            return samples[Math.round(u * 12)].set(chest.x + r * cos(a),
              chest.y - (cold ? .68 : .42) + u * (red ? .12 : .54) + .08 * sin(a * 2), chest.z + r * sin(a))
          }, sparse ? 6 : 12)
        }
      }
      for (let i = 0; i < count; i++) {
        const u = (phase * .43 + i / count) % 1
        const a = yaw + phase * .73 + tau * i / count
        const h = sin(u * PI), s = size * (.64 + h * .61)
        if (id === 'guard') {
          const side = i % 2 ? 1 : -1
          const angle = yaw + side * (1.3 + .54 * cos(a))
          point.set(chest.x + .33 * sin(angle), chest.y + .28 - .46 * u, chest.z + .33 * cos(angle))
          fx.plate(point, color, power * h, s * 1.45, s * 2.8, s * .64, angle, .25)
        } else {
          const r = .38 + .1 * sin(phase + i)
          const light = id === 'light', ice = id === 'frost'
          point.set(chest.x + cos(a) * r, chest.y + (light ? .54 : -.42) + (u - .5) * (ice ? .82 : .54), chest.z + sin(a) * r)
          if (ice) fx.shard(point, color, power * (.32 + .68 * h), s, s * 2.45, s, a, .31 * sin(a))
          else fx.star(point, color, power * h, s * .72, s * (light ? 1.65 : 1), s * .72, a)
        }
      }
      if (peak) {
        // A rotating crest at full mastery. No horizontal ground marker.
        const a = phase * 1.7
        point.set(chest.x + .44 * cos(a), chest.y + .23 + .07 * sin(a * 2), chest.z + .44 * sin(a))
        fx.star(point, color, power, .044, .115, .044, a, Math.PI / 4)
      }
    }
  }
  return (entities, viewer, eyes, t, low) => {
    if (!viewer || !actors) return
    const limit = low ? 5 : 12, range = low ? 11 : 21
    let n = 0
    for (const q of entities) {
      if (!q.pathGlow || q.pathGlow.stage < 1 || q.veiled || q.id === eyes || q.hp <= 0 || q.type !== 'player') continue
      const actor = actors.get(q.id)
      if (!actor?.visible || actor.swim > .35) continue
      const d = q.id === viewer.id ? -1 : Math.hypot(viewer.x - q.x, viewer.z - q.z)
      if (d >= range) continue
      let i = n
      while (i > 0 && distances[i - 1] > d) {
        if (i < limit) {
          distances[i] = distances[i - 1]
          nearest[i] = nearest[i - 1]
        }
        i--
      }
      if (i >= limit) continue
      distances[i] = d
      nearest[i] = q
      if (n < limit) n++
    }
    for (let i = 0; i < n; i++) {
      const q = nearest[i], d = distances[i]
      paint(actors.get(q.id), q, t, low || d > 9, Math.min(1, (range - d) / 5), low ? 0 : Math.min(1, Math.max(0, (9-d)/2)))
      nearest[i] = null
    }
  }
}
