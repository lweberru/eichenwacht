import { bake } from './bake.mjs'
await bake('karte.webp', async () => {
  const { trails, bank, biome, forest, river, BRIDGES, streamBridges, piers, quays } = await import('/land.js')
  const { ranges } = await import('/martialGrounds.js')
  const { drawPlot } = await import('/townMap.js')
  const { objects, random } = await import('/world.js')
  const { lanes, plazas, park } = await import('/streets.js')
  const roll = random(2647),
    n = 3456,
    c = document.createElement('canvas')
  c.width = c.height = n
  const g = c.getContext('2d'),
    im = g.createImageData(n, n),
    a = im.data
  const palettes = {
    wood: [137, 155, 90],
    bog: [95, 135, 118],
    orchard: [184, 161, 75],
    steppe: [198, 137, 81],
    frost: [190, 211, 214],
    beach: [227, 197, 137],
  }
  for (let j = 0, k = 0; j < n; j++)
    for (let i = 0; i < n; i++) {
      const x = (i + 0.5) / 3 - 720,
        z = (j + 0.5) / 3 - 720,
        b = bank(x, z),
        climate = biome(x, z)
      const f = forest(x, z),
        noise =
          (roll() - 0.5) * 18 + Math.sin(0.21 * x + 0.31 * z) * 2 + Math.cos(x * 0.47 - z * 0.14) * 3
      const shade = climate === 'frost' ? 0.65 : climate === 'steppe' ? 0.5 : 1
      const sea = b < 0,
        wash = Math.min(1, Math.abs(b) / 6)
      const edge = sea ? [116, 207, 200] : [232, 204, 141]
      const rgb = sea ? [41, 104, 125] : palettes[climate]
      const relief = sea ? Math.max(-18, b) * 0.8 : shade * (0.5 - f) * 56
      for (let l = 0; l < 3; l++) a[k++] = edge[l] * (1 - wash) + rgb[l] * wash + noise + relief
      a[k++] = 255
    }
  g.putImageData(im, 0, 0)
  g.translate(n * 0.625, n * 0.625)
  g.scale(3, 3)
  g.lineCap = 'round'
  g.lineJoin = 'round'
  function line(points, col, width) {
    g.beginPath()
    for (const [x, z] of points) g.lineTo(x, z)
    g.strokeStyle = col
    g.lineWidth = width
    g.stroke()
  }
  function polygon(points, col) {
    g.fillStyle = col
    g.beginPath()
    for (const [x, z] of points) g.lineTo(x, z)
    g.fill()
  }
  function oval(x, z, w, h, col) {
    g.beginPath()
    g.ellipse(x, z, w, h, 0, 0, 2 * Math.PI)
    g.fillStyle = col
    g.fill()
  }
  for (let i = 0; i < 3200; i++) {
    const x = roll() * 1080 - 684,
      z = roll() * 1080 - 684
    if (bank(x, z) < -3)
      line(
        [
          [x - 1, z],
          [x, z - 0.32],
          [x + 2.6, z + 0.21],
        ],
        '#b2f6ec4d',
        0.5,
      )
  }
  // The western houses and their approach stand on the stone quay.
  for (const { x, z, hx, hz } of quays) {
    g.fillStyle = '#796d62'
    g.fillRect(x-hx, z-hz, 2*hx, 2*hz)
    g.fillStyle = '#b7a688'
    g.fillRect(x-hx+.32, z-hz+.32, 2*hx-.64, 2*hz-.64)
  }
  for (const p of trails) line(p, '#77523499', 3.65)
  for (const p of trails) line(p, '#efcf92', 2.2)
  g.fillStyle = '#73905a'
  g.fillRect(park.x - 8, park.z - 11.5, 16, 21)
  for (const s of lanes) line([[s.x, s.z], [s.u, s.v]], '#e6c694', 2 * s.r)
  for (const s of plazas) {
    oval(s.x, s.z, s.r, s.r, '#c8965c')
    oval(s.x, s.z, s.r - 0.6, s.r - 0.6, '#efd5a2')
    oval(s.x, s.z, 1.8, 1.8, s.kind === 'market' ? '#9a532f' : '#3a666e')
  }
  for (const pier of piers)
    line(
      [
        [pier.x - pier.halfLength, pier.z],
        [pier.x + pier.halfLength, pier.z],
      ],
      '#9c562e',
      3.1,
    )
  for (const z of BRIDGES) {
    const x = river(z)
    line(
      [
        [x - 5, z],
        [x + 5, z],
      ],
      '#4b3427',
      3.5,
    )
    line(
      [
        [x - 5, z],
        [x + 5, z],
      ],
      '#cd9860',
      2.2,
    )
  }
  for (const b of streamBridges) {
    const dx = b.s * b.halfLen,
      dz = b.c * b.halfLen
    line(
      [
        [b.x - dx, b.z - dz],
        [b.x + dx, b.z + dz],
      ],
      '#4b3427',
      3.5,
    )
    line(
      [
        [b.x - dx, b.z - dz],
        [b.x + dx, b.z + dz],
      ],
      '#cd9860',
      2.2,
    )
  }
  for (const { x, z, length, half, alongZ } of ranges) {
    g.save()
    g.translate(x, z)
    if (alongZ) g.rotate(Math.PI / 2)
    g.fillStyle = '#88603d'
    g.fillRect(0, -half, length, 2 * half)
    g.fillStyle = '#c69f6b'
    g.fillRect(0, .35 - half, length, 2 * half - .7)
    for (let d = 5; d <= length; d += 5)
      line([[d, -half * .8], [d, half * .8]], '#f6d582', .32)
    oval(0, 0, 1.65, 1.65, '#fff3ce')
    oval(0, 0, .92, .92, '#943624')
    g.restore()
  }
  for (const o of objects.slice().sort((a, b) => a.z - b.z)) {
    if (drawPlot(g, o)) continue
    const { x, z, type } = o
    if (type === 'tree') {
      const f = biome(x, z),
        frost = f === 'frost',
        fall = f === 'orchard'
      const r = 1.6 * o.s
      oval(x + 0.36, z + 0.5, r * 1.35, r, '#172f3388')
      if (frost || (f === 'wood' && z < 0)) {
        polygon(
          [
            [x - r, z + 0.25],
            [x, z - 2.7 * r],
            [x + r, z + 0.25],
          ],
          frost ? '#385d65' : '#284e3d',
        )
        polygon(
          [
            [x - r * 0.77, z - 0.3],
            [x, z - 2.7 * r],
            [x, z - 0.82],
          ],
          frost ? '#e9f4f4' : '#669653',
        )
      } else {
        oval(x, z - 0.45, r * 1.16, r * 1.08, fall ? '#9e5221' : f === 'bog' ? '#215247' : '#365735')
        oval(x - 0.35, z - 1, r * 0.97, r * 0.78, fall ? '#e69b35' : f === 'bog' ? '#568565' : '#679442')
      }
    } else if (type === 'peak') {
      const r = o.r * 1.78
      const cap = o.style === 1 ? '#f8fffc' : o.style === 2 ? '#fed094' : '#e5e3d3'
      polygon(
        [
          [x - r, z + 1],
          [x - 0.2 * r, z - r * 1.56],
          [x + r, z + 0.22 * r],
          [x, z + 0.53 * r],
        ],
        o.style === 2 ? '#773e30' : '#424960',
      )
      polygon(
        [
          [x - r, z + 1],
          [x - 0.2 * r, z - r * 1.56],
          [x - 0.04 * r, z - 0.49 * r],
          [x - 0.22 * r, z - 0.39 * r],
          [x, z + 0.53 * r],
        ],
        o.style === 2 ? '#df7f48' : '#999eae',
      )
      polygon(
        [
          [x - r * 0.58, z - 0.79 * r],
          [x - 0.2 * r, z - 1.56 * r],
          [x + 0.34 * r, z - 0.77 * r],
          [x - 0.12 * r, z - 0.98 * r],
          [x - 0.23 * r, z - 0.65 * r],
          [x - 0.4 * r, z - 0.88 * r],
        ],
        cap,
      )
    } else if (
      type === 'inn' ||
      type === 'stall' ||
      type === 'ruin' ||
      type === 'venue' ||
      type === 'hall' ||
      type === 'palace' ||
      type === 'tailor' ||
      type === 'district'
    ) {
      g.save()
      g.translate(x, z)
      g.rotate(-o.a)
      g.scale(o.r / 3.35, o.r / 3.35)
      g.fillStyle = '#412f2e'
      g.fillRect(-3, -2.5, 6.6, 6)
      g.fillStyle = type === 'hall' || type === 'palace' ? '#55819b' : type === 'inn' ? '#ba5b30' : '#ffe19a'
      g.fillRect(-2.77, -2.1, 5.6, 3.8)
      g.restore()
    }
  }
  return c.toDataURL('image/webp', 0.94).split(',')[1]
})
