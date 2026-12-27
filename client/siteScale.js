import { gradeSite, ground } from './relief.js'

// Use the existing plot as the unit for round buildings. Their eaves may
// overhang the wall. Keep the entrance, lamp and moving parts on the same axis.
export function fitLandmark(model, key, o) {
  let width = 1, depth = 1
  switch (key) {
    case 'barn':
      // The first row of grain starts 3.4 m in front of the centre.
      width = 1.16
      depth = 0.84
      break
    case 'palace':
      width = depth = 1.09
      break
    case 'windmill':
      width = depth = (o.r || 2.52) / 1.38
      break
    case 'orc-lodge':
      // The hide flap sits 4.05 model units from the centre.
      width = depth = (o.r || 2.38) / 4.05
      break
    case 'drow-house':
      width = depth = (o.r || 2.35) / 1.9
      break
    case 'watchtower':
      width = depth = (o.r || 2.35) / 1.93
      break
    case 'harbor-beacon':
      width = depth = 1.36
      break
    case 'south-beacon':
      width = depth = 1.17
      break
    case 'sunken-chapel':
      width = depth = 1.65
      model.scale.y *= 1.36
      break
    case 'rafters-house':
      width = depth = 1.43
      model.scale.y *= 1.11
      break
    case 'observatory':
      width = depth = 1.22
      break
    case 'rune-ruin':
      width = depth = 1.18
      model.scale.y *= 1.18
      break
    case 'eagle-gate':
    case 'frost-gate':
      // Match the depth of the abutments to the height of the arch.
      model.scale.y *= 1.5
      depth = 1.5
      break
    default:
      return
  }
  model.scale.x *= width
  model.scale.z *= depth
}

// Apply only after terrain and legacy resource IDs have been generated.
// Keep quest IDs intact. Interaction distances follow the radius of each wall.
export function fitSites(objects) {
  const foundations = []
  for (const o of objects) {
    if (o.type === 'barn' || o.type === 'farm') {
      Object.assign(o, { hx: 4.18, hz: 3.36, cover: 7 })
      foundations.push([o.x, o.z, o.hx + 1, o.hz + 1, ground(o.x, o.z)])
    } else if (o.type === 'ruin') {
      Object.assign(o, { hx: 2, hz: 0.71, cover: 4 })
    } else if (o.type === 'relic' && ['Sternwarte', 'Versunkene Kapelle', 'Haus der Flößer'].includes(o.title)) {
      o.r = o.title === 'Versunkene Kapelle' ? 2.45 : 2.1
      o.cover = 5
      foundations.push([o.x, o.z, o.r + 1, o.r + 1, ground(o.x, o.z)])
    } else if (o.type === 'drowHouse' || o.type === 'lodge') {
      foundations.push([o.x, o.z, o.r + 1, o.r + 1, ground(o.x, o.z)])
    }
  }
  for (const args of foundations) gradeSite(...args)
  for (const args of foundations) gradeSite(...args, 0.25)
}
