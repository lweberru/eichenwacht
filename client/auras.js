import { prayerRadius } from './arcana.js'
import { ground } from './relief.js'
import * as T from './vendor/three.module.min.js'

const { sin, cos, PI } = Math
const tau = PI * 2

// One shared translucent surface for all shields. Keep faces clear and let
// the moving edge catch the light, even when seen from directly above.
export function sustainedMagic({ batch, loop, star, plate, leaf, ribbon }, position, actors) {
  const phase = { value: 0 }
  const material = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { phase },
    vertexShader: `
      varying vec3 tint;
      varying vec3 sphere;
      varying float rim;
      void main() {
        vec4 view = modelViewMatrix * instanceMatrix * vec4(position, 1.);
        vec3 n = normalize(mat3(modelViewMatrix * instanceMatrix) * normal);
        vec3 eye = isOrthographic ? vec3(0.,0.,1.) : normalize(-view.xyz);
        rim = 1. - abs(dot(n, eye));
        sphere = position;
        tint = instanceColor;
        gl_Position = projectionMatrix * view;
      }`,
    fragmentShader: `
      uniform float phase;
      varying vec3 tint;
      varying vec3 sphere;
      varying float rim;
      void main() {
        float arc = sin(phase + 8. * sphere.y + 2. * sphere.x + sphere.z);
        float glow = pow(max(rim, 0.), 2.2);
        float sheen = smoothstep(.96, 1., arc);
        gl_FragColor = vec4(tint, .035 + glow * (.67 + .24 * arc) + sheen * .14);
        #include <colorspace_fragment>
      }`,
  })
  const shell = batch(new T.SphereGeometry(1, 32, 20), 128, true, material)
  const center = new T.Vector3(),
    point = new T.Vector3()
  function shield(radius, height, team, t, low) {
    const color = team ? 0x26baff : 0xa265ff
    const light = team ? 0xabfbff : 0xffdfff
    const r = radius * (team ? 1.13 : 1) + 0.025 * sin(t * 2.3)
    shell(center, color, 1, r, height * 1.13, r)
    const angle = t * (team ? -0.71 : 0.58)
    const tilt = team ? -0.39 : 0.32
    loop(center, color, 0.54, r, r, 1, angle, PI / 2 + tilt)
    const n = low ? 4 : 8
    for (let i = 0; i < n; i++) {
      const a = (i * tau) / n
      const x = r * cos(a),
        z = r * sin(a) * cos(tilt)
      point.set(
        center.x + x * cos(angle) + z * sin(angle),
        center.y + r * sin(a) * sin(tilt),
        center.z + z * cos(angle) - x * sin(angle)
      )
      const size = 0.033 + 0.015 * sin(a * 3 + t * 3)
      if (i % 2 === 0)
        plate(point, color, 0.63, 0.104, 0.34, 0.12, Math.atan2(point.x - center.x, point.z - center.z))
      else star(point, light, 0.87, size * 1.52, size * 4, size, angle)
    }
  }
  function heal(r, h, seconds, low) {
    // The light climbs from the waterline or feet to the shoulders. The
    // widening wave has the same one-second period as the server pulses.
    const beat = 1 - (seconds % 1)
    point.copy(center)
    point.y -= h * 0.86
    const width = r * (0.32 + beat * 0.7)
    loop(point, 0x65ffb2, 1 - beat, width, width, 1, 0, PI / 2)
    const n = low ? 12 : 24
    for (let i = 0; i < n; i++) {
      const f = (i / n + 1 - ((seconds * 0.5) % 1)) % 1
      const a = PI * (i % 2) + 4.7 * f - seconds * 1.8
      const d = r * (0.43 + 0.21 * sin(PI * f))
      point.set(center.x + d * cos(a), center.y + h * (2 * f - 0.87), center.z + d * sin(a))
      const fade = sin(PI * f)
      const size = (0.045 + 0.025 * (1 - beat)) * fade
      leaf(point, i % 3 ? 0x04ed86 : 0x86ff88, 1, size, size * 2.35, size, a, 0.6)
      if (i % 6 === 0) star(point, 0xd3ff92, fade, size, size * 4, size, a, 0.6)
    }
    if (!low)
      for (const j of [0, 1]) {
        ribbon(
          0x54f19e,
          0.053,
          0.59,
          (k) => {
            const a = PI * j + 4.7 * k - seconds * 1.8
            const d = r * (0.43 + 0.21 * sin(PI * k))
            return new T.Vector3(center.x + d * cos(a), center.y + h * (2 * k - 0.87), center.z + d * sin(a))
          },
          18
        )
      }
  }
  // The inside must stay readable, including in first person. One instanced
  // translucent dome, two terrain-following ribbons and the existing star pool.
  const domeMaterial = new T.ShaderMaterial({
    transparent: true, depthWrite: false, side: T.DoubleSide, forceSinglePass: true,
    uniforms: { phase },
    vertexShader: `
      varying vec3 local;
      void main() {
        local = position;
        gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.);
      }`,
    fragmentShader: `
      uniform float phase;
      varying vec3 local;
      void main() {
        float h = local.y;
        float angle = atan(local.x, local.z + 0.00001);
        float lace = pow(abs(cos(8. * angle)), 24.) * (1. - h);
        float seam = .16 + .07 * cos(16. * angle);
        float filigree = 1. - smoothstep(.001, .012, abs(h - seam));
        float shimmer = .5 + .5 * sin(h * 16. - phase * 3.);
        vec3 gold = mix(vec3(1.,.63,.18), vec3(1.,.98,.70), shimmer);
        gl_FragColor = vec4(gold, .025 + .04 * shimmer + .12 * lace + .25 * filigree
                            + .22 * pow(h, 12.) + .3 * (1. - smoothstep(0., .05, h)));
        #include <colorspace_fragment>
      }`,
  })
  const dome = batch(new T.SphereGeometry(1, 48, 14, 0, tau, 0, PI / 2), 32, true, domeMaterial)
  function prayer(at, seconds, low) {
    const beat = 1 - seconds % 1
    const radius = prayerRadius
    center.set(at.x, ground(at.x, at.z), at.z)
    dome(center, 0xffdb80, 1, radius, radius * 0.56, radius)
    function circle(r, color, width, intensity) {
      ribbon(color, width, intensity, u => {
        const x = at.x + r * cos(tau * u), z = at.z + r * sin(tau * u)
        return new T.Vector3(x, ground(x, z) + 0.14, z)
      }, low ? 32 : 56)
    }
    circle(radius, 0xffcf5a, 0.24, 0.92)
    circle(radius * beat, 0xb5f4ff, 0.88, 0.75 - beat * 0.4)
    circle(radius * beat, 0xfffbd6, 0.17, 0.98 - beat * 0.4)
    circle(1.1 + 0.18 * beat, 0xffb33e, 0.14, 0.95 - beat * 0.5)
    const count = low ? 8 : 16
    for (let i = 0; i < count; ++i) {
      const a = i * tau / count
      const x = at.x + radius * cos(a), z = at.z + radius * sin(a)
      point.set(x, ground(x,z) + 0.38 + 0.4 * beat, z)
      star(point, 0xffe890, 0.95, 0.09, 0.32, 0.09, a)
    }
  }
  // A slow leaves the upper body clear. Only an actual stop closes the crystal.
  const crystal = new T.CylinderGeometry(1, 0.8, 2, 7, 4)
  const vertices = crystal.attributes.position
  for (let i = 0; i < vertices.count; i++) {
    const y = vertices.getY(i)
    const r = y > 0.9 ? 0.035 : y > 0 ? 0.86 : 1
    vertices.setXYZ(i, r * vertices.getX(i), y, r * vertices.getZ(i))
  }
  crystal.computeVertexNormals()
  const ice = batch(crystal, 192, true, new T.MeshPhongMaterial({
    transparent: true, opacity: 0.53, flatShading: true, depthWrite: false,
    emissive: 0x134e76, specular: 0xd4faff, shininess: 12,
  }))
  ice.mesh.name = 'frost-crystals'
  function chill(q, at, clock, low) {
    const locked = q.iceLockUntil > clock
    const scale = q.mount ? 1.48 : q.elite === 'boss' ? 1.9 : 1
    const h = (locked ? 1.29 : 0.34) * scale * Math.min(1, (q.frostUntil - clock) / 190)
    const r = (locked ? 0.87 : 0.52) * scale
    center.copy(at)
    center.y += h - 0.04
    ice(center, 0x79dafa, 1, r, h, r)
    const count = low ? 3 : 6
    for (let i = 0; i < count; i++) {
      const a = i * tau / count
      point.set(at.x + r*cos(a), at.y + h*0.51, at.z + r*sin(a))
      ice(point, 0xabeaff, 1, r*0.28, h*(0.62+0.12*cos(i*4)), r*0.28, -a, -0.25)
      if (!low) {
        point.y += h * (0.65 + 0.45 * sin(i*4))
        star(point, 0xdcffff, 0.65 + 0.35*cos(clock*0.009+i), 0.044, 0.14, 0.044, a)
      }
    }
  }
  return (entities, clock, t, low, eyes) => {
    phase.value = t * 1.9
    for (const q of entities) {
      if (q.frostUntil > clock && q.id !== eyes) {
        const pos = position(q.id)
        if (pos) chill(q, pos, clock, low)
      }
      if (q.type !== 'player') continue
      if (q.prayerUntil > clock) prayer(position(q.id) || q, (q.prayerUntil - clock) / 1000, low)
      if (q.id === eyes) continue
      const ward = q.ward > clock,
        aegis = q.aegis > clock,
        flow = q.lifeflowUntil > clock
      if (!ward && !aegis && !flow) continue
      const at = position(q.id)
      if (!at) continue
      const actor = actors?.get(q.id)
      const swim = actor?.swim ?? (q.swimming ? 1 : 0)
      const height = q.mount ? 1.63 : 1.04 - 0.48 * swim - (actor?.wade || 0)
      const radius = q.mount ? 1.82 : 0.98 + 0.12 * swim
      center.copy(at)
      center.y += height
      if (ward) shield(radius, height, false, t, low)
      if (aegis) shield(radius, height, true, t, low)
      if (flow) heal(radius, height, (q.lifeflowUntil - clock) / 1000, low)
    }
  }
}
