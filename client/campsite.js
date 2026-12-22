import * as T from './vendor/three.module.min.js'
import { altitude } from './relief.js'

const { sin, cos, PI } = Math
const spark = new T.IcosahedronGeometry(0.012, 0)
const colors = [0xff4c0c, 0xff9517, 0xfff091].map((color) => new T.MeshBasicMaterial({ color, toneMapped: false }))
const tongue = new T.LatheGeometry(
  [
    [0, 0],
    [0.072, 0.06],
    [0.093, 0.16],
    [0.076, 0.27],
    [0.049, 0.42],
    [0.029, 0.52],
    [0, 0.69],
  ].map(([x, y]) => new T.Vector2(x, y)),
  12
)
const pos = tongue.attributes.position
// A hot opaque core fades into the cooler tips. The same geometry is reused
// by every flame, with separate scale and rotation for each tongue.
const gradient = new Float32Array(pos.count * 4)
const hot = new T.Color(0xfff697),
  orange = new T.Color(0xff940e),
  edge = new T.Color(0xff3704)
const shade = new T.Color()
for (let i = 0; i < pos.count; i++) {
  const y = pos.getY(i)
  pos.setX(i, pos.getX(i) + y * (0.117 * sin(y * 10) + 0.098))
  const u = y / 0.69
  shade
    .copy(hot)
    .lerp(orange, Math.min(1, u * 2.3))
    .lerp(edge, u * u)
  shade.toArray(gradient, i * 4)
  gradient[i * 4 + 3] = 0.93 * (1 - u ** 1.65)
}
tongue.setAttribute('color', new T.BufferAttribute(gradient, 4))
const burning = new T.MeshBasicMaterial({
  vertexColors: true,
  transparent: true,
  depthWrite: false,
  toneMapped: false,
})

export function campsite(pit, shelter, o) {
  const group = new T.Group(),
    fire = pit.clone()
  group.position.set(o.x, 0, o.z)
  group.isRealistic3d = true
  if (!o.until && !o.preview) fire.scale.setScalar(1.54 * (o.s || 1))
  group.add(fire)
  if (shelter && o.shelter) {
    const bed = shelter.clone(),
      { x, z } = o.shelter
    bed.name = 'bivouac'
    bed.position.set(x - o.x, o.preview ? 0 : altitude(o.shelter) - altitude(o), z - o.z)
    bed.rotation.y = Math.atan2(o.x - x, o.z - z)
    group.add(bed)
  }
  group.updateFire = kindle(fire, o)
  return group
}

export function kindle(fire, o) {
  const flames = [],
    sparks = []
  for (let i = 0; i < 12; i++) {
    const flame = new T.Mesh(tongue, burning)
    const r = i % 3 === 2 ? 0.11 : 0.185
    flame.position.set(r * sin(2.4 * i), 0.15, r * cos(2.4 * i))
    flame.scale.x = flame.scale.z = 0.92 + 0.25 * sin(i * 14)
    fire.add(flame)
    flames.push(flame)
    const ember = new T.Mesh(spark, colors[i % 3])
    fire.add(ember)
    sparks.push(ember)
  }
  const animate = (t) => {
    const time = t + o.x + o.z
    for (let i = 0; i < flames.length; i++) {
      const phase = i * 2.4,
        flame = flames[i],
        ember = sparks[i]
      const f = sin(phase + time * 8) * 0.17 + sin(time * 13 - i) * 0.12
      flame.scale.y = 1.04 + f - 0.19 * (i % 3)
      flame.rotation.set(-0.19 * cos(phase), phase + 0.5 * sin(time * 4 + i), 0.18 * sin(phase) + 0.06 * f)
      const progress = time * 0.68 + i / sparks.length,
        u = progress - Math.floor(progress)
      ember.position.set(0.16 * sin(phase + 4 * u) + 0.15 * u, 0.37 + 1.22 * u, 0.21 * cos(phase + 6 * u))
      ember.scale.setScalar(0.8 * (1 - u) * (1 + 0.25 * cos(u * 8 * PI)))
    }
  }
  animate(0)
  return animate
}
