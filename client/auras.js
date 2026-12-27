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
  return (entities, clock, t, low, eyes) => {
    phase.value = t * 1.9
    for (const q of entities) {
      if (q.type !== 'player' || q.id === eyes) continue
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
