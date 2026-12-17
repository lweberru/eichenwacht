import { chapters, court, endings, throne } from './crown.js'
import { dist, landmarks } from './world.js'
import { direction, describe } from './quests.js'
import { depthAt, depths } from './depths.js'
import { complete } from './labyrinth.js'
const heading = '<small>Hauptgeschichte · Die achte Glocke</small>'
export function crownLink(p) {
  const i = p.crown?.stage || 0
  return (
    '<button class="story-link" data-go="chronicle">' +
    heading +
    '<strong>' +
    (chapters[i] ? i + 1 + ' / ' + chapters.length + ' · ' + chapters[i].title : p.honor) +
    '</strong></button>'
  )
}
export function chroniclePanel(p, id, button, read) {
  const i = p.crown?.stage || 0,
    c = chapters[i],
    guest = court.find((n) => n.id === id && dist(p, n) < 2.9)
  let html = guest
    ? '<h3>' + guest.name + ' · ' + guest.job + '</h3>' + button('Freies Gespräch', 'dialogue', id)
    : ''
  if (!c) {
    const final = endings[p.crown.ending]
    html +=
      '<article class="chapter">' +
      heading +
      '<h3>' +
      final.title +
      '</h3><p>' +
      final.line +
      '</p>' +
      read('chronist', final.line) +
      '<strong>Abgeschlossen · Kronenornat erhalten</strong></article><button data-go="wardrobe">Kronenornat anlegen</button>'
  } else {
    const actor = court.find((n) => n.id === c.who),
      site = landmarks.find((n) => n.title === c.site)
    const d = depthAt(p),
      target = actor || site
    const crypt = d === depths[0]
    const close = c.crypt
      ? crypt && complete(p, d) && p.crown.kills >= 3
      : dist(p, target) <= 2.6 + (target.r || 0)
    const coords =
      p.room?.royal && actor
        ? direction(p, actor, false)
        : p.room || d
          ? ''
          : direction(p, actor ? throne : site || depths[0].gate)
    html +=
      '<article class="chapter">' +
      heading +
      '<h3>' +
      (i + 1) +
      ' / ' +
      chapters.length +
      ' · ' +
      c.title +
      '</h3><p>' +
      c.goal +
      '</p><strong>' +
      coords +
      '</strong>'
    if (c.crypt)
      html +=
        '<p>Siege ' +
        p.crown.kills +
        ' / 3 · ' +
        (crypt && complete(p, d) ? 'Beide Siegel aktiv' : 'Siegel auf Ebene 1 nötig') +
        '</p>'
    if (c.cost) html += '<p>Benötigt · ' + describe(c.cost) + '</p>'
    if (close) {
      html +=
        '<blockquote>' +
        (actor ? '<strong>' + actor.name + '</strong><br>' : '') +
        c.line +
        '</blockquote>' +
        read(c.who || 'chronist', c.line)
      if (c.reward)
        html += '<p>Lohn · ' + describe(c.reward) + (c.choices ? ' · Kronenornat' : '') + '</p>'
      html += (c.choices || [c.action])
        .map(
          (v, n) =>
            '<button data-op="chapter" data-step="' + i + '" data-item="' + n + '">' + v + '</button>',
        )
        .join(' ')
    } else if (site)
      html += '<p>Gehe bis an das Bauwerk und wähle „Untersuchen“ oder öffne dieses Kapitel erneut.</p>'
    html += '</article>'
  }
  if (p.room?.royal) html += button('Zum Schlosshof', 'exit')
  html += ' <button data-go="quests">Auftragsbuch<span class="key-hint"> · J</span></button>'
  for (let n = i - 1; n >= 0; n--)
    html +=
      '<details><summary>✓ ' +
      chapters[n].title +
      '</summary><p>' +
      chapters[n].line +
      '</p>' +
      read(chapters[n].who || 'chronist', chapters[n].line, false) +
      '</details>'
  return html
}
