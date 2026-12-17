import { species, floors as depths } from './depths.js'
import { regions } from './bestiary.js'
import { odds } from './taming.js'
import { names } from './world.js'
export function habitat(type) {
  if (type === 'dragon') return 'Drachenüberfall'
  const locations = depths.filter((d) => d.packs.some(([k]) => k === type)).map((d) => d.name)
  if (locations.length) return locations.join(' · ')
  return regions[species[type].habitat] || (type.startsWith('orc') ? 'Orklager · Orkbande' : 'Wildnis')
}
export function guide(filter, button, player) {
  const list = Object.entries(species)
  const filters = {
    shop: 'Alle',
    pet: 'Zähmbar',
    ride: 'Pferde',
    surface: 'Wildnis',
    depth: 'Dungeons',
    raid: 'Orks',
  }
  let html = '<div class="modes"><button data-go="home">‹ Heim & Tiere</button>'
  for (const [k, v] of Object.entries(filters)) html += button(v, 'tab', k, k === filter)
  html += '</div><div class="bestiary-grid">'
  for (const [i, [k, s]] of list.entries()) {
    const dungeon = depths.some((d) => d.packs.some(([type]) => type === k)),
      raid = k.startsWith('orc')
    if (
      (filter === 'depth' && !dungeon) ||
      (filter === 'surface' && (dungeon || raid)) ||
      (filter === 'ride' && !s.pace) ||
      (filter === 'pet' && !s.tame) ||
      (filter === 'raid' && !raid)
    )
      continue
    const x = (i % 6) * 20,
      y = (Math.floor(i / 6) * 100) / (Math.ceil(list.length / 6) - 1)
    html +=
      '<article><div style="background-position:' +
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
        : [s.range ? s.range + ' m' : 'Nahkampf', s.slow ? 'Verlangsamt' : '']
            .filter(Boolean)
            .join(' · ')) +
      '</small></section></article>'
  }
  return html + '</div>'
}
