import { spells, recipes, names } from './world.js'
import { elixirs } from './arcana.js'
import { techniques } from './combat.js'
import { language, t } from './i18n.js'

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

// 1. All spells from shared world data + natural German spoken variants
const spellAliases = {
  fire: ['feuer kugel', 'feuerball'],
  heal: ['heilen', 'heile mich', 'heile'],
  ice: ['frost lanze', 'eislanze'],
  ward: ['mond schutz', 'schutzschild'],
  bolt: ['donner keil', 'blitz'],
  spring: ['licht gebet', 'quellsegen', 'quell segen'],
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
add(['heim öffnen','haus öffnen'], { type: 'panel', page: 'home', section:'house', label: 'Haus' })
add(['boote öffnen','bootsbau öffnen'], { type: 'panel', page: 'home', section:'boats', label: 'Boote' })
add(['tiere öffnen','stall öffnen'], { type: 'panel', page: 'home', section:'animals', label:'Tiere' })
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

// English has common, short action words like "sleep", "shoot" and "mount".
// Match the entire request, not substrings of an ordinary chat message. Keep
// the same game IDs and use the exact spellbook, weapon and recipe translations.
const englishKey = (line) => normalizeVoiceText(line)
  .replace(/^(?:please |can you |could you |i )/, '')
  .replace(/ please$/, '')
  .replace(/\b(?:an?|the|my)\b/g, '')
  .replace(/\s+/g, '')
// Exact localized names are the same ones shown in books and inventories.
const voicePacks = new Map()
const localizedKey = (line, lang) => lang === 'en' ? englishKey(line) : normalizeVoiceText(line)
  .normalize('NFD').replace(/\p{M}/gu, '')
  .replace(/^(?:s il te plait |por favor |puedes |peux tu )/, '')
  .replace(/ (?:s il te plait|por favor)$/, '')
  .replace(/\b(?:la|le|les|el|las|los|mi|mon|ma|un|une|una|l|des|du)\b/g, '')
  .replace(/\s+/g, '')

const aliases = {
  'cast': ['lance','lanza'], 'craft': ['fabrique','fabrica'], 'make': ['fabriquer','crear'],
  'brew': ['prépare','prepara'], 'bake': ['fais cuire','hornea'], 'cook': ['cuisine','cocina'],
  'forge': ['forge','forja'], 'sew': ['couds','cose'], 'build': ['construis','construye'],
  'carve': ['taille','talla'], 'write': ['écris','escribe'], 'drink': ['bois','bebe'],
  'eat': ['mange','come'], 'use': ['utilise','usa'], 'equip': ['équipe','equipa'],
  'draw': ['sors','saca'], 'open': ['ouvre','abre'], 'show': ['montre','muestra'],
  'heal': ['soigne','cura'], 'heal me': ['soigne-moi','cúrame'], 'healing': ['soin','curación'],
  'Sword': ['épée','espada'], 'Bow': ['arc','arco'], 'Staff': ['bâton','bastón'],
  'Crossbow': ['arbalète','ballesta'], 'Axe': ['hache','hacha'], 'Mace': ['masse','maza'],
  'Rapier': ['rapière','estoque'], 'Fists': ['poings','puños'],
  'Backpack': ['sac à dos','mochila'], 'inventory': ['inventaire','inventario'],
  'Crafting': ['artisanat','artesanía'], 'Spellbook': ['grimoire','grimorio'],
  'World map': ['carte du monde','mapa del mundo'], 'map': ['carte','mapa'],
  'Quests': ['quêtes','misiones'], 'Skills': ['compétences','habilidades'],
  'Guilds': ['guildes','gremios'], 'guild': ['guilde','gremio'], 'Bestiary': ['bestiaire','bestiario'],
  'Boats': ['bateaux','barcos'], 'Animals': ['animaux','animales'],
  'Home': ['maison','casa'], 'close menu': ['ferme le menu','cierra el menú'],
  'gather': ['ramasse','recoge'], 'gather herbs': ['cueille des herbes','recoge hierbas'],
  'chop wood': ['coupe du bois','corta madera'], 'chop tree': ['abats un arbre','tala un árbol'],
  'mine ore': ['extrais du minerai','extrae mineral'], 'attack': ['attaque','ataca'],
  'shoot': ['tire','dispara'], 'fish': ['pêche','pesca'], 'tame': ['apprivoise','doma'],
  'jump': ['saute','salta'], 'bandage': ['bandage','venda'], 'torch': ['torche','antorcha'],
  'light torch': ['allume la torche','enciende la antorcha'], 'torch off': ['éteins la torche','apaga la antorcha'],
  'mount': ['monte','monta'], 'dismount': ['descends','desmonta'], 'campfire': ['feu de camp','hoguera'],
  'light campfire': ['allume le feu de camp','enciende la hoguera'], 'leave boat': ['débarque','desembarca'],
  'sleep': ['dors','duerme'], 'rest': ['repose-toi','descansa'], 'stop': ['arrête','para'],
  'Taunt': ['provoque','provoca'], 'Meditate': ['médite','medita'], 'Track': ['piste','rastrea'],
  'Hide': ['cache-toi','escóndete'], 'Survey': ['arpente','explora'], 'Play music': ['joue de la musique','toca música'],
  'Song of peace': ['chant de paix','canto de paz'], 'Discord': ['discorde','discordia'],
  'Sleight of hand': ['tour de passe-passe','juego de manos'],
}

function buildCommands(lang) {
  const all = new Map()
  const en = name => t(name, lang)
  const local = word => lang === 'en' ? word : aliases[word]?.[lang === 'fr' ? 0 : 1] ?? word
  function register(cmd, phrases, verbs = ['']) {
    for (const phrase of phrases) {
      for (const verb of verbs) {
        const key = localizedKey(local(verb) + ' ' + local(phrase),lang)
        const options = all.get(key) || []
        if (!options.includes(cmd)) options.push(cmd)
        all.set(key, options)
      }
    }
  }
  const spellsEn = {
    fire: ['fireball'], heal: ['heal', 'heal me', 'healing'], ice: ['frost lance', 'ice lance'],
    ward: ['moon ward', 'moon shield'], bolt: ['thunderbolt'], spring: ['prayer of light', 'spring blessing'],
    recall: ['recall', 'return home', 'homecoming'], lifeflow: ['life stream', 'life flow'],
    light: ['lantern light'], portal: ['team portal', 'open portal'],
    firewall: ['fire wall', 'wall of fire'], frostfield: ['ice field', 'frost field', 'ice patch'],
    vortex: ['whirlwind', 'wind vortex'], trap: ['explosive trap', 'set trap'],
    hail: ['hail', 'ice rain'], meteors: ['meteor shower'], invisible: ['invisibility'],
    disguise: ['disguise'], chorus: ['chorus of life', 'group heal'], aegis: ['star wall', 'star ward'],
    burst: ['ring of fire', 'fire ring'], drain: ['blood pact'], chain: ['chain lightning'],
    blizzard: ['ice storm', 'blizzard'], meteor: ['starfall'],
  }
  for (const [spell, s] of Object.entries(spells)) {
    const label = en(s.name)
    register({ type: 'cast', spell, label }, [label, ...(spellsEn[spell] || [])], ['', 'cast'])
  }
  const extra = {
    potion: ['health potion', 'healing potion', 'potion'], mana: ['moon potion', 'mana potion'],
    energy: ['stamina potion'], swiftness: ['wind potion', 'speed potion'],
    ironhide: ['stone skin'], might: ['bear strength'], renewal: ['wellspring'],
    insight: ['star elixir'], sword: ['sword', 'steel blade'], armor: ['chain mail', 'armor'],
    bread: ['bread'], loaf: ['country bread'], roast: ['roast', 'meat'], arrow: ['arrows'],
    chest: ['building kit', 'construction kit'], lockpick: ['lockpick'], bandage: ['bandages'],
    torch: ['torches'], flute: ['flute'], lute: ['lute'], wand: ['staff', 'wand'],
    shield: ['shield'], rune: ['rune', 'travel rune'],
  }
  const skillActions = {
    alchemy: ['brew', 'mix'], cooking: ['cook', 'bake'], smith: ['forge', 'smith'],
    fletcher: ['fletch', 'carve', 'build'], craft: ['build', 'carve'],
    tailoring: ['sew'], tinker: ['build'], inscription: ['inscribe', 'write'],
  }
  for (const [item, recipe] of Object.entries(recipes)) {
    const label = en(names[item])
    register({ type: 'op', op: 'craft', item, label: 'Craft ' + label },
      [label, ...(extra[item] || [])], ['craft', 'make', ...(skillActions[recipe.skill] || [])])
  }
  for (const [item, potion] of Object.entries(elixirs)) {
    const label = en(potion.name)
    register({ type: 'op', op: 'drink', item, label }, [label, ...(extra[item] || [])], ['', 'drink', 'use'])
  }
  for (const item of ['bread', 'loaf', 'roast', 'fish']) {
    const label = en(names[item])
    register({ type: 'op', op: 'eat', item, label }, [label, ...(extra[item] || [])], ['eat'])
  }
  for (const [skill, phrases] of Object.entries({
    tactics: ['Taunt', 'war cry'], meditation: ['Meditate', 'meditation'],
    track: ['Track', 'tracking', 'look for tracks', 'search for tracks'],
    hide: ['Hide', 'sneak', 'stealth'], map: ['Survey', 'survey area', 'cartography'],
    music: ['Play music', 'sing', 'play lute', 'play flute'], peace: ['Song of peace', 'pacify'],
    discord: ['Discord', 'dissonance'], steal: ['Sleight of hand', 'coin trick', 'practice stealing'],
  })) register({ type: 'skill', skill, label: phrases[0] }, phrases)
  for (const [weapon, list] of Object.entries(techniques)) {
    list.forEach((move, index) => {
      const label = en(move.name)
      register({ type: 'maneuver', weapon, index, label }, [label], ['', 'use'])
    })
  }
  for (const [weapon, phrases] of Object.entries({
    blade: ['Sword', 'blade'], archery: ['Bow'], crossbow: ['Crossbow'], magic: ['Staff', 'wand', 'magic staff'],
    axe: ['Axe', 'battle axe'], mace: ['Mace'], fencing: ['Rapier'], wrestle: ['Fists', 'unarmed'],
  })) register({ type: 'weapon', weapon, label: phrases[0] }, phrases, ['draw', 'equip', 'switch to'])
  for (const [page, phrases] of Object.entries({
    bag: ['Backpack', 'inventory', 'bag'], craft: ['Crafting', 'crafting menu'],
    magic: ['Spellbook'], map: ['World map', 'map'], quests: ['Quests', 'quest log', 'journal'],
    skills: ['Skills'], guilds: ['Guilds', 'guild'], guidebook: ['Bestiary'],
  })) register({ type: 'panel', page, label: phrases[0] }, phrases, ['open', 'show'])
  for(const [section,label] of [['house','Home'],['boats','Boats'],['animals','Animals']])
    register({type:'panel',page:'home',section,label:local(label)},[label],['open','show'])
  register({ type: 'panel', page: '', label: 'Close' }, ['close menu', 'close window', 'close panel'])
  register({ type: 'act', key: 0, label: 'Gather' }, ['gather', 'gather herbs', 'pick herbs', 'interact',
    'chop wood', 'cut down tree', 'chop tree', 'mine ore', 'mine iron', 'mine stone', 'harvest'])
  register({ type: 'act', key: 1, label: 'Attack' }, ['attack', 'strike', 'shoot'])
  register({ type: 'act', key: 6, label: 'Fish' }, ['fish', 'cast line', 'go fishing', 'reel in'])
  register({ type: 'act', key: 7, label: 'Tame' }, ['tame', 'tame animal'])
  register({ type: 'act', key: 8, label: 'Healing potion' }, [en(names.potion), ...extra.potion], ['', 'drink', 'use'])
  register({ type: 'op', op: 'leap', label: 'Jump' }, ['jump', 'leap'])
  register({ type: 'op', op: 'bandage', label: 'Bandage' }, ['bandage', 'apply bandage', 'use bandage'])
  register({ type: 'op', op: 'torch', label: 'Torch' }, ['torch', 'torch on', 'torch off', 'light torch', 'put out torch'])
  register({ type: 'op', op: 'ride', label: 'Ride' }, ['mount', 'dismount', 'mount horse', 'get off horse'])
  register({ type: 'op', op: 'camp', label: 'Campfire' }, ['campfire', 'make camp', 'light campfire', 'start campfire'])
  register({ type: 'boatLeave', label: 'Leave boat' }, ['leave boat', 'disembark'])
  register({ type: 'sleep', label: 'Sleep' }, ['sleep', 'go to sleep', 'rest', 'log out', 'sign out', 'change character'])
  register({ type: 'stop', label: 'Stop' }, ['stop', 'halt'])
  return all
}

export function matchVoiceCommand(text, currentWeapon, lang = language()) {
  const norm = normalizeVoiceText(text)
  if (!norm) return null
  if (['en','fr','es'].includes(lang)) {
    if (!voicePacks.has(lang)) voicePacks.set(lang, buildCommands(lang))
    const options = voicePacks.get(lang).get(localizedKey(norm, lang))
    if (!options) return null
    const command = options.find((c) => c.weapon === currentWeapon) || options[0]
    return { ...command, label: lang === 'en' ? command.label : norm, phrase: norm, exact: true }
  }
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
