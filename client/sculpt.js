import * as T from './vendor/three.module.min.js'

// Contours run from heel to crown. Each oval may have a different depth,
// centre and width. Wrapped sides share normals, but have distinct UVs.
export function contours(rows, folds = 0, n = 24, sculpt) {
  const g = new T.BufferGeometry(),
    pts = [],
    uv = [],
    tones = [],
    index = []
  const count = rows.length
  for (let j = 0; j < count; j++) {
    const [y, w, d = w, z = 0, x = 0] = rows[j],
      t = j / (count - 1)
    for (let i = 0; i <= n; i++) {
      const a = (2 * Math.PI * i) / n
      const f =
        1 +
        folds *
          (0.65 * Math.sin(9 * a + 3 * t) +
            0.43 * Math.sin(16 * a - 5 * t) +
            0.22 * Math.cos(23 * a + 8 * t))
      const p = {
        x: x + w * Math.sin(a) * f,
        y,
        z: z + d * Math.cos(a) * f,
        tone: 0.89 + (f - 1) * 1.6 + 0.11 * t,
      }
      if (sculpt) sculpt(p, a, t)
      pts.push(p.x, p.y, p.z)
      tones.push(p.tone)
      uv.push(i / n, t)
      const k = j * (n + 1) + i
      if (i < n && j < count - 1) index.push(k, k + 1, k + n + 1, k + n + 1, k + 1, k + n + 2)
    }
  }
  g.setAttribute('position', new T.Float32BufferAttribute(pts, 3))
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  g.setAttribute('tone', new T.Float32BufferAttribute(tones, 1))
  g.setIndex(index)
  g.computeVertexNormals()
  const normal = g.attributes.normal
  const v = new T.Vector3(),
    b = new T.Vector3()
  for (let j = 0; j < count; j++) {
    const k = j * (n + 1)
    v.fromBufferAttribute(normal, k)
      .add(b.fromBufferAttribute(normal, k + n))
      .normalize()
    for (const i of [k, k + n]) normal.setXYZ(i, v.x, v.y, v.z)
  }
  return g
}

// Vary the profile across the orbital sockets, bridge of the nose,
// brows and cheek bones. Face and jaw stay a continuous surface.
export function face(female) {
  const rows = [
    [-0.397, 0.017, 0.041, 0.14],
    [-0.377, 0.094, 0.131, 0.118],
    [-0.334, 0.16, 0.209, 0.081],
    [-0.288, 0.216, 0.239, 0.05],
    [-0.236, 0.25, 0.263, 0.029],
    [-0.201, 0.269, 0.28, 0.022],
    [-0.169, 0.28, 0.284, 0.017],
    [-0.134, 0.287, 0.291, 0.009],
    [-0.111, 0.294, 0.307, 0.003],
    [-0.086, 0.295, 0.316, 0],
    [-0.049, 0.298, 0.324, 0],
    [-0.013, 0.301, 0.325, 0],
    [0.016, 0.303, 0.326, 0],
    [0.043, 0.303, 0.327, 0],
    [0.07, 0.304, 0.334, 0],
    [0.105, 0.307, 0.337, 0],
    [0.17, 0.304, 0.338, -0.008],
    [0.236, 0.286, 0.33, -0.021],
    [0.31, 0.247, 0.302, -0.039],
    [0.375, 0.166, 0.243, -0.047],
    [0.419, 0.066, 0.132, -0.068],
    [0.437, 0.011, 0.013, -0.064],
  ]
  const bell = (x) => Math.exp(-x * x)
  return contours(rows, 0, 44, (p, a) => {
    if (Math.cos(a) < 0) return
    const x = Math.abs(p.x),
      y = p.y
    const socket = bell((x - 0.124) / 0.079) * bell((y - 0.009) / 0.038)
    const mask = bell((x - 0.157) / 0.123)
    p.z +=
      0.028 * mask * bell((y + 0.095) / 0.064) +
      0.019 * mask * bell((y - 0.066) / 0.042) -
      0.033 * socket
    p.z += bell(x / 0.047) * (0.087 * bell((y + 0.101) / 0.057) + 0.05 * bell((y + 0.029) / 0.087))
    p.z += 0.017 * bell((x - 0.043) / 0.023) * bell((y + 0.119) / 0.02)
    p.z += 0.016 * bell(x / 0.098) * bell((y + 0.206) / 0.048)
    p.tone -=
      socket * 0.34 +
      0.15 * bell((y + 0.14) / 0.017) * bell(x / 0.076) +
      0.18 * bell((y + 0.26) / 0.017) * bell(x / 0.092)
    if (female && y < 0) p.x *= 1 + 0.34 * y
  })
}
