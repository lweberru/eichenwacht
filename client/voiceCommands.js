import { spells, recipes, names } from './world.js'
import { elixirs } from './arcana.js'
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

function hasPhrase(normalized, compact, phrase, compactPhrase) {
  if (!normalized || !phrase) return false
  if (new RegExp('(?:^|\\s)' + escapeRegex(phrase) + '(?:\\s|$)', 'u').test(normalized)) return true
  // Tolerate Whisper compound-word split errors like "heil trankbrauen" for "heiltrank brauen"
  // or "bau satz herstellen" for "bausatz herstellen" without false-matching substrings like "erheilung".
  if (compact === compactPhrase) return true
  if (phrase.includes(' ') && compactPhrase.length >= 10 && compact.includes(compactPhrase)) return true
  return false
}

const entries = []
const seenPhrases = new Set()
function add(phrases, cmd) {
  for (const raw of phrases) {
    const phrase = normalizeVoiceText(raw)
    if (!phrase) continue
    const key = phrase + '|' + cmd.type + '|' + (cmd.weapon || cmd.spell || cmd.item || cmd.skill || cmd.op || '')
    if (seenPhrases.has(key)) continue
    seenPhrases.add(key)
    entries.push({ phrase, compact: phrase.replace(/\s+/g, ''), cmd })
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
  burst: ['feuer ring'],
  ring: ['feuer ring'],
  drain: ['blut pakt'],
  chain: ['ketten blitz'],
  blizzard: ['eis sturm'],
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

// 2. All crafting, alchemy, cooking, smithing, fletching, tinkering, tailoring & inscription recipes
const craftAliases = {
  potion: ['heiltrank', 'heil trank', 'trank'],
  mana: ['mondtrank', 'mond trank', 'manatrank', 'mana trank'],
  energy: ['ausdauertrank', 'ausdauer trank'],
  swiftness: ['windtrank', 'wind trank'],
  ironhide: ['steinhaut', 'steinhauttrank', 'steinhaut trank'],
  might: ['bärenkraft', 'bärenkrafttrank', 'bärenkraft trank'],
  renewal: ['lebensquell', 'lebens quell'],
  insight: ['sternenelixier', 'sternen elixier'],
  bread: ['brot'],
  loaf: ['landbrot', 'land brot'],
  roast: ['braten', 'fleisch'],
  lockpick: ['dietrich', 'dietriche', 'dieterich'],
  chest: ['bausatz', 'bau satz', 'bausätze'],
  torch: ['fackel', 'fackeln'],
  arrow: ['pfeil', 'pfeile'],
  bandage: ['verband', 'verbände'],
  rune: ['reiserune', 'reise rune'],
  flute: ['hirtenflöte', 'flöte'],
  lute: ['reiselaute', 'laute'],
  sword: ['stahlklinge', 'schwert', 'klinge'],
  shield: ['rundschild', 'schild'],
  armor: ['kettenhemd', 'rüstung'],
  wand: ['eschenstab', 'zauberstab', 'stab'],
}
const skillVerbs = {
  alchemy: ['brauen', 'mischen'],
  cooking: ['kochen', 'backen', 'braten'],
  smith: ['schmieden'],
  fletcher: ['schnitzen', 'bauen'],
  craft: ['bauen', 'zimmern', 'schnitzen'],
  tailoring: ['nähen', 'schneidern'],
  tinker: ['basteln', 'bauen'],
  inscription: ['schreiben'],
}
for (const [id, recipe] of Object.entries(recipes)) {
  const title = names[id]
  if (!title) continue
  const terms = [title, ...(craftAliases[id] || [])]
  const verbs = ['herstellen', 'fertigen', 'machen', ...(skillVerbs[recipe.skill] || [])]
  const phrases = []
  for (const term of terms) {
    for (const v of verbs) {
      phrases.push(`${term} ${v}`)
      phrases.push(`${v} ${term}`)
    }
    phrases.push(`stelle ${term} her`)
    phrases.push(`stell ${term} her`)
    if (recipe.skill === 'alchemy') phrases.push(`braue ${term}`)
    if (recipe.skill === 'cooking') phrases.push(`backe ${term}`, `koche ${term}`)
    if (recipe.skill === 'smith') phrases.push(`schmiede ${term}`)
  }
  add(phrases, { type: 'op', op: 'craft', item: id, label: title + ' herstellen' })
}

// 3. Drinking elixirs & eating food
for (const [id, v] of Object.entries(elixirs)) {
  const extra = craftAliases[id] || [v.name]
  const phrases = []
  for (const term of [v.name, ...extra]) {
    phrases.push(`${term} trinken`, `trinke ${term}`, term)
  }
  add(phrases, { type: 'op', op: 'drink', item: id, label: v.name })
}
add(['brot essen', 'iss brot'], { type: 'op', op: 'eat', item: 'bread', label: 'Brot essen' })
add(['landbrot essen', 'iss landbrot'], { type: 'op', op: 'eat', item: 'loaf', label: 'Landbrot essen' })
add(['braten essen', 'iss braten', 'fleisch essen'], { type: 'op', op: 'eat', item: 'roast', label: 'Braten essen' })
add(['fisch essen', 'iss fisch'], { type: 'op', op: 'eat', item: 'fish', label: 'Fisch essen' })

// 4. Active skills & gathering / everyday abilities
add(['verspotten', 'spottruf', 'kriegsschrei'], { type: 'skill', skill: 'tactics', label: 'Verspotten' })
add(['meditation', 'meditieren', 'meditiere'], { type: 'skill', skill: 'meditation', label: 'Meditation' })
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
add(['singen', 'gesang', 'musizieren', 'musik spielen', 'laute spielen', 'flöte spielen'], {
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
add(
  [
    'taschenspielertrick',
    'taschenspielertricks',
    'taschenspieler',
    'münztrick',
    'fingerfertigkeit',
    'diebeskunst üben',
    'stehlen üben',
  ],
  { type: 'skill', skill: 'steal', label: 'Taschenspielertrick' },
)
add(['reiserune schreiben', 'rune schreiben'], {
  type: 'craft',
  item: 'rune',
  label: 'Reiserune',
})
add(
  [
    'sammeln',
    'holz fällen',
    'holz hacken',
    'baum fällen',
    'erz abbauen',
    'erz schürfen',
    'stein abbauen',
    'kräuter sammeln',
    'kräuter pflücken',
    'blume pflücken',
    'prüfen',
    'benutzen',
    'interagieren',
  ],
  { type: 'act', key: 0, label: 'Sammeln / Interagieren' },
)
add(['angeln', 'angel auswerfen', 'fischen', 'einholen'], { type: 'act', key: 6, label: 'Angeln' })
add(['zähmen', 'tier zähmen'], { type: 'act', key: 7, label: 'Zähmen' })

// 5. All 24 weapon techniques (checked against current weapon or matching weapon)
for (const [weapon, list] of Object.entries(techniques)) {
  list.forEach((t, index) => {
    add([t.name], { type: 'maneuver', weapon, index, label: t.name })
  })
}

// 6. Weapon switching by voice
add(['schwert ziehen', 'schwert anlegen', 'klinge ziehen', 'klinge anlegen'], {
  type: 'weapon',
  weapon: 'blade',
  label: 'Klinge',
})
add(['bogen ziehen', 'bogen anlegen'], { type: 'weapon', weapon: 'archery', label: 'Bogen' })
add(['armbrust ziehen', 'armbrust anlegen'], { type: 'weapon', weapon: 'crossbow', label: 'Armbrust' })
add(['zauberstab ziehen', 'zauberstab anlegen', 'stab ziehen', 'stab anlegen'], {
  type: 'weapon',
  weapon: 'magic',
  label: 'Zauberstab',
})
add(['streitaxt ziehen', 'streitaxt anlegen', 'axt ziehen', 'axt anlegen'], {
  type: 'weapon',
  weapon: 'axe',
  label: 'Streitaxt',
})
add(['streitkolben ziehen', 'streitkolben anlegen', 'kolben ziehen', 'kolben anlegen'], {
  type: 'weapon',
  weapon: 'mace',
  label: 'Streitkolben',
})
add(['rapier ziehen', 'rapier anlegen', 'degen ziehen', 'degen anlegen'], {
  type: 'weapon',
  weapon: 'fencing',
  label: 'Rapier',
})
add(['fäuste', 'ringen', 'waffenlos'], { type: 'weapon', weapon: 'wrestle', label: 'Ringen' })

// 7. Quick panel navigation by voice
add(['rucksack öffnen', 'inventar öffnen'], { type: 'panel', page: 'bag', label: 'Rucksack' })
add(['handwerk öffnen', 'herstellen öffnen'], { type: 'panel', page: 'craft', label: 'Handwerk' })
add(['zauberbuch öffnen'], { type: 'panel', page: 'magic', label: 'Zauberbuch' })
add(['weltkarte öffnen', 'karte öffnen'], { type: 'panel', page: 'map', label: 'Weltkarte' })
add(['aufträge öffnen', 'auftragsbuch öffnen'], { type: 'panel', page: 'quests', label: 'Aufträge' })
add(['fertigkeiten öffnen'], { type: 'panel', page: 'skills', label: 'Fertigkeiten' })
add(['gilden öffnen', 'gilde öffnen'], { type: 'panel', page: 'guilds', label: 'Gilden' })
add(['bestiarium öffnen'], { type: 'panel', page: 'guidebook', label: 'Bestiarium' })
add(['heim öffnen', 'boote öffnen'], { type: 'panel', page: 'home', label: 'Heim & Boote' })
add(['menü schließen', 'fenster schließen'], { type: 'panel', page: '', label: 'Schließen' })

// 8. Direct everyday / combat actions
add(['angreifen', 'angriff', 'schlagen', 'schießen'], { type: 'act', key: 1, label: 'Angriff' })
add(['springen', 'sprung', 'hüpfen'], { type: 'op', op: 'leap', label: 'Sprung' })
add(['heiltrank trinken', 'heiltrank', 'trank trinken'], { type: 'act', key: 8, label: 'Heiltrank' })
add(['verband anlegen', 'verband', 'verbinden'], { type: 'op', op: 'bandage', label: 'Verband' })
add(['fackel anzünden', 'fackel entzünden', 'fackel an', 'fackel aus', 'fackel', 'licht an'], {
  type: 'op',
  op: 'torch',
  label: 'Fackel',
})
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
add(['lagerfeuer anzünden', 'lagerfeuer machen', 'lagerfeuer', 'feuer machen'], {
  type: 'op',
  op: 'camp',
  label: 'Lagerfeuer',
})
add(
  ['schlafen', 'schlafen legen', 'rasten', 'ausloggen', 'abmelden', 'figur wechseln'],
  { type: 'sleep', label: 'Schlafen & Abmelden' },
)
add(['stopp', 'anhalten'], { type: 'stop', label: 'Stopp' })

// Longest phrases first so multi-word commands (e.g. "Heiltrank brauen") always win over shorter fragments ("Heiltrank").
entries.sort((a, b) => b.compact.length - a.compact.length || b.phrase.length - a.phrase.length)

export function matchVoiceCommand(text, currentWeapon) {
  const norm = normalizeVoiceText(text)
  if (!norm) return null
  const compact = norm.replace(/\s+/g, '')
  // Prefer maneuvers matching the player's currently equipped weapon when names collide.
  let fallback = null
  for (const { phrase, compact: compactPhrase, cmd } of entries) {
    if (!hasPhrase(norm, compact, phrase, compactPhrase)) continue
    const exact =
      norm === phrase ||
      compact === compactPhrase ||
      norm.split(' ').length <= phrase.split(' ').length + 1
    if (cmd.type === 'maneuver' && currentWeapon && cmd.weapon !== currentWeapon) {
      fallback ??= { ...cmd, phrase, exact }
      continue
    }
    return { ...cmd, phrase, exact }
  }
  return fallback
}
