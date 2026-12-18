import { elixirs } from './arcana.js'
import { gear, usable, required, equipped, armament, qualities } from './equipment.js'
import { costText, wears, thresholdWear, weaponKey } from './combat.js'
import { weapons, styles, decimal, skillValue } from './progression.js'
import { skills, names, travelSpeed } from './world.js'
import { mounts, ridingLimit } from './mounts.js'
import { regions } from './bestiary.js'
import { burning } from './exploration.js'

export function gearName(item) {
  const v = gear[item]
  if (!v) return names[item]
  return '<b style="color:' + qualities[v.tier].color + '">' + v.name + '</b>'
}
export function properties(v) {
  return (
    qualities[v.tier].name +
    ' · ' +
    (v.guard ? v.guard + ' Schutz' : v.damage + ' Grundschaden') +
    (required(v) ? ' · ' + skills[v.slot] + ' ' + required(v) : '')
  )
}
export function duration(p, now) {
  const left = Math.ceil((burning(p, now) ? p.litUntil - now : p.torchLeft || 0) / 1000)
  return Math.floor(left / 60) + ':' + String(left % 60).padStart(2, '0')
}
export function inventory(p, now, { button, row, tags }) {
  const set = armament(p, now)
  let html =
    '<div class="loadout"><div class="options"><b>' +
    (set.weapon ? gearName(set.weapon.id) : set.name) +
    '</b><span>' +
    weapons[p.weapon].range +
    ' m</span></div>' +
    '<div class="combat"><span><b>' +
    set.damage +
    '</b> Schaden</span><span><b>' +
    (set.delay / 1000).toFixed(2).replace('.', ',') +
    ' s</b> je Angriff</span><span><b>' +
    set.guard +
    '</b> Schutz</span></div>' +
    '<small>' +
    [set.armor?.name || 'Ohne Rüstung', set.shield?.name || 'Ohne Schild'].join(' · ') +
    '</small></div>'
  for (const [group, title] of Object.entries(styles)) {
    html +=
      '<h3>' +
      title +
      '</h3><div class="modes">' +
      Object.entries(weapons)
        .filter(([, w]) => w.group === group)
        .map(([k, w]) =>
          button((p.weapon === k ? '✓ ' : '') + w.name, 'weapon', k, !!w.item && !equipped(p, k)),
        )
        .join('') +
      '</div>'
  }
  const mode = p.weapon
  html += '<p class="equipped">Standard · ' + costText(mode) + '<br>'
  if (p.freeCombat) html += 'Test · Keine Zauberzutaten, kein Pfeilverbrauch und kein Waffenverschleiß.'
  else if (wears(mode))
    html +=
      'Schärfe · ' +
      (thresholdWear - (p.wear?.[weaponKey(p)] || 0)) +
      '/' +
      thresholdWear +
      ' Spezialangriffe. Schmied am Marktstand.'
  else if (mode === 'magic')
    html +=
      'Spezialangriff · 1 Sternkraut (' +
      (p.bag.herb || 0) +
      ' im Gepäck). Sprüche im Zauberbuch benötigen eigene Zutaten.'
  else if (weapons[mode].group === 'ranged')
    html +=
      'Spezialschuss · 1 Pfeil (' +
      (p.bag.arrow || 0) +
      ' im Gepäck). Pfeile im Handwerk herstellen oder am Markt kaufen.'
  else html += 'Ringen benötigt nur Ausdauer.'
  html += '</p>'
  html += row(
    'torch',
    'Fackeln × ' +
      (p.bag.torch || 0) +
      '<small>' +
      (burning(p, now) ? 'Brennt' : p.torchLeft ? 'Restzeit' : '6 Minuten je Fackel') +
      ' <span id="fuel"></span><span class="key-hint"> · L</span></small>',
    button(
      burning(p, now) ? 'Löschen' : 'Anzünden',
      'torch',
      '',
      !burning(p, now) && !p.torchLeft && !p.bag.torch,
    ),
  )
  const goods = Object.keys(p.bag)
    .filter((k) => gear[k])
    .sort((a, b) => gear[b].tier - gear[a].tier)
  if (goods.length) html += '<h3>Waffen & Rüstung</h3>'
  for (const k of goods) {
    const v = gear[k],
      active = equipped(p, v.slot)?.id === k && (!weapons[v.slot] || p.weapon === v.slot)
    html += row(
      k,
      gearName(k) +
        (p.bag[k] > 1 ? ' × ' + p.bag[k] : '') +
        '<small>' +
        properties(v) +
        (p.wear?.[k] ? ' · Schärfe ' + (thresholdWear - p.wear[k]) + '/' + thresholdWear : '') +
        '</small>',
      active
        ? '<span class="sys">Angelegt</span>'
        : button(usable(p, v) ? 'Anlegen' : 'Gesperrt', 'equip', k, !usable(p, v)),
    )
  }
  html += '<h3>Vorräte</h3>' + row('gold', '<strong>' + (p.bag.gold || 0) + ' Gold</strong>')
  for (const [k, n] of Object.entries(p.bag)) {
    if (k === 'gold' || k === 'torch' || gear[k]) continue
    html += row(
      k,
      names[k] +
        ' × ' +
        n +
        '<small>' +
        (elixirs[k]?.desc ||
          (k.startsWith('scroll_') ? 'Bei Alrik in Lichtfurt lernen' : tags[k] || 'Rohstoff')) +
        '</small>',
      elixirs[k]
        ? button('Trinken', 'drink', k, p[k] > now)
        : k === 'bandage'
          ? button('Verbinden', 'bandage')
          : k === 'potion'
            ? '<button data-act="8">Trinken</button>'
            : k === 'bread'
              ? button('Essen', 'eat')
              : '',
    )
  }
  return (
    html +
    '<h3>Qualitätsstufen</h3><div class="modes">' +
    qualities.map((q) => '<b style="color:' + q.color + '">' + q.name + '</b>').join(' · ') +
    '</div><p>Standardmäßig trägst du das stärkste Stück je Art. Mit Anlegen kannst du ein anderes wählen. Werkzeuge und eine einfache Klinge bleiben beim Tod erhalten. Beim Tod kannst du dein Gepäck gegen einen Verlust an Fertigkeitspunkten behalten.</p><button data-go="craft">Zum Handwerk</button>'
  )
}
export function stables(p, button) {
  let html =
    '<h3>Reittiere · ' +
    p.steeds.length +
    ' / 3</h3><p>Tierzähmung ' +
    decimal(skillValue(p, 'tame')) +
    ' · Reiten ' +
    decimal(skillValue(p, 'ride')) +
    '<span class="key-hint"> · V zum Auf- und Absteigen</span>. Pferde haben eigene Plätze. Du brauchst kein Haus.</p>'
  for (const [k, v] of Object.entries(mounts)) {
    const owned = p.steeds.includes(k),
      limit = ridingLimit(p, v)
    const speed = travelSpeed({ ...p, slow: 0, mount: k }, false, false, 0)
    html +=
      '<div class="row"><i class="steed ' +
      k +
      '"></i><div><strong>' +
      v.name +
      '</strong> · ' +
      speed.toFixed(1).replace('.', ',') +
      ' m/s<small>' +
      (owned
        ? limit
          ? limit + ' benötigt'
          : p.mount === k
            ? 'Im Sattel'
            : 'Im Stall'
        : regions[v.habitat] +
          ' · ' +
          v.amount +
          ' × ' +
          names[v.food] +
          '<br>Zähmen ' +
          v.need +
          ' · Reiten ' +
          v.ride) +
      '</small></div>' +
      (owned
        ? button(
            p.mount === k ? 'Absteigen' : 'Aufsteigen',
            'ride',
            k,
            !!limit || (!!p.mount && p.mount !== k),
          )
        : '') +
      '</div>'
  }
  return (
    html +
    '<p>Finde Pferde mit Fährtenlesen und zähme sie mit 7. Je 60 m im Sattel übst du Reiten. Nutze die Pferdetaste zum Auf- und Absteigen. Zum Sammeln und Wechseln des Pferdes musst du absteigen. An Flüssen und beim Betreten eines Dungeons steigst du ab.</p>' +
    button('Spuren suchen', 'skill', 'track')
  )
}
