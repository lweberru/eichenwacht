import { bake } from './bake.mjs'
await bake('water.png', async () => {
  const { bank } = await import('/land.js')
  const c = document.createElement('canvas'),
    n = 3072
  c.width = c.height = n
  const g = c.getContext('2d'),
    im = g.createImageData(n, n)
  for (let j = 0, k = 0; j < n; j++)
    for (let i = 0; i < n; i++) {
      const h = 128 - bank(((i + 0.5) * 1152) / n - 720, ((j + 0.5) * 1152) / n - 720) * 18
      im.data[k++] = h
      im.data[k++] = h
      im.data[k++] = h
      im.data[k++] = 255
    }
  g.putImageData(im, 0, 0)
  return c.toDataURL('image/png').split(',')[1]
})
await bake('outlands.webp', async () => {
  const { road, bank, coast, forest } = await import('/land.js')
  const { objects, ruins, random } = await import('/world.js')
  const c = document.createElement('canvas'),
    n = 4096,
    roll = random(5521)
  c.width = c.height = n
  const g = c.getContext('2d'),
    im = g.createImageData(n, n),
    a = im.data
  const clip = (t) => Math.max(0, Math.min(1, t)),
    noise = Float32Array.from({ length: 65536 }, () => roll() - 0.5)
  function sample(x, z) {
    const u = Math.floor(x),
      v = Math.floor(z),
      i = u + 256 * v,
      t = x - u,
      s = z - v
    return (
      ((1 - t) * noise[i & 65535] + t * noise[(i + 1) & 65535]) * (1 - s) +
      ((1 - t) * noise[(i + 256) & 65535] + t * noise[(i + 257) & 65535]) * s
    )
  }
  const palettes = [
    [108, 147, 63],
    [185, 198, 217],
    [74, 115, 93],
    [192, 126, 69],
    [157, 159, 68],
    [221, 190, 126],
    [184, 150, 106],
  ]
  const { sin, cos } = Math
  for (let j = 0, k = 0; j < n; j++)
    for (let i = 0; i < n; i++) {
      const x = ((i + 0.5) * 1152) / n - 720,
        z = ((j + 0.5) * 1152) / n - 720
      const f =
        sample(x * 0.067, z * 0.067) * 40 +
        sample(x * 0.24, z * 0.24) * 21 +
        sample(x * 0.94, z * 0.94) * 26 +
        sample(x * 2.9, z * 2.9) * 25 +
        (roll() - 0.5) * 18
      const e = sample(x * 0.034, z * 0.034) * 19 + f * 0.08
      const w = bank(x, z)
      const snow = clip(
        (-172 + 22 * sin(0.018 * x) + 11 * sin(x * 0.045 + z * 0.017) - 0.17 * x - z + e) / 30 + 0.5,
      )
      const bog =
        clip((-163 + 27 * cos(z * 0.036) - x + e) / 25 + 0.5) *
        clip((z + 26 - sin(x * 0.06) * 31) / 30 + 0.5) *
        (1 - snow)
      const dry =
        clip((x - 101 - 25 * sin(0.041 * z) - 0.27 * z + e) / 34 + 0.5) *
        clip((211 - z) / 30 + 0.5) *
        (1 - snow)
      const orchard = clip((z - 108 - 25 * sin(x * 0.024) + 0.19 * x + e) / 36 + 0.5) * (1 - dry - bog)
      const green = 1 - snow - bog - dry - orchard
      const beach = clip((11 - coast(x, z) + e * 0.28) / 6)
      const dust = clip(Math.max(0.68 - road(x, z) * 0.83, 1.05 - w * 0.7) + f * 0.013)
      const shade = 1.09 - 0.24 * forest(x, z) * (1 - beach) * (1 - dust)
      for (let l = 0; l < 3; l++) {
        const color =
          palettes[0][l] * green +
          palettes[1][l] * snow +
          palettes[2][l] * bog +
          palettes[3][l] * dry +
          palettes[4][l] * orchard
        a[k++] =
          ((1 - dust) * (color * (1 - beach) + palettes[5][l] * beach) + dust * palettes[6][l]) * shade +
          f
      }
      a[k++] = 255
    }
  g.putImageData(im, 0, 0)
  g.translate(n * 0.625, n * 0.625)
  g.scale(n / 1152, n / 1152)
  function spot(x, z, r, color) {
    const fade = g.createRadialGradient(x, z, 0, x, z, r)
    fade.addColorStop(0, color)
    fade.addColorStop(1, '#11101f00')
    g.fillStyle = fade
    g.fillRect(x - r, z - r, 2 * r, 2 * r)
  }
  for (const t of (await import('/provinces.js')).zones) spot(t.x, t.z, 16, '#e1be8f')
  for (const [x, z] of ruins) spot(x, z, 14, '#635b6d')
  for (const o of objects) {
    if (o.barrier) continue // Long thin walls and fences cast directional shadows in the game.
    if (o.x > 380) continue
    const r =
      { inn: 5, tree: 3.3, well: 3, stall: 2.8, rock: 1.75, peak: o.r * 1.72 }[o.type] || o.r || 0.65
    spot(o.x, o.z, r * 1.25, '#101427a0')
    spot(o.x, o.z, r * 0.56, '#091426a8')
  }
  return c.toDataURL('image/webp', 0.84).split(',')[1]
})
