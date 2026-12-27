import * as T from './vendor/three.module.min.js'
import { settlements, ports } from './provinces.js'
import { altitude } from './relief.js'
import { streetPet } from './streetPets.js'

// Short circuits on the actual paving, in metres relative to each market.
// Narrow lanes use both sides. The return curve avoids an abrupt about-face.
const paths = [
  [ // Lichtfurt
    [-1, 1, -2.35, -8, -2.1, -11, -1.65, -8, -0.5, 0],
    [-1, 3, 0, 8, 0, 12, -5, 12.3, -9, 12.1, -5, 12.8, 0.55, 12, 0.55, 8, 0, 4],
    [28, -9.1, 33, -9.3, 40, -9.2, 42, -8.95, 38, -8.7, 30, -8.7],
  ],
  [ // Frostwacht
    [-11, -0.3, -5, 0, 0, 1, -5, 1, -11, 0.6, -13, 0],
    [0, 3, 0.5, 7, 2, 8.6, 7, 8.6, 10, 9, 6, 9.5, 0, 9, -0.4, 6],
    [30, 7, 31.3, 9, 30.5, 16, 30, 17, 30.1, 12],
  ],
  [ // Dornhafen
    [-0.5, 0, 0, 6, 4, 7.3, 8, 7.5, 3, 6.2, 0.6, 5, 0, -1],
    [10, 0, 10.2, -8, 11, -11, 11.2, -7, 10.5, 1],
    [-13, 18, -5, 18.5, 1, 18, -5, 19.5, -11, 18.8],
  ],
  [ // Goldhain, including a lap around the royal fountain
    [-1, 0, -5, -0.5, -9, 0, -6, 0.45, -2, 0.5],
    [-0.45, 3, -0.4, 13, 0, 16, 0.5, 13, 0.4, 4, 0, 1],
    [-18, -2, -15, 1, -15, 4, -18, 7, -21, 4, -21, 1],
    [-18, 9, -17.7, 12, -14, 16, -12, 18, -16, 15, -18.5, 12],
  ],
  [ // Falkenfels
    [-0.5, 0, -0.5, -6, 0, -8, 0.5, -6, 0.4, -1, 0, 1],
    [-12, -2, -5, -4.4, -3, -4, -8, -2.7, -13, -2],
    [-44, -4, -39, -5.5, -34, -6, -38, -4.8, -43, -3.4],
  ],
  [ // Weidenbrück
    [0, 0, -1.3, -7, -1, -10, -0.5, -8, 0.4, -1],
    [-1, 2, -3.5, 9, -3, 15, -3.4, 17, -4.4, 9, -2, 3],
    [2, 8, 6, 7.5, 13, 7.7, 14, 8, 10, 8.5, 4, 8.3],
  ],
  [ // Hochquell
    [0, 0, 6, -1.5, 9, -5, 10, -5, 7, -0.5, 1, 0.4],
    [0, 2, 3, 8, 9, 7.7, 10, 7, 4, 7.5, 1, 2],
    [-15, 10, -9, 11.6, -6, 14, -10, 12.4, -15, 10.8],
  ],
]
const docks = [
  [-12.7, -1.5, -11.4, -6, -10, -8.7, -10.6, -6, -12, -1.5],
  [0, -8, 0.4, -4, 0, 0, -3, 4, -2, 2, -0.5, -1, -0.4, -6],
]
const north = [
  [-11, 0, -7, -2, -4, -3, -6, -1.6, -10, 0.1],
  [-7, 5, -2, 6.4, 2, 5, 4, 4, 0, 7, -5, 6],
]

export const circuits = [...settlements, ...ports.slice(1)].flatMap((town, i) =>
  (paths[i] || (town.dock === 3 ? north : docks)).map((path, j) => {
    const points = []
    for (let k = 0; k < path.length; k += 2)
      points.push(new T.Vector3(town.x + path[k], 0, town.z + path[k + 1]))
    // Round the corners to make room for a turn at the ends of the lane.
    const corners = points.flatMap((p, index) => {
      const q = points[(index + 1) % points.length]
      return [p.clone().lerp(q, 0.2), p.clone().lerp(q, 0.8)]
    })
    const curve = new T.CatmullRomCurve3(corners, true)
    curve.arcLengthDivisions = 512
    const cat = j === 0 || j === 3 || (j === 2 && i % 2 === 0)
    return {
      town, curve, kind: cat ? 'cat' : 'dog', variant: (i + j) % 4,
      speed: (cat ? 0.78 : 1.04) + ((7 * i + j) % 5) * 0.054,
      pause: 1.4 + (i + j) % 3, offset: 3.7 * i + j * 2.8,
    }
  })
)

// Integrate a short acceleration and braking ramp analytically. A return to
// town or a missed frame never requires simulating the intervening steps.
const rear = new T.Vector3()
export function streetPose(route, time, point, tangent) {
  const { curve, speed, pause, offset } = route
  const length = curve.getLength()
  const ramp = 0.45, end = length / speed + ramp
  const t = (time + offset) % (end + pause)
  const edge = Math.max(0, Math.min(t, end - t))
  const walk = Math.min(1, edge / ramp)
  const distance = edge < ramp
    ? (t < ramp ? 0 : length) + (t < ramp ? 1 : -1) * speed * edge ** 2 / (2 * ramp)
    : (t - ramp / 2) * speed
  const progress = distance / length
  curve.getPointAt(progress, point)
  // Average the heading over a body length on very tight bends.
  const reach = 0.36 / length
  curve.getPointAt((progress + reach) % 1, tangent)
  tangent.sub(curve.getPointAt((progress + 1 - reach) % 1, rear))
  point.y = altitude(point) + 0.041
  return { distance, walk, yaw: Math.atan2(tangent.x, tangent.z) }
}

export function streetLife(scene) {
  const point = new T.Vector3(), tangent = new T.Vector3()
  const pets = new Map()
  return (p, t, contact, placement) => {
    for (const pet of pets.values()) pet.visible = false
    if (!p) return
    for (const route of circuits) {
      if (Math.abs(route.town.x - p.x) > 85 || Math.abs(route.town.z - p.z) > 85) continue
      const pose = streetPose(route, t, point, tangent)
      if ((point.x - p.x) ** 2 + (point.z - p.z) ** 2 > 38 ** 2) continue
      let pet = pets.get(route)
      if (!pet) {
        pet = streetPet(route.kind, route.variant)
        pets.set(route, pet)
        scene.add(pet)
      }
      pet.visible = true
      pet.position.copy(point)
      pet.rotation.y = pose.yaw
      pet.animate(t, pose.distance, pose.walk)
      if (contact.count < contact.instanceMatrix.count) {
        const size = pet.scale.y
        placement.makeScale(size * 1.24, 1, size * 1.24).setPosition(point.x, point.y + 0.016, point.z)
        contact.setMatrixAt(contact.count++, placement)
      }
    }
  }
}
