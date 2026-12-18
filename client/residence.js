import { blueprints, furniture, condition, extension, repairCost } from './estate.js'
import { dist, skills } from './world.js'
import { rank, decimal, skillValue } from './progression.js'
import { describe } from './quests.js'
const near = (p, h) => (p.room ? p.room.id === h.id : dist(p, h) <= h.r + 2.35)
const afford = (p, cost) => Object.entries(cost).every(([k, n]) => p.bag[k] >= n)
const entry = (p, h, button) => {
  const own = p.id === h.owner,
    inside = p.room?.id === h.id
  const here = near(p, h)
  let html =
    '<article class="chapter"><small>' +
    (h.stone ? 'Gildenhaus · ' + h.stone.name + ' · ' : '') +
    (own ? 'Eigener Schlüssel' : h.stone ? 'Gildenschlüssel' : 'Gastschlüssel · ' + h.holder) +
    '</small><h3>' +
    blueprints[h.size].name +
    ' · ' +
    condition[h.wear] +
    '</h3><p>' +
    Math.round(h.x) +
    ' / ' +
    Math.round(h.z) +
    ' · ' +
    h.free +
    ' freie Betten · ' +
    (h.items.stove ? 'Ofen' : 'Kein Ofen') +
    '</p>'
  if (inside)
    html +=
      button('Verlassen', 'exit') +
      ' ' +
      button('Schlafen & Figur wechseln', 'sleep', '', !h.items.stove || h.free <= 0) +
      ' ' +
      (h.items.stove ? button('2 Fischbrote · 1 Forelle, 1 Holz', 'cook') : '')
  else if (here)
    html +=
      button('Aufschließen & eintreten', 'enter', h.id, h.wear === 4) +
      (own ? '' : ' ' + button('Hausladen', 'store', h.id))
  else if (own) html += button('Heimweg anzeigen', 'guideHome')
  if (h.stone || own)
    html +=
      '<p><button data-go="guilds">' +
      (h.stone ? 'Zur Gilde' : p.guild ? 'Gildenstein verwalten' : 'Gilde gründen') +
      '</button></p>'
  if (own || (h.stone && p.guildRank >= 2)) {
    html +=
      '<p>Jede unbesuchte Woche kostet eine Stufe. Nach vier Stufen ist der Zugang bis zur Reparatur gesperrt.</p>'
    if (here && h.wear)
      html += button('Reparieren · ' + describe(repairCost), 'repair', h.id, !afford(p, repairCost))
  }
  html += '</article>'
  return html
}
export function residence(state, home, button, row) {
  const p = state.me
  if (p.room?.royal)
    return (
      '<h3>Schloss Abendrot</h3><button data-go="chronicle">Die achte Glocke</button> ' +
      button('Zum Schlosshof', 'exit')
    )
  const guests = state.homes.filter((h) => h.key && h.owner !== p.id)
  let html = guests.map((h) => entry(p, h, button)).join('')
  if (p.room && p.room.id !== home?.id) return html
  if (home) {
    html += entry(p, home, button)
    if (!near(p, home)) return html
    if (p.room) {
      html +=
        '<h3>Einrichtung</h3><p>Zum Übernachten braucht jede Figur ein freies Bett. Ein Ofen genügt für alle Gäste.</p>'
      if (Object.values(home.items).some(Boolean))
        html += '<button data-arrange>Möbel verschieben</button>'
      for (const [k, v] of Object.entries(furniture)) {
        const n = home.items[k] || 0,
          max = k === 'bed' ? blueprints[home.size].beds : 1
        html += row(
          '',
          v.name + ' · ' + n + '/' + max + (n < max ? '<small>' + describe(v.cost) + '</small>' : ''),
          n < max ? button('Bauen', 'furnish', k, !afford(p, v.cost)) : '✓',
        )
      }
    } else
      html +=
        button('Dachfarbe', 'style') +
        ' ' +
        button('Vorplatz', 'decor') +
        ' ' +
        button('Hausladen', 'store', home.id)
    html +=
      '<h3>Schlüsselverzeichnis</h3><p>Gäste können eintreten, kochen und übernachten. Beim Entzug des Schlüssels kehren sie nach Lichtfurt zurück.</p><div class="options"><input id="friend" placeholder="Figurenname" aria-label="Gast" maxlength="18">' +
      button('Schlüssel vergeben', 'grant') +
      '</div>'
    for (const q of home.guests)
      html += row('', q.name + (q.sleeping ? ' · schläft' : ''), button('Einziehen', 'revoke', q.id))
  } else
    html +=
      '<h3>Ein Haus bauen</h3><p>Der Kreis liegt 4,3 m nördlich von dir. Fertige die Bausätze im Handwerk und bringe die übrigen Materialien mit. Eine Figur kann ein Haus besitzen.</p><strong>' +
      (state.buildProblem || 'Bauplatz frei') +
      '</strong> <button data-go="craft">Handwerk</button>'
  blueprints.forEach((v, i) => {
    if (home && i <= home.size) return
    const cost = extension(i, home?.size)
    const trained = Object.entries(v.skills).every(([k, n]) => rank(p, k) >= n)
    html +=
      '<h3>' +
      v.name +
      ' · ' +
      v.beds +
      ' Bett' +
      (v.beds === 1 ? '' : 'en') +
      '</h3><p>' +
      Object.entries(v.skills)
        .map(([k, n]) => skills[k] + ' ' + decimal(skillValue(p, k)) + '/' + n)
        .join(' · ') +
      '</p><p>' +
      describe(cost) +
      '</p>' +
      button(
        home ? 'Erweitern' : 'Haus errichten',
        home ? 'expand' : 'build',
        i,
        !trained || !afford(p, cost) || (!home && !!state.buildProblem),
      )
  })
  return html
}
