import { paths } from './masteries.js'
import { grades } from './drills.js'
import { t, addPhrases } from './i18n.js'
import { combatRooms } from './arenaRooms.js'
import { liveDrill } from './drillPanel.js'
import { profileLink } from './heroLinks.js'
import { dist } from './world.js'
import { sight, depthAt } from './depths.js'
for (const [i, lang] of ['en', 'fr', 'es'].entries()) {
  const phrases = [
    ['Gast-KI', 'Guest AI', 'IA invitée', 'IA invitada'],
    ['Nur für dieses Duell', 'Only for this duel', 'Pour ce duel uniquement', 'Solo para este duelo'],
    ['Teams auffüllen', 'Fill teams', 'Compléter les équipes', 'Completar equipos'],
    ['Einzeln hinzufügen', 'Add individually', 'Ajouter séparément', 'Añadir de uno en uno'],
    ['KI hinzufügen', 'Add AI', 'Ajouter une IA', 'Añadir IA'],
    [
      'Auch alleine spielbar. Fülle nach der Platzwahl freie Plätze mit Gast-KI.',
      'You can play alone. Fill empty slots with guest AI after choosing a court.',
      'Tu peux jouer en solo. Complète les places libres avec des IA invitées après avoir choisi le terrain.',
      'Puedes jugar en solitario. Tras elegir el campo, completa las plazas con IA invitadas.',
    ],
  ]
  addPhrases(Object.fromEntries(phrases.map((row) => [row[0], row[i + 1]])), lang)
}

function guestControls(l, draft, button) {
  if (l.entries.length >= 8) return ''
  const count = (side) => l.entries.filter((q) => q.side === side).length
  const sides = l.mode === 'sides'
  const options = (table, selected) =>
    Object.entries(table)
      .map(
        ([v, label]) =>
          '<option value="' +
          v +
          '"' +
          (String(selected) === v ? ' selected' : '') +
          '>' +
          t(label) +
          '</option>',
      )
      .join('')
  const sizes = [1, 2, 4].filter((n) => n >= Math.max(count(0), count(1)) && n * 2 > l.entries.length)
  return (
    '<section class="drill guest-controls"><strong>' +
    t('Gast-KI') +
    ' · ' +
    t('Nur für dieses Duell') +
    '</strong>' +
    '<label>' +
    t('Stärke') +
    '<select data-guest="level">' +
    options(grades, draft.level ?? 1) +
    '</select></label>' +
    (sides
      ? '<small>' +
        t('Teams auffüllen') +
        '</small><div class="drill-nav">' +
        sizes.map((n) => button(n + ' vs ' + n, 'fillGuests', n)).join('') +
        '</div>'
      : '') +
    '<label>' +
    t('Einzeln hinzufügen') +
    '<select data-guest="path">' +
    options(Object.fromEntries(Object.entries(paths).map(([k, v]) => [k, v[0]])), draft.path ?? 'assault') +
    '</select></label>' +
    '<div class="drill-nav">' +
    (sides
      ? [0, 1]
          .map((side) =>
            count(side) < 4 ? button('+ ' + t(side ? 'Rot' : 'Blau'), 'addGuest', '', side) : '',
          )
          .join('')
      : button(t('KI hinzufügen'), 'addGuest')) +
    '</div></section>'
  )
}

const nearby = (s) =>
  s.entities.filter(
    (q) => q.type === 'player' && q.id !== s.me.id && !q.away && dist(q, s.me) <= 18 && sight(q, s.me),
  )
export const duelKey = (s) => [
  s.lobby,
  s.duel,
  !!s.combat,
  !!s.me.mount,
  nearby(s).map((q) => [q.id, q.duelBlocked]),
]
export function duels(s, draft = {}) {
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
  if (d?.drill) return liveDrill(d.drill)
  if (d?.practice)
    return (
      '<h3>Übungsduell · ' +
      combatRooms[d.court].name +
      '</h3><p>' +
      (d.watching ? 'Du beobachtest · ' + d.watching : d.side) +
      '</p>' +
      button('Verlassen', 'leave')
    )
  if (d?.preview)
    return (
      '<h3>Arena der Krone</h3><p>/tp arena 1–4 · /tp arena aus</p>' + button('Besichtigung beenden', 'leave')
    )
  if (d?.court != null)
    return (
      '<h3>♛ Arena der Krone · ' +
      d.side +
      '</h3><p>Nur das eigene Team erhält Heilung und Schutz.</p>' +
      '<p>' +
      Math.round((d.end - d.start) / 60000) +
      ' min · ' +
      d.living.join(' : ') +
      '</p>' +
      (d.watching ? '' : button('Aufgeben', 'leave'))
    )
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
      (s.me.arts
        ? '<p>' + t('Auch alleine spielbar. Fülle nach der Platzwahl freie Plätze mit Gast-KI.') + '</p>'
        : '') +
      help +
      agents +
      (s.rematch
        ? '<button data-op="duel" data-action="rematch" data-match="' +
          s.rematch +
          '">Revanche · Erneut einladen</button>'
        : '') +
      '<label>Kampfplatz <select data-duel-court>' +
      [4, 0, 1, 2, 3].map((i) => '<option value="' + i + '">' + combatRooms[i].name + '</option>').join('') +
      '</select></label> ' +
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
        '<div class="row' +
        (q.guest ? ' guest-row' : '') +
        '"><strong>' +
        (q.guest
          ? q.name +
            ' · ' +
            t('Gast-KI') +
            '<small>' +
            t(paths[q.guest.path][0]) +
            ' · ' +
            t(grades[q.guest.level]) +
            '</small>'
          : profileLink(q.id, q.name) + (q.automated ? ' · <span>KI</span>' : '')) +
        '</strong><span>' +
        (sides
          ? '<span class="duel-side ' +
            (q.side ? 'red' : 'blue') +
            '">' +
            t(q.side ? 'Rot' : 'Blau') +
            '</span> '
          : '') +
        (q.guest && host ? button(t('Entfernen'), 'removeGuest', q.id) : q.ok ? '✓ Bereit' : 'Eingeladen') +
        '</span></div>',
    )
    .join('')
  const invites = nearby(s)
    .filter((q) => !l.entries.some((e) => e.id === q.id))
    .map(
      (q) =>
        '<div class="row"><b>' +
        profileLink(q.id, q.name) +
        (q.automated ? ' · <span>KI</span>' : '') +
        '</b><span>' +
        (q.duelBlocked ||
          (sides
            ? button('Blau', 'invite', q.id, 0) + button('Rot', 'invite', q.id)
            : button('Einladen', 'invite', q.id))) +
        '</span></div>',
    )
    .join('')
  const ready =
    l.entries.length > 1 && l.entries.every((q) => q.ok) && (!sides || l.entries.some((q) => q.side === 1))
  return (
    heading +
    '<strong>' +
    (sides ? 'Blau gegen Rot' : 'Jeder gegen jeden') +
    '</strong>' +
    (combatRooms[l.court] ? '<p>' + combatRooms[l.court].name + '</p>' : '') +
    help +
    list +
    (host
      ? (ready
          ? button('Duell starten', 'start')
          : sides && !l.entries.some((q) => q.side === 1)
            ? '<p>Besetze mindestens einen Platz auf der roten Seite.</p>'
            : l.entries.length > 1
              ? '<p>Warte auf die Zustimmung der Eingeladenen.</p>'
              : '') +
        (combatRooms[l.court] && s.me.arts ? guestControls(l, draft, button) : '') +
        '<h3>In der Nähe · 18 m</h3>' +
        agents +
        (invites || '<p>Keine weiteren Figuren in der Nähe.</p>')
      : me?.ok
        ? ''
        : button('Annehmen', 'accept')) +
    button(host ? 'Absagen' : me?.ok ? 'Verlassen' : 'Ablehnen', 'leave')
  )
}
