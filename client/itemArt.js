import { catalog } from './martialEconomy.js'
import { runeItems } from './runeLore.js'
import { martialItems } from './martial.js'
import { gear, qualities } from './equipment.js'
import { runes } from './enchanting.js'

const runePaths = {
  // Engraved rune glyphs drawn directly onto enchanted item icons.
  ember: 'M8 1.5L11.8 6.5L9.2 8.2L11.5 14.5L5.2 9.4L7.6 7.8L4.5 4.2Z',
  frost: 'M8 1.5V14.5M3 4.5L13 11.5M13 4.5L3 11.5M6.2 3L8 4.8L9.8 3M6.2 13L8 11.2L9.8 13',
  ward: 'M8 1.5V14.5M3.5 3.5L8 8L12.5 3.5M5 11.5L8 8.8L11 11.5',
  focus: 'M5 1.8V14.2M5 3.5L12 7M5 7.5L11.5 11',
}

// Atlas rows are read from left to right. Rarity and rune marks are separate overlays.
const artwork = new Map()
for (const k of ['grain', 'meat', 'roast', 'loaf', 'lute', 'flute'])
  artwork.set(k, 'background-image:url(art/' + k + '.svg);background-size:cover')
function register(file, width, keys, height = width, target = artwork) {
  keys
    .trim()
    .split(/\s+/)
    .forEach((key, index) => {
      const column = index % width,
        row = Math.floor(index / width)
      target.set(
        key,
        'background-image:url(art/' +
          file +
          ');background-size:' +
          width * 100 +
          '% ' +
          height * 100 +
          '%;background-position:' +
          (column * 100) / (width - 1) +
          '% ' +
          (row * 100) / (height - 1) +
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
for (const school of ['N', 'F']) {
  const keys = Array.from({ length: 25 }, (_, i) => school + String(i + 1).padStart(2, '0'))
  register('martial' + school + '.svg', 5, keys.join(' '))
}
register(
  'martialKit.svg',
  3,
  `
  weaponOil leather leatherWrap
  powerBalm bloodEssence battlePowder
  runeSteel fireTip poisonTip
  shadowDust huntingCord masterTip
  bookN1 bookN2 bookN3
  bookF1 bookF2 bookF3
  will garrik elara
  `,
  7,
)
// The historical masterManual ID is the first-tier book for F12.
for (const key of Object.keys(martialItems)) {
  if (!key.startsWith('manual') && key !== 'masterManual') continue
  const id = key === 'masterManual' ? 'F12' : key.slice(6)
  const number = Number(id.slice(1))
  const tier = number === 25 ? 3 : number >= 20 ? 2 : 1
  artwork.set(key, artwork.get('book' + id[0] + tier))
}

artwork.set('lifeflow', 'background-image:url(art/lebensstrom.svg);background-size:cover')
artwork.set('light', 'background-image:url(art/laternenlicht.svg);background-size:cover')
artwork.set('portal', 'background-image:url(art/teamportal.svg);background-size:cover')
for(const [id,k] of Object.entries({arcspark:'bolt',sting:'drain',splinter:'ice',ray:'heal',bloodmark:'drain',bloodreap:'drain',veil:'ward',gust:'vortex'}))
  artwork.set(id,artwork.get(k)+';filter:hue-rotate('+(id==='bloodmark'?298:id==='bloodreap'?45:26)+'deg) brightness(1.2)')
const weaponAtlasRows = ['sword', 'axe', 'mace', 'rapier', 'bow', 'crossbow', 'wand', 'shield']
weaponAtlasRows.forEach((base, row) => {
  for (let tier = 0; tier < 5; tier++) {
    const id = tier ? base + tier : base
    artwork.set(
      id,
      'background-image:url(art/waffen-3d.webp);background-size:500% 800%;background-position:' +
        (tier * 100) / 4 +
        '% ' +
        (row * 100) / 7 +
        '%',
    )
  }
})
const armorAtlasRows = ['armor', 'helm', 'shoulders', 'cloak', 'legs', 'boots', 'gorget', 'bracers', 'ring', 'amulet']
armorAtlasRows.forEach((base, row) => {
  for (let tier = 0; tier < 5; tier++) {
    const id = tier ? base + tier : base
    artwork.set(
      id,
      'background-image:url(art/ruestung-3d.webp);background-size:500% 1000%;background-position:' +
        (tier * 100) / 4 +
        '% ' +
        (row * 100) / 9 +
        '%',
    )
  }
})
register('reliquien-3d.webp', 4, Object.values(gear).filter(v => v.boss).map(v => v.id).join(' '), 2)
// Keep ability buttons and effects on the school artwork even where they share an ID.
const supplies = new Map()
const stock = Object.keys(catalog(true).names).filter(id => !gear[id] && !runeItems[id]).sort()
register('vorrat-3d.webp', 10, stock.join(' '), 9, supplies)
export function martialIcon(id) {
  return artwork.get(id) || ''
}

export function art(id, runeId) {
  const stone = runeItems[id]
  if (stone) {
    const hue = qualities[stone.tier].color
    return '<span class="art token rune-gem" aria-hidden="true" style="border-color:' + hue +
      ';color:' + hue + ';background-image:radial-gradient(ellipse at 42% 33%,#303945,#0b1421 70%)"><svg viewBox="0 0 44 44" fill="none" stroke="currentColor">' +
      '<path stroke-opacity=".65" d="M22 2 37 10 40 29 22 42 4 29 7 10Z M22 2 22 6 34 12 36 28 22 38 8 28 10 12 22 6M7 10 10 12M4 29 8 28M40 29 36 28M34 12 37 10"/>' +
      '<path transform="translate(16 12)" stroke-linejoin="round" stroke-linecap="round" stroke-width="2.3" d="' + stone.path +
      '"/></svg><b>' + ['I','II','III','IV','V','VI'][stone.tier] + '</b></span>'
  }
  const piece = gear[id]
  if (piece?.plain) id = piece.plain
  const scroll = id.startsWith('scroll_') && id.slice(7)
  const fallbackTierKey = piece?.base && piece.tier >= 4 ? piece.base + '4' : piece?.base
  const key = artwork.has(id)
    ? id
    : fallbackTierKey && artwork.has(fallbackTierKey)
      ? fallbackTierKey
      : piece?.base || (scroll || id === 'parchment' ? 'scroll' : id)
  const style = supplies.get(id) || artwork.get(key)
  if (!style) return ''
  const rank = piece && piece.tier
  const tierClass = piece ? ' tier-' + (rank || 0) : ''
  const socket = runeItems[piece?.stone]
  const etched = socket ? {...socket, color: qualities[socket.tier].color} : runeId && runes[runeId]
  const badge = scroll
    ? '<i style="' + artwork.get(scroll) + '"></i>'
    : rank
      ? '<b style="color:' +
        qualities[rank].color +
        '">' +
        ['I', 'II', 'III', 'IV', 'V', 'VI'][rank] +
        '</b>'
      : ''
  const runeMark = etched
    ? '<em class="rune-mark" data-rune-id="' +
      etched.id +
      '" title="' +
      etched.name +
      (socket ? '"><svg viewBox="0 0 12 20"><path d="' : '"><svg viewBox="0 0 16 16"><path d="') +
      (socket ? socket.path : runePaths[etched.id]) +
      '"/></svg></em>'
    : ''
  const tierSpark =
    piece && rank >= 4 && !etched ? '<em class="legend-spark" aria-hidden="true">✦</em>' : ''
  const glowStyle = etched
    ? ';--rune:' + etched.color + ';box-shadow:inset 0 0 3px ' + etched.color + '80'
    : piece?.glow
      ? ';box-shadow:inset 0 0 3px #' + piece.glow.toString(16).padStart(6, '0')
      : ''
  return (
    '<span class="art token' +
    tierClass +
    (etched ? ' rune-etched rune-' + etched.id : '') +
    '" aria-hidden="true" style="' +
    style +
    glowStyle +
    (rank ? ';border-color:' + qualities[rank].color : '') +
    '">' +
    badge +
    runeMark +
    tierSpark +
    '</span>'
  )
}
