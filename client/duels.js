import { combatRooms } from './arenaRooms.js'
import { liveDrill } from './drillPanel.js'
import { profileLink } from './heroLinks.js'
import { dist } from './world.js'
import { sight, depthAt } from './depths.js'
const nearby = (s) =>
  s.entities.filter(
    (q) => q.type === 'player' && q.id !== s.me.id && !q.away && dist(q, s.me) <= 18 && sight(q, s.me),
  )
export const duelKey = (s) => [s.lobby, s.duel, !!s.combat, !!s.me.mount, nearby(s).map((q) => [q.id, q.duelBlocked])]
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
  if(d?.drill)return liveDrill(d.drill)
  if(d?.practice)return '<h3>Übungsduell · '+combatRooms[d.court].name+'</h3><p>'+(d.watching?'Du beobachtest · '+d.watching:d.side)+'</p>'+button('Verlassen','leave')
  if(d?.preview) return '<h3>Arena der Krone</h3><p>/tp arena 1–4 · /tp arena aus</p>'+button('Besichtigung beenden','leave')
  if(d?.court!=null) return '<h3>♛ Arena der Krone · '+d.side+'</h3><p>Nur das eigene Team erhält Heilung und Schutz.</p>'+
    '<p>'+Math.round((d.end-d.start)/60000)+' min · '+d.living.join(' : ')+'</p>'+(d.watching?'':button('Aufgeben','leave'))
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
  const agents = '<p>Freie KI-Figuren nehmen die Einladung direkt an und warten auf den Start.</p>'
  if (!l)
    return (
      heading +
      help + agents +
      (s.rematch?'<button data-op="duel" data-action="rematch" data-match="'+s.rematch+'">Revanche · Erneut einladen</button>':'')+
      '<label>Kampfplatz <select data-duel-court>'+[4,0,1,2,3].map(i=>'<option value="'+i+'">'+combatRooms[i].name+'</option>').join('')+'</select></label> '+
      (s.combat || s.me.mount || s.me.room || s.me.boat || s.me.instance || s.testing || depthAt(s.me)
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
        profileLink(q.id,q.name) + (q.automated ? ' · <span>KI</span>' : '') +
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
        profileLink(q.id,q.name) + (q.automated ? ' · <span>KI</span>' : '') +
        '</b><span>' +
        (q.duelBlocked || (sides
          ? button('Blau', 'invite', q.id, 0) + button('Rot', 'invite', q.id)
          : button('Einladen', 'invite', q.id))) +
        '</span></div>',
    )
    .join('')
  const ready = l.entries.length > 1 && l.entries.every(q => q.ok) &&
    (!sides || l.entries.some(q => q.side === 1))
  return (
    heading +
    '<strong>' +
    (sides ? 'Blau gegen Rot' : 'Jeder gegen jeden') +
    '</strong>' +
    (combatRooms[l.court]?'<p>'+combatRooms[l.court].name+'</p>':'')+help +
    list +
    (host
      ? (ready ? button('Duell starten', 'start')
          : sides && !l.entries.some(q => q.side === 1)
            ? '<p>Lade mindestens eine Figur auf die rote Seite ein.</p>'
            : l.entries.length > 1 ? '<p>Warte auf die Zustimmung der Eingeladenen.</p>' : '') +
        '<h3>In der Nähe · 18 m</h3>' + agents +
        (invites || '<p>Keine weiteren Figuren in der Nähe.</p>')
      : me?.ok
        ? ''
        : button('Annehmen', 'accept')) +
    button(host ? 'Absagen' : me?.ok ? 'Verlassen' : 'Ablehnen', 'leave')
  )
}
