// The harbours have the same entrances and footprints as their inland
// counterparts. All trim is baked into the existing detail mesh per lot.
const lime = 0xffe6bd, clay = 0xb24726, blue = 0x126578, gold = 0xe9a94f
const pine = 0x482719, cut = 0x97552e, red = 0x923228

function arch({ box, beam }, x, foot, z, r, h, tile) {
  const centre = foot + h
  // Extend the arc below the spring line to form the horseshoe.
  const limit = 1.94
  const post = r * Math.sin(limit)
  const rise = h + r * Math.cos(limit)
  for (const s of [-1, 1]) {
    const u = x + s * post
    box(lime, u, foot + rise / 2, z, .16, rise, .21)
    box(tile, u, foot + rise, z, .29, .16, .29)
    box(tile, u, foot, z, .25, .21, .26)
    for (let i = 0; i < 7; i++) {
      const a = i * limit / 7, b = (i + 1) * limit / 7
      beam(i % 2 ? lime : clay, x + s * r * Math.sin(a), centre + r * Math.cos(a), z,
        x + s * r * Math.sin(b), centre + r * Math.cos(b), z, .21)
    }
  }
}

function frieze({ box }, x, y, z, w, tile) {
  box(lime, x, y, z, w, .4, .36)
  for (let i = -4; i <= 4; i++)
    box(i % 2 ? tile : gold, x + i * w / 10, y, z + Math.sign(z) * .185, .19, .19, .05, 0, 0, Math.PI / 4)
}

export function cape(draw, key, v) {
  const { box } = draw
  const tile = v === 5 ? 0x205486 : blue
  if (key === 'woodshop') {
    frieze(draw, -.32, 3.65, 2.34, 4.86, tile)
    arch(draw, .56, .19, 2.57, .87, 2.58, tile)
  } else if (key === 'house-small') {
    arch(draw, 0, .13, 2.24, .96, 2.58, tile)
    for (const s of [-1, 1]) {
      box(tile, s * 2.05, 2.47, 2.23, .36, 1.4, .14)
      for (let i = 0; i < 5; i++) box(blue, s * 2.05, 2.03 + i * .2, 2.32, .35, .065, .085)
      box(clay, s * 1.57, 1.7, 2.16, 1.15, .16, .44)
    }
    if (v === 5) frieze(draw, 0, 3.83, 2.49, 5.56, tile)
  } else {
    for (const side of [-1, 1]) {
      const z = side * 3.54
      const y = v === 5 ? 7.25 : 4.16
      frieze(draw, 0, y, z, 5.12, tile)
      box(lime, 0, y, 3.24 * side, 5.12, .22, .76)
      for (const s of [-1, 1]) {
        arch(draw, s * 1.04, y + .14, z, .93, 1.63, tile)
        box(tile, s * 2.36, 12.4 - y, 3.31 * side, .39, 1.45, .16)
      }
    }
    arch(draw, 1, .14, 2.85, 1.04, 2.69, tile)
  }
}

function buckler({ cyl, box }, x, y, z, r, paint) {
  const out = Math.sign(z)
  const disc = (colour, d, radius) => cyl(colour, x, y, z + out * d, radius * r, .088, 1, 12, Math.PI / 2)
  disc(gold, 0, 1)
  disc(paint, .05, .86)
  for (const sign of [-1, 1]) box(gold, x, y, z + out * .1, r * 1.69, .052, .043, 0, 0, sign * .78)
  disc(pine, .13, .32)
  disc(gold, .19, .19)
}

function crest({ beam, box }, x, y, z, s) {
  beam(pine, x, y, z, x + s * .55, y + .69, z, .23)
  beam(cut, x + s * .54, y + .64, z, x + s * 1.06, y + .54, z, .26)
  beam(pine, x + s * .56, y + .68, z, x + s * .31, y + 1.03, z, .13)
  box(gold, x + s * .6, y + .68, z, .088, .088, .29, 0, 0, .78)
}

export function north(draw, key, v) {
  const { box, beam } = draw
  const paint = v === 4 ? blue : red
  if (key === 'house-tall') {
    for (const side of [-1, 1]) {
      const z = side * 3.51
      for (const s of [-1, 1]) {
        beam(cut, s * 2.97, 10.04, z, 0, 12.61, z, .29)
        beam(gold, s * 2.72, 10, z, 0, 12.35, z, .067)
        crest(draw, 0, 12.6, z, s)
      }
      const y = v === 3 ? 4.12 : 7.06
      box(pine, 0, y, v === 3 ? z * .88 : z * .94, 5.71, .48, .37)
      for (let i = -1; i <= 1; i++) buckler(draw, i * 1.58, y, v === 3 ? z * .94 : z, .42, i % 2 ? paint : cut)
    }
  } else {
    const home = key === 'house-small'
    const x = home ? 0 : .56, z = home ? 2.99 : 3.22
    const y = home ? 4.48 : 4.29
    for (const s of [-1, 1]) {
      box(pine, x + s * .66, y - .58, z - .84, 1.81, .19, 1.94, 0, 0, -s * .72)
      beam(cut, x + s * 1.36, y - 1.18, z, x, y, z, .21)
      crest(draw, x, y, z, s)
      beam(pine, x + s * 1.18, y - 1.69, z - .88, x + s * 1.18, y - .97, z, .14)
    }
    buckler(draw, x, y - .64, z + .08, .39, paint)
    if (home) for (const s of [-1, 1]) {
      box(pine, s * 2.11, 2.41, 2.23, .32, 1.51, .18)
      buckler(draw, s * 2.11, 2.81, 2.38, .36, paint)
    }
  }
}
