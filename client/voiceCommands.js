import { spells } from './world.js'
import { techniques } from './combat.js'

export function normalizeVoiceText(text) {
  if (typeof text !== 'string') return ''
  return text
    .toLowerCase()
    .normalize('NFC')
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .replace(/\s+/gu, ' ')
    .trim()
}

function escapeRegex(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

function hasPhrase(normalized, phrase) {
  if (!normalized || !phrase) return false
  return new RegExp('(?:^|\\s)' + escapeRegex(phrase) + '(?:\\s|$)', 'u').test(normalized)
}

const entries = []
function add(phrases, cmd) {
  for (const raw of phrases) {
    const phrase = normalizeVoiceText(raw)
    if (phrase) entries.push({ phrase, cmd })
  }
}

// 1. All 23 spells from shared world data + natural German spoken variants
const spellAliases = {
  fire: ['feuer kugel', 'feuerball'],
  heal: ['heilen', 'heile mich', 'heile'],
  ice: ['frost lanze', 'eislanze'],
  ward: ['mond schutz', 'schutzschild'],
  bolt: ['donner keil', 'blitz'],
  spring: ['quell segen'],
  recall: ['heim kehr', 'nach hause'],
  ring: ['feuer ring'],
  drain: ['blut pakt'],
  chain: ['ketten blitz'],
  storm: ['eis sturm'],
  meteor: ['sternen fall'],
  lifeflow: ['lebens strom'],
  chorus: ['chor des lebens', 'gruppenheilung'],
  aegis: ['sternen wall'],
  firewall: ['feuer wand'],
  frostfield: ['eis fläche', 'eisflaeche'],
  vortex: ['wind wirbel'],
  meteors: ['meteoriten schauer', 'meteorschauer'],
  hail: ['eis regen'],
  trap: ['spreng falle', 'falle legen'],
  invisible: ['unsichtbar'],
  disguise: ['verkleiden'],
  light: ['laternen licht', 'licht zauber', 'licht'],
  portal: ['team portal', 'portal öffnen', 'portal'],
}
for (const [key, s] of Object.entries(spells)) {
  add([s.name, ...(spellAliases[key] || [])], { type: 'cast', spell: key, label: s.name })
}

// 2. Active skills (usable abilities)
add(['meditation', 'meditieren'], { type: 'skill', skill: 'meditate', label: 'Meditation' })
add(['spurensuche', 'spuren suchen', 'fährtenlesen', 'fährte lesen'], {
  type: 'skill',
  skill: 'track',
  label: 'Spurensuche',
})
add(['verbergen', 'verstecken', 'schleichen', 'tarnen'], {
  type: 'skill',
  skill: 'hide',
  label: 'Verbergen',
})
add(['vermessen', 'kartografie', 'umgebung vermessen'], {
  type: 'skill',
  skill: 'map',
  label: 'Vermessen',
})
add(['singen', 'gesang', 'musizieren', 'musik spielen'], {
  type: 'skill',
  skill: 'music',
  label: 'Musizieren',
})
add(['friedenslied', 'ruhe lied', 'besänftigen'], {
  type: 'skill',
  skill: 'peace',
  label: 'Ruhe',
})
add(['missklang', 'stören'], { type: 'skill', skill: 'discord', label: 'Missklang' })
add(['reiserune schreiben', 'rune schreiben'], {
  type: 'skill',
  skill: 'inscription',
  label: 'Reiserune',
})

// 3. All 24 weapon techniques (checked against current weapon or matching weapon)
for (const [weapon, list] of Object.entries(techniques)) {
  list.forEach((t, index) => {
    add([t.name], { type: 'maneuver', weapon, index, label: t.name })
  })
}

// 4. Direct everyday / combat actions
add(['angreifen', 'angriff', 'schlagen', 'schießen'], { type: 'act', key: 1, label: 'Angriff' })
add(['springen', 'sprung', 'hüpfen'], { type: 'op', op: 'leap', label: 'Sprung' })
add(['heiltrank', 'trank trinken'], { type: 'act', key: 8, label: 'Heiltrank' })
add(['verband', 'verbinden'], { type: 'op', op: 'bandage', label: 'Verband' })
add(['brot essen'], { type: 'op', op: 'eat', item: 'bread', label: 'Brot essen' })
add(['fackel', 'fackel an', 'fackel aus', 'licht an'], { type: 'op', op: 'torch', label: 'Fackel' })
add(
  [
    'aufsteigen',
    'aufstieg',
    'absteigen',
    'abstieg',
    'vom pferd',
    'runter vom pferd',
    'pferd rufen',
    'reittier',
  ],
  { type: 'op', op: 'ride', label: 'Reiten / Absteigen' },
)
add(['boot verlassen', 'aus dem boot'], { type: 'boatLeave', label: 'Boot verlassen' })
add(['lagerfeuer', 'feuer machen'], { type: 'op', op: 'camp', label: 'Lagerfeuer' })
add(
  ['schlafen', 'schlafen legen', 'rasten', 'ausloggen', 'abmelden', 'figur wechseln'],
  { type: 'sleep', label: 'Schlafen & Abmelden' },
)
add(['stopp', 'anhalten'], { type: 'stop', label: 'Stopp' })

// Longest phrases first so multi-word commands always win over shorter fragments.
entries.sort((a, b) => b.phrase.length - a.phrase.length)

export function matchVoiceCommand(text, currentWeapon) {
  const norm = normalizeVoiceText(text)
  if (!norm) return null
  // Prefer maneuvers matching the player's currently equipped weapon when names collide.
  let fallback = null
  for (const { phrase, cmd } of entries) {
    if (!hasPhrase(norm, phrase)) continue
    const exact = norm === phrase || norm.split(' ').length <= phrase.split(' ').length + 1
    if (cmd.type === 'maneuver' && currentWeapon && cmd.weapon !== currentWeapon) {
      fallback ??= { ...cmd, phrase, exact }
      continue
    }
    return { ...cmd, phrase, exact }
  }
  return fallback
}
