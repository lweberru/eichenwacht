import { farms } from './farms.js'
import { t } from './i18n.js'
import { castle, landmarks, ruins, spells } from './world.js'
import { depths, species } from './depths.js'
import { camps, bastions } from './frontier.js'
import { ports, settlements, sights, wards } from './provinces.js'
import { attributes, maxima } from './progression.js'
import { mounts } from './mounts.js'
import { fields, options, outfits } from './appearance.js'

// Accept pasted coordinates from the map, iPad typography and localized decimals.
export function teleportPoint(text) {
  const match = text.trim().replace(/[−–—‑﹣－]/g, '-').match(
    /^(-?\d{1,4}(?:[.,]\d+)?)(?:\s*[/;]\s*|,\s+|\s+)(-?\d{1,4}(?:[.,]\d+)?)$/,
  )
  if (!match) return
  return { x: Number(match[1].replace(',', '.')), z: Number(match[2].replace(',', '.')) }
}

export const resources = { hp: 'Leben', mp: 'Mana', sp: 'Ausdauer' }
export const values = { ...attributes, ...resources, karma: 'Karma', bounty: 'Kopfgeld', gold: 'Gold' }
export const bounds = (key, p) =>
  Object.hasOwn(attributes, key)
    ? [25, 100]
    : Object.hasOwn(resources, key)
      ? [key === 'hp' ? 1 : 0, maxima(p)[key]]
      : [key === 'karma' ? -1000000 : 0, 1000000]
export const places = [
  ...settlements.map((o) => [o.name, 'Orte', o]),
  ...ports.map((o) => ['Hafen ' + o.name, 'Häfen', o]),
  ...wards.map((o) => [o.quarter, 'Viertel', o]),
  ...[castle, ...landmarks, ...sights].map((o) => [o.title, 'Sehenswürdigkeiten', o]),
  ...farms.map((o) => ['Hof ' + o.title, 'Bauernhöfe', o]),
  ...ruins.map(([x, z, title]) => [title, 'Ruinen', { x, z }]),
  ...depths.map((o) => [o.name, 'Dungeoneingänge', o.gate]),
  ...camps.map((o) => [o.name, 'Orklager', o]),
  ...bastions.map((o) => [o.name + ' · ' + o.kind, 'Bastionen', o]),
]
export const titles = (data) => Object.fromEntries(Object.entries(data).map(([k, v]) => [k, v.name]))
export const spellNames = titles(spells)
export const pets = titles(
  Object.fromEntries(Object.entries(species).filter(([k, v]) => v.tame && !Object.hasOwn(mounts, k))),
)
export const looks = { ...fields, outfit: 'Kleidung', color: 'Wappenfarbe' }
export const choices = {
  ...options,
  outfit: outfits.map((o) => o.name),
  color: ['Türkis', 'Violett', 'Rot', 'Blau', 'Grün'],
}
export const supplies = [
  'sword4',
  'wand4',
  'bow4',
  'armor4',
  'shield4',
  'helm4',
  'legs4',
  'boots4',
  'shoulders4',
  'gorget4',
  'cloak4',
  'ring4',
  'amulet4',
  'bracers4',
  'arrow',
  'bandage',
  ...new Set(Object.values(spells).flatMap((o) => Object.keys(o.cost || {}))),
]
// Accept the middle dot from inventory labels, plain spaces and typed periods.
export function itemLabel(text) {
  return text.replace(/\s*[·.]\s*/gu, ' ')
}
export function normalized(s) {
  return s
    .toLowerCase()
    .replaceAll('ß', 'ss')
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .trim()
    .replace(/\s+/g, ' ')
}
const en = (name) => t(name, 'en')
const examples = [
  ['/test 100', '/test 100', 'Eigene Werte, Fertigkeiten und Sprüche vorübergehend maximieren'],
  ['/verbrauch an', '/costs on', 'Im Test wieder Zutaten, Pfeile und Waffenschärfe verbrauchen'],
  ['/verbrauch aus', '/costs off', 'Im Test ohne Zutaten, Pfeile und Verschleiß kämpfen (Voreinstellung)'],
  ['/test aus', '/test off', 'Ursprüngliche Werte und Zauber wiederherstellen'],
  ['/skill Magie 80', '/skill Magic 80', 'Eine Fertigkeit setzen. „alle“ setzt alle Fertigkeiten.'],
  ['/wert Stärke 90', '/stat Strength 90', 'Grundwert, Leben, Mana, Ausdauer, Gold, Karma oder Kopfgeld setzen'],
  ['/zauber Feuerwand an', '/spell ' + en('Feuerwand') + ' on', 'Einen Spruch oder „alle“ lernen bzw. mit „aus“ vergessen'],
  ['/heilen', '/heal', 'Leben, Mana und Ausdauer auffüllen'],
  ['/item Glutharz 20', '/item ' + en('Glutharz') + ' 20', 'Bestand auf eine Menge setzen. Null entfernt den Gegenstand.'],
  ['/paket', '/kit', 'Legendäre Ausrüstung, Pfeile, Verbände und Zutaten dauerhaft ergänzen'],
  ['/ausrüsten Erstes Licht', '/equip ' + en('Erstes Licht'), 'Eine vorhandene Waffe oder Rüstung anlegen'],
  ['/reparieren', '/repair', 'Alle Waffen reparieren'],
  ['/reittier Frostschimmel an', '/mount ' + en('Frostschimmel') + ' on', 'Reittier hinzufügen oder mit „aus“ entfernen'],
  ['/tier Waldwolf 2', '/pet ' + en('Waldwolf') + ' 2', 'Anzahl der Begleiter einer Art setzen'],
  ['/look Volk Waldelf', '/look Ancestry Wood elf', 'Aussehen ändern, etwa /look Kleidung Seidenrobe'],
  ['/name Arin', '/name Arin', 'Figur umbenennen'],
  ['/tp arena 1', '/tp arena 1', 'Arenen 1–4 besichtigen · /tp arena aus'],
  ['/tp arena aus', '/tp arena aus', 'Besichtigung beenden'],
  ['/tp Dornhafen', '/teleport Dornhafen', 'Zu einem Ort, einer Sehenswürdigkeit oder einem NPC'],
  ['/tp @Ada', '/tp @Ada', 'Zu einer aktiven Figur, auch mit Leerzeichen im Namen'],
  ['/tp 245 81', '/tp 245 81', 'Zu freien Koordinaten auf der Oberfläche'],
  ['/admin', '/admin', 'Figuren bearbeiten. Mit /admin Ada direkt auswählen.'],
  ['/für Ada /skill Magie 80', '/for Ada /skill Magic 80', 'Gezielt eine andere Figur ändern, auch offline'],
  ['/hilfe', '/help', 'Diese Befehle anzeigen'],
]
export const help = examples.map(([cmd, , text]) => [cmd, text])
export const englishHelp = examples.map(([, cmd, text]) => [cmd, text])
