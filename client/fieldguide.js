import { favoredRunes, runeKinds } from './runeLore.js'
import { species, floors as depths } from './depths.js'
import { regions } from './bestiary.js'
import { affinitySummary, monsterAffinities } from './affinity.js'
import { odds } from './taming.js'
import { weapons } from './progression.js'
import { gear, places, qualities, slots } from './gear.js'
import {
  bosses,
  favored,
  strongTypes,
  relicId,
  rates,
  martialRates,
  bossFocusHint,
  bossRecoveryHint,
  sourceNames,
  percent,
  totalChance,
  focusChance,
  crownTier,
} from './finds.js'
import { names } from './world.js'
export const farmAnimals = { cow: { name: 'Kuh', hp: 85 }, pig: { name: 'Schwein', hp: 47 } }
export function habitat(type) {
  if (farmAnimals[type]) return 'Weide · Bauernhof'
  if (type === 'dragon') return 'Drachenüberfall'
  const locations = depths.filter((d) => d.packs.some(([k]) => k === type)).map((d) => d.name)
  if (locations.length) return locations.join(' · ')
  return regions[species[type].habitat] || (type.startsWith('orc') ? 'Orklager · Orkbande' : 'Wildnis')
}
export function preferences(type) {
  return (
    favored[type]
      ?.map((key) => {
        const v = gear[slots[key][0]]
        return v.damage ? weapons[key].name : places[v.place]
      })
      .join(' · ') || '–'
  )
}
function equipmentGuide(martial) {
  const table = martial ? martialRates : rates
  const rows = Object.entries(table)
    .map(
      ([k, row]) =>
        '<tr><th>' +
        sourceNames[k] +
        '</th><td>' +
        percent(totalChance(k, table)) +
        '</td>' +
        row
          .map(
            (n, i) =>
              '<td style="color:' + qualities[i + 1].color + '">' + (n ? percent(n) : '–') + '</td>',
          )
          .join('') +
        '</tr>',
    )
    .join('')
  const legends = Object.entries(bosses)
    .map(([type, title]) => {
      const v = gear[relicId(type)]
      return (
        '<div><strong>' +
        title +
        ' · ' +
        species[type].name +
        '</strong><b>' +
        v.name +
        '</b><small>' +
        v.power +
        '</small></div>'
      )
    })
    .join('')
  return (
    '<p>Bei gewöhnlichen Gegnern und Champions gilt die volle Chance ab 20 % Beitrag, die halbe bei 10 %. Nach 60 Sekunden ohne Beitrag verfällt der Anspruch.</p>' +
    '<p>' + bossRecoveryHint + '</p>' +
    '<p>Bei Weltbossen zählt dein Beitrag 90 Sekunden. Für volle Beute brauchst du bei 4 Beteiligten 20 %, bei 8 nur 10 % und ab 16 nur 5 %. Schaden, erlittene Treffer und wirksame Heilung anderer zählen.</p>' +
    '<p>Mehrere Teams empfohlen. Letzter Treffer bringt dem Team bei voller Beteiligung je eine weitere Bossmarke und 100 Gold.</p>' +
    '<p>Für die Gruppengröße zählen nur aktive Überlebende mit mindestens 2 % Beitrag. Wer den letzten Treffer landet, braucht ebenfalls 2 %, um den Teambonus auszulösen. Für den Bonus musst du beim letzten eigenen Beitrag bereits im Siegerteam gewesen sein und die volle Beuteschwelle erreichen.</p>' +
    '<div class="loot-rates" data-scroll><table><thead><tr><th>Quelle</th><th>Gesamt</th>' +
    qualities
      .slice(1)
      .map((q) => '<th style="color:' + q.color + '">' + q.name + '</th>')
      .join('') +
    '</tr></thead><tbody>' +
    rows +
    '</tbody></table></div>' +
    '<p>Für die stärkeren Arten gelten eigene Chancen ab mittlerer Gefahr. Dazu gehören ' +
    strongTypes.map((t) => species[t].name).join(', ') +
    '. Im Eisenschlund und bei Überfällen in extremen Gebieten gilt die höchste Stufe. Bei anderen Überfällen gilt mindestens die schwere Stufe.</p>' +
    (martial ? '<p>' + bossFocusHint + '</p>' : '') +
    (martial ? '<p>Bei der normalen Auswahl nach Kreatur würfelt das Spiel in ' :
      '<p>Bei einem Ausrüstungsfund würfelt das Spiel in ') +
    Math.round(100 * focusChance) +
    ' % der Fälle unter den bevorzugten Arten der Kreatur, sonst unter allen 18 Arten. Die Vorlieben stehen im Bestiarium. Mythische Ringe sind fest an ihren Weltboss gebunden. Im Finale der Hauptgeschichte wählst du einmalig ein Stück (' +
    qualities[crownTier].name +
    ').</p>' +
    '<h3>Siegelringe der Weltbosse</h3><p>Nur der genannte Boss kann diesen Ring hinterlassen. Alle acht geben +5 % Waffenschaden und benötigen Magieresistenz 85.</p><div class="boss-rings">' +
    legends +
    '</div>'
  )
}
export const tamingHint = '<p>Das Futter wird sofort verbraucht. Bleib fünf Sekunden in Sichtweite und höchstens vier Meter vom Tier entfernt. Eine andere Aktion oder Schaden am Tier bricht den Versuch ab. Jeder abgeschlossene Versuch bringt 20 Punkte (2 beim selben Tier innerhalb einer Minute), auch bei einem Fehlschlag oder vollem Stall.</p>'

export function guide(filter, button, player) {
  const list = Object.entries({ ...species, ...farmAnimals })
  const filters = {
    shop: 'Alle',
    finds: 'Beutechancen',
    pet: 'Zähmbar',
    ride: 'Pferde',
    surface: 'Wildnis',
    depth: 'Dungeons',
    raid: 'Orks',
  }
  let html = '<div class="modes"><button data-go="home" data-section="animals">‹ Heim & Tiere</button>'
  for (const [k, v] of Object.entries(filters)) html += button(v, 'tab', k, k === filter)
  if (filter === 'finds') return html + '</div>' + equipmentGuide(player?.arts)
  html += '</div>'
  if (filter === 'pet' || filter === 'ride') html += tamingHint
  html += '<div class="bestiary-grid">'
  for (const [k, s] of list) {
    const dungeon = depths.some((d) => d.packs.some(([type]) => type === k)) || !!s.dungeonBoss,
      raid = k.startsWith('orc') || !!s.bastion
    if (
      (filter === 'depth' && !dungeon) ||
      (filter === 'surface' && (dungeon || raid)) ||
      (filter === 'ride' && !s.pace) ||
      (filter === 'pet' && !s.tame) ||
      (filter === 'raid' && !raid)
    )
      continue
    html +=
      '<article><canvas aria-hidden="true" data-species="' + k + '"></canvas><section><strong>' +
      s.name +
      '</strong><small>' +
      habitat(k) +
      '</small><small>' +
      s.hp +
      ' LP · ' +
      (s.dmg ? s.dmg + ' Schaden' + (s.magic ? ' · Magie' : '') : 'Friedlich') +
      '</small><small class="sys">' +
      (farmAnimals[k] ? 'Geschützt · Töten kostet Karma' : s.tame
        ? (s.pace
            ? 'Zähmen ' + s.need + ' · Reiten ' + s.ride + ' · ' + s.amount + ' × '
            : 'Zähmen · ') +
          names[s.food] +
          (player ? ' · ' + odds(player, k) + '\u00a0%' : '')
        : [
            s.aquatic ? 'Nur Wasser' : s.amphibious ? 'Land & Wasser' : '',
            s.range ? s.range + ' m' : 'Nahkampf',
            s.slow ? 'Verlangsamt' : '',
          ]
            .filter(Boolean)
            .join(' · ')) +
      '</small>' +
      (s.dmg && player?.arts && favoredRunes[k] ? '<small class="find-focus">Runen · ' +
        favoredRunes[k].map(id => runeKinds[id].name).join(' · ') + '</small>' : '') +
      (s.dmg && monsterAffinities[k] ? '<small class="sys">' + affinitySummary(k) + '</small>' : '') +
      (s.dmg ? '<small class="find-focus">Bevorzugt · ' + preferences(k) + '</small>' : '') +
      '</section></article>'
  }
  return html + '</div>'
}
