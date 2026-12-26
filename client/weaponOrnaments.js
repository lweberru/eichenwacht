import * as T from './vendor/three.module.min.js'

// One flat-shaded fitting per graded prop. All dimensions below are in metres
// in the GLB frame, so the preview, icons and both hands share the same mesh.
const { sin, cos, PI } = Math
const metal = new T.MeshStandardMaterial({ vertexColors: true, metalness: 0.39, roughness: 0.32 })
const sides = [-1, 1]

export function weaponOrnaments(key, tier, finish, sweep) {
  const vertices = [],
    colors = []
  const gem = new T.Color(finish[0])
  const trim = new T.Color(finish[1]).multiplyScalar(0.78)
  const bronze = trim.clone().multiplyScalar(0.39)
  const silver = new T.Color(0xc3d1db)
  const steel = new T.Color(0x41506b)
  function face(a, b, c, tone) {
    vertices.push(...a, ...b, ...c)
    for (let i = 0; i < 3; i++)
      colors.push(Math.round(tone.r * 255), Math.round(tone.g * 255), Math.round(tone.b * 255))
  }

  // Closed, ridged lozenges. Two differently coloured bevels catch the light
  // as the player turns. The widest section can slide towards the root.
  function blade(start, end, width, depth, tone, edge, waist = 0.37) {
    const axis = new T.Vector3().subVectors(new T.Vector3(...end), new T.Vector3(...start))
    const center = axis
      .clone()
      .multiplyScalar(waist)
      .add(new T.Vector3(...start))
    axis.normalize()
    const u = new T.Vector3(-axis.y, axis.x, 0)
    if (u.lengthSq() < 0.001) u.set(1, 0, 0)
    u.normalize()
    const v = new T.Vector3().crossVectors(axis, u)
    const ring = [
      center.clone().addScaledVector(u, width),
      center.clone().addScaledVector(v, depth),
      center.clone().addScaledVector(u, -width),
      center.clone().addScaledVector(v, -depth),
    ]
    for (let i = 0; i < 4; i++) {
      const a = ring[i],
        b = ring[(i + 1) % 4]
      face(start, b, a, edge)
      face(end, a, b, i % 2 ? tone : edge)
    }
  }
  function band(x, y, z, r, h, tone = trim) {
    const point = (i, s) => [x + r * cos((i * PI) / 5), y + s * h, z + r * sin((i * PI) / 5)]
    for (let i = 0; i < 10; i++) {
      const a = point(i, -1),
        b = point(i, 1),
        c = point(i + 1, 1),
        d = point(i + 1, -1)
      face(a, b, c, tone)
      face(c, d, a, tone)
      face([x, y + h, z], c, b, bronze)
      face([x, y - h, z], a, d, bronze)
    }
  }
  // A pierced metal hoop, its diamond section polished on the outer face.
  function hoop(x, y, z, rx, ry, r, angle = 0) {
    const point = (i, j) => {
      const a = (i * PI) / 8,
        b = (j * PI) / 2
      const u = (rx + r * cos(b)) * cos(a),
        v = (ry + r * cos(b)) * sin(a)
      return [x + u * cos(angle) - v * sin(angle), y + u * sin(angle) + v * cos(angle), z + r * sin(b)]
    }
    for (let i = 0; i < 16; i++)
      for (let j = 0; j < 4; j++) {
        const a = point(i, j),
          b = point(i + 1, j),
          c = point(i + 1, j + 1),
          d = point(i, j + 1)
        const tone = j === 0 || j === 3 ? trim : bronze
        face(a, b, c, tone)
        face(a, c, d, tone)
      }
  }
  function stone(x, y, z, r) {
    blade([x, y - r, z], [x, y + r, z], r * 0.81, r * 0.67, trim, bronze, 0.5)
    for (const s of sides)
      blade(
        [x, y - r * 0.78, z + s * r * 0.49],
        [x, y + r * 0.78, z + s * r * 0.49],
        r * 0.57,
        r * 0.48,
        gem,
        gem,
        0.5,
      )
  }

  switch (key) {
    case 'sword-knight':
    case 'rapier': {
      const saber = key === 'rapier'
      const x = saber ? 0.054 : 0
      const y = saber ? 0.153 : 0.115
      band(x, -0.109, 0, 0.039, 0.013)
      stone(x, y, 0, saber ? 0.12 : 0.068)
      if (saber && tier >= 2) hoop(x + 0.013, 0.008, 0, 0.161, 0.14, 0.013, -0.36)
      if (!saber && tier >= 2) hoop(x, y, 0, 0.119, 0.064, 0.012)
      for (const s of sides) {
        // Stepped guard with a pierced outer return on the masterwork.
        const root = [x + s * 0.035, y, 0]
        const wing = [x + s * (saber ? 0.18 : 0.132), y + 0.048 + sweep * 0.65, 0]
        blade(root, wing, 0.032, 0.037, trim, bronze)
        if (tier >= 2)
          blade(
            [x + s * 0.026, y + 0.007, 0],
            [x + s * (saber ? 0.127 : 0.082), y + 0.169, 0],
            0.034,
            0.024,
            trim,
            gem,
          )
        if (tier >= 3) {
          const tip = [x + s * (saber ? 0.21 : 0.166), y + 0.173, 0]
          if (saber) hoop(x + s * 0.115, y + 0.051, 0, 0.046, 0.115, 0.011, -s * 1.1)
          blade(root, tip, 0.042, 0.026, steel, trim, 0.6)
          blade(wing, tip, 0.018, 0.021, trim, bronze)
        }
        if (tier >= 4) {
          blade([x + s * 0.07, y + 0.04, 0], [x + s * 0.066, y + 0.265, 0], 0.022, 0.016, silver, trim)
          stone(...wing, 0.038)
        }
        if (tier >= 5)
          blade([x + s * 0.04, y + 0.041, 0], [x + s * 0.146, y + 0.312, 0], 0.024, 0.018, gem, trim)
      }
      break
    }
    case 'battle-axe': {
      band(0, 0.548, 0, 0.049, 0.031)
      stone(0, 0.742, 0, 0.075)
      if (tier >= 2) {
        // Crown spear, then a smaller hooked counter-blade behind the haft.
        blade([0, 0.766, 0], [0, 0.968, 0], 0.051, 0.034, silver, trim)
        blade([0, 0.821, 0], [0.136, 0.895, 0], 0.031, 0.017, trim, bronze)
      }
      if (tier >= 3) {
        const back = [-0.155, 0.742 + sweep, 0]
        blade([-0.012, 0.742, 0], back, 0.073, 0.035, steel, trim)
        hoop(-0.109, 0.752, 0, 0.076, 0.134, 0.019)
        for (const s of sides) blade(back, [-0.113, 0.742 + s * 0.204, 0], 0.057, 0.023, silver, trim)
      }
      if (tier >= 4) {
        blade([0.002, 0.551, 0], [0.154, 0.483, 0], 0.037, 0.029, trim, bronze)
        blade([0, 0.544, 0], [-0.116, 0.434, 0], 0.038, 0.022, gem, trim)
        stone(-0.109, 0.742 + sweep * 0.73, 0, 0.045)
      }
      if (tier >= 5)
        for (const s of sides) blade([0, 0.818, 0], [s * 0.112, 0.997, 0], 0.029, 0.018, gem, trim)
      break
    }
    case 'bow-ranger':
    case 'crossbow': {
      const bow = key === 'bow-ranger'
      for (const s of sides) {
        // The wing roots sit on the outside of each limb. The bowstring and
        // the bolt groove remain on the inside, clear of the feather tips.
        const root = bow ? [0.082, s * 0.233, 0] : [s * 0.106, 0.564, 0.008]
        const wing = (span, rise) =>
          bow ? [root[0] + rise, root[1] + s * span, 0] : [root[0] + s * span, root[1] + rise, 0.008]
        stone(...root, 0.043)
        blade(root, wing(0.123, 0.024), 0.026, 0.021, trim, bronze)
        if (tier >= 2) blade(root, wing(0.144, 0.112), 0.035, 0.021, trim, gem)
        if (tier >= 3) {
          hoop(
            ...wing(0.089, 0.031),
            bow ? 0.041 : 0.102,
            bow ? 0.102 : 0.041,
            0.009,
            bow ? -s * 0.3 : s * 0.3,
          )
          blade(root, wing(0.232, 0.082), 0.034, 0.023, silver, trim, 0.55)
          blade(wing(0.124, 0.04), wing(0.174, -0.051), 0.022, 0.016, trim, bronze)
        }
        if (tier >= 4) {
          blade(root, wing(0.073, 0.173), 0.034, 0.023, trim, bronze)
          stone(...wing(0.11, 0.042), 0.039)
          blade(wing(0.101, 0.047), wing(0.208, 0.145), 0.024, 0.018, gem, trim)
        }
        if (tier >= 5) blade(root, wing(0.014, 0.151), 0.022, 0.019, silver, gem)
      }
      break
    }
    case 'war-mace':
    case 'staff-mage': {
      const staff = key === 'staff-mage'
      const x = staff ? -0.014 : 0
      band(x, 0.562, 0, staff ? 0.075 : 0.061, 0.021)
      if (staff && tier >= 2) hoop(x, 0.723, 0, 0.131, 0.147, 0.014)
      if (staff && tier >= 4) hoop(x, 0.723, 0, 0.169, 0.202, 0.009)
      const rays = staff ? 4 : 6
      for (let i = 0; i < rays; i++) {
        const a = (i * 2 * PI) / rays
        const point = (r, y) => [x + r * cos(a), y, r * sin(a)]
        if (staff) {
          // A crown of rising prongs leaves the original crystal visible.
          const elbow = point(0.133, 0.707)
          blade(point(0.021, 0.55), elbow, 0.033, 0.033, trim, bronze)
          if (tier >= 2) blade(elbow, point(0.078, 0.914), 0.035, 0.035, trim, gem)
          if (tier >= 3) blade(point(0.096, 0.654), point(0.219, 0.842), 0.034, 0.034, gem, trim)
          if (tier >= 4) {
            stone(...elbow, 0.046)
            blade(point(0.117, 0.746), point(0.021, 1.016), 0.026, 0.026, silver, trim)
          }
          if (tier >= 5) blade(elbow, point(0.229, 0.636), 0.027, 0.027, trim, gem)
        } else {
          blade(point(0.034, 0.563), point(0.123, 0.714), 0.038, 0.038, trim, bronze)
          if (tier >= 2) blade(point(0.06, 0.683), point(0.206, 0.696), 0.044, 0.044, silver, trim)
          if (tier >= 3) blade(point(0.041, 0.723), point(0.146, 0.855), 0.042, 0.042, trim, gem)
          if (tier >= 4) {
            blade(point(0.064, 0.61), point(0.173, 0.535), 0.027, 0.027, steel, trim)
            stone(...point(0.149, 0.686), 0.036)
          }
          if (tier >= 5) blade(point(0.048, 0.557), point(0.125, 0.461), 0.027, 0.027, trim, gem)
        }
      }
      break
    }
    case 'shield-knight': {
      stone(0, 0, 0.084, 0.098)
      hoop(0, 0, 0.052, 0.113, 0.113, 0.013)
      if (tier >= 3) hoop(0, 0, 0.031, 0.201, 0.243, 0.013)
      if (tier >= 4) hoop(0, 0, 0.031, 0.217, 0.259, 0.008)
      for (const s of sides) {
        blade([0, 0, 0.065], [s * 0.225, 0, 0.027], 0.047, 0.022, trim, bronze)
        if (tier >= 2) blade([0, s * 0.226, 0], [0, s * 0.447, 0], 0.092, 0.052, trim, gem)
        if (tier >= 3)
          for (const t of sides) {
            const root = [s * 0.161, t * 0.168, 0]
            blade(root, [s * 0.33, t * 0.287, 0], 0.07, 0.049, steel, trim)
            if (tier >= 4) {
              blade(root, [s * 0.175, t * 0.395, 0], 0.056, 0.04, trim, bronze)
              stone(s * 0.187, t * 0.202, 0.037, 0.048)
            }
          }
        if (tier >= 5) blade([s * 0.192, 0, 0], [s * 0.394, 0, 0], 0.079, 0.054, gem, trim)
      }
      break
    }
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(vertices, 3))
  geo.setAttribute('color', new T.Uint8BufferAttribute(colors, 3, true))
  geo.computeVertexNormals()
  const mesh = new T.Mesh(geo, metal)
  mesh.name = 'weaponOrnaments'
  return mesh
}
