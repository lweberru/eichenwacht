import { ORIGIN, SIZE } from './land.js'
import { ground } from './relief.js'
import { springs } from './springs.js'
import { surface } from './chart.js'
import { miniatures } from './mapModels.js'

const side = SIZE * 2,
  edge = ORIGIN - SIZE
function canvas(n) {
  const c = document.createElement('canvas')
  c.width = c.height = n
  return c
}

// Compute a translucent hillshade only on first use. While travelling the radar
// just needs a 53 m crop, even before anyone has opened the large map.
let relief, contours
function shade(x, z, n, lines) {
  const layer = canvas(n),
    g = layer.getContext('2d'),
    pixels = g.createImageData(n, n),
    a = pixels.data
  for (let j = 0, i = 0; j < n; j++)
    for (let l = 0; l < n; l++, i += 4) {
      const u = x + l,
        v = z + j,
        h = ground(u, v)
      if (!h) continue
      const dx = h - ground(u - 1, v),
        dz = h - ground(u, v - 1)
      if (lines) {
        if (Math.floor(h / 5) === Math.floor((h - dx) / 5) && Math.floor(h / 5) === Math.floor((h - dz) / 5))
          continue
        a[i] = 66
        a[i + 1] = 41
        a[i + 2] = 20
        a[i + 3] = 130
      } else {
        const k = (0.8 * dx + dz) / Math.hypot(1, dx, dz)
        const glow = Math.min(h / 22, 1) * 0.34
        const light = Math.min(0.6, Math.abs(k) * 0.78)
        const amount = light + glow * (1 - light)
        const sun = light / amount,
          dark = k < 0
        a[i] = 215 + (dark ? -202 : 40) * sun
        a[i + 1] = 147 + (dark ? -119 : 97) * sun
        a[i + 2] = 66 + (dark ? -22 : 146) * sun
        a[i + 3] = amount * 255
      }
    }
  g.putImageData(pixels, 0, 0)
  return layer
}
export function reliefLayer(g, X, Z, k, mini, lines = false) {
  if (mini && !relief) {
    const x = Math.floor(-X(0) / k),
      z = Math.floor(-Z(0) / k)
    const temp = g.canvas.hill
    if (!temp || x < temp.x || z < temp.z || x + 54 > temp.x + 96 || z + 54 > temp.z + 96)
      g.canvas.hill = { x: x - 21, z: z - 21, image: shade(x - 21, z - 21, 96, false) }
    const patch = g.canvas.hill
    g.globalAlpha = 0.48
    g.drawImage(patch.image, X(patch.x), Z(patch.z), 96 * k, 96 * k)
    g.globalAlpha = 1
  } else {
    relief ??= shade(edge, edge, side, false)
    if (mini) g.globalAlpha = 0.48
    g.drawImage(relief, X(edge), Z(edge), side * k, side * k)
    g.globalAlpha = 1
    if (lines) {
      contours ??= shade(edge, edge, side, true)
      g.drawImage(contours, X(edge), Z(edge), side * k, side * k)
    }
  }
}
export function streams(g, X, Z, k) {
  g.save()
  g.lineCap = 'round'
  for (const s of springs) {
    const w = g.canvas.width
    if (Math.min(X(s.x), Z(s.z), w - X(s.x), w - Z(s.z)) < -80 * k) continue
    g.beginPath()
    for (let d = 0; d < s.length + 1; d++) {
      const p = s.point(Math.min(d, s.length))
      g.lineTo(X(p.x), Z(p.z))
    }
    g.strokeStyle = '#205369'
    g.lineWidth = Math.max(2, 1.8 * k)
    g.stroke()
    g.strokeStyle = '#73e2f5'
    g.lineWidth = Math.max(1.3, 1.15 * k)
    g.stroke()
    const p = s.point(s.fall)
    g.beginPath()
    g.arc(X(p.x), Z(p.z), Math.max(1.8, 1.2 * k), 0, Math.PI * 2)
    g.fillStyle = '#e2ffff'
    g.fill()
  }
  g.restore()
}

// Bake this character's explored chart once per survey change. Unknown cells
// are flat, including in the depth buffer used to pick points by touch.
function texture(survey, lines) {
  const n = side * 2,
    c = canvas(n),
    g = c.getContext('2d', { willReadFrequently: true })
  const axis = (x) => (x - edge) * 2
  if (!surface(g, axis, axis, 2)) return
  reliefLayer(g, axis, axis, 2, false, lines)
  streams(g, axis, axis, 2)
  survey.paint(g, axis, axis, 2)
  const pixels = new Uint32Array(g.getImageData(0, 0, n, n).data.buffer)
  c.width = c.height = 1
  const heights = new Uint16Array((side + 1) ** 2)
  for (let j = 0, i = 0; j <= side; j++)
    for (let l = 0; l <= side; l++, i++) {
      const x = edge + l,
        z = edge + j
      if (survey.known(x, z)) heights[i] = Math.round(ground(x, z) * 512)
    }
  return { pixels, heights, survey, lines }
}

// Orthographic height field, traversed in camera space from near to far.
// Only the visible interval of each column is written. One cached canvas
// keeps the main WebGL context available for combat on mobile devices.
function landscape(cache, cam, n) {
  const { pixels, heights } = cache.texture
  const frame = (cache.frame ??= canvas(n))
  if (frame.width !== n) frame.width = frame.height = n
  const g = frame.getContext('2d'),
    img = cache.img?.width === n ? cache.img : (cache.img = g.createImageData(n, n)),
    out = new Uint32Array(img.data.buffer)
  const factor = (2 * cam.mid) / n,
    scale = cam.scale / factor
  const bottom = new Int32Array(n).fill(n),
    depths = cache.depths?.length === n * n ? cache.depths : (cache.depths = new Float32Array(n * n))
  out.fill(0)
  depths.fill(0)
  const sx = cam.cos / scale,
    sz = -cam.sin / scale,
    dy = cam.depth
  const far = Math.min(Math.ceil(n / 2 / dy + (scale * cam.base) / dy), Math.ceil(side * 1.5 * scale))
  const near = Math.min(Math.ceil(n / 2 / dy + (scale * 68 * cam.lift) / dy), Math.ceil(side * 1.5 * scale))
  const [ox, oz] = cam.world(0, cam.mid + cam.scale * cam.base, 0)
  const stride = side + 1
  for (let row = near; row >= -far; row--) {
    const line = n / 2 + row * dy + scale * cam.base
    let x = ox - edge - sz * row,
      z = oz - edge + sx * row
    for (let i = 0; i < n; i++, x += sx, z += sz) {
      if (x < 0 || x >= side || z < 0 || z >= side) continue
      const u = x | 0,
        v = z | 0,
        j = v * stride + u,
        a = x - u,
        b = z - v
      const h =
        ((heights[j] * (1 - a) + heights[j + 1] * a) * (1 - b) +
          (heights[j + stride] * (1 - a) + heights[j + stride + 1] * a) * b) /
        512
      const top = Math.max(0, Math.round(line - scale * cam.lift * h))
      if (top >= bottom[i]) continue
      const color = pixels[((2 * z) | 0) * side * 2 + ((2 * x) | 0)]
      const end = bottom[i] === n ? Math.min(n, Math.ceil(line + scale * 3)) : bottom[i]
      for (let y = top, r = y * n + i; y < end; y++, r += n) {
        out[r] = bottom[i] === n && y > top + 1 ? 0xff304353 : color
        depths[r] = h
      }
      bottom[i] = top
    }
  }
  g.putImageData(img, 0, 0)
  cache.pick = (u, v) => depths[Math.floor(v / factor) * n + Math.floor(u / factor)]
}
export function landscape3D(c, g, cam, view, survey) {
  g.fillStyle = '#162937'
  g.fillRect(0, 0, c.width, c.height)
  if (!survey) return
  const cache = (c.land ??= {})
  if (!cache.texture || cache.texture.survey !== survey || cache.texture.lines !== view.lines) {
    cache.texture = texture(survey, view.lines)
    cache.key = null
    if (!cache.texture) return
  }
  const n = c.moving ? 450 : c.width
  const key = [view.cx, view.cz, cam.cos, cam.sin, cam.scale, cam.depth, cam.lift, n].join('/')
  if (cache.key !== key) {
    landscape(cache, cam, n)
    cache.key = key
    const ctx = cache.frame.getContext('2d')
    ctx.save()
    ctx.scale(n / c.width, n / c.width)
    cache.bounds=[]
    miniatures(ctx, cam, view, survey, cache.bounds)
    ctx.restore()
  }
  g.drawImage(cache.frame, 0, 0, c.width, c.height)
}
