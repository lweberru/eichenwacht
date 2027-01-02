import { exercises, pointsFor, rank, weaponPractice } from './progression.js'
import { practicePreview, warmup } from './recovery.js'

const tips = {
  tactics: ['Verspotten mit Gegnerkontakt gibt 4.', 'Taunting enemies grants 4.'],
  magic: ['Wirksame Gruppenheilung für andere gibt 2.', 'Group healing that restores others’ health grants 2.'],
  heal: ['Einmal je wirksamer Heilung, auch bei Lebensstrom.', 'Once per effective heal, including healing over time.'],
  resist: ['Kämpfe gegen Zauberwirker. Je Angreifer höchstens einmal pro Sekunde.', 'Fight spellcasters. At most once per attacker per second.'],
  evaluate: ['Einmal pro Trefferzauber oder wirksamer Fläche.', 'Once per successful spell or effective area.'],
  meditation: ['Ab 10 Mana alle 40 s, sonst 1.', 'Restore 10+ mana every 40 s. Otherwise 1.'],
  spirit: ['Schutz oder Segen muss etwas bewirken.', 'Protection or a blessing must have an effect.'],
  firemaking: ['Auch bei Fehlschlag. Alle 3 min, sonst 1.', 'Failures count. Every 3 min, otherwise 1.'],
  climb: ['Gleicher Absatz innerhalb einer Minute gibt 1.', 'Repeating a ledge within a minute grants 1.'],
  tame: ['Dasselbe Tier innerhalb einer Minute gibt 2.', 'The same animal within a minute grants 2.'],
  vet: ['Füttern gibt 12.', 'Feeding grants 12.'],
  track: ['Wechsle die Spur oder bewege dich 30 m, sonst 1.', 'Change targets or move 30 m, otherwise 1.'],
  map: ['Neues 40-m-Feld oder nach 32 anderen Feldern.', 'New 40 m square or after 32 other squares.'],
  trade: ['Eigene Ware, bis 5 Stück je Verkauf. Fremdware gibt 1.', 'Your own goods, up to 5 per sale. Resold goods grant 1.'],
  steal: ['Trick alle 4 s. Diebstahl gibt 6 je Opfer alle 10 min.', 'Trick every 4 s. Theft grants 6 per victim every 10 min.'],
  locks: ['Übung am Markt. Truhen und Zellentore geben 36.', 'Practice at the market. Chests and cell gates grant 36.'],
  hide: ['8 s verborgen oder 4 m geschlichen, sonst 1.', 'Hide for 8 s or sneak 4 m, otherwise 1.'],
  music: ['Mit Ausdauergewinn alle 6 s, sonst 1. Je Zuhörer 15 s Pause.', 'Restore stamina every 6 s, otherwise 1. Each listener needs 15 s.'],
  peace: ['Mindestens ein neues Ziel, sonst 1.', 'At least one new target, otherwise 1.'],
  discord: ['Erst nach Ende der Schwächung, sonst 1.', 'Wait for the effect to expire, otherwise 1.'],
}
export const practiceTip = (key,en=false) => tips[key]?.[en ? 1 : 0] || ''
const format = (n,en) => String(+n.toFixed(4)).replace('.',en ? '.' : ',')
export function practiceRate(key,en=false) {
  const full = format(pointsFor(key,50),en)
  if (!Object.hasOwn(weaponPractice,key)) return full
  return '1 → ' + full + (en ? ' from 50' : ' ab 50')
}
export function practiceInfo(p,key,en=false) {
  const level = rank(p,key)
  if (level >= 100) return ''
  const need = exercises(level), have = p.practice?.[key] || 0
  const base = Math.min(pointsFor(key,level),need)
  const next = base * practicePreview(p,key)
  const warm = warmup(p,key)
  // Assume continued regular use. Only the remaining warm-up exercises
  // are discounted. Long recovery periods may end before the estimate.
  const remaining = need - have
  const early = warm ? Math.min(warm.left, Math.ceil(remaining / next)) : 0
  const normal = base * (p.recoveryEnd > (p.activeMs || 0) ? 0.75 : 1)
  const count = early + Math.max(0, Math.ceil((remaining - early * next) / normal - 1e-8))
  const hint = practiceTip(key,en)
  return format(have,en) + ' / ' + need + (en ? ' points' : ' Punkte') +
    ' · +' + format(next,en) + (en ? ' per use' : ' je Einsatz') +
    (en ? ' · ~' : ' · noch ca. ') + count + ' ×' +
    (hint ? '<br>' + hint : '')
}
