// Each itinerary begins and ends in the old map. Bare waypoints are bends.
// Halls list half extents, guards, then their landmark. Coordinates in metres.
const routes = {
  500: [
    [
      [-21, -18],
      [-21, -38, 7, 6, 'skeleton spider', 'cells'],
      [-21, -59, 10, 9, 'wraith skeleton', 'urns'],
      [8, -59, 8, 7, 'skeleton spider', 'cells'],
      [8, -40, 6, 6, 'slime'],
      [0, -40],
      [0, -17],
    ],
    [
      [8, -59],
      [34, -59, 9, 7, 'spider skeleton', 'urns'],
      [52, -59],
      [52, -37, 10, 9, 'wraith skeleton', 'cells'],
      [52, -17, 7, 6, 'mimic spider'],
      [22, -17],
    ],
    [
      [52, -17],
      [52, 6, 9, 8, 'skeleton slime', 'urns'],
      [22, 6],
    ],
  ],
  900: [
    [
      [-22, 10],
      [-52, 10, 8, 7, 'spider spider'],
      [-52, -16, 10, 9, 'skeleton cultist', 'cells'],
      [-52, -44, 8, 8, 'slime spider'],
      [-23, -44, 9, 8, 'cultist skeleton', 'nest'],
      [-23, -22],
    ],
    [
      [-23, -44],
      [-23, -64],
      [0, -64, 13, 10, 'dragon', 'hoard'],
      [30, -64, 9, 7, 'spider spider', 'nest'],
      [53, -64],
      [53, -40, 9, 9, 'cultist wraith', 'nest'],
      [53, -23],
      [24, -23],
    ],
    [
      [53, -40],
      [67, -40],
      [67, -5, 8, 9, 'mimic skeleton', 'hoard'],
      [42, -5, 6, 6, 'slime'],
      [42, 9],
      [22, 9],
    ],
  ],
  700: [
    [
      [-22, 5],
      [-44, 5, 7, 8, 'bat bat'],
      [-61, 5],
      [-61, -21, 8, 8, 'troll bat', 'frost'],
      [-61, -48, 9, 8, 'beetle golem', 'gears'],
      [-34, -48, 7, 7, 'bat wraith'],
      [-34, -19],
      [-22, -19],
    ],
    [
      [-34, -48],
      [0, -48, 11, 10, 'golem bat', 'gears'],
      [0, -19],
    ],
    [
      [0, -48],
      [0, -66],
      [29, -66, 8, 7, 'beetle bat', 'frost'],
      [56, -66],
      [56, -38, 10, 8, 'troll bat', 'frost'],
      [56, -10, 8, 7, 'drake'],
      [56, 5],
      [22, 5],
    ],
  ],
  1100: [
    [
      [-23, -4],
      [-48, -4, 9, 7, 'beetle golem', 'gears'],
      [-65, -4],
      [-65, -31, 8, 8, 'troll bat'],
      [-44, -31, 7, 6, 'wraith bat', 'cells'],
      [-44, -60, 11, 9, 'golem bat', 'gears'],
      [-4, -60, 9, 8, 'drake bat'],
      [-4, -23],
    ],
    [
      [-4, -60],
      [22, -60, 7, 6, 'golem beetle'],
      [22, -38, 8, 6, 'bat wraith', 'cells'],
      [53, -38, 11, 10, 'troll bat', 'gears'],
      [53, -14],
      [21, -14],
    ],
    [
      [53, -14],
      [53, 9, 9, 7, 'mimic drake', 'frost'],
      [14, 9],
    ],
  ],
  1300: [
    [
      [-22, -17],
      [-50, -17, 9, 9, 'drake bat', 'cells'],
      [-50, 7, 11, 9, 'troll beetle', 'frost'],
      [-68, 7],
      [-68, -46, 7, 9, 'bat bat'],
      [-40, -46, 9, 9, 'troll wraith', 'frost'],
      [-40, -63],
      [0, -63, 14, 11, 'golem drake', 'throne'],
      [0, -22],
    ],
    [
      [0, -63],
      [39, -63, 10, 9, 'golem bat', 'frost'],
      [39, -42, 7, 6, 'bat wraith'],
      [61, -42, 8, 8, 'beetle troll', 'cells'],
      [61, -21],
      [23, -21],
    ],
    [
      [61, -21],
      [61, 9, 9, 8, 'drake mimic', 'frost'],
      [14, 9],
    ],
  ],
  1500: [
    [
      [-19, 10],
      [-45, 10, 10, 7, 'toad spider', 'grove'],
      [-45, -12, 7, 7, 'slime beetle'],
      [-63, -12],
      [-63, -39, 8, 9, 'toad slime', 'grove'],
      [-40, -39, 7, 6, 'beetle spider'],
      [-40, -62, 9, 9, 'golem', 'geode'],
      [-2, -62, 12, 10, 'toad beetle', 'grove'],
      [-2, -18],
    ],
    [
      [-2, -62],
      [26, -62, 8, 7, 'slime spider'],
      [26, -41, 7, 6, 'beetle beetle', 'geode'],
      [54, -41, 10, 10, 'golem mimic', 'geode'],
      [54, -10, 8, 7, 'toad spider'],
      [20, -10],
    ],
  ],
  1700: [
    [
      [-19, -14],
      [-44, -14, 7, 8, 'beetle spider'],
      [-44, 8, 9, 8, 'slime toad', 'grove'],
      [-65, 8],
      [-65, -36, 8, 7, 'golem beetle', 'geode'],
      [-65, -59],
      [-34, -59, 11, 10, 'beetle beetle', 'geode'],
      [-34, -39, 6, 6, 'spider'],
      [0, -39, 7, 6, 'slime toad'],
      [0, -18],
    ],
    [
      [0, -39],
      [0, -63, 10, 9, 'golem beetle', 'geode'],
      [37, -63, 10, 9, 'spider toad', 'grove'],
      [58, -63],
      [58, -34, 11, 9, 'mimic golem', 'geode'],
      [58, 8, 8, 7, 'beetle slime'],
      [19, 8],
    ],
  ],
  1900: [
    [
      [-20, -11],
      [-52, -11, 11, 10, 'wraith cultist', 'orbit'],
      [-52, -41, 8, 8, 'bat wraith'],
      [-52, -63],
      [-16, -63, 9, 8, 'dreadKnight bat', 'spire'],
      [-16, -22],
    ],
    [
      [-52, -41],
      [-16, -41, 7, 6, 'wraith'],
      [16, -41, 7, 6, 'cultist bat'],
      [16, -22],
    ],
    [
      [16, -41],
      [16, -63, 9, 8, 'cultist wraith', 'orbit'],
      [54, -63, 10, 9, 'dreadKnight bat', 'spire'],
      [54, -41, 8, 7, 'wraith cultist'],
      [54, -11, 10, 9, 'bat wraith', 'orbit'],
      [19, -11],
    ],
    [
      [54, -11],
      [54, 10, 7, 7, 'mimic cultist'],
      [19, 10],
    ],
  ],
  2100: [
    [
      [-20, 10],
      [-56, 10, 10, 7, 'bat cultist', 'spire'],
      [-56, -18, 8, 8, 'dreadKnight wraith'],
      [-56, -46, 11, 10, 'wraith cultist', 'orbit'],
      [-25, -46, 8, 7, 'bat wraith'],
      [-25, -12],
      [-20, -12],
    ],
    [
      [-25, -46],
      [-25, -65],
      [0, -65, 12, 10, 'dreadKnight cultist', 'orbit'],
      [25, -65],
      [25, -46, 8, 7, 'wraith bat'],
      [25, -12],
      [20, -12],
    ],
    [
      [25, -46],
      [56, -46, 11, 10, 'cultist wraith', 'spire'],
      [56, -18, 8, 8, 'dreadKnight bat'],
      [56, 10, 10, 7, 'mimic cultist', 'orbit'],
      [20, 10],
    ],
    [
      [0, -65],
      [0, -40, 7, 6, 'wraith bat'],
      [0, -18],
    ],
  ],
}

export const dungeonSize = 160
const terraces = {
  500: [1, -3, -1],
  900: [-2, -5, -2],
  700: [2, -2, 1],
  1100: [-2, 1, -3],
  1300: [2, 5, 8],
  1500: [-2, -5, -7],
  1700: [1, -3, 0],
  1900: [2, 6, 3],
  2100: [3, 6, 10],
}
// Landings and linear ramps break on integer tile edges, shared by terrain,
// movement, camera rays, combat, and the vertex positions of the stonework.
export function undergroundHeight(x, z) {
  const centre = Math.round((x - 500) / 200) * 200 + 500
  const h = terraces[centre]
  if (!h || Math.abs(x - centre) >= dungeonSize / 2 || z >= 0 || z <= -dungeonSize / 2) return 0
  const ramp = (start) => Math.max(0, Math.min(1, (-z - start) / 12))
  return h[0] * ramp(1) + (h[1] - h[0]) * ramp(26) + (h[2] - h[1]) * ramp(48)
}

export function extend(d) {
  d.originalPacks = d.packs.length
  d.wings = []
  d.obstacles = []
  for (const route of routes[d.x]) {
    let last
    for (const node of route) {
      const [x, z, w, h, guards, landmark] = node
      if (last) {
        const [u, v] = last
        const half = d.theme === 'astral' || (x === u && d.theme !== 'mine') ? 2 : 3
        d.rooms.push([(x + u) / 2, (z + v) / 2, Math.abs(x - u) / 2 + half, Math.abs(z - v) / 2 + half])
      }
      last = node
      if (!w) continue
      d.rooms.push([x, z, w, h])
      d.wings.push({ x, z, w, h, landmark })
      const back = z - h + 1.5
      if (landmark === 'throne') d.obstacles.push([x, back, 1.8])
      for (const sign of [-1, 1]) {
        const u = x + sign * (w - 1.42)
        d.obstacles.push([u, back, landmark === 'hoard' || landmark === 'nest' ? 1.25 : 0.76])
      }
      guards
        .split(' ')
        .forEach((type, i) => d.packs.push([type, x + (guards.includes(' ') ? (i ? 3 : -3) : 0), z + 1]))
    }
  }
  // Keep the permanent seal index and object ID. Already opened doors stay open.
  const key = d.wings.reduce((a, b) => (a.w * a.h >= b.w * b.h ? a : b))
  const seal = d.seals.at(-1)
  seal[0] = key.x
  seal[1] = key.z - 3
  d.treasure = [d.wings[0], d.wings.at(-1)].map((r) => [r.x + r.w - 3, r.z - 3])
}
