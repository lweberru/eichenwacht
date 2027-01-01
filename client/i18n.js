import { gameConfirm } from './confirmDialog.js'
import {specializationWords} from './specializationWords.js'
import { validLanguage as supported, languages, gameTitles } from './languages.js'
import { french, spanish } from './romance.js'
import { runeEnglish } from './runeLore.js'
import { herbWords } from './herbWords.js'
import { adventureWords } from './adventureWords.js'
import { startEnglish } from './startLanguage.js'
import { english as catalog } from './english.js'
import { martialEnglish } from './martialLanguage.js'




function initialLanguage() {
  if (typeof document === 'undefined' || typeof location === 'undefined') return 'de'
  const param = new URLSearchParams(location.search).get('lang')
  if (supported(param)) return param
  const cookie = document.cookie?.match(/(?:^|;\s*)ew_lang=(de|en|fr|es)(?:;|$)/)?.[1]
  if (cookie) return cookie
  try {
    const saved = localStorage.getItem('ew_lang')
    if (supported(saved)) return saved
  } catch {}
  return (
    (globalThis.navigator?.languages || [globalThis.navigator?.language])
      .map((l) => l?.split('-')[0])
      .find(supported) || 'de'
  )
}
let current = initialLanguage()
export const language = () => current
const dictionaries = {}
function dictionary(lang) {
  const english = Object.create(null)
  const memo = new Map()
  const word = /[\p{L}\d_]+/gu
  const phrases = new Map()
  const rendered = new Set()
  function add(dict) {
    Object.assign(english, dict)
    memo.clear()
    for (const [source, target] of Object.entries(dict)) {
      rendered.add(target)
      const first = source.match(word)?.[0]
      if (!first || !source.startsWith(first) || ['an', 'An', 'die', 'am'].includes(source)) continue
      if (!phrases.has(first)) phrases.set(first, [])
      phrases.get(first).push([source, target])
    }
    for (const rows of phrases.values()) rows.sort((a, b) => b[0].length - a[0].length)
  }

  const verb = {
    en: ['Inspect','Pick','Talk to','Enter','Leave','Attack','Tame','Return gear to','Recover gear from','Extinguish fire on'],
    fr: ['Examiner','Cueillir','Parler à','Entrer dans','Quitter','Attaquer','Apprivoiser','Rendre le matériel à','Récupérer le matériel de','Éteindre le feu sur'],
    es: ['Examinar','Recoger','Hablar con','Entrar en','Salir de','Atacar','Domar','Devolver el equipo a','Recuperar el equipo de','Apagar el fuego de'],
  }[lang]
  function translate(text) {
    if (Object.hasOwn(english, text)) return english[text]
    // Keep the surrounding punctuation from dialogue, hints and fragments.
    const part = text.match(/^([\s.„“”"·›•…:;!?|+\-–×/]*)(.*?)([\s.„“”"·›•…:;!?|+\-–×/]*)$/s)
    const key = part[2].replace(/\s+/g, ' ')
    if (rendered.has(key)) return text
    if (key.includes(' · ')) return part[1] + key.split(' · ').map(translate).join(' · ') + part[3]
    // Context prompts put the verb last in German. Keep character names intact.
    const gear = key.match(/^Gepäck (?:an (.+) zurückgeben|von (.+) bergen)$/)
    if (gear) return part[1] + (gear[1] ? verb[7] + ' ' + gear[1] : verb[8] + ' ' + gear[2]) + part[3]
    const fire = key.match(/^Feuer auf (.+) löschen$/)
    if (fire) return part[1] + verb[9] + ' ' + translate(fire[1]) + part[3]
    const action = key.match(/^(.+) (prüfen|pflücken|ansprechen|betreten|verlassen|angreifen|zähmen)$/)
    if (action && Object.hasOwn(english, action[1])) {
      const index = ['prüfen','pflücken','ansprechen','betreten','verlassen','angreifen','zähmen'].indexOf(action[2])
      return part[1] + verb[index] + ' ' + english[action[1]] + part[3]
    }
    const talk = key.match(/^Mit (.+) (?:reden|sprechen)$/)
    if (talk) return part[1] + verb[2] + ' ' + talk[1] + part[3]
    const exact = Object.hasOwn(english, key)
      ? english[key]
      : key === key.toUpperCase() && english[key[0] + key.slice(1).toLowerCase()]
    if (typeof exact === 'string') return part[1].replace(/„/g, '“') + exact + part[3].replace(/“/g, '”')
    let result = '',
      end = 0
    // Prefer entire phrases, including ones adjacent to numbers and dynamic names.
    for (const match of text.matchAll(word)) {
      if (match.index < end) continue
      const entries = phrases.get(match[0])
      if (!entries) continue
      for (const [de, en] of entries) {
        const next = match.index + de.length
        if (!text.startsWith(de, match.index) || /[\p{L}\d_]/u.test(text[next] || '')) continue
        result += text.slice(end, match.index) + en
        end = next
        break
      }
    }
    return (result + text.slice(end)).replace(/„(.*?)“/g, '“$1”')
  }
  function lookup(text) {
    if (memo.has(text)) return memo.get(text)
    const value = lang !== 'en' ? translate(text).replace(/\b(NO|SO|O|NW|SW|W)(?=\s*·\s*\d+\s*m\b)/g, dir => ({ NO: 'NE', SO: 'SE', O: 'E', NW: 'NO', SW: 'SO', W: 'O' })[dir]) : translate(text)
      .replace(/Talk to ([\p{L} -]+) (?:reden|speak|sprechen)\b/gu, 'Talk to $1')
      .replace(/\b(NO|SO|O)(?=\s*·\s*\d+\s*m\b)/g, (dir) => ({ NO: 'NE', SO: 'SE', O: 'E' })[dir])
      .replace(/(\d),(\d{1,2})(?!\d)/g, '$1.$2')
    if (memo.size >= 4096) memo.clear()
    memo.set(text, value)
    return value
  }
  return { add, lookup }
}

export function addPhrases(dict, lang = 'en') {
  if (!supported(lang) || lang === 'de') return
  const pack = dictionaries[lang] ??= dictionary(lang)
  pack.add(dict)
}
addPhrases(catalog)
addPhrases({'Ausdauer beim Sprinten':'sprint stamina cost'})
addPhrases({'Ausdauer beim Sprinten':'d’endurance en sprint'}, 'fr')
addPhrases({'Ausdauer beim Sprinten':'de aguante al esprintar'}, 'es')
addPhrases({ ...martialEnglish, ...runeEnglish })
addPhrases(startEnglish)
addPhrases(french, 'fr')
addPhrases(spanish, 'es')
for (const [i, lang] of ['en', 'fr', 'es'].entries())
  addPhrases(Object.fromEntries([...adventureWords,...herbWords,...specializationWords].map(row => [row[0], row[i + 1]])), lang)
addPhrases({
  "Brückenbauerin": "Bridge builder",
  "Prüf den Steg!": "Mind the footbridge!",
  "Hörst du das Holz singen?": "Can you hear the wood sing?",
  "Warum singt der Steg?": "Why does the bridge sing?",
  "Das hält bis zum Frühjahr.": "That will hold until spring.",
  "Quellhüter": "Spring keeper",
  "Frisches Quellwasser!": "Fresh spring water!",
  "Probier einen Schluck aus der Quelle.": "Try a sip from the spring.",
  "Wo entspringt das Wasser?": "Where does the water rise?",
  "Jetzt können wir die Krüge füllen.": "Now we can fill the jugs.",
  "Netzflickerin": "Net mender",
  "Haltet die Leinen fest!": "Hold the lines!",
  "Setz dich zu mir an die Netze.": "Sit with me by the nets.",
  "Wer hat dir das Knüpfen gezeigt?": "Who taught you to tie knots?",
  "Damit kommen die Boote heim.": "That will bring the boats home.",
  "Hafenapotheker": "Harbour apothecary",
  "Heilkräuter für die Reise!": "Healing herbs for your voyage!",
  "Was fehlt dir auf See?": "What do you need at sea?",
  "Woher stammen deine Kräuter?": "Where do your herbs come from?",
  "Die Krankenstube dankt dir.": "The infirmary thanks you.",
  "Feuerwart": "Beacon keeper",
  "Holz für die Nachtwache!": "Wood for the night watch!",
  "Siehst du das Licht über der Bucht?": "Can you see the light above the bay?",
  "Wie hältst du das Feuer am Leben?": "How do you keep the fire burning?",
  "Heute Nacht bleibt das Feuer an.": "The fire will burn all night."
}, 'en')
addPhrases({
  "Brückenbauerin": "Charpentière de ponts",
  "Prüf den Steg!": "Attention à la passerelle !",
  "Hörst du das Holz singen?": "Tu entends chanter le bois ?",
  "Warum singt der Steg?": "Pourquoi le pont chante-t-il ?",
  "Das hält bis zum Frühjahr.": "Ça tiendra jusqu’au printemps.",
  "Quellhüter": "Gardien de la source",
  "Frisches Quellwasser!": "Eau de source fraîche !",
  "Probier einen Schluck aus der Quelle.": "Goûte un peu d’eau de la source.",
  "Wo entspringt das Wasser?": "Où naît la source ?",
  "Jetzt können wir die Krüge füllen.": "On peut remplir les cruches.",
  "Netzflickerin": "Ramendeuse",
  "Haltet die Leinen fest!": "Tenez les amarres !",
  "Setz dich zu mir an die Netze.": "Assieds-toi près des filets.",
  "Wer hat dir das Knüpfen gezeigt?": "Qui t’a appris à faire des nœuds ?",
  "Damit kommen die Boote heim.": "Les bateaux pourront rentrer.",
  "Hafenapotheker": "Apothicaire du port",
  "Heilkräuter für die Reise!": "Des plantes pour le voyage !",
  "Was fehlt dir auf See?": "Que te manque-t-il en mer ?",
  "Woher stammen deine Kräuter?": "D’où viennent tes plantes ?",
  "Die Krankenstube dankt dir.": "L’infirmerie te remercie.",
  "Feuerwart": "Gardien du feu",
  "Holz für die Nachtwache!": "Du bois pour la garde !",
  "Siehst du das Licht über der Bucht?": "Vois-tu le feu sur la baie ?",
  "Wie hältst du das Feuer am Leben?": "Comment entretiens-tu le feu ?",
  "Heute Nacht bleibt das Feuer an.": "Le feu brûlera toute la nuit."
}, 'fr')
addPhrases({
  "Brückenbauerin": "Constructora de puentes",
  "Prüf den Steg!": "¡Cuidado con la pasarela!",
  "Hörst du das Holz singen?": "¿Oyes cantar a la madera?",
  "Warum singt der Steg?": "¿Por qué canta la pasarela?",
  "Das hält bis zum Frühjahr.": "Aguantará hasta la primavera.",
  "Quellhüter": "Guardián del manantial",
  "Frisches Quellwasser!": "¡Agua fresca de manantial!",
  "Probier einen Schluck aus der Quelle.": "Prueba el agua del manantial.",
  "Wo entspringt das Wasser?": "¿Dónde nace el agua?",
  "Jetzt können wir die Krüge füllen.": "Ya podemos llenar las jarras.",
  "Netzflickerin": "Redera",
  "Haltet die Leinen fest!": "¡Sujetad los cabos!",
  "Setz dich zu mir an die Netze.": "Siéntate conmigo junto a las redes.",
  "Wer hat dir das Knüpfen gezeigt?": "¿Quién te enseñó a hacer nudos?",
  "Damit kommen die Boote heim.": "Así volverán los barcos.",
  "Hafenapotheker": "Boticario del puerto",
  "Heilkräuter für die Reise!": "¡Hierbas para el viaje!",
  "Was fehlt dir auf See?": "¿Qué necesitas en el mar?",
  "Woher stammen deine Kräuter?": "¿De dónde vienen tus hierbas?",
  "Die Krankenstube dankt dir.": "La enfermería te lo agradece.",
  "Feuerwart": "Guardián de la hoguera",
  "Holz für die Nachtwache!": "¡Leña para la guardia!",
  "Siehst du das Licht über der Bucht?": "¿Ves la luz sobre la bahía?",
  "Wie hältst du das Feuer am Leben?": "¿Cómo mantienes vivo el fuego?",
  "Heute Nacht bleibt das Feuer an.": "El fuego arderá toda la noche."
}, 'es')

export function t(text, lang = current) {
  if (lang === 'de' || !supported(lang) || typeof text !== 'string' || !/[a-zäöüß]|\d,\d/i.test(text)) return text
  return dictionaries[lang].lookup(text)
}
export function setLanguage(lang) {
  if (!supported(lang)) return
  current = lang
  if (typeof document === 'undefined') return
  document.dispatchEvent(new Event('ew-language'))
  try {
    document.cookie = 'ew_lang=' + lang + '; Path=/; Max-Age=31536000; SameSite=Lax'
    localStorage.setItem('ew_lang', lang)
  } catch {}
  localizePage()
}

// Templates render HTML in many different game panels. Work with text nodes and
// descriptive attributes only. IDs, form data, commands and HTML never go through
// the dictionary. Remember the source so switching languages needs no reload.
const sources = new WeakMap()
const attributes = ['aria-label', 'placeholder', 'title', 'alt']
const skip = 'script,style,textarea,code,[translate="no"],[contenteditable="true"]'
function update(node, attribute) {
  const parent = attribute ? node : node.parentElement
  if (!parent || parent.closest(skip)) return
  const raw = attribute ? node.getAttribute(attribute) : node.data
  if (!raw || !raw.trim()) return
  const key = attribute || 'text'
  const previous = sources.get(node)
  const before = previous?.[key]
  const source = before && before.display === raw ? before.original : raw
  const display = parent.classList.contains('dir-e') ? (current === 'de' ? 'O' : 'E') :
    parent.classList.contains('dir-w') ? (['fr','es'].includes(current) ? 'O' : 'W') : t(source)
  if (display === raw) return
  if (!previous) sources.set(node, { [key]: { original: source, display } })
  else previous[key] = { original: source, display }
  if (attribute) node.setAttribute(attribute, display)
  else {
    if (parent.tagName === 'OPTION' && !parent.hasAttribute('value')) parent.value = parent.value
    node.data = display
  }
}
function scan(root) {
  if (root.nodeType === 3) return update(root)
  if (root.nodeType !== 1 || root.closest(skip)) return
  for (const name of attributes) if (root.hasAttribute(name)) update(root, name)
  for (let child = root.firstChild; child; child = child.nextSibling) scan(child)
}
let observer
export function localizePage() {
  observer?.disconnect()
  document.documentElement.lang = current
  document.title = gameTitles[current]
  scan(document.documentElement)
  if (current !== 'de') {
    observer ??= new MutationObserver((records) => {
      for (const r of records) {
        if (!r.target.isConnected) continue
        if (r.type === 'childList') {
          for (const node of r.addedNodes) if (node.isConnected) scan(node)
        } else update(r.target, r.attributeName)
      }
    })
    observer.observe(document.documentElement, {
      subtree: true,
      characterData: true,
      childList: true,
      attributes: true,
      attributeFilter: attributes,
    })
  }
}
export function hasSource(el, value) {
  if (current === 'de' || !el.firstChild || el.firstChild !== el.lastChild) return false
  const src = sources.get(el.firstChild)?.text
  return !!src && src.display === el.firstChild.data && src.original === value
}
let explicitLang = typeof location !== 'undefined' && supported(new URLSearchParams(location.search).get('lang'))
let translateChat = true
export const loginLanguage = () => ({ lang: current, explicitLang })
export function languagePicker(chat = false) {
  return (
    '<div class="language-picker"><label translate="no"><span aria-hidden="true">◎</span> <select data-language aria-label="Sprache / Language / Langue / Idioma">' +
    Object.entries(languages).map(([code, name]) =>
      '<option value="' + code + '"' + (current === code ? ' selected' : '') + '>' + name + '</option>'
    ).join('') + '</select></label>' +
    (chat
      ? '<label><input type="checkbox" data-translate-chat ' +
        (translateChat ? 'checked' : '') +
        '> Chat automatisch übersetzen</label>' +
        '<small>Anderssprachige Nachrichten werden zur Übersetzung an den KI-Dienst gesendet. Im Chat kannst du das Original anzeigen.</small>'
      : '') +
    '</div>'
  )
}
export function receivePreferences(prefs) {
  explicitLang = false
  translateChat = prefs.translateChat !== false
  if (current !== prefs.lang) setLanguage(prefs.lang)
  for (const picker of document.querySelectorAll('[data-language]')) picker.value = current
  for (const toggle of document.querySelectorAll('[data-translate-chat]')) toggle.checked = translateChat
}
export function initLanguages(send) {
  localizePage()
  document.addEventListener('change', (e) => {
    if (e.target.matches('[data-language]')) {
      explicitLang = true
      setLanguage(e.target.value)
      if (new URLSearchParams(location.search).has('lang')) {
        const url = new URL(location.href)
        url.searchParams.delete('lang')
        history.replaceState(history.state, '', url)
      }
      if (!e.target.closest('[data-stage="login"],[data-stage="register"],[data-stage="resetPassword"]')) {
        send({ op: 'preferences', lang: current })
      }
    }
    if (e.target.matches('[data-translate-chat]')) {
      translateChat = e.target.checked
      send({ op: 'preferences', translateChat })
    }
  })
}
export function chatLine(line, text, packet, author) {
  line.translate = false
  line.textContent = text
  if (author) {
    // Replace only the label immediately before the body, even if it mentions other names.
    const body = packet.whisper ?? packet.guildChat ?? packet.chat
    const suffix = author.textContent + ' · ' + body
    if (text.endsWith(suffix)) {
      line.textContent = text.slice(0, -suffix.length)
      line.append(author, document.createTextNode(' · ' + body))
    }
  }
  if (!packet?.original) return
  const details = document.createElement('details')
  const summary = document.createElement('summary')
  summary.textContent = 'Original · ' + (supported(packet.translatedFrom) ? packet.translatedFrom.toUpperCase() : 'DE')
  details.append(summary, document.createTextNode(packet.original))
  line.append(details)
}
export const confirmText = (text, options) => gameConfirm(t(text), current, options)

for (const [i,lang] of ['en','fr','es'].entries()) {
  const flight = [
    ['Um Mitternacht (Berliner Zeit) erhält die erste Figur ohne KI- oder Adminstatus den Himmelsdrachen bis zur nächsten Vergabe. Du findest ihn unter Heim & Tiere → Tiere.','At midnight Berlin time the highest-ranked non-admin human character borrows the sky dragon until the next award. Find it under Home & animals → Animals.','À minuit, heure de Berlin, le dragon céleste est prêté au premier personnage hors IA et admins jusqu’à la prochaine attribution. Retrouvez-le dans Maison et animaux → Animaux.','A medianoche, hora de Berlín, el primer personaje que no sea IA ni administrador recibe el dragón celeste hasta la próxima entrega. Está en Hogar y animales → Animales.'],
    ['Jede Nacht um 0 Uhr (Berliner Zeit) erhält die höchste persönliche Saisonwertung aus 1v1, 2v2 und 4v4 den Leihdrachen. KI und Admins zählen nicht. Du findest ihn unter Heim & Tiere → Tiere.','At midnight Berlin time the highest individual season rating across 1v1, 2v2 and 4v4 earns the dragon loan. AI and admins are excluded. Find it under Home & animals → Animals.','À minuit, heure de Berlin, le dragon est prêté au meilleur score individuel de la saison en 1v1, 2v2 ou 4v4, hors IA et admins. Retrouvez-le dans Maison et animaux → Animaux.','A medianoche, hora de Berlín, el dragón se presta a quien tenga la mejor puntuación individual de la temporada en 1v1, 2v2 o 4v4, sin IA ni administradores. Está en Hogar y animales → Animales.'],
    ['Leihgabe bis Mitternacht','On loan until midnight','Prêt jusqu’à minuit','En préstamo hasta medianoche'],
    ['Weltrang und Arena','World and arena','Monde et arène','Mundo y arena'],
    ['Leihdrache','Dragon on loan','Dragon prêté','Dragón prestado'],
    ['Himmelsdrache · Leihgabe im Stall','Sky dragon · On loan in your stable','Dragon céleste · En prêt dans votre écurie','Dragón celeste · En préstamo en tu establo'],
    ['Himmelsdrache · Leihgabe beendet','Sky dragon · Loan ended','Dragon céleste · Fin du prêt','Dragón celeste · Fin del préstamo'],
    ['Himmelsdrache','Sky dragon','Dragon céleste','Dragón celeste'],
    ['Abheben','Take off','Décoller','Despegar'],
    ['Im Vorwärtsflug steuert dein Blick die Höhe. Zum Landen auf freien Boden zusteuern.',
      'Look up or down while flying forward to change altitude. Descend towards clear ground to land.',
      'En avançant, regarde vers le haut ou le bas pour changer d’altitude. Descends vers un terrain dégagé pour atterrir.',
      'Al avanzar, mira arriba o abajo para cambiar de altura. Desciende hacia un terreno despejado para aterrizar.'],
    ['Hoch','Ascend','Monter','Subir'],
    ['Runter','Descend','Descendre','Bajar'],
    ['Bild auf','Page Up','Page précédente','Re Pág'],
    ['Bild ab','Page Down','Page suivante','Av Pág'],
    ['Landung gesperrt','Cannot land','Atterrissage impossible','No puedes aterrizar'],
    ['Dach','Roof','Toit','Tejado'],
    ['Baum','Tree','Arbre','Árbol'],
    ['Fels','Rock','Rocher','Roca'],
    ['Wasser','Water','Eau','Agua'],
    ['Mauer oder Zaun','Wall or fence','Mur ou clôture','Muro o valla'],
    ['Bodenhindernis','Obstacle','Obstacle au sol','Obstáculo'],
    ['Kartenrand','Map edge','Bord de la carte','Límite del mapa'],
    ['Bitte zuerst landen.','Land first.','Atterris d’abord.','Aterriza primero.'],
    ['Flug abgebrochen.','Flight cancelled.','Vol annulé.','Vuelo cancelado.'],
    ['Zum Start brauchst du Ruhe und freien, trockenen Boden.','Take off out of combat on clear, dry ground.','Décolle hors combat sur un sol sec et dégagé.','Despega fuera de combate en terreno despejado y seco.'],
    ['Belohnung · Flug 17 m/s · Start nur außerhalb des Kampfes','Reward · Flight 17 m/s · Take off out of combat','Récompense · Vol 17 m/s · Décollage hors combat','Recompensa · Vuelo 17 m/s · Despega fuera de combate'],
  ]
  addPhrases(Object.fromEntries(flight.map(row=>[row[0],row[i+1]])),lang)
}

const areaAiming = [
  ['Ziel nicht verfügbar', 'Target unavailable', 'Cible indisponible', 'Objetivo no disponible'],
  ['Ziel außerhalb des Blickwinkels', 'Target outside your field of view', 'Cible hors du champ de vision', 'Objetivo fuera del campo de visión'],
  ['Angreifer anvisiert', 'Targeting attacker', 'Attaquant ciblé', 'Apuntando al atacante'],
  ['Ziel des automatischen Angriffs', 'Auto-attack target', 'Cible de l’attaque automatique', 'Objetivo del ataque automático'],
  ['Gegner in Blickrichtung', 'Enemy ahead', 'Ennemi en face', 'Enemigo al frente'],
  ['Fläche vor dir', 'Area in front of you', 'Zone devant toi', 'Área delante de ti'],
  ['Zauber abgebrochen', 'Spell cancelled', 'Sort annulé', 'Hechizo cancelado'],
]
for (const [i, lang] of ['en', 'fr', 'es'].entries())
  addPhrases(Object.fromEntries(areaAiming.map(row => [row[0], row[i + 1]])), lang)
