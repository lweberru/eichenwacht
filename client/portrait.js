import * as T from './vendor/three.module.min.js'
import { mergeGeometries } from './vendor/BufferGeometryUtils.js'
import { hairs } from './appearance.js'

const bodies = new WeakMap()
// Preserve binding, seam positions, fingers and the soles. Shape each of the
// twelve adventurer meshes in its own rest space, once per source geometry.
export function bodyVariant(source) {
  if (bodies.has(source)) return bodies.get(source)
  const shape = source.clone()
  // The new proportions need their own surface masks, independent of load order.
  shape.deleteAttribute('dyeMask')
  shape.deleteAttribute('plateFit')
  const p = shape.getAttribute('position')
  const band = (value, mid, width) => Math.exp(-(((value - mid) / width) ** 2))
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      y = p.getY(i),
      z = p.getZ(i)
    const shoulder = band(y, 0.58, 0.17)
    const hips = band(y, -0.024, 0.185) * band(x, 0, 0.36)
    const chin = band(y, 0.78, 0.066)
    const waist = band(y, 0.215, 0.13) * band(x, 0, 0.34)
    p.setXYZ(
      i,
      x * (1 - 0.135 * shoulder + 0.1 * hips - 0.066 * waist - 0.05 * chin),
      y,
      z * (1 - 0.06 * shoulder + 0.043 * hips - 0.056 * waist)
    )
  }
  shape.computeBoundingBox()
  shape.computeBoundingSphere()
  bodies.set(source, shape)
  return shape
}

const cuts = new Map(),
  dyes = new Map()
const { sin, cos, PI } = Math
// Locks taper to a point, with a different sheen on each strand. The whole
// haircut takes one draw call. Fitting is in the same units as the helmet.
function style(cut, hood) {
  const key = cut + '/' + hood
  if (cuts.has(key)) return cuts.get(key)
  const pieces = []
  function lock(path, radius, value, taper = 0.86) {
    const curve = new T.CatmullRomCurve3(path.map((p) => new T.Vector3(...p)))
    const tube = new T.TubeGeometry(curve, 14, radius, 6, false)
    const p = tube.attributes.position,
      v = new T.Vector3(),
      point = new T.Vector3()
    const rgb = new Float32Array(p.count * 3)
    for (let i = 0; i < p.count; i++) {
      const t = Math.floor(i / 7) / 14
      curve.getPointAt(t, point)
      v.fromBufferAttribute(p, i).lerp(point, taper * t ** 2)
      p.setXYZ(i, v.x, v.y, v.z)
      const shine = value * (1 + 0.23 * sin(PI * t * 2))
      rgb.fill(shine, i * 3, i * 3 + 3)
    }
    tube.setAttribute('color', new T.BufferAttribute(rgb, 3))
    pieces.push(tube)
  }
  if (cut === 1) {
    // Three interwoven strands gathered at the nape.
    for (let i = 0; i < 3; i++) {
      const a = (i * 2 * PI) / 3
      lock(
        Array.from({ length: 18 }, (_, j) => {
          const t = j / 17
          return [
            sin(a + 18 * t) * 12 * (1 - t * 0.68),
            -(hood ? 110 : 46) - t * 185,
            -(hood ? 77 : 41) - 64 * Math.sin(t * 1.67) + 10 * cos(a + 18 * t) * (1 - t),
          ]
        }),
        14,
        0.86 + i * 0.18
      )
    }
  } else if (cut === 2) {
    for (let i = -16; i <= 16; i++) {
      const a = i * 0.094,
        x = sin(a),
        z = -cos(a)
      const wave = 6 * sin(i * 3.1)
      const crown = hood
        ? [
            [x * 49, -105, z * 63],
            [x * 62, -140, z * 80],
          ]
        : [
            [x * 26, -24, z * 25],
            [x * 47, -49, z * 49],
            [x * 52, -92, z * 60],
          ]
      lock(
        [
          ...crown,
          [x * 59 + wave, -150, z * 75],
          [x * 69 - wave, -174, z * 88 + 3],
          [x * 64 + wave, -206 + 25 * sin(i), z * 98 + 7],
        ],
        10,
        0.85 + 0.32 * sin(i * 7)
      )
    }
  } else if (cut === 3) {
    for (let i = -17; i <= 17; i++) {
      const f = i / 17,
        side = Math.abs(f),
        curl = sin(i * 2.7)
      lock(
        [
          [f * 36, -125 + 26 * side, 30 - 22 * side],
          [f * 35, -144 + 21 * side, 51 - 22 * side],
          [f * 33 + curl * 2, -163 + 24 * side, 57 - 16 * side],
          [f * 27 - curl * 2, -184 + 20 * side, 63 - 13 * side],
          [f * 19, -202 + 30 * side + 12 * curl, 62 + 4 * curl],
        ],
        6.4,
        0.79 + 0.27 * cos(i * 4)
      )
    }
  }
  const geometry = mergeGeometries(pieces)
  cuts.set(key, geometry)
  return geometry
}

export function hairpiece(cut, fit, unit, race, hood) {
  const mesh = new T.Mesh(style(cut, hood), hairMaterial())
  mesh.castShadow = true
  const factor = fit.brow / (47 * unit)
  mesh.scale.set([1, 0.92, 1.33, 1.05][race], factor, fit.depth / (61 * unit)).multiplyScalar(unit)
  return mesh
}

export function hairMaterial(color) {
  const hex = hairs[color] || hairs[0]
  if (!dyes.has(hex))
    dyes.set(
      hex,
      new T.MeshStandardMaterial({
        color: new T.Color(hex).multiplyScalar(0.52),
        vertexColors: true,
        roughness: 0.66,
      })
    )
  return dyes.get(hex)
}
