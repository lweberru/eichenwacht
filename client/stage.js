// The order of the four instrumentalists stays fixed. Their character, name,
// interaction target and position belong to the inn, the instruments to the song.
const standing = ['lute', 'drum', 'flute', 'fiddle', 'tambourine']
const groups = {
  hearth: standing,
  bluegrass: ['acoustic', 'kit', 'upright', 'banjo', 'mic'],
  stride: ['piano', 'kit', 'clarinet', 'upright', 'mic'],
  pop: ['piano', 'kit', 'bass', 'fiddle', 'mic'],
  unplugged: ['acoustic', 'kit', 'bass', 'piano', 'mic'],
  rock: ['electric', 'kit', 'bass', 'lead', 'mic'],
  waltz: ['keys', 'kit', 'sax', 'upright', 'mic'],
  dream: ['keys', 'kit', 'bass', 'electric', 'mic'],
  shore: ['electric', 'kit', 'bass', 'fiddle', 'mic'],
  country: ['acoustic', 'kit', 'upright', 'fiddle', 'mic'],
  brass: ['piano', 'kit', 'trumpet', 'upright', 'mic'],
  blues: ['electric', 'kit', 'trumpet', 'upright', 'mic'],
  ballad: ['piano', 'kit', 'bass', 'lead', 'mic'],
  pulse: ['keys', 'kit', 'bass', 'flute', 'mic'],
  twang: ['electric', 'kit', 'upright', 'piano', 'mic'],
  trail: ['acoustic', 'kit', 'bass', 'fiddle', 'mic'],
}
const programmes = [
  'hearth',
  'bluegrass',
  'stride',
  'pop',
  'hearth',
  'rock',
  'waltz',
  'dream',
  'shore',
  'country',
  'hearth',
  'brass',
  'hearth',
  'unplugged',
  'twang',
  'waltz',
  'hearth',
  'trail',
  'blues',
  'shore',
  'country',
  'stride',
  'pulse',
  'rock',
  'hearth',
  'dream',
  'twang',
  'ballad',
]
export function stageInstrument(song, role) {
  return groups[programmes[Number(song) - 1]]?.[standing.indexOf(role)] ?? role
}
const dark = 0x291e24,
  wood = 0x984728,
  honey = 0xebad55,
  ivory = 0xffe6b5,
  gold = 0xf5bd51,
  steel = 0x9ca5af
const wine = 0x8e1c24
export const fretted = new Set(['electric', 'lead', 'bass', 'acoustic', 'banjo'])
export function stageModel(kind, { box, beam, oval, ring, cyl }) {
  if (fretted.has(kind)) {
    const banjo = kind === 'banjo',
      acoustic = kind === 'acoustic',
      bass = kind === 'bass'
    const finish = { electric: wine, lead: 0x136076, bass: 0x473236, banjo: ivory, acoustic: honey }[kind]
    const end = bass ? 0.66 : 0.55
    if (banjo) {
      cyl(wood, -0.18, 0, 0, 0.191, 0.102, 1, 24, Math.PI / 2)
      cyl(ivory, -0.18, 0, 0.054, 0.179, 0.01, 1, 24, Math.PI / 2)
      ring(gold, -0.18, 0, 0.062, 0.18)
      for (let k = 0; k < 12; k++)
        box(
          steel,
          -0.18 + 0.184 * Math.cos((k * Math.PI) / 6),
          0.184 * Math.sin((k * Math.PI) / 6),
          0.03,
          0.019,
          0.019,
          0.089,
        )
    } else {
      for (const [x, y, w, h] of [
        [-0.27, 0, 0.197, 0.217],
        [-0.117, 0.012, 0.17, 0.141],
        [0.006, 0.036, 0.14, 0.149],
      ]) {
        oval(dark, x, y, 0, w, h, 0.067)
        oval(acoustic ? wood : gold, x, y, 0.019, w * 0.98, h * 0.98, 0.055)
        oval(finish, x, y, 0.038, w * 0.96, h * 0.96, 0.047)
      }
      if (acoustic) {
        oval(dark, -0.132, 0, 0.086, 0.066, 0.066, 0.006)
        ring(wood, -0.132, 0, 0.089, 0.073)
      } else {
        oval(finish, 0.063, 0.12, 0.028, 0.151, 0.057, 0.044, 0, 0, 0.41)
        oval(ivory, -0.114, -0.05, 0.082, 0.141, 0.063, 0.007, 0, 0, 0.16)
        for (const x of [-0.186, -0.058]) {
          box(steel, x, 0, 0.087, 0.043, 0.115, 0.014)
          box(dark, x, 0, 0.096, 0.03, 0.099, 0.009)
        }
        for (const x of [-0.31, -0.23, -0.15]) cyl(gold, x, -0.116, 0.091, 0.017, 0.024, 1, 8, Math.PI / 2)
      }
    }
    const z = banjo ? 0.069 : 0.102
    box(honey, end * 0.5, 0, z - 0.045, end, 0.076, 0.064)
    box(dark, end * 0.5, 0, z - 0.011, end, 0.073, 0.018)
    box(wood, end + 0.076, 0.012, z - 0.028, 0.156, 0.085, 0.044, 0, 0, 0.13)
    for (let i = 1; i <= 12; i++) box(steel, end * (i / 13) ** 1.39, 0, z, 0.006, 0.071, 0.003)
    box(wood, -0.266, 0, z, 0.027, 0.123, 0.028)
    const n = bass ? 4 : banjo ? 5 : 6
    for (let j = 0; j < n; j++) {
      const y = (j - (n - 1) / 2) * 0.011
      beam(ivory, -0.268, y * 1.35, z + 0.014, end + 0.06, y, z + 0.004, bass ? 0.003 : 0.002)
      cyl(steel, end + 0.024 + 0.046 * Math.floor(j / 2), j % 2 ? 0.056 : -0.043, z - 0.025, 0.012, 0.034)
    }
  } else if (kind === 'kit') {
    // Folded iron legs and an actual bass drum facing the audience.
    cyl(wine, 0, 0.3, 0.15, 0.288, 0.345, 1, 22, Math.PI / 2)
    for (const z of [-0.022, 0.32]) {
      cyl(ivory, 0, 0.3, z, 0.289, 0.015, 1, 22, Math.PI / 2)
      ring(gold, 0, 0.3, z + 0.008, 0.291)
    }
    cyl(dark, 0, 0.3, 0.34, 0.154, 0.014, 1, 22, Math.PI / 2)
    box(gold, 0, 0.3, 0.35, 0.144, 0.144, 0.012, 0, 0, Math.PI / 4)
    for (const s of [-1, 1]) {
      const x = s * 0.252
      cyl(wine, x, 0.673, 0, 0.185, 0.217, 1, 14)
      for (const anchor of [-1, 0, 1]) {
        const post = x + anchor * 0.134
        beam(
          steel,
          post,
          0.577,
          0.176 - Math.abs(anchor) * 0.05,
          post,
          0.773,
          0.176 - Math.abs(anchor) * 0.05,
          0.009,
        )
        box(gold, post, 0.668, 0.18 - Math.abs(anchor) * 0.05, 0.023, 0.04, 0.019)
      }
      beam(dark, s * 0.26, 0.194, 0.13, s * 0.38, 0.01, 0.217, 0.015)
      beam(steel, s * 0.434, 0.28, 0.141, s * 0.511, 0.02, 0.278, 0.011)
      beam(steel, s * 0.434, 0.28, 0.141, s * 0.365, 0.02, 0.309, 0.011)
      cyl(ivory, x, 0.788, 0, 0.177, 0.019, 1, 14)
      for (const y of [0.57, 0.78]) cyl(steel, x, y, 0, 0.19, 0.021, 1, 14)
      for (const d of [-1, 1]) beam(steel, x, 0.64, 0, x + 0.12 * d, 0.017, 0.095 * d, 0.016)
      const h = s > 0 ? 1.003 : 0.916
      beam(steel, s * 0.434, 0, 0.141, s * 0.434, h + 0.051, 0.141, 0.012)
      cyl(gold, s * 0.434, h, 0.141, 0.175, 0.038, 0.29, 18, 0, 0, s * 0.14)
      cyl(dark, s * 0.434, h + 0.033, 0.141, 0.026, 0.02)
    }
  } else if (kind === 'stick') {
    beam(honey, 0, 0, 0, 0, 0, 0.305, 0.011)
    oval(ivory, 0, 0, 0.303, 0.015, 0.015, 0.023)
  } else if (kind === 'piano' || kind === 'keys') {
    const grand = kind === 'piano'
    for (const s of [-1, 1]) {
      beam(dark, 0.38 * s, 0.025, 0.02, (grand ? 0.38 : -0.34) * s, 0.782, 0, 0.033)
      box(gold, 0.38 * s, 0.041, 0.02, 0.081, 0.072, 0.088)
    }
    box(grand ? wood : dark, 0, 0.781, 0.04, 1.05, 0.11, 0.345)
    if (grand) {
      box(wood, 0, 0.885, 0.136, 1.05, 0.34, 0.192)
      box(honey, 0, 1.061, 0.132, 1.09, 0.027, 0.211)
      for (const x of [-0.455, 0.455]) box(gold, x, 0.912, 0.24, 0.029, 0.215, 0.015)
      box(dark, 0, 0.92, 0.238, 0.731, 0.148, 0.014)
      box(gold, 0, 0.92, 0.25, 0.082, 0.082, 0.016, 0, 0, Math.PI / 4)
    }
    for (let j = 0; j < 25; j++) {
      const x = (j - 12) * 0.038
      box(ivory, x, 0.848, -0.053, 0.035, 0.025, 0.174)
      if (j < 24 && ![2, 6].includes(j % 7)) box(dark, x + 0.019, 0.874, -0.012, 0.02, 0.034, 0.094)
    }
    if (!grand)
      for (let i = 0; i < 8; i++) box(i % 2 ? steel : gold, -0.39 + 0.103 * i, 0.84, 0.105, 0.05, 0.024, 0.044)
  } else if (kind === 'upright') {
    beam(steel, 0, 0, 0, 0, 0.27, 0, 0.015)
    for (const [y, r] of [
      [0.477, 0.28],
      [0.734, 0.185],
      [0.91, 0.222],
    ]) {
      oval(dark, 0, y, 0, r, r, 0.126)
      oval(wood, 0, y, 0.025, r * 0.953, r * 0.96, 0.12)
    }
    box(dark, 0, 1.223, 0.118, 0.089, 0.906, 0.049)
    oval(honey, 0, 1.69, 0.105, 0.064, 0.083, 0.05)
    box(honey, 0, 0.556, 0.157, 0.168, 0.034, 0.043)
    for (const s of [-1, 1]) {
      beam(dark, s * 0.123, 0.548, 0.169, s * 0.085, 0.786, 0.169, 0.01)
      for (const d of [1, 2]) beam(ivory, s * 0.019 * d, 0.298, 0.16, s * 0.014 * d, 1.674, 0.157, 0.003)
    }
  } else if (kind === 'mic') {
    cyl(dark, 0, -0.165, 0, 0.027, 0.264)
    for (const h of [-0.25, -0.071]) cyl(gold, 0, h, 0, 0.031, 0.023)
    oval(steel, 0, 0, 0, 0.058, 0.081, 0.056)
    for (let i = -2; i <= 2; i++) cyl(dark, 0, i * 0.022, 0, 0.059 - 0.003 * i * i, 0.008)
    cyl(gold, 0, 0, 0, 0.061, 0.009)
  } else if (kind === 'trumpet') {
    for (const x of [-0.051, 0, 0.051]) {
      cyl(gold, x, -0.041, 0.232, 0.021, 0.206)
      cyl(ivory, x, 0.067, 0.232, 0.023, 0.013)
    }
    beam(gold, 0, 0, 0, 0, 0, 0.394, 0.021)
    beam(gold, 0, -0.12, 0.098, 0, -0.12, 0.37, 0.025)
    beam(gold, 0, -0.12, 0.098, 0, 0, 0.098, 0.021)
    cyl(gold, 0, 0, 0.426, 0.032, 0.136, 3.8, 18, Math.PI / 2)
    cyl(wood, 0, 0, 0.494, 0.106, 0.005, 1, 18, Math.PI / 2)
    ring(gold, 0, 0, 0.5, 0.122)
  } else if (kind === 'sax' || kind === 'clarinet') {
    const sax = kind === 'sax'
    cyl(sax ? gold : 0x57311d, 0, -0.295, 0, 0.054, 0.59, 0.36, 12)
    for (const i of [0.14, 0.27, 0.39, 0.53, 0.597]) cyl(gold, 0, -i, 0, 0.028 + i * 0.056, 0.015)
    for (let i = 0; i < 8; i++)
      cyl(sax ? ivory : gold, 0.025, -0.103 - i * 0.053, 0.032, 0.013, 0.024, 1, 8, Math.PI / 2)
    if (sax) {
      oval(gold, 0, -0.56, 0.078, 0.061, 0.078, 0.127)
      cyl(gold, 0, -0.456, 0.161, 0.048, 0.212, 2, 16, 0.22)
      cyl(wood, 0, -0.349, 0.184, 0.087, 0.006, 1, 16, 0.22)
    } else cyl(dark, 0, -0.61, 0, 0.088, 0.094, 0.55, 14)
  } else return false
  return true
}
