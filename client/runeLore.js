import { myths, byBase, ritual } from './mythic.js'
// Stable inventory identifiers. Travel runes ("rune") and the original engravings
// have separate namespaces. This module also drives the public, offline preview.
export const grades = ['Gewöhnlich', 'Ungewöhnlich', 'Selten', 'Episch', 'Legendär', 'Mythisch']
export const gradeEN = ['Common', 'Uncommon', 'Rare', 'Epic', 'Legendary', 'Mythic']
export const sockets = ['Waffe', 'Brustschutz', 'Armschienen', 'Stiefel', 'Amulett']
export const socketEN = ['Weapon', 'Chest', 'Bracers', 'Boots', 'Amulet']
export const smiths = [
  {
    id: 'tharion',
    name: 'Tharion',
    job: 'Runenmeister',
    city: 'Goldhain',
    x: -144,
    z: 206,
    a: 1.55,
    limit: 5,
    color: 3,
  },
  {
    id: 'sivra',
    name: 'Sivra',
    job: 'Runenlehrling',
    city: 'Lichtfurt',
    x: 8,
    z: -21,
    a: -0.8,
    limit: 2,
    color: 1,
  },
].map((o) => ({ ...o, type: 'npc', runeSmith: true }))

export const runeDummies = smiths.map(s => ({
  id: 'echo-' + s.id, master: s.id, type:'npc', runeSmith:true, runeDummy:true,
  name:'Magische Übungspuppe', a:s.a,
  x:s.x + (s.id === 'sivra' ? 1.5 : 0), z:s.z + (s.id === 'sivra' ? 1.5 : -2),
}))
export const runeStations = [...smiths, ...runeDummies]

// Shared percentages for the combat engine and the preview. Thresholds, durations and cooldowns
// are intentionally independent of the quality multiplier.
const entries = [
  ['ember', 'Glutrune', 'Ember', 'ᚲ', '+% Angriffsschaden', '+% attack damage', 6],
  ['frost', 'Frostrune', 'Frost', 'ᛁ', '+% Angriffsschaden', '+% attack damage', 4],
  [
    'storm',
    'Sturmrune',
    'Storm',
    'ᛋ',
    '% Blitzchance auf ein zweites Ziel',
    '% chance of lightning on a second target',
    12,
  ],
  [
    'blood',
    'Blutrune',
    'Blood',
    'ᛒ',
    '% Lebensentzug bei direktem Schaden',
    '% life steal on direct damage',
    5,
  ],
  ['split', 'Spaltrune', 'Sundering', 'ᚦ', '% Rüstungsdurchdringung', '% armour penetration', 10],
  ['iron', 'Eisenrune', 'Iron', 'ᛏ', '−% körperlicher Schaden', '−% physical damage taken', 7],
  ['mirror', 'Spiegelrune', 'Mirror', 'ᛞ', '−% magischer Schaden', '−% magical damage taken', 7],
  ['life', 'Lebensrune', 'Life', 'ᛜ', '+% maximales Leben', '+% maximum health', 8],
  ['thorns', 'Dornenrune', 'Thorns', 'ᛉ', '% Nahkampfschaden zurückwerfen', '% melee damage reflected', 8],
  [
    'guardian',
    'Wächterrune',
    'Guardian',
    'ᛟ',
    'Schild über % Leben unter 25 % LP · 90 s Pause',
    'Shield for % health below 25% HP · 90 s cooldown',
    12,
  ],
  ['precision', 'Präzisionsrune', 'Precision', 'ᚷ', '+% kritische Trefferchance', '+% critical chance', 4],
  [
    'rage',
    'Berserkerrune',
    'Berserker',
    'ᚢ',
    '+% Schaden unter 40 % Leben',
    '+% damage below 40% health',
    10,
  ],
  [
    'skill',
    'Geschickrune',
    'Dexterity',
    'ᛃ',
    '−% Abklingzeit für Waffenmanöver',
    '−% weapon manoeuvre cooldown',
    7,
  ],
  [
    'power',
    'Kraftrune',
    'Power',
    'ᚠ',
    '−% Ausdauerkosten für Kampfkünste',
    '−% stamina cost for combat arts',
    10,
  ],
  [
    'hunt',
    'Jagdrune',
    'Hunt',
    'ᛇ',
    '+% Schaden gegen Monster unter 25 % Leben',
    '+% damage to monsters below 25% health',
    8,
  ],
  [
    'wind',
    'Windrune',
    'Wind',
    'ᚹ',
    '+% Lauftempo außerhalb des Kampfes',
    '+% movement speed outside combat',
    5,
  ],
  [
    'freedom',
    'Freiheitsrune',
    'Freedom',
    'ᚱ',
    '−% Dauer von Verlangsamungen und Fesseln',
    '−% slow and root duration',
    20,
  ],
  ['stamina', 'Ausdauerrune', 'Stamina', 'ᚾ', '+% maximale Ausdauer', '+% maximum stamina', 10],
  ['travel', 'Wanderrune', 'Wanderer', 'ᛖ', '−% Sprintkosten', '−% sprint cost', 15],
  [
    'shadow',
    'Schattenrune',
    'Shadow',
    'ᛈ',
    '−% Entdeckungsweite für Monster',
    '−% monster detection range',
    12,
  ],
  ['focus', 'Fokusrune', 'Focus', 'ᚨ', '−% Manakosten', '−% mana cost', 8],
  ['healing', 'Heilrune', 'Healing', 'ᚺ', '+% Heilwirkung', '+% healing', 9],
  ['mind', 'Geistrune', 'Spirit', 'ᛗ', '+% maximales Mana', '+% maximum mana', 10],
  ['renewal', 'Erneuerungsrune', 'Renewal', 'ᛚ', '+% natürliche Regeneration', '+% natural regeneration', 12],
  [
    'community',
    'Gemeinschaftsrune',
    'Fellowship',
    'ᛝ',
    '+% Wirkungsdauer von Stärkungen für das Team',
    '+% duration of buffs on teammates',
    10,
  ],
]
// Device fonts rarely contain Runic. Each mark is a small monoline carving
// in the same 12 x 20 space, also usable on the workshop models.
const strokes = [
  'M11 1 1 10 11 19',
  'M6 1V19',
  'M10 1 2 10H10L2 19',
  'M1 1V19L11 14 1 10 11 6 1 1',
  'M2 1V19M2 5 11 10 2 15',
  'M6 19V1M1 7 6 1 11 7',
  'M1 1V19L11 1V19Z',
  'M6 1 1 10 6 19 11 10Z',
  'M6 19V1M1 5 6 10 11 5',
  'M1 19 11 7 6 1 1 7 11 19',
  'M1 2 11 18M11 2 1 18',
  'M1 19V1L11 6V19',
  'M7 1 11 6 6 10M5 19 1 14 6 10',
  'M1 19V1M1 8 11 1M1 14 11 7',
  'M1 16 6 19V1L11 4',
  'M2 19V1L11 6 2 11',
  'M2 19V1L11 6 2 11 11 19',
  'M6 1V19M1 6 11 14',
  'M1 19V1L6 10 11 1V19',
  'M11 1 6 6 1 1V19L6 14 11 19',
  'M1 19V1L11 7M1 8 11 14',
  'M1 1V19M11 1V19M1 6 11 14',
  'M1 19V1L11 12V1L1 12',
  'M1 19V1L11 8',
  'M1 1 11 14 6 19 1 14 11 1',
]
// Absolute straight strokes shared by the raised gem and avatar engravings.
export function runeLines(path) {
  const segments = path.match(/[MLHVZ]|\d+/g)
  const lines = []
  let mode, x, y, start
  for (let i = 0; i < segments.length;) {
    if (/[MLHVZ]/.test(segments[i])) mode = segments[i++]
    const [u, v] =
      mode === 'Z'
        ? start
        : [mode === 'V' ? x : Number(segments[i++]), mode === 'H' ? y : Number(segments[i++])]
    if (mode === 'M') {
      start = [u, v]
      lines.push([start])
      mode = 'L'
    } else lines[lines.length - 1].push([u, v])
    x = u
    y = v
  }
  return lines
}

export const runeKinds = Object.create(null)
export const runeItems = Object.create(null)
export const runeNames = Object.create(null)
export const runeEnglish = Object.create(null)
export const stoneId = (kind, tier) => 'glyph_' + kind + '_' + tier
for (const [i, [kind, name, en, glyph, deEffect, enEffect, max]] of entries.entries()) {
  const spec = { kind, name, en: en + ' rune', glyph, path: strokes[i], slot: Math.floor(i / 5) }
  runeKinds[kind] = spec
  runeEnglish[name] = spec.en
  for (let tier = 0; tier < 5; tier++) {
    const id = stoneId(kind, tier)
    const power = Math.round((max * [1, 2, 3, 4.5, 6][tier] * 10) / 6) / 10
    const chance =
      kind === 'ember' ? [4, 7, 11, 15, 20][tier] : kind === 'frost' ? [4, 8, 12, 16, 20][tier] : 0
    const effect =
      deEffect.replace('%', power.toLocaleString('de-DE') + ' %') +
      (chance
        ? ' · ' + chance + (kind === 'ember' ? ' % Brandchance' : ' % Chance auf Verlangsamung für 1,5 s')
        : '')
    const effectEN =
      enEffect.replace('%', power + '%') +
      (chance ? ' · ' + chance + (kind === 'ember' ? '% burn chance' : '% chance to slow for 1.5 s') : '')
    runeItems[id] = { ...spec, id, tier, effect, effectEN, power, chance }
    runeNames[id] = name + ' · ' + grades[tier]
    runeEnglish[runeNames[id]] = spec.en + ' · ' + gradeEN[tier]
    runeEnglish[effect] = effectEN
    runeEnglish[sockets[spec.slot] + ' · ' + effect] = socketEN[spec.slot] + ' · ' + effectEN
    runeEnglish[sockets[spec.slot] + ' · Vorschau · ' + effect] =
      socketEN[spec.slot] + ' · Preview · ' + effectEN
  }
}

for (const myth of myths) {
  const { id, base, name, en, boss, detail, detailEN } = myth
  const parent = runeItems[base]
  const effect = parent.effect + ' · ' + detail
  const effectEN = parent.effectEN + ' · ' + detailEN
  runeItems[id] = { ...parent, id, name, en, boss, tier: 5, effect, effectEN }
  runeNames[id] = name + ' · ' + grades[5]
  runeEnglish[name] = en
  runeEnglish[runeNames[id]] = en + ' · ' + gradeEN[5]
  runeEnglish[effect] = effectEN
  runeEnglish[sockets[parent.slot] + ' · ' + effect] = socketEN[parent.slot] + ' · ' + effectEN
  runeEnglish[sockets[parent.slot] + ' · Vorschau · ' + effect] =
    socketEN[parent.slot] + ' · Preview · ' + effectEN
}

export function runeScript(stone) {
  if (!stone) return
  const hue = ['#e4dfcb', '#8cde96', '#77ccff', '#d7a1ff', '#ffbe59', '#ff8699'][stone.tier]
  return [stone.glyph + ' ᚱ ' + stone.glyph, hue, '#fff6dc']
}

export const words = [
  [
    'unyielding',
    [45, 36, 27],
    'Unter 35 % Leben löst du Fesseln und Verlangsamungen. Alle # s.',
    'Below 35% health, break roots and slows once every # s.',
    'Unbeugsam',
    'Unyielding',
    'iron power freedom',
    'Bei wenig Leben Bewegungshemmnisse lösen',
    'Break movement impairments at low health',
  ],
  [
    'moon',
    [2, 3, 4],
    'Unter 40 % Leben erhältst du zusätzlich # % Lebensentzug.',
    'Below 40% health, gain an extra #% life steal.',
    'Blutmond',
    'Blood moon',
    'blood rage life',
    'Bei wenig Leben mehr Lebensentzug',
    'More life steal at low health',
  ],
  [
    'winter',
    [3, 5, 7],
    'Ein kritischer Treffer gegen ein verlangsamtes Monster gibt # Ausdauer. Alle 3 s.',
    'A critical hit on a slowed monster restores # stamina. Once every 3 s.',
    'Winterjäger',
    'Winter hunter',
    'frost precision wind',
    'Kritische Treffer gegen verlangsamte Monster geben Ausdauer',
    'Critical hits on slowed monsters restore stamina',
  ],
  [
    'tempest',
    [20, 30, 40],
    'Jedes fünfte erfolgreiche Waffenmanöver ruft einen Blitz mit # % des Treffers.',
    'Every fifth successful weapon manoeuvre calls down lightning for #% of the hit.',
    'Sturmbringer',
    'Stormbringer',
    'storm skill stamina',
    'Jede fünfte erfolgreiche Waffentechnik ruft einen Blitz',
    'Every fifth successful weapon technique calls down lightning',
  ],
  [
    'hope',
    [5, 8, 11],
    'Heile einen Verbündeten unter 35 % Leben. Ein Schild schützt ihn 5 s für # % seiner maximalen Lebenspunkte. Alle 18 s.',
    'Heal an ally below 35% health to shield them for #% of their maximum health for 5 s. Once every 18 s.',
    'Licht der Hoffnung',
    'Light of hope',
    'healing life freedom',
    'Heilung schwer verletzter Verbündeter gewährt einen Schild',
    'Healing a badly wounded ally grants a shield',
  ],
  [
    'ashes',
    [3, 5, 7],
    'Fällt ein brennendes Monster, springt die Glut einmal bis 5 m weit. Vier Sekunden lang je # Schaden. Alle 4 s.',
    'When a burning monster falls, embers leap once within 5 m for # damage each second for 4 s. Once every 4 s.',
    'Asche und Glut',
    'Ash and embers',
    'ember hunt focus',
    'Beim Tod eines brennenden Monsters springt die Glut einmal über',
    'When a burning monster dies, embers leap to a nearby target once',
  ],
  [
    'night',
    [5, 8, 11],
    'Der erste Treffer aus der Tarnung gibt # Ausdauer. Alle 10 s.',
    'Your first hit from stealth restores # stamina. Once every 10 s.',
    'Nachtwanderer',
    'Nightwalker',
    'blood shadow precision',
    'Der erste Angriff aus der Tarnung gibt Ausdauer',
    'The first attack from stealth restores stamina',
  ],
  [
    'oak',
    [4, 6, 8],
    'Hilfe für Verbündete senkt deinen erlittenen Schaden 5 s lang um # %. Alle 12 s.',
    'Helping an ally reduces damage you take by #% for 5 s. Once every 12 s.',
    'Segen der Eiche',
    'Oak’s blessing',
    'community stamina iron',
    'Hilfe für Verbündete stärkt die eigene Abwehr',
    'Supporting allies briefly improves your defence',
  ],
  [
    'dawn',
    [2, 3, 4],
    'Wenn du magischen Schaden abmilderst, erhältst du # Mana. Alle 4 s.',
    'When you mitigate magic damage, regain # mana. Once every 4 s.',
    'Morgenwacht',
    'Dawn watch',
    'mirror mind skill',
    'Abgewehrte Magie gibt Mana zurück',
    'Blocking magic restores mana',
  ],
  [
    'path',
    [5, 8, 11],
    'Nach 4 m Sprint zu Fuß erleidest du 4 s lang # % weniger Nahkampfschaden. Alle 10 s.',
    'After sprinting 4 m on foot, take #% less melee damage for 4 s. Once every 10 s.',
    'Dornenpfad',
    'Path of thorns',
    'thorns travel power',
    'Nach einem Sprint kurz weniger Nahkampfschaden',
    'Brief melee protection after a sprint',
  ],
  [
    'bastion',
    [3, 5, 7],
    'Wenn der Wächter erlischt, regenerierst du über 5 s insgesamt # % deines maximalen Lebens.',
    'When Guardian expires, recover #% of your maximum health over 5 s.',
    'Letzte Bastion',
    'Last bastion',
    'guardian renewal stamina',
    'Wenn der Schild erlischt, beginnt kurz eine Regeneration',
    'Regenerate briefly after your shield fades',
  ],
  [
    'rock',
    [10, 15, 20],
    'Nach einem kritischen Treffer gegen ein gepanzertes Monster trifft der nächste direkte Angriff auf dasselbe Ziel innerhalb von 6 s um # % stärker.',
    'After a critical hit on an armoured monster, deal #% more damage with your next direct hit on that target within 6 s.',
    'Felsenbruch',
    'Rockbreaker',
    'split precision freedom',
    'Ein kritischer Treffer verstärkt den nächsten Hieb gegen gepanzerte Monster',
    'A critical hit empowers the next strike against armoured monsters',
  ],
].map(([id, values, detail, detailEN, name, en, keys, effect, effectEN]) => {
  runeEnglish[name] = en
  runeEnglish[
    'Runenwort · ' +
      name +
      ' · ' +
      keys
        .split(' ')
        .map((k) => runeKinds[k].name)
        .join(' + ')
  ] =
    'Rune word · ' +
    en +
    ' · ' +
    keys
      .split(' ')
      .map((k) => runeKinds[k].en)
      .join(' + ')
  return { id, values, detail, detailEN, name, en, kinds: keys.split(' '), effect, effectEN }
})

export function wordDetail(word, tier, en = false) {
  return (en ? word.detailEN : word.detail).replace(
    '#',
    tier == null ? word.values.join(' / ') : word.values[tier - 2],
  )
}

export function wordClue(key) {
  const w = wordHint(key)
  const de = 'Runenwort · ' + w.name + ' · ' + w.kinds.map((k) => runeKinds[k].name).join(' + ')
  return { de, en: runeEnglish[de] }
}

function wordHint(key) {
  const index = [...String(key)].reduce((n, c) => (n * 31 + c.charCodeAt(0)) % words.length, 0)
  return words[index]
}

export function wordMatches(ids) {
  const stones = ids.map((id) => runeItems[id]).filter(Boolean)
  return words.map((word) => {
    const found = word.kinds.map((kind) => stones.find((s) => s.kind === kind && s.tier >= 2))
    const missing = word.kinds.filter((_, i) => !found[i])
    return { ...word, missing, tier: missing.length ? -1 : Math.min(4, ...found.map((r) => r.tier)) }
  })
}

const families = [
  ['dragon wyrm cultist', 'ember rage'],
  ['drake troll mammoth bat', 'frost freedom'],
  ['orc orcChief orcArcher orcShaman', 'power iron'],
  ['skeleton wraith lich', 'blood shadow'],
  ['golem obsidianGolem colossus', 'iron split'],
  ['treant bear boar', 'life renewal'],
  ['astralLord manticore', 'focus mind'],
  ['harpy', 'storm wind'],
]
export const favoredRunes = Object.create(null)
for (const [types, keys] of families)
  for (const type of types.split(' ')) favoredRunes[type] = keys.split(' ')

export const runePrices = {
  insert: [
    [10, 2],
    [25, 5],
    [75, 15],
    [200, 40],
    [500, 100],
    [1000, 200],
  ],
  extract: [
    [5, 1],
    [15, 3],
    [40, 8],
    [100, 20],
    [250, 50],
    [500, 100],
  ],
  merge: [
    [25, 5],
    [75, 15],
    [250, 50],
    [750, 150],
  ],
  reshape: [
    [10, 2],
    [25, 5],
    [75, 15],
    [200, 40],
    [500, 100],
  ],
}
export function fee(action, tier, skills = {}) {
  if (action === 'grind') {
    const bonus = skills.alchemy >= 100 ? 1.2 : skills.alchemy >= 50 ? 1.1 : 1
    if (tier < 5) return [0, -Math.floor(5 * 3 ** tier * bonus)]
    return
  }
  const base = runePrices[action]?.[tier]
  if (!base) return
  const rank = skills.inscription || 0
  const discount = action === 'extract' && rank >= 75 ? 0.8 : 1
  return [
    Math.ceil(base[0] * (action === 'insert' && rank >= 25 ? 0.9 : discount)),
    Math.ceil(base[1] * (action === 'merge' && rank >= 50 ? 0.9 : discount)),
  ]
}

// Prices are shown before committing. The server recomputes this plan from
// inventory, workshop and skills. No quantity or currency comes from the client.
export function forgePlan(p, shop, action, inputs, output) {
  if (!Array.isArray(inputs)) return
  if (action === 'ritual') {
    const m = byBase.get(inputs[0])
    if (
      !m ||
      inputs.length !== 1 ||
      shop.id !== 'tharion' ||
      output !== m.id ||
      !(p.bag[m.base] >= 1) ||
      p.lockedRunes?.includes(m.base)
    )
      return
    const { gold, dust, fragments } = ritual
    return {
      spent: { [m.base]: 1 },
      result: m.id,
      gold,
      dust,
      fragments,
      boss: m.boss,
      affordable: p.bag.gold >= gold && p.runeDust >= dust && p.fragments?.[m.boss] >= fragments,
    }
  }
  if (inputs.length !== (action === 'grind' ? 1 : 3)) return
  const spent = {}
  let first
  for (const id of inputs) {
    const stone = typeof id === 'string' && runeItems[id]
    if (!stone || stone.tier === 5 || (action === 'merge' && stone.tier === 4) || p.lockedRunes?.includes(id))
      return
    first ??= stone
    if (stone.slot !== first.slot || first.tier !== stone.tier) return
    if (action === 'merge' && first !== stone) return
    spent[id] = (spent[id] || 0) + 1
    if (!(p.bag[id] >= spent[id])) return
  }
  let result
  if (action === 'merge') result = stoneId(first.kind, first.tier + 1)
  else if (action === 'reshape') {
    const target = typeof output === 'string' && runeItems[output]
    if (!target || target.tier !== first.tier || target.slot !== first.slot || spent[output]) return
    result = output
  } else if (action !== 'grind') return
  if ((result ? runeItems[result]?.tier : first.tier) > shop.limit || (result && !runeItems[result])) return
  const [gold, dust] = fee(action, first.tier, p.skills)
  return { spent, result, gold, dust, affordable: (p.bag.gold || 0) >= gold && (p.runeDust || 0) >= dust }
}

Object.assign(runeEnglish, {
  Fragmente: 'Fragments',
  'Runen ausprobieren': 'Try runes',
  'Magische Übungspuppe': 'Magic training dummy',
  'Aufwerten üben': 'Practise upgrading',
  'Vor Verarbeitung schützen': 'Protect from processing',
  'Schutz aufheben': 'Remove protection',
  'Der ganze Stapel ist vor Einsetzen und Verarbeitung geschützt. Bei Tod und Handel gilt der Schutz nicht': 'The entire stack is protected from socketing and processing. This protection does not apply to death or trade',
  'Qualität verbessern': 'Upgrade quality',
  'Runenart wechseln': 'Change rune type',
  'Runenstaub gewinnen': 'Salvage for rune dust',
  'Wähle drei Runen desselben Platzes und derselben Güte. Du erhältst eine andere Runenart deiner Wahl in gleicher Güte': 'Choose three runes of the same slot and grade. You get a different rune of your choice at that grade',
  'Die Steine sind geliehen. Dein Gold, dein Staub und deine Runen bleiben erhalten':
    'These stones are on loan. You keep all your gold, dust and runes',
  'Geschafft! Die drei Steine ergeben eine stärkere Rune. Die Leihgabe bleibt in der Werkstatt':
    'Success! The three stones form a stronger rune. The practice rune stays in the workshop',
  'Noch einmal üben': 'Practice again',
  'Mit eigenen Runen kostet das': 'Cost with your own runes',
  'Kostenlos verschmelzen': 'Fuse for free',
  'Zur Werkstatt': 'Back to workshop',
  'Andere Rune ausprobieren': 'Try another rune',
  'Wähle einen Weg zur Werkstatt. Dort kannst du auch ohne eigene Runen üben':
    'Choose a route to a workshop. You can practise there even without your own runes',
  'Runen finden': 'Find runes',
  'Noch keine losen Runen': 'No loose runes yet',
  'Eine Rune kannst du zu Staub zerlegen. Drei gleiche ergeben eine stärkere. Drei vom selben Platz und derselben Güte kannst du umformen':
    'Salvage one rune for dust. Fuse three identical runes into a stronger one. Transmute three runes of the same slot and grade',
  'Reiserunen und Gravuren zählen hier nicht': 'Travel runes and engravings do not count here',
  'Wähle die gewünschte Rune': 'Choose the rune you want',
  'Weitere passende Runen auswählen': 'Select more matching runes',
  'Es fehlen': 'Missing',
  Übung: 'Practice',
  Runen: 'Runes',
  Runenstaub: 'Rune dust',
  Runenwerkstatt: 'Rune workshop',
  Runenmeister: 'Runesmith',
  Runenlehrling: 'Runesmith’s apprentice',
  'bis Selten': 'up to rare',
  'bis Mythisch': 'up to mythic',
  'bis Legendär': 'up to legendary',
  'Prüfe deine Runenauswahl': 'Check your rune selection',
  'Besuche die Runenwerkstatt außerhalb des Kampfes': 'Visit a runesmith outside combat',
  'Beende zuerst den Handel': 'Finish trading first',
  'Besiege Monster oder öffne den Kronenschatz. Im Bestiarium findest du die bevorzugten Runen':
    'Defeat monsters or open the crown treasure. Check the bestiary for favoured runes',
  'Dieser Stapel ist gegen Verarbeitung gesperrt': 'This stack is locked for processing',
  'Höchste reguläre Stufe erreicht': 'Highest regular grade reached',
  'Drei gleiche Runen ergeben eine höhere Güte': 'Combine three identical runes to gain one grade',
  'Wähle drei Runen desselben Platzes und derselben Güte': 'Choose three runes of the same slot and grade',
  'Gold oder Runenstaub fehlt': 'Not enough gold or rune dust',
  'Die gewählten Runen werden verbraucht': 'The selected runes will be consumed',
  'Verbindlich bestätigen': 'Confirm order',
  'Auftrag prüfen': 'Review order',
  'Für höhere Güten besuche Tharion in Goldhain': 'Visit Tharion in Goldhain for higher grades',
  Verschmelzen: 'Fuse',
  Umformen: 'Transmute',
  Zerlegen: 'Salvage',
  Vorschau: 'Preview',
})

// Authored speech lines are shared with the server's speaker allowlist.
export const tharionLessons = [
  [
    'Die erste Rune',
    'Your first rune',
    'frost',
    'Komm näher. Ich bin Tharion. Siehst du den blauen Stein hier? Eine Frostrune. Solche Steine findest du bei Monstern und in Schätzen. Die großen Bestien hüten die besten Stücke.',
    'Come closer. I am Tharion. See this blue stone? A frost rune. You can find stones like this on monsters and in treasure. The greatest beasts guard the finest stones.',
  ],
  [
    'Fünf Plätze',
    'Five slots',
    'frost iron precision wind focus',
    'Zeig mir deine Waffe. Die Frostrune passt hier hinein. Für Brustschutz, Armschienen, Stiefel und Amulett gibt es eigene Runen. Lege das Stück an, damit die Rune wirkt. Bei Waffen zählt die, die du gerade führst.',
    'Show me your weapon. The frost rune fits right here. Your chest armour, bracers, boots and amulet each take their own runes. Wear the item to gain its power. Only the weapon in your hand counts.',
  ],
  [
    'Einsetzen und Entnehmen',
    'Setting and removing runes',
    'frost',
    'Wähle die Rune und dann ein passendes Stück. Die Rune darf eine Stufe höher sein als das Stück. Ich zeige dir den Preis in Gold und Runenstaub, bevor du zustimmst. Soll ich sie wieder herauslösen, bekommst du beides heil zurück.',
    'Choose a rune, then a matching item. The rune can be up to one grade higher than the item. I will show you the price in gold and rune dust before you agree. If you ask me to remove it, both come back intact.',
  ],
  [
    'Was aus drei Steinen wird',
    'What three stones can become',
    'frost frost frost',
    'Eine überzählige Rune zerlege ich zu Staub. Drei gleiche Steine derselben Güte verschmelze ich zu einem stärkeren. Mit drei Steinen derselben Güte für denselben Platz kannst du die Runenart wechseln. Die Güte bleibt gleich. Bei meiner Schülerin Sivra in Lichtfurt geht das bis zur seltenen Güte.',
    'I can salvage a spare rune for dust or fuse three identical stones of the same grade into a stronger one. Trade three runes of the same slot and grade for a different type at the same grade. My apprentice Sivra in Lichtfurt works up to rare grade.',
  ],
  [
    'Das Wort Winterjäger',
    'The word Winter hunter',
    'frost precision wind',
    'Lass diese drei getrennt. Frost auf die Waffe, Präzision auf die Armschienen und Wind in die Stiefel. Ab seltener Güte bilden sie das Wort Winterjäger. Triffst du ein verlangsamtes Monster kritisch, gewinnst du Ausdauer. Dein Runenbuch merkt sich den Fund. An der magischen Übungspuppe kannst du das Wort kostenlos mit Leihsteinen ausprobieren.',
    'Keep these three separate. Frost on your weapon, precision on your bracers and wind in your boots. At rare grade or better they spell Winter hunter. Land a critical hit on a slowed monster to regain stamina. Your rune book remembers the discovery. Try the word for free with borrowed runes at the magic training dummy.',
  ],
].map(([title, titleEN, keys, de, en]) => {
  runeEnglish[de] = en
  return { title, titleEN, kinds: keys.split(' '), de, en }
})
