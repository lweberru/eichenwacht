import { chromium } from 'playwright'
import fs from 'node:fs'
import { objects, towns, river, ruins, random } from '../client/world.js'
const b = await chromium.launch()
const p = await b.newPage()
const data = await p.evaluate(
  ({ objects, towns, ruins, code }) => {
    const [river, random] = eval(code),
      roll = random(557),
      canvas = document.createElement('canvas'),
      n = 4096
    canvas.width = canvas.height = n
    const g = canvas.getContext('2d'),
      im = g.createImageData(n, n),
      a = im.data
    const clip = (t) => Math.max(0, Math.min(1, t)),
      noise = new Float32Array(512 * 512).map(() => roll() - 0.5)
    function sample(x, z) {
      const i = Math.floor(x) + 512 * Math.floor(z),
        xf = x - Math.floor(x),
        zf = z - Math.floor(z)
      return (
        (noise[i & 262143] * (1 - xf) + noise[(i + 1) & 262143] * xf) * (1 - zf) +
        (noise[(i + 512) & 262143] * (1 - xf) + noise[(i + 513) & 262143] * xf) * zf
      )
    }
    for (let j = 0, k = 0; j < n; j++)
      for (let i = 0; i < n; i++) {
        let x = (i * 768) / n - 384,
          z = (j * 768) / n - 384
        let e =
          sample(x * 0.12, z * 0.12) * 42 +
          sample(x * 0.7, z * 0.7) * 26 +
          sample(x * 2, z * 2) * 22 +
          (roll() - 0.5) * 24
        let snow = clip((-z - 96 + e * 0.27) / 60),
          dry = clip((x - 100 + e * 0.25) / 70),
          bog = clip((-x - 100) / 65),
          fall = clip((z - 100) / 85)
        let path = Math.min(
          Math.abs(x - 1.6 * Math.sin(z * 0.28) - z * 0.04) - 1.75,
          Math.abs(z - 1.6 - Math.sin(x * 0.29) * 1.7) - 1.65,
          Math.abs(x - river(z)) - 2.8,
        )
        const t = clip(0.51 - path + e * 0.024)
        const c = [
          96 + dry * 86 - bog * 36 + fall * 42,
          138 + fall * 13 - bog * 26,
          56 + bog * 18 + dry * 17,
        ]
        for (let l = 0; l < 3; l++)
          a[k++] = (c[l] * (1 - snow) + [177, 200, 211][l] * snow) * (1 - t) + [175, 143, 96][l] * t + e
        a[k++] = 255
      }
    g.putImageData(im, 0, 0)
    g.translate(n / 2, n / 2)
    g.scale(n / 768, n / 768)
    function spot(x, z, r, color, end = '#09102000') {
      const s = g.createRadialGradient(x, z, 0, x, z, r)
      s.addColorStop(0, color)
      s.addColorStop(1, end)
      g.fillStyle = s
      g.fillRect(x - r, z - r, r * 2, r * 2)
    }
    for (const t of towns) spot(t.x, t.z, 14, '#dcac74')
    for (const [x, z] of ruins) spot(x, z, 18, '#57576a')
    for (const o of objects) {
      const r = { inn: 5, tree: 3.3, well: 3, stall: 2.8, rock: 1.75 }[o.type] || 0.6
      spot(o.x, o.z, r * 1.25, '#101427b0')
      spot(o.x, o.z, r * 0.56, '#091426a8')
    }
    return canvas.toDataURL('image/webp', 0.81).split(',')[1]
  },
  { objects, towns, ruins, code: '[' + river + ',' + random + ']' },
)
fs.writeFileSync('client/art/outlands.webp', Buffer.from(data, 'base64'))
await b.close()
