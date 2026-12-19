import { dist } from './world.js'
import { sight, depthAt } from './depths.js'
const nearby = (s) =>
  s.entities.filter(
    (q) => q.type === 'player' && q.id !== s.me.id && !q.away && dist(q, s.me) <= 18 && sight(q, s.me),
  )
export const duelKey = (s) => [s.lobby, s.duel, !!s.combat, !!s.me.mount, nearby(s).map((q) => q.id)]
export function duels(s) {
  const l = s.lobby,
    d = s.duel
  const button = (title, action, value = '', side = 1) =>
    '<button data-op="duel" data-action="' +
    action +
    '" data-item="' +
    value +
    '" data-side="' +
    side +
    '" data-match="' +
    (l?.id || d?.id || '') +
    '">' +
    title +
    '</button>'
  const heading = '<h3>Übungsduell</h3>'
  if (d)
    return (
      heading +
      '<p>' +
      (d.mode === 'solo' ? 'Jeder gegen jeden' : 'Deine Seite · ' + d.side) +
      ' · ' +
      d.count +
      ' im Ring. Wähle einen Gegner und greife an. Nach fünf Minuten endet das Duell.</p>' +
      button('Aufgeben', 'leave')
    )
  const help =
    '<p>Kampffrei und zu Fuß im Freien. Ihr spielt mit Kopien eurer Figuren. Ausrüstung, Vorräte, Übung und Karma bleiben unverändert. Alle müssen zustimmen. Bei Änderungen der Besetzung bitte erneut bestätigen.</p>'
  if (!l)
    return (
      heading +
      help +
      (s.combat || s.me.mount || s.me.room || depthAt(s.me)
        ? '<small>Zurzeit nicht möglich</small>'
        : button('Jeder gegen jeden', 'create', 'solo') + button('Zwei Seiten', 'create', 'sides'))
    )
  const host = l.host === s.me.id,
    me = l.entries.find((q) => q.id === s.me.id)
  const sides = l.mode === 'sides'
  const list = l.entries
    .map(
      (q) =>
        '<div class="row"><strong>' +
        q.name +
        '</strong><span>' +
        (sides ? (q.side ? 'Rot · ' : 'Blau · ') : '') +
        (q.ok ? '✓ Bereit' : 'Eingeladen') +
        '</span></div>',
    )
    .join('')
  const invites = nearby(s)
    .filter((q) => !l.entries.some((e) => e.id === q.id))
    .map(
      (q) =>
        '<div class="row"><b>' +
        q.name +
        '</b><span>' +
        (sides
          ? button('Blau', 'invite', q.id, 0) + button('Rot', 'invite', q.id)
          : button('Einladen', 'invite', q.id)) +
        '</span></div>',
    )
    .join('')
  return (
    heading +
    '<strong>' +
    (sides ? 'Blau gegen Rot' : 'Jeder gegen jeden') +
    '</strong>' +
    help +
    list +
    (host
      ? '<h3>In der Nähe · 18 m</h3>' +
        (invites || '<p>Keine weiteren Figuren in der Nähe.</p>') +
        button('Duell starten', 'start')
      : me?.ok
        ? ''
        : button('Annehmen', 'accept')) +
    button(host ? 'Absagen' : me?.ok ? 'Verlassen' : 'Ablehnen', 'leave')
  )
}
