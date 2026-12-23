import * as T from './vendor/three.module.min.js'

// One dynamic mesh for the entire scene. Cross sections fade from a soft
// inner edge to a narrow metallic highlight and back to transparent.
const profile = [
  [0, 0],
  [0.14, 0.28],
  [0.18, 0.045],
  [0.52, 0.23],
  [0.63, 0.52],
  [0.67, 0.24],
  [0.84, 0.42],
  [0.91, 1],
  [0.945, 0.61],
  [1, 0],
]
const shades = { blade: 0xb8e6ff, axe: 0xffbb67, mace: 0xffc28c, fencing: 0x9feafa, wrestle: 0xffd5aa }
export function trails(scene, capacity = 20) {
  const n = profile.length,
    steps = 22,
    limit = capacity * (steps + 1) * n
  const meshData = new T.BufferGeometry()
  const positions = new T.BufferAttribute(new Float32Array(limit * 3), 3).setUsage(T.DynamicDrawUsage)
  const colors = new T.BufferAttribute(new Float32Array(limit * 4), 4).setUsage(T.DynamicDrawUsage)
  meshData.setAttribute('position', positions)
  meshData.setAttribute('color', colors)
  const indices = []
  for (let i = 0; i < capacity; i++) {
    for (let k = 0; k < steps; k++) {
      for (let j = 0; j < n - 1; j++) {
        const a = (i * (steps + 1) + k) * n + j
        indices.push(a, a + 1, a + n, a + 1, a + n + 1, a + n)
      }
    }
  }
  meshData.setIndex(indices)
  const material = new T.MeshBasicMaterial({
    transparent: true,
    side: T.DoubleSide,
    depthWrite: false,
    vertexColors: true,
    blending: T.AdditiveBlending,
  })
  material.forceSinglePass = true
  const mesh = new T.Mesh(meshData, material)
  mesh.name = 'Klingenspur'
  mesh.frustumCulled = mesh.visible = false
  scene.add(mesh)
  let count = 0
  const hue = new T.Color(),
    end = new T.Vector3(),
    base = new T.Vector3(),
    pt = new T.Vector3()
  function blade(samples, weapon, phase, t, tip, grip, scale = 1, color) {
    const kind = color || shades[weapon]
    if (!kind || !phase || phase.weapon !== weapon || phase.u < 0.22) {
      samples.length = 0
      return
    }
    const last = samples.at(-1)
    if (last && (t <= last.t || last.tip.distanceTo(tip) > 3 || t - last.t > 0.18)) samples.length = 0
    const age = phase.slot >= 0 ? 0.213 : 0.138
    while (samples.length > 0 && (t - samples[0].t > age || samples.length >= 20)) samples.shift()
    // Stop painting once the weapon has passed the impact point, then let
    // the trail disappear while the arm returns to its resting pose.
    if (phase.end < 0.26) samples.push({ t, tip, grip })
    if (samples.length < 2 || count >= capacity) return
    const life = Math.min(1, Math.max(0, 1 - (t - samples.at(-1).t) / age))
    const speed = Math.min(1, samples[0].tip.distanceTo(samples.at(-1).tip) / (0.8 * scale))
    if (speed < 0.04 || !life) return
    const edge = new T.CatmullRomCurve3(samples.map((p) => p.tip))
    const spine = new T.CatmullRomCurve3(samples.map((p) => p.grip))
    hue.setHex(kind)
    let vertex = count++ * (steps + 1) * n
    const width =
      weapon === 'mace'
        ? 0.28
        : weapon === 'fencing'
          ? 0.22
          : weapon === 'axe'
            ? 0.48
            : weapon === 'wrestle'
              ? 0.42
              : 0.62
    for (let k = 0; k <= steps; k++) {
      const u = k / steps
      edge.getPoint(u, end)
      spine.getPoint(u, base)
      const fade = life * speed * Math.pow(u, 0.74) * Math.min(1, (1 - u) * 7)
      for (const [v, alpha] of profile) {
        pt.lerpVectors(end, base, (1 - v) * width * (0.32 + 0.68 * u))
        positions.setXYZ(vertex, pt.x, pt.y, pt.z)
        const light = 1.08 + 1.25 * alpha
        colors.setXYZW(vertex++, hue.r * light, hue.g * light, hue.b * light, alpha * fade)
      }
    }
  }
  function flush() {
    mesh.visible = count > 0
    meshData.setDrawRange(0, count * steps * (n - 1) * 6)
    if (count) {
      for (const attribute of [positions, colors]) {
        attribute.clearUpdateRanges()
        attribute.addUpdateRange(0, count * (steps + 1) * n * attribute.itemSize)
        attribute.needsUpdate = true
      }
    }
    count = 0
  }
  return { blade, flush }
}
