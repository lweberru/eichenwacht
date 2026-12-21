import { gear, qualities } from './equipment.js'

// Names follow the painted rows, from left to right. Higher tiers share a
// silhouette, with a matching rarity edge and numeral in the lower left.
const artwork = new Map()
for (const k of ['grain', 'meat', 'roast', 'loaf', 'lute', 'flute'])
  artwork.set(k, 'background-image:url(art/' + k + '.svg);background-size:cover')
function register(file, width, keys) {
  keys
    .trim()
    .split(/\s+/)
    .forEach((key, index) => {
      const column = index % width,
        row = Math.floor(index / width)
      artwork.set(
        key,
        'background-image:url(art/' +
          file +
          ');background-size:' +
          width * 100 +
          '% ' +
          width * 100 +
          '%;background-position:' +
          (column * 100) / (width - 1) +
          '% ' +
          (row * 100) / (width - 1) +
          '%',
      )
    })
}
register(
  'atlas.png',
  4,
  `
  portrait sword fire heal
  chop mine fish tame
  potion wood ore herb
  bread chest armor gold
`,
)
register(
  'gepaeck.webp',
  6,
  `
  ruby resin shard dew torch core
  axe crossbow wand bow arrow rapier
  mace shield lockpick bandage rune scroll
  nettle sunleaf bell ember moss lotus
  lily rose root mana energy swiftness
  ironhide might renewal insight ride leap
`,
)
register(
  'zauber.webp',
  5,
  `
  fire heal ice ward bolt
  spring recall firewall frostfield vortex
  trap hail meteors invisible disguise
  chorus aegis burst drain chain
  blizzard meteor target wrestle craft
`,
)
register('armory.svg', 3, 'helm legs boots shoulders gorget cloak ring amulet bracers')
artwork.set('lifeflow', 'background-image:url(art/lebensstrom.svg);background-size:cover')
artwork.set('light', 'background-image:url(art/laternenlicht.svg);background-size:cover')
artwork.set('portal', 'background-image:url(art/teamportal.svg);background-size:cover')
export function art(id) {
  const piece = gear[id]
  const scroll = id.startsWith('scroll_') && id.slice(7)
  const key = piece?.base || (scroll || id === 'parchment' ? 'scroll' : id)
  const style = artwork.get(key)
  if (!style) return ''
  const rank = piece && piece.tier
  const badge = scroll
    ? '<i style="' + artwork.get(scroll) + '"></i>'
    : rank
      ? '<b style="color:' +
        qualities[rank].color +
        '">' +
        ['I', 'II', 'III', 'IV', 'V', 'VI'][rank] +
        '</b>'
      : ''
  return (
    '<span class="art token" aria-hidden="true" style="' +
    style +
    (piece?.glow ? ';box-shadow:inset 0 0 12px #' + piece.glow.toString(16).padStart(6, '0') : '') +
    (rank ? ';border-color:' + qualities[rank].color : '') +
    '">' +
    badge +
    '</span>'
  )
}
