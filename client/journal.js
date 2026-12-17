import { dist, names, recipes } from './world.js'
import { patrons, taskHint, describe, direction, readyForReward } from './quests.js'
import { depthAt } from './depths.js'

const escape = (text) => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
export function journal(s, dialog, art) {
  const p = s.me
  const quests = p.quests || []
  const at = (n) => s.entities.find((o) => o.id === n.id) || n
  const close = (n) => dist(p, at(n)) <= 2.6
  const guide = (o) =>
    depthAt(p) ? 'An der Oberfläche · ' + Math.round(o.x) + ' / ' + Math.round(o.z) : direction(p, o)
  function detail(n, q, active) {
    if (!q) return '<p class="story">' + n.name + ' denkt nach …</p>'
    const done = active && readyForReward(q, p.bag)
    const control = (action, title, disabled = false) =>
      '<button data-op="quest" data-item="' +
      q.id +
      '" data-npc="' +
      n.id +
      '" data-action="' +
      action +
      '" ' +
      (disabled ? 'disabled' : '') +
      '>' +
      title +
      '</button>'
    return (
      '<article class="order"><div class="eyebrow">' +
      n.name +
      ' · ' +
      n.job +
      '　 /　 ' +
      (q.ai ? 'KI' : 'Lokal') +
      '</div><h3>' +
      escape(q.title) +
      '</h3>' +
      '<blockquote>„' +
      escape(q.speech) +
      '“</blockquote>' +
      '<div class="row">' +
      art(q.item) +
      '<div><strong>' +
      q.count +
      ' × ' +
      names[q.item] +
      '</strong> ' +
      (recipes[q.item] ? 'herstellen' : 'sammeln') +
      (active ? ' · ' + q.done + '/' + q.count : '') +
      '<small>' +
      taskHint(q.item) +
      '</small></div></div>' +
      (q.visit
        ? '<div class="row">' +
          art('rune') +
          '<div>' +
          (q.visited ? '✓ ' : '') +
          n.site.title +
          ' erkunden<small>Bis auf 6 m nähern · ' +
          guide(n.site) +
          '</small></div></div>'
        : '') +
      '<div class="row">' +
      art('gold') +
      '<div><strong>' +
      describe(q.reward) +
      '</strong><small>Lieferung an ' +
      n.name +
      ' · ' +
      n.city +
      '<br>' +
      guide(at(n)) +
      '</small></div></div>' +
      (active && q.done >= q.count && (p.bag[q.item] || 0) < q.count
        ? '<p>Für die Übergabe fehlt Ware im Rucksack.</p>'
        : '') +
      '<div class="orderActions">' +
      (active
        ? control('turnIn', done && !close(n) ? 'Zurück zu ' + n.name : 'Abgeben', !close(n) || !done) +
          control('cancel', 'Aufgeben')
        : control('accept', 'Auftrag annehmen', !close(n))) +
      '</div></article>'
    )
  }
  if (dialog) {
    const n = patrons.find((n) => n.id === dialog.conversation)
    const q = quests.find((q) => q.npc === n.id)
    return detail(n, q || dialog.quest, !!q) + '<button data-op="journal">Alle Aufträge</button>'
  }
  let html =
    '<div class="eyebrow">' +
    quests.length +
    ' aktiv　 /　 ' +
    (p.ordersDone || 0) +
    ' abgeschlossen</div>'
  if (!quests.length)
    html +=
      '<p>Sprich mit einer Person mit goldenem Ausrufezeichen. Klicke sie an oder drücke in ihrer Nähe E. Erst ab Annahme zählt dein Fortschritt.</p>'
  for (const q of quests)
    html += detail(
      patrons.find((n) => n.id === q.npc),
      q,
      true,
    )
  html += '<h3>In den Städten</h3>'
  for (const n of [...patrons].sort((a, b) => dist(p, a) - dist(p, b))) {
    html +=
      '<div class="row"><div><strong>' +
      n.name +
      '</strong> · ' +
      n.city +
      '<small>' +
      n.job +
      ' · ' +
      guide(at(n)) +
      '</small></div>' +
      (close(n) ? '<button data-op="talk" data-item="' + n.id + '">Sprechen</button>' : '') +
      '</div>'
  }
  return (
    html +
    '<p>Gold markiert Kontaktpersonen, Türkis zeigt offene Erkundungsziele.</p><button data-go="map">Weltkarte · M</button>'
  )
}
