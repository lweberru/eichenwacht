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
  sourceNames,
  percent,
  totalChance,
  focusChance,
  crownTier,
} from './finds.js'
import { names } from './world.js'
export function habitat(type) {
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
function equipmentGuide() {
  const rows = Object.entries(rates)
    .map(
      ([k, row]) =>
        '<tr><th>' +
        sourceNames[k] +
        '</th><td>' +
        percent(totalChance(k)) +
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
    '<p>Gegen Monster würfelt jede aktiv beteiligte Figur selbst, auch ohne Team. Schaden austeilen, Treffer einstecken und andere heilen zählen. Ab 20 % Beitrag gilt die volle Tabellenchance, bei 10 % die halbe. Nach 60 Sekunden ohne Beitrag verfällt der Anspruch. Truhen und Aufträge behalten ihre angegebenen Chancen.</p>' +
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
    '<p>Bei einem Ausrüstungsfund würfelt das Spiel in ' +
    Math.round(100 * focusChance) +
    ' % der Fälle unter den bevorzugten Arten der Kreatur, sonst unter allen 18 Arten. Die Vorlieben stehen im Bestiarium. Mythische Ringe sind fest an ihren Weltboss gebunden. Im Finale der Hauptgeschichte wählst du einmalig ein Stück (' +
    qualities[crownTier].name +
    ').</p>' +
    '<h3>Siegelringe der Weltbosse</h3><p>Nur der genannte Boss kann diesen Ring hinterlassen. Alle acht geben +5 % Waffenschaden und benötigen Magieresistenz 85.</p><div class="boss-rings">' +
    legends +
    '</div>'
  )
}
export function guide(filter, button, player) {
  const list = Object.entries(species)
  const filters = {
    shop: 'Alle',
    finds: 'Beutechancen',
    pet: 'Zähmbar',
    ride: 'Pferde',
    surface: 'Wildnis',
    depth: 'Dungeons',
    raid: 'Orks',
  }
  let html = '<div class="modes"><button data-go="home">‹ Heim & Tiere</button>'
  for (const [k, v] of Object.entries(filters)) html += button(v, 'tab', k, k === filter)
  if (filter === 'finds') return html + '</div>' + equipmentGuide()
  html += '</div><div class="bestiary-grid">'
  for (const [i, [k, s]] of list.entries()) {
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
    const rows = Math.ceil(list.length / 6)
    const x = (i % 6) * 20,
      y = rows > 1 ? (Math.floor(i / 6) * 100) / (rows - 1) : 0
    html +=
      '<article><div style="background-size:600% ' +
      rows * 100 +
      '%;background-position:' +
      x +
      '% ' +
      y +
      '%"></div><section><strong>' +
      s.name +
      '</strong><small>' +
      habitat(k) +
      '</small><small>' +
      s.hp +
      ' LP · ' +
      (s.dmg ? s.dmg + ' Schaden' + (s.magic ? ' · Magie' : '') : 'Friedlich') +
      '</small><small class="sys">' +
      (s.tame
        ? (s.pace
            ? 'Zähmen ' + s.need + ' · Reiten ' + s.ride + ' · ' + s.amount + ' × '
            : 'Zähmen · ') +
          names[s.food] +
          (player ? ' · ' + odds(player, k) + ' %' : '')
        : [
            s.aquatic ? 'Nur Wasser' : s.amphibious ? 'Land & Wasser' : '',
            s.range ? s.range + ' m' : 'Nahkampf',
            s.slow ? 'Verlangsamt' : '',
          ]
            .filter(Boolean)
            .join(' · ')) +
      '</small>' +
      (s.dmg && monsterAffinities[k] ? '<small class="sys">' + affinitySummary(k) + '</small>' : '') +
      (s.dmg ? '<small class="find-focus">Bevorzugt · ' + preferences(k) + '</small>' : '') +
      '</section></article>'
  }
  return html + '</div>'
}
