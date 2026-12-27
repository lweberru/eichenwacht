import * as T from './vendor/three.module.min.js'
import { avatarRevision, isRealisticReady, realisticHero } from './realisticHero.js'
import { ornament, profile } from './avatarRegalia.js'

// A named resident keeps the same silhouette and colours in every encounter.
// Service counters have their own staff, independent of the wandering NPCs.
function costume(gender, race, skin, hair, outfit, color, hat, cloth, accessories = '', weapon = 'wrestle', armorTier) {
  return {
    color, cloth, hat,
    kit: {
      look: { gender, race, skin, hair }, outfit, accessories, weapon, armorTier,
      shieldTier: armorTier != null && weapon === 'blade' ? 1 : undefined,
    },
  }
}
export const residents3D = {
  silja: costume(1, 0, 1, 3, 1, 2, 'wrap', 0x597c58),
  levin: costume(0, 1, 0, 3, 3, 3, 'band', 0x43888e, 'amulet'),
  yrsa: costume(1, 2, 0, 1, 4, 1, 'cap', 0x51789a),
  samir: costume(0, 0, 3, 4, 3, 4, 'wrap', 0xc27b43, 'amulet1'),
  ivar: costume(0, 2, 1, 1, 1, 0, 'cap', 0x974736),
  mira: costume(1, 0, 0, 0, 0, 2, 'wrap', 0xe7be87),
  jorik: costume(0, 0, 1, 0, 1, 0, '', 0, 'helm1', 'blade', 1),
  nele: costume(1, 0, 3, 1, 4, 3, 'wrap', 0x34628b, 'amulet2'),
  ida: costume(1, 1, 3, 3, 2, 4, 'laurel', 0x6da541, 'amulet'),
  brann: costume(0, 2, 0, 3, 1, 2, 'cap', 0x783323),
  tilda: costume(1, 0, 1, 0, 4, 0, 'feather', 0x2a776d, 'amulet1'),
  arvo: costume(0, 2, 1, 4, 0, 4, 'band', 0xc07b36),
  senn: costume(0, 0, 0, 3, 4, 0, 'cap', 0x2d4556),
  lene: costume(1, 1, 0, 2, 0, 0, 'wrap', 0x7abab2),
  alrik: costume(0, 0, 3, 3, 3, 1, 'wizard', 0x393175, 'amulet3', 'magic'),
  kuno: costume(0, 0, 1, 4, 1, 2, 'feather', 0x8e2228),
  hanne: costume(1, 0, 0, 4, 0, 4, 'straw', 0xc2903d),
  oda: costume(1, 2, 1, 1, 1, 2, 'wrap', 0x772338, 'amulet1'),
  tamo: costume(0, 0, 2, 1, 4, 3, 'brim', 0x5e4129),
  pera: costume(1, 0, 2, 0, 5, 2, 'laurel', 0xe77928, 'amulet2'),
  ilka: costume(1, 2, 1, 3, 4, 3, 'wrap', 0x426e43),
  bent: costume(0, 0, 3, 1, 3, 4, 'cap', 0x39648a, 'amulet2'),
  vale: costume(0, 1, 3, 1, 5, 1, 'feather', 0x694376, 'amulet3'),
  aldren: costume(0, 0, 3, 3, 6, 2, 'crown', 0xb51926, 'amulet4,cloak'),
  siva: costume(1, 0, 3, 1, 7, 1, 'circlet', 0x70309b, 'amulet3'),
  ruen: costume(0, 0, 0, 1, 2, 3, '', 0, 'helm2,cloak', 'blade', 2),
  farmer: costume(0, 0, 0, 0, 0, 4, 'straw', 0xe3aa54, '', 'axe'),
  guard: costume(0, 0, 1, 1, 2, 3, '', 0, 'helm1', 'blade', 1),
  adelheid: costume(1, 0, 1, 2, 4, 2, 'wrap', 0x883b32, 'amulet2'),
  torben: costume(0, 2, 0, 4, 3, 0, 'band', 0x365782, 'amulet1'),
  jette: costume(1, 1, 2, 0, 1, 3, 'feather', 0x247473, 'amulet2'),
  eckart: costume(0, 0, 1, 3, 4, 4, 'brim', 0x652636, 'amulet3'),
  ragna: costume(1, 3, 0, 3, 5, 1, 'band', 0xb88b41, 'amulet1'),
  wilm: costume(0, 1, 3, 1, 1, 4, 'laurel', 0x63814b, 'amulet2'),
  selma: costume(1, 2, 0, 1, 3, 0, 'circlet', 0x286982, 'amulet2'),
  'shop.council': costume(1, 0, 1, 2, 4, 2, 'wrap', 0x883b32, 'amulet2'),
  'shop.post': costume(1, 0, 0, 1, 1, 2, 'feather', 0x962733),
  'shop.port': costume(0, 0, 1, 3, 4, 3, 'brim', 0x193d5e, 'amulet'),
  'shop.baker': costume(1, 0, 3, 2, 0, 2, 'wrap', 0xffe6bc),
  'shop.fish': costume(0, 0, 1, 0, 1, 3, 'cap', 0x3c7588),
  'shop.forge': costume(0, 2, 0, 1, 1, 2, 'band', 0x713720),
  'shop.inn': costume(1, 2, 1, 4, 5, 2, 'cap', 0xa32a45, 'amulet'),
  'shop.herbs': costume(1, 1, 0, 1, 3, 4, 'laurel', 0x4ca06d),
  'shop.wood': costume(0, 0, 0, 4, 2, 4, 'cap', 0x595c42),
  'shop.jewels': costume(0, 1, 1, 2, 3, 1, 'circlet', 0x1bb49f, 'amulet2'),
}

const guests = {
  jonna: costume(1,0,1,1,4,0,'band',0x276285,'amulet1'),
  grete: costume(1,0,2,4,1,4,'wrap',0x6b5527),
  marten: costume(0,0,1,4,4,3,'cap',0x3f5846),
  maera: costume(1,1,0,3,5,0,'brim',0x2a6083,'amulet2'),
}
const { sin, cos, PI } = Math
// Mesh coordinates are normalised by the wearer's measured brow and skull.
function headwear(style, color) {
  const parts = []
  const gold = 0xe6b365
  const rim = (a, r, y) => [sin(a) * r, y - 0.13 * sin(a) ** 2, cos(a) * r]
  const turn = (dye, rows, section = rim) => parts.push([profile(rows, section), dye])
  const jewel = (a, y, dye) => parts.push([new T.OctahedronGeometry(0.13)
    .scale(0.9, 1.32, 0.67).translate(0, y, 1.095).rotateY(a), dye])
  if (style === 'crown' || style === 'circlet') {
    const crown = style === 'crown'
    turn(gold, [[0.93, 0.03], [1.065, 0.03], [1.09, 0.16], [1.06, 0.19], [0.93, 0.18]])
    turn(gold, [[1.05, 0.09], [1.09, 0.22], [1.01, 0.23], [0.94, 0.09]], (a, r, y) =>
      rim(a, r, y + (y > 0.1 ? (crown ? 0.76 : 0.22) * (0.5 + 0.5 * cos(a * 8)) ** 3 : 0)))
    for (let i = 0; i < 8; i++) jewel(i * PI / 4, crown ? 0.32 : 0.18, i % 2 ? 0x71d7e3 : color)
  } else if (style === 'laurel') {
    turn(0x739246, [[1.046, 0], [1.068, 0.12], [0.93, 0.11]])
    for (let i = 0; i < 18; i++) {
      const a = i * PI / 9
      parts.push([new T.SphereGeometry(1, 9, 5).scale(0.26, 0.116, 0.052)
        .rotateZ(i % 2 ? -0.5 : 0.5).translate(0, 0.13, 1.06).rotateY(a), i % 2 ? color : 0x739444])
      if (!(i % 3)) jewel(a, 0.115, 0xffdaa4)
    }
  } else {
    const wizard = style === 'wizard', wide = wizard || style === 'brim' || style === 'straw'
    const slant = style === 'feather' ? -0.33 : style === 'wrap' ? 0.21 : 0
    if (wide) {
      const radius = wizard ? 1.89 : 1.66
      turn(color, [[1, 0.14], [radius, 0.02], [radius, 0.105], [1, 0.23]], (a, r, y) =>
        rim(a, r, y + (r - 1) * (0.18 * sin(2 * a + 1) - 0.05)))
    }
    if (wizard) {
      turn(color, [[1.18, 0.11], [1.04, 0.76], [0.73, 1.35], [0.41, 2.15], [0.16, 2.5], [0, 2.55]],
        (a, r, y) => [r * sin(a) + 0.064 * y ** 3, y, r * cos(a) - y * 0.11])
    } else if (style !== 'band') {
      turn(color, [[0.96, 0.02], [1.1, 0.19], [wide ? 1.04 : 1.19, 0.58], [0.94, 0.92], [0.59, 1.11], [0, 1.16]],
        (a, r, y) => [r * sin(a) + slant * y, y + 0.042 * cos(12 * a) * r, r * cos(a) - y * 0.11])
    }
    if (style === 'band') {
      turn(color, [[0.81, -0.013], [1.026, 0.028], [1.018, 0.21], [0.8, 0.24]])
      return parts
    }
    turn(0x5a3426, [[0.89, 0.03], [1.12, 0.04], [1.16, 0.29], [1, 0.3]])
    turn(gold, [[1.15, 0.09], [1.17, 0.12], [1.13, 0.16]])
    if (style === 'feather' || wizard) {
      parts.push([new T.SphereGeometry(1, 10, 9).scale(0.17, 0.86, 0.061)
        .rotateZ(-0.56).translate(1.13, 0.96, 0.79), wizard ? 0x69cede : 0xffde9f])
      jewel(0.7, 0.29, gold)
    }
  }
  return parts
}

export function residentRevision(id) {
  const kit = residents3D[id]?.kit
  return kit && isRealisticReady('', kit, kit.weapon) ? id + ':' + avatarRevision(kit) : ''
}

export function residentModel(id, style = residents3D[id] || guests[id]) {
  if (!style || !isRealisticReady('', style.kit, style.kit.weapon)) return null
  const { kit, color, hat, cloth } = style
  const cap = hat && ornament('hat-' + hat + cloth, () => headwear(hat, cloth))
  const actor = realisticHero('npc', color, kit.weapon, id, { ...kit, hat: cap })
  actor.name = 'resident-' + id
  const animate = actor.animate
  const offset = [...id].reduce((n, ch) => n + ch.charCodeAt(0), 0) * 0.31
  actor.speak = (time, length) => {
    actor.speech = { time, duration: Math.min(5, 0.85 + length * 0.034) }
  }
  actor.animate = (t, k, hit, ...args) => {
    const speech = actor.speech
    if (speech && t > speech.time + speech.duration) actor.speech = null
    if (actor.speech && !hit) {
      const u = t - speech.time
      const weight = Math.max(0, Math.min(1, u * 5, (speech.duration - u) * 4))
      const wave = sin(4.4 * u + offset)
      actor.activity = {
        weight: weight * (kit.weapon === 'wrestle' ? 0.72 : 0.28),
        r: [-0.31, 0.19 + wave * 0.11, 0.28], l: [0.14, -0.27, -0.22],
        nod: 0.17 + 0.22 * sin(7 * u), gaze: 0.22 * wave, yaw: 0.079 * wave,
      }
    } else actor.activity = actor.innActivity
    animate(t, k, hit, ...args)
  }
  return actor
}
