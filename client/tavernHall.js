import { hall, innFor } from './tavern.js'
import { populateInn } from './tavernPlayers.js'

// Immediately usable while the detailed room streams, and a fallback for
// missing WebGL assets. All interactions stay at their final coordinates.
export function taproom(root, tools, room) {
  const { batch, cyl, box, candle } = tools
  const { station, sign, bar, tables, pillars, seats, guests, boxes, dance } = innFor(room)
  const oak = 0x875035,
    walnut = 0x553320,
    brass = 0xe0ac55
  batch('tap-' + station, () => {
    cyl(walnut, sign * bar.x, 0.55, bar.z, bar.radius - 0.12, 1.1, 1, 44)
    cyl(oak, sign * bar.x, 1.12, bar.z, bar.radius, 0.12, 1, 44)
    for (const [x, z] of tables) {
      cyl(walnut, x * sign, 0.44, z, 0.22, 0.88)
      cyl(oak, x * sign, 0.89, z, 1.06, 0.14, 1, 24)
      candle(x * sign, 0.96, z, 0.22)
    }
    for (const [x, z] of pillars) cyl(walnut, x * sign, 2.4, z, 0.39, 4.8)
    for (const { x, z } of seats) {
      cyl(walnut, x, 0.27, z, 0.16, 0.54)
      cyl(0x862825, x, 0.54, z, 0.38, 0.12, 1, 16)
    }
    cyl(brass, dance[0] * sign, 0.05, dance[1], 1.03, 0.04, 1, 24)
    for (const [i, [l, r, n, s]] of boxes.entries()) {
      if (i === 1) continue
      const h = i === 2 ? 2.45 : 1.55
      box(i === 2 ? 0x797065 : walnut, (sign * (l + r)) / 2, h / 2, (n + s) / 2, r - l, h, s - n)
    }
  }).name = 'tap'
  batch('bandstand-' + station, () => {
    const [l, r, n, s] = boxes[1]
    box(oak, (sign * (l + r)) / 2, 0.2, (n + s) / 2, r - l, 0.4, s - n)
    for (const x of [l + 0.3, r - 0.3]) candle(sign * x, 0.4, s - 0.3, 0.38)
  }).name = 'bandstand'
  const roof = batch('roof', () => box(0x302022, 0, 5.14, 0, hall.w * 2, 0.28, hall.d * 2))
  roof.castShadow = false
  const update = root.updateRoom,
    play = populateInn(root, tools, room.venue, guests)
  root.updateRoom = (camera, t, low, beat) => {
    update(camera, t, low)
    roof.visible = camera.y < 4.42 && Math.abs(camera.x - root.position.x) < hall.w && Math.abs(camera.z) < hall.d
    play(t, beat)
  }
}
