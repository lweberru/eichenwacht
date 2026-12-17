import { chromium } from 'playwright'
import fs from 'node:fs'
import { objects, random, river } from '../client/world.js'
import { road, bank } from '../client/land.js'
const browser = await chromium.launch()
const p = await browser.newPage()
const data = await p.evaluate(
  ({ code, objects }) => {
    const [road, bank, rand] = eval(code)
    const rnd = rand(112),
      W = 6144,
      R = 96,
      u = W / R / 2
    let c = document.createElement('canvas')
    c.width = c.height = W
    let g = c.getContext('2d'),
      im = g.createImageData(W, W),
      arr = im.data
    let a = Float32Array.from({ length: 65536 }, () => rnd() * 2 - 1)
    function noise(x, z) {
      let i = Math.floor(x),
        j = Math.floor(z),
        s = x - i,
        t = z - j
      const k = (i + j * 256) & 65535
      return (
        ((1 - s) * a[k] + a[(k + 1) & 65535] * s) * (1 - t) +
        ((1 - s) * a[(k + 256) & 65535] + a[(k + 257) & 65535] * s) * t
      )
    }
    const mix = (a, b, t) => a + (b - a) * t,
      sat = (x) => Math.max(0, Math.min(1, x))
    for (let j = 0, k = 0; j < W; j++) {
      let z = j / u - R
      for (let i = 0; i < W; i++) {
        let x = i / u - R,
          f = noise(x * 6, z * 6),
          m = noise(x * 1.6, z * 1.6),
          b = noise(x * 0.31, z * 0.31),
          l = noise(x * 0.15, z * 0.15)
        let n = f * 6 + m * 12 + b * 16 + l * 17 + (rnd() - 0.5) * 17
        let path = road(x, z),
          shore = bank(x, z)
        let t = Math.max(
          sat(0.66 - path * 0.8 + b * 0.34 + m * 0.35 + f * 0.23),
          sat(1 - shore * 1.5 + f * 0.23),
        )
        let d = sat((Math.abs(x) - 18) / 5),
          h = sat((Math.hypot(x, z) - 16) / 34)
        let shade = 1 - h * 0.16
        arr[k++] = mix(109 + n * 1.55 + d * 18, 177 + n * 0.6, t) * shade
        arr[k++] = mix(153 + n, 143 + n * 0.6, t) * shade
        arr[k++] = mix(65 + n * 0.44, 98 + n * 0.6, t) * shade
        arr[k++] = 255
      }
    }
    g.putImageData(im, 0, 0)
    g.translate(W / 2, W / 2)
    g.scale(u, u)
    function spot(x, z, r, color) {
      const grd = g.createRadialGradient(x, z, 0, x, z, r)
      grd.addColorStop(0, color)
      grd.addColorStop(1, '#14103200')
      g.fillStyle = grd
      g.fillRect(x - r, z - r, 2 * r, 2 * r)
    }
    for (let j = -243; j <= 243; j++) {
      let x = -79 + rnd()
      while (x < 79) {
        const w = 0.34 + rnd() * 0.41,
          z = j * 0.331 + 0.05 * Math.sin(x * 3 + j * 0.6) + 0.14 * Math.sin(x * 0.9 + j * 0.03)
        x += w + 0.027
        const d = road(x, z),
          h = Math.hypot(x, z)
        if (
          d > 1 ||
          bank(x, z) < 0.06 ||
          rnd() < 0.055 + Math.max(0, d + 0.1) * 0.92 + Math.max(0, h - 11) * 0.047
        )
          continue
        g.save()
        g.translate(x - w / 2, z)
        g.rotate(rnd() * 0.23 - 0.115)
        let v = Math.floor(rnd() * 51) + 153
        const size = 0.235 + rnd() * 0.073
        g.beginPath()
        g.roundRect(-w / 2, -size / 2, w, size, [rnd() * 0.18, 0.06, 0.085, rnd() * 0.12])
        g.globalAlpha = Math.min(0.94, Math.max(0.15, -d + 0.3)) * (0.45 + rnd() * 0.54)
        g.fillStyle = '#594134'
        g.fill()
        g.translate(0, -0.04)
        const grad = g.createLinearGradient(0, -size / 2, 0, size / 2)
        grad.addColorStop(0, 'rgb(' + (v + 41) + ',' + (v + 23) + ',' + (v + 1) + ')')
        grad.addColorStop(0.24, 'rgb(' + (v + 7) + ',' + (v - 7) + ',' + (v - 32) + ')')
        grad.addColorStop(1, 'rgb(' + (v - 6) + ',' + (v - 20) + ',' + (v - 38) + ')')
        g.fillStyle = grad
        g.beginPath()
        g.roundRect(-w / 2, -size / 2, w, size, [0.08, 0.06, 0.085, 0.11])
        g.fill()
        g.restore()
      }
    }
    for (let i = 0; i < 380000; i++) {
      let x = rnd() * 158 - 79,
        z = rnd() * 158 - 79
      if (road(x, z) < 0) continue
      g.fillStyle = rnd() < 0.48 ? '#3b5f2545' : '#e6ee8550'
      g.fillRect(x, z, 0.02 + rnd() * 0.09, 0.03 + rnd() * 0.055)
    }
    for (let i = 0; i < 41000; i++) {
      let x = rnd() * 155 - 77,
        z = rnd() * 155 - 77,
        d = road(x, z)
      if (Math.abs(d) < 1.65 || rnd() < 0.13) {
        g.fillStyle = rnd() > 0.3 ? '#44352754' : '#f6cf8e99'
        g.beginPath()
        g.ellipse(x, z, 0.025 + rnd() * 0.082, 0.025 + rnd() * 0.037, rnd(), 0, Math.PI * 2)
        g.fill()
      }
    }
    for (const o of objects) {
      const r =
        { inn: 5, tree: 2.7, well: 2.8, stall: 2.8, lamp: 0.7, rock: 1.55, herb: 0.46, fence: 0.87 }[
          o.type
        ] || o.r
      spot(o.x, o.z, r * 1.3, '#151326aa')
      spot(o.x, o.z, r * 0.62, '#191028cc')
    }
    let buf = g.getImageData(0, 0, W, W)
    for (let i = 0; i < buf.data.length; i += 4) {
      const d = rnd() * 13 - 6
      for (let j = 0; j < 3; j++) buf.data[i + j] += d
    }
    g.putImageData(buf, 0, 0)
    return c.toDataURL('image/webp', 0.88).split(',')[1]
  },
  {
    code: '(()=>{const river=' + river + ';return [' + road + ',' + bank + ',' + random + ']})()',
    objects,
  },
)
fs.writeFileSync('client/art/land.webp', Buffer.from(data, 'base64'))
await browser.close()
