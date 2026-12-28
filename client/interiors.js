import * as T from './vendor/three.module.min.js'
import { floorPlan, layout } from './estate.js'
import { civicColours } from './civic.js'
import { taproom } from './tavernHall.js'

const { PI, sin, cos } = Math
const sides = [-1, 1]
const walnut = 0x553320, oak = 0x92502a, honey = 0xda934e, dark = 0x291e23
const brass = 0xe7ac54, iron = 0x39404a, stone = 0x938071, ashlar = 0x858796
const cream = 0xf6d8a3, wine = 0x851930, peacock = 0x1b5462
const floorWood = [0x92502a, 0x674029, 0xa95e31, 0x92502a, 0x663925]
const marble = [0x4d586a, 0x596275, 0x69717d, 0x525769]
const bottleGlass = [0x16695b, 0x933447, 0x243b7d, 0xc47628, 0x395b24]

// A room is assembled in local coordinates. Long walls are independent
// batches so the near wall can open without hiding a window on the far side.
export function interiorShell(room, tools) {
  const { cached, box, shape, oval, cyl, beam, lamp, profile, livery, wares } = tools
  const { w, d } = floorPlan(room)
  const { royal, kind } = room
  const inn = kind === 'inn'
  const council = kind === 'council'
  const dye = council ? civicColours[room.station ?? 0] : royal ? wine : livery[kind] || [0x4d7156, peacock, 0x583861][room.size]
  const height = royal ? 6.7 : [3.7, 4.3, 5][room.size]
  const frame = royal ? 0xbba998 : walnut
  const cabin = !room.venue && !royal && room.size === 0
  const manor = !room.venue && !royal && room.size === 2
  const masonry = royal || council || manor || kind === 'forge' || kind === 'jewels'
  const root = new T.Group()
  root.position.x = room.x
  root.name = royal ? 'palace' : kind || 'house-' + room.size
  root.pieces = new Map()
  function batch(key, draw, x = 0, z = 0, angle = 0) {
    const piece = cached('room/' + root.name + '/' + (council ? dye : room.size) + '/' + key, draw)
    piece.name = key
    piece.position.set(x, 0, z)
    piece.rotation.y = angle
    root.add(piece)
    return piece
  }

  function ring(color, x, y, z, radius, rx = 0) {
    shape('room-ring', () => new T.TorusGeometry(1, 0.075, 6, 32),
      color, x, y, z, radius, radius, radius, rx)
  }
  function candle(x, y, z, h) {
    cyl(brass, x, y + 0.04, z, 0.12, 0.08, 0.7)
    cyl(cream, x, y + h / 2 + 0.07, z, 0.055, h)
    oval(0xffbf5c, x, y + h + 0.15, z, 0.039, 0.096, 0.039, 0, 0, 0.12)
  }
  function arch(x, y, z, radius, color) {
    shape('arch-stone', () => new T.RingGeometry(0.82, 1, 32, 1, 0, PI), color,
      x, y, z, radius, radius, 1)
    for (const s of sides) box(color, x + s * radius * 0.91, y / 2, z - 0.03, radius * 0.18, y, 0.07)
  }
  function lightWindow(x) {
    const r = royal ? 0.98 : 0.68, y = height - r - 0.64
    const light = royal ? 0x58e4ff : inn ? 0x739bb5 : 0xffbf6a
    const hh = y - 1.16
    box(dark, x, 1.14 + hh / 2, 0.11, r * 2.13, hh + 0.16, 0.08)
    box(light, x, 1.16 + hh / 2, 0.169, r * 1.83, hh + 0.018, 0.045)
    shape('lunette', () => new T.CircleGeometry(1, 32, 0, PI), light, x, y, 0.18, r, r, 1)
    arch(x, y, 0.25, r * 1.04, frame)
    box(frame, x, 1.11, 0.24, r * 2.3, 0.14, 0.45)
    for (let i = -3; i <= 3; i++) {
      const t = i * PI / 7
      beam(dark, x, y, 0.209, x + sin(t) * r, y + cos(t) * r, 0.209, 0.036)
    }
    const rows = royal ? 5 : 3
    for (let i = 0; i < rows; i++) {
      const base = 1.16 + i * hh / rows
      for (const s of sides)
        beam(iron, x - r * 0.85 * s, base, 0.205, x + r * 0.85 * s, base + hh / rows, 0.205, 0.03)
      box(frame, x, base, 0.214, r * 1.82, 0.037, 0.044)
    }
    box(walnut, x, y, 0.21, 2 * r, 0.073, 0.074)
    box(walnut, x, y - hh / 2, 0.21, 0.07, hh, 0.081)
    box(royal ? wine : dye, x, y, 0.267, r * 0.44, r * 0.44, 0.046, 0, 0, PI / 4)
    if (royal) ring(brass, x, y, 0.3, 0.34)
    if (inn) {
      // Window repairs above a high, crooked oak sill.
      for (let i=0;i<2+(x>0);i++) {
        const a=0.24*sin(x*3.5+i*4.2)
        box(i?0x674029:0x553320,x,1.38+0.41*i,0.316,1.83,0.24,0.077,0,0,a)
        for(const s of sides) cyl(iron,x+s*0.76,1.38+0.41*i+s*0.76*a,0.368,0.028,0.02,1,7,PI/2)
      }
    }
  }
  function hanging(x, y, z, width) {
    shape('festival-cloth', () => {
      const cloth = new T.PlaneGeometry(1, 1, 32, 8)
      const p = cloth.attributes.position
      for (let i = 0; i < p.count; i++) {
        const u = p.getX(i), v = p.getY(i)
        p.setXYZ(i, u, v - 0.21 * (1 - 2 * Math.abs(u)) * (0.5 - v), 0.065 * cos(7 * PI * u + v))
      }
      cloth.computeVertexNormals()
      return cloth
    }, dye, x, y, z, width, width * 1.57, 1)
    beam(brass, x - width * 0.63, y + width * 0.79, z, x + width * 0.63, y + width * 0.79, z, 0.067)
    ring(brass, x, y, z + 0.084, width * 0.29)
    for (const a of [0, PI / 2, PI / 4, -PI / 4])
      box(cream, x, y, z + 0.084, width * 0.067, width * 0.51, 0.032, 0, 0, a)
  }
  function wall(span, exit, rear = false) {
    const bays = royal ? 5 : 4
    const bay = span * 2 / bays
    const side = exit ? (span - 1.26) / 2 : span
    for (const s of exit ? sides : [0]) {
      const x = s * (span - side)
      box(masonry ? (royal ? ashlar : stone) : inn ? 0x695343 : 0xdcb98a, x, height / 2, -0.15, side * 2, height, 0.42)
      if (inn) {
        for(let i=0;i<6;i++) box(i%2?0x553320:0x674029,x,0.13+i*0.242,0.071,2*side,0.224,0.056)
      }
      if (cabin) {
        for (let i = 0; i < 13; i++)
          box(floorWood[i % floorWood.length], x, (i + 0.5) * height / 13, 0.067, side * 2, height / 13 - 0.012, 0.032)
      }
      for (const y of [0.2, 0.92, height - 0.17]) {
        box(frame, x, y, 0.088, side * 2, 0.25, 0.29)
        box(royal ? brass : oak, x, y + 0.11, 0.21, side * 2, 0.06, 0.088)
      }
    }
    for (let i = 0; i <= bays; i++) {
      const x = -span + i * bay
      if (exit && Math.abs(x) < 1.38) continue
      if (royal) {
        cyl(0xc9bdac, x, height / 2, 0.08, 0.27, height, 0.88, 16)
        for (const h of [0.21, 0.48, height - 0.49, height - 0.24]) {
          cyl(frame, x, h, 0.08, 0.42, 0.24, 0.9, 12)
          cyl(brass, x, h + 0.12, 0.08, 0.43, 0.045, 1, 16)
        }
      } else {
        box(walnut, x, height / 2, 0.12, 0.21, height, 0.26)
        for (const s of sides) if (x * s < span - 0.3)
          beam(walnut, x, height - 1.27, 0.11, x + 1.1 * s, height - 0.17, 0.11, 0.18)
        if (i && i < bays && !(rear && (council || (exhibits && Math.abs(x) < 3.75)))) lamp(x, 2.37, 0.41)
      }
    }
    for (let i = 0; i < bays; i++) {
      const x = -span + (i + 0.5) * bay
      if (exit && Math.abs(x) < 2.7) continue
      if (rear && (inn || council)) continue
      if (rear && room.venue && (x < 0 || fire && x > span / 2)) continue
      if (rear && royal && i === 2) continue
      if ((royal || manor) && i % 2) hanging(x, 3.64, 0.31, 1.8)
      else lightWindow(x)
    }
    if (exit) {
      box(frame, 0, height - 0.35, -0.13, 2.58, 0.7, 0.36)
      arch(0, 2.59, 0.208, 1.48, frame)
      for (const s of sides) lamp(s * 1.47, 2.22, 0.46)
    }
  }
  const fire = layout(room).find(o => o.type === 'stove')
  const gallery=Object.entries(room.gallery||{})
  const exhibits=gallery.length && !room.venue && !room.royal
  const back = batch(exhibits?'north-display':'north', () => wall(w, false, true), 0, -d)
  if(exhibits){
    const panels=batch('gallery-'+gallery.length,()=>{
      for(let i=0;i<gallery.length;i++){
        const x=(i-(gallery.length-1)/2)*1.76
        box(walnut,x,2.38,0.29,1.66,1.92,0.14)
        box(0x22343a,x,2.38,0.37,1.5,1.74,0.034)
        for(const s of sides) {
          box(honey,x,2.38+s*0.92,0.389,1.7,0.058,0.09)
          box(brass,x+s*0.785,2.38,0.389,0.034,1.84,0.062)
        }
      }
    })
    back.add(panels)
    import('./gallery3d.js').then(({fillGallery})=>fillGallery(root,back,gallery))
      .catch(error=>console.warn('Galerie',error))
  }
  const front = batch('door', () => wall(w, true), 0, d, PI)
  const left = batch('sides', () => wall(d, false), -w, 0, PI / 2)
  const right = batch('sides', () => wall(d, false), w, 0, -PI / 2)
  const lantern = new T.PointLight(0xff973d, 1, 9, 1.7)
  lantern.position.set(fire ? fire.x - room.x : 0, royal ? 4.65 : 3.2, fire ? fire.z + 1.67 : royal ? -2.35 : -0.75)
  root.add(lantern)
  root.updateRoom = (camera, t, low) => {
    const x = camera.x - room.x
    back.visible = camera.z > -d
    front.visible = camera.z < d
    left.visible = x > -w
    right.visible = x < w
    lantern.visible = !low
    lantern.intensity = (royal ? 13 : 9) + 0.58 * sin(t * 7) + 0.47 * cos(t * 11)
  }
  batch('floor', () => {
    box(dark, 0, -0.29, 0, 2 * w + 0.66, 0.47, 2 * d + 0.66)
    const rows = Math.ceil(2 * d / (masonry ? 1.08 : 0.47)), cols = masonry ? 13 : 4
    const colors = masonry ? marble : inn ? [0x553320,0x674029,0x553320,0x663925,0x674029,0x553320,0x92502a] : floorWood
    for (let i = 0; i < rows; i++) {
      const r = (2 * d) / rows, z = -d + (i + 0.5) * r
      for (let j = 0; j <= cols; j++) {
        const shift = (i % 3) / 3
        const a = Math.max(-w, -w + (j - shift) * 2 * w / cols)
        const b = Math.min(w, -w + (j + 1 - shift) * 2 * w / cols)
        if (b - a < 0.02) continue
        box(colors[(i * 3 + j * (inn ? 5 : 7)) % colors.length], (a + b) / 2, -0.031, z, b - a - 0.016, 0.113, r - 0.014)
        if (!masonry) for (const s of sides) cyl(iron, a + 0.096, 0.027, z + r * s * 0.28, 0.019, 0.005, 1, 6)
      }
    }
    box(frame, 0, 0.041, d - 0.11, 2.55, 0.092, 0.51)
    for (const s of sides) {
      box(brass, s * 1.26, 0.19, d, 0.18, 0.38, 0.3)
      lamp(s * 1.26, 0.71, d)
    }
  })
  function carpet(length) {
    box(dye, 0, 0.036, 0, 3.64, 0.016, length)
    for (const s of sides) {
      for (const u of [1.32, 1.67, 1.76]) box(brass, s * u, 0.048, 0, 0.036, 0.007, length)
      for (let z = 0.28 - length / 2; z < length / 2; z += 0.43)
        box(cream, s * 1.49, 0.049, z, 0.162, 0.008, 0.162, 0, PI / 4)
      for (let x = -1.7; x < 1.76; x += 0.11) box(cream, x, 0.036, s * length / 2, 0.04, 0.01, 0.17)
    }
    for (let j = 0; j < (royal ? 3 : 1); j++) {
      const z = royal ? (j - 1) * 3.6 : 0
      for (let i = 0; i < 8; i++) {
        const a = i * PI / 4
        oval(0xc08c4c, sin(a) * 0.68, 0.049, z + cos(a) * 0.68, 0.088, 0.007, 0.44, 0, a)
      }
      ring(brass, 0, 0.055, z, 0.39, PI / 2)
      box(cream, 0, 0.059, z, 0.3, 0.009, 0.3, 0, PI / 4)
    }
  }
  function throne() {
    for (let i = 0; i < 3; i++) {
      const a = 3.07 - i * 0.26, b = 1.75 - i * 0.19
      box(0xc0ad8e, 0, i * 0.16 + 0.09, 0, a, 0.17, b)
      box(brass, 0, i * 0.16 + 0.16, b / 2, a, 0.04, 0.035)
    }
    box(walnut, 0, 2.1, -0.5, 1.94, 3.48, 0.32)
    oval(wine, 0, 2.39, -0.29, 0.92, 1.6, 0.26)
    oval(wine, 0, 1.08, 0.05, 0.98, 0.26, 0.63)
    for (let i = -4; i <= 4; i++) {
      const h = 2.1 - Math.abs(i) * 0.2
      cyl(brass, i * 0.223, 3.23 + h / 2, -0.54, 0.106, h, 0.18, 8)
    }
    for (const s of sides) {
      for (const z of [-0.46, 0.43]) {
        cyl(brass, 0.95 * s, 0.96, z, 0.13, 1.14, 0.82)
        oval(brass, 0.95 * s, 1.63, z, 0.18, 0.2, 0.18)
      }
      cyl(brass, 0.95 * s, 2.64, -0.45, 0.095, 3.24, 1, 16)
      box(walnut, 0.95 * s, 1.49, 0, 0.29, 0.22, 1.2)
      for (let i = 0; i < 3; i++) candle(s * (1.11 + 0.16 * i), 0.5 - i * 0.16, 0.4, 0.51 + i * 0.31)
    }
    ring(brass, 0, 3.15, 0, 0.49)
    for (let i = 0; i < 8; i++) box(brass, 0, 3.15, 0, 0.049, 1.21, 0.048, 0, 0, i * PI / 8)
  }
  function bottle(x, y, z, color) {
    profile('shop-glass', color, x, y, z,
      [[0, 0], [0, 0.097], [0.07, 0.134], [0.24, 0.125], [0.3, 0.058], [0.42, 0.058], [0.42, 0.073], [0.46, 0.073]])
    cyl(cream, x, y + 0.16, z, 0.134, 0.09, 1, 16)
    cyl(honey, x, y + 0.48, z, 0.053, 0.079)
  }
  function plant(x, y, z, hue) {
    profile('pottery', 0x9d4731, x, y, z, [[0, 0.16], [0.28, 0.26], [0.43, 0.24], [0.45, 0.29], [0.54, 0.29]])
    cyl(dark, x, y + 0.49, z, 0.26, 0.04)
    for (let i = 0; i < 11; i++) {
      const a = i * 2.4
      const u = x + sin(a) * 0.24, v = z + cos(a) * 0.24, h = y + 0.96 + 0.23 * cos(i * 1.5)
      beam(0x496640, x, y + 0.46, z, u, h, v, 0.023)
      oval(i % 2 ? 0x385b31 : 0x82934b, u, h - 0.1, v, 0.105, 0.032, 0.218, -0.79, a)
      if (i % 2) oval(hue, u, h, v, 0.082, 0.14, 0.082)
    }
  }
  function counter() {
    for (const s of sides) {
      box(walnut, s * 1.88, 0.6, 0, 0.23, 1.13, 0.88)
      cyl(0x674029, s * 1.9, 0.61, 0.464, 0.128, 1.17, 0.87, 16)
      for (const h of [0.16, 1.02]) cyl(brass, s * 1.9, h, 0.464, 0.132, 0.056, 1, 16)
    }
    box(walnut, 0, 0.565, 0, 3.82, 1.05, 0.85)
    for (let i = -2; i <= 2; i++) {
      box(oak, i * 0.71, 0.58, 0.423, 0.65, 0.82, 0.08)
      box(i ? walnut : dye, i * 0.71, 0.58, 0.475, 0.54, 0.69, 0.042)
      box(brass, i * 0.71, 0.59, 0.503, 0.18, 0.18, 0.019, 0, 0, PI / 4)
    }
    box(brass, 0, 1.082, 0, 4.04, 0.061, 1.02)
    box(0x674029, 0, 1.159, 0, 4.1, 0.116, 1.06)
    box(dye, 0, 1.23, 0, 3.64, 0.027, 0.77)
    for (const s of sides) {
      if (!council) wares(kind, s * 0.98, 1.25, 0)
      candle(s * 1.77, 1.23, 0, 0.4)
    }
    if (council) {
      // The public copy, seal, quill and bound council minutes.
      box(cream, 0, 1.26, 0.03, 1.12, 0.018, 0.59, 0, -0.07)
      for (let i = 0; i < 6; i++)
        box(walnut, -0.12, 1.274, i * 0.057 - 0.16, 0.62 + 0.08 * sin(i), 0.003, 0.011, 0, -0.07)
      cyl(wine, 0.36, 1.28, 0.21, 0.083, 0.023)
      cyl(iron, 0.86, 1.35, -0.12, 0.114, 0.19, 0.7)
      beam(honey, 0.86, 1.42, -0.12, 1.15, 1.94, -0.12, 0.014)
      oval(cream, 1.08, 1.83, -0.12, 0.068, 0.22, 0.018, 0, 0, -0.53)
      for (let i = 0; i < 3; i++) {
        const y = 1.317 + 0.141 * i
        box([wine, peacock, walnut][i], -1.02, y, 0, 0.73, 0.14, 0.54, 0, 0.09 * i)
        box(cream, -1.02, y, 0.02, 0.68, 0.092, 0.53, 0, 0.09 * i)
      }
    }
    if (kind === 'jewels' || kind === 'herbs') {
      cyl(brass, -1.46, 1.7, -0.17, 0.035, 0.91)
      beam(brass, -1.96, 2.11, -0.17, -0.96, 2.21, -0.17, 0.04)
      for (const s of sides) {
        const x = -1.46 + s * 0.43, y = 1.76 + s * 0.048
        for (const edge of sides) beam(brass, x, y + 0.39, -0.17, x + 0.17 * edge, y, -0.17, 0.011)
        cyl(brass, x, y, -0.17, 0.07, 0.08, 2.5, 18)
      }
    }
  }
  function shelf() {
    box(walnut, 0, 1.34, -0.34, 1.97, 2.68, 0.08)
    for (const s of sides) box(oak, s * 0.93, 1.34, 0, 0.13, 2.69, 0.8)
    for (let row = 0; row <= 4; row++) {
      const y = 0.12 + row * 0.63
      box(oak, 0, y, 0, 2, 0.09, 0.82)
      box(honey, 0, y, 0.409, 2, 0.04, 0.026)
      if (row === 4) continue
      if (!room.venue || council) {
        for (let n = -4; n <= 4; n++) {
          const h = 0.41 + 0.081 * sin(row * 2 + n)
          box(bottleGlass[(n + row + 4) % 5], n * 0.18, y + h / 2 + 0.05, 0.04, 0.159, h, 0.47)
          box(brass, n * 0.18, y + 0.16, 0.28, 0.15, 0.023, 0.027)
        }
      } else if (kind === 'herbs') {
        for (let n = -2; n <= 2; n++) bottle(n * 0.344, y + 0.05, 0.06, bottleGlass[(n + row + 2) % 5])
      } else wares(kind, 0, y + 0.05, 0.04)
    }
  }
  function firebox() {
    const oven = kind === 'baker'
    box(stone, 0, 0.48, 0, 2.19, 0.96, 1.94)
    box(stone, 0, 1.62, -0.37, 2.14, 1.41, 1.16)
    box(0xbba998, 0, 3.24, -0.51, 1.38, 1.96, 0.79)
    if (oven) oval(0xcb8251, 0, 1.08, 0.04, 1.1, 1.57, 0.89)
    else box(iron, 0, 2.39, -0.16, 2.19, 0.24, 1.76)
    const z = oven ? 0.92 : 0.29
    oval(dark, 0, 1.27, z, 0.75, 0.76, 0.089)
    for (let i = 0; i < 11; i++) {
      const a = PI * i / 10
      box(i % 2 ? stone : 0xc89260, 0.81 * cos(a), 1.25 + 0.81 * sin(a), z, 0.24, 0.23, 0.19, 0, 0, a)
    }
    for (let i = -4; i <= 4; i++) {
      oval(i % 2 ? 0xff6e26 : 0xffb343, i * 0.127, 1.183, z + 0.104, 0.116, 0.29 + sin(i * 2) * 0.13, 0.081)
      oval(0x452a24, i * 0.125, 0.981, z + 0.137, 0.112, 0.084, 0.113)
    }
    if (kind === 'forge') {
      box(iron, 0.29, 1.11, 0.74, 0.71, 0.31, 0.46)
      box(iron, 0.29, 1.32, 0.74, 0.99, 0.16, 0.53)
      cyl(iron, -0.37, 1.29, 0.74, 0.2, 0.54, 0.096, 14, 0, 0, PI / 2)
    }
  }
  function table() {
    for (const s of sides) {
      for (const j of sides) cyl(walnut, 1.46 * s, 0.51, 0.76 * j, 0.104, 1, 1.4)
      box(oak, s * 1.46, 0.29, 0, 0.17, 0.17, 1.56)
      candle(s * 1.56, 1.05, 0, 0.49)
    }
    for (let i = -2; i <= 2; i++) box(0x674029, 0, 0.97, i * 0.343, 3.55, 0.144, 0.338)
    for (const s of sides) for (const j of sides) {
      const x = 0.81 * s, z = 0.8 * j
      cyl(oak, x, 0.54, z, 0.24, 0.12, 1, 16)
      for (const k of sides) cyl(walnut, x + k * 0.132, 0.26, z, 0.046, 0.52, 1, 10)
      box(walnut, x, 0.83, z + 0.201 * j, 0.46, 0.62, 0.08)
    }
    if (room.starTable) {
      box(brass,0,1.05,0,2.52,0.02,1.49)
      box(0x15344a,0,1.066,0,2.45,0.02,1.42)
      for (const r of [0.24,0.49]) ring(brass,0,1.084,0,r,PI/2)
      const stars = [[-1,-0.43],[-0.74,0.19],[-0.26,0.43],[0,0],[0.44,-0.21],[0.9,-0.34],[1.04,0.3]]
      for (const [i,[x,z]] of stars.entries()) {
        cyl(cream,x,1.11,z,i===3?0.087:0.045,0.033,0.8,8)
        if(i)beam(brass,x,1.1,z,stars[i-1][0],1.1,stars[i-1][1],0.014)
      }
    } else if (kind === 'wood') {
      for (let i = 0; i < 4; i++) box(honey, -0.4, 1.1 + i * 0.083, -0.38, 1.82, 0.08, 0.36, 0, 0.12 * i)
      for (const x of [-0.73, 0.35]) {
        box(iron, x, 1.14, 0.43, 0.43, 0.18, 0.16, 0, 0.23)
        beam(honey, x, 1.15, 0.43, x + 0.67, 1.13, -0.08, 0.086)
      }
    } else for (const s of sides) {
      cyl(cream, s * 0.74, 1.081, 0, 0.46, 0.081, 1.1, 24)
      wares('baker', 0.74 * s, 1.13, 0)
      if (kind === 'inn') bottle(0, 1.05, 0.46 * s, bottleGlass[s + 1])
    }
  }
  function bed() {
    for (const s of sides) {
      for (const z of [-1.34, 1.34]) {
        cyl(walnut, s * 0.82, 0.68, z, 0.08, 1.32, 0.72)
        oval(brass, s * 0.82, 1.35, z, 0.097, 0.128, 0.097)
      }
      box(oak, s * 0.81, 0.44, 0, 0.104, 0.32, 2.75)
    }
    box(walnut, 0, 0.81, -1.35, 1.64, 1.04, 0.1)
    box(cream, 0, 0.661, 0, 1.57, 0.38, 2.65)
    oval(cream, 0, 0.89, -0.92, 0.68, 0.168, 0.37)
    box(dye, 0, 0.82, 0.45, 1.66, 0.24, 1.95)
    box(honey, 0, 0.95, -0.41, 1.68, 0.042, 0.103)
  }
  // Wall-mounted tools stay above the walkable floor and move out of
  // sight together with the wall when the camera orbits behind it.
  function workshop() {
    const x = -w * 0.53, y = 2.48, z = 0.44
    box(walnut, x, y, z, 2.64, 2.14, 0.16)
    for (const s of sides) box(honey, x, y + s * 1.07, z, 2.81, 0.086, 0.29)
    if (kind === 'port') {
      ring(honey, x, y, z + 0.26, 0.81)
      cyl(brass, x, y, z + 0.31, 0.182, 0.19, 1, 16, PI / 2)
      for (let i = 0; i < 8; i++) {
        const a = i * PI / 4
        beam(oak, x, y, z + 0.26, x + sin(a) * 1.07, y + cos(a) * 1.07, z + 0.26, 0.065)
        oval(brass, x + sin(a), y + cos(a), z + 0.26, 0.076, 0.076, 0.076)
      }
    } else if (kind === 'fish') {
      for (let i = -4; i <= 4; i++) for (const s of sides)
        beam(cream, x + i * 0.226, y + 0.98, z + 0.14, x + i * 0.226 + s * 0.41, y - 0.9, z + 0.27, 0.019)
      for (const s of sides) wares(kind, x + s * 0.54, y - 0.25, z + 0.39)
    } else if (kind === 'wood' || kind === 'forge') {
      for (const s of sides) {
        beam(0xcfd4d9, x - 0.86 * s, y - 0.72, z + 0.22, x + 0.93 * s, y + 0.82, z + 0.22, 0.114)
        box(kind === 'wood' ? iron : brass, x - s * 0.58, y - 0.49, z + 0.22, 0.76, 0.12, 0.15, 0, 0, -s * 0.82)
      }
      if (kind === 'forge') {
        cyl(iron, x, y, z + 0.32, 0.52, 0.19, 0.88, 18, PI / 2)
        ring(brass, x, y, z + 0.43, 0.43)
      } else {
        ring(honey, x, y, z + 0.28, 0.4)
        cyl(honey, x, y, z + 0.31, 0.11, 0.09, 1, 16, PI / 2)
      }
    } else {
      for (let j = 0; j < 3; j++) {
        const h = 1.5 + j * 0.64
        box(oak, x, h, z + 0.25, 2.64, 0.082, 0.69)
        for (const s of sides) wares(kind, x + s * 0.56, h + 0.041, z + 0.29)
        if (kind === 'post') for (let i = -3; i <= 3; i++)
          box(oak, x + i * 0.39, h + 0.3, z + 0.26, 0.041, 0.64, 0.71)
      }
    }
  }
  function councilWall() {
    // Match the tower clock and the colour of the pennants over the square.
    arch(0, 2.26, 0.27, 1.83, walnut)
    arch(0, 2.26, 0.29, 1.54, brass)
    cyl(walnut, 0, 2.74, 0.34, 0.95, 0.16, 1, 40, PI / 2)
    cyl(dye, 0, 2.74, 0.45, 0.87, 0.09, 1, 40, PI / 2)
    ring(brass, 0, 2.74, 0.51, 0.83)
    for (let i = 0; i < 12; i++) {
      const a = i * PI / 6
      box(cream, 0.66 * sin(a), 2.74 + 0.66 * cos(a), 0.51, 0.051, i % 3 ? 0.12 : 0.21, 0.03, 0, 0, -a)
    }
    beam(brass, 0, 2.74, 0.55, -0.34, 3.03, 0.55, 0.052)
    beam(brass, 0, 2.74, 0.55, 0.53, 3.07, 0.55, 0.036)
    for (const s of sides) {
      hanging(s * 2.77, 2.47, 0.42, 1.42)
      beam(brass, 1.89 * s, 3.64, 0.42, 3.65 * s, 3.64, 0.42, 0.055)
      lamp(4 * s, 2.19, 0.47)
      box(oak, s * 2.77, 0.4, 0.12, 2, 0.74, 0.27)
    }
  }
  if (room.keepsake) batch('school-light',()=>{
    lamp(0,0,0)
    for(const s of sides) ring(s===1?peacock:brass,0,s*0.14,0.23,0.092)
  },-1.42,inn?8.86:d-0.64).position.y=2.2
  if (room.venue && kind === 'inn') {
    taproom(root, { ...tools, batch, ring, candle, bottle, firebox }, room)
    return root
  }
  if (royal) {
    batch('runner', () => carpet(2 * d - 0.36))
  } else if (council) {
    back.attach(batch('council-wall', councilWall, 0, -d))
  } else if (room.venue) {
    // All coordinates in workshop() are relative to the back wall.
    const display = batch('workshop', workshop, 0, -d)
    back.attach(display)
  }
  const furniture = {
    counter, shelf, stove: firebox, table, bed, throne,
    planter: () => plant(0, 0.04, 0, dye),
    rug: () => carpet(4.5),
  }
  for (const o of layout(room)) {
    if (!furniture[o.type]) continue
    const piece = batch(o.type==='table' && room.starTable?'inlay':o.type, furniture[o.type], o.x - room.x, o.z, -(o.turn || 0) * PI / 2)
    if (o.key) root.pieces.set(o.key, piece)
  }
  return root
}
