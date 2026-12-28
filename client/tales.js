import { royalGift } from './chronicle.js'
import { direction } from './quests.js'
const escape = (value) =>
  String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
const act = (op, item, label, extra = '') =>
  '<button data-op="' + op + '" data-item="' + item + '" ' + extra + '>' + escape(label) + '</button>'
export function storyLink(v) {
  if (!v) return ''
  return (
    '<button class="story-link" data-go="voyage"><small>' +
    (v.intro ? 'Wirtshausgeschichte' : 'Hauptgeschichte II · Der leere Stuhl') +
    '</small><strong>' +
    escape(v.ending ? v.title + (v.gift ? ' · Nachlesen' : ' · Andenken wählen') : v.n + ' · ' + v.title) +
    '</strong>' +
    (v.task && !v.read ? '<span class="goal">' + escape(v.task) + '</span>' : '') +
    '</button>'
  )
}
// A moving goal must never replace a button between pointerdown and click.
// Coordinates are only used by the live bearing below and the HUD.
export function storyKey(v, page) {
  if (!v) return ''
  if (page === 'voyage') {
    const { point, stage, ...chapter } = v
    return chapter
  }
  if (page === 'quests' && v.ending && v.gift) return ''
  if (page === 'venue' && !v.ready && !v.intro) return ''
  return storyLink(v)
}
export function storyBearing(state) {
  const v = state.voyage
  return [v.label, v.progress, v.point && direction(state.me, v.point, !state.me.room)]
    .filter(Boolean)
    .join(' · ')
}
export function storyPage(state, f, read) {
  const v = state.voyage
  if (!v) return '<p>Besuche den Stillen Hirsch in Lichtfurt.</p>'
  if (!f || v.turn !== f.turn) return '<p>Das Buch wird aufgeschlagen …</p>'
  const past = f.back != null
  const header = '<small>' + escape(f.where) + '</small><h3>' + escape(f.heading) + '</h3>'
  const history = f.history.length
    ? '<details><summary>Nachlesen · ' +
      f.history.length +
      ' Abschnitte</summary><div class="tale-list">' +
      f.history
        .map((label, j) => act('past', j, label))
        .reverse()
        .join('') +
      '</div></details>'
    : ''
  const text =
    read(f.lines, !past) + f.lines.map(({ text }) => '<section><p>' + escape(text) + '</p></section>').join('')
  const back = act('past', -1, 'Zurück zur aktuellen Seite')
  if (past) return '<article class="chapter tale">' + back + header + text + back + history + '</article>'
  if (v.ending)
    return (
      '<article class="chapter tale"><small>Abgeschlossen · +1.200 Gold</small><h3>' +
      escape(v.title) +
      '</h3><p>Deine blauen Würfel liegen beim Hirschwurf bereit. ' +
      [
        '',
        'Im Stillen Hirsch spielt die Band eine neue Fassung. Im Lesebuch findest du die Schulstunde.',
        'Die Laterne leuchtet zu Hause oder im Stillen Hirsch.',
        'Für deinen Tisch im eigenen Haus hast du eine Sternenkarte erhalten. Kehre zum Steinkreis zurück.',
      ][v.ending] +
      '</p>' +
      history +
      royalGift(v, true) +
      '</article>'
    )
  const dest = storyBearing(state)
  const t = f.trial
  const goal = v.read
    ? ''
    : '<div class="tale-goal"><small>Etappe ' +
      v.part +
      ' / ' +
      v.total +
      '</small><strong>' +
      escape(v.task) +
      '</strong><p>' +
      escape(dest) +
      '</p>' +
      escape(v.tip) +
      '</div>'
  const perform =
    !v.ready || v.read
      ? ''
      : t
        ? '<div class="tale-question"><small>' +
          t.move +
          ' / ' +
          t.total +
          '</small><p>' +
          escape(t.hint) +
          '</p>' +
          t.answers.map((a, i) => act('storyAct', i, a)).join('') +
          '</div>'
        : act('storyAct', -1, 'Jetzt ausführen')
  const options = f.options.map((label, j) => act('storyChoose', j, label)).join('')
  const finish = v.read && !f.next && !f.options.length
  return (
    '<article class="chapter tale">' +
    header +
    goal +
    text +
    (f.hint ? '<p role="status">' + escape(f.hint) + '</p>' : '') +
    perform +
    (f.next
      ? act('storyNext', '', 'Weiter')
      : finish
        ? act(
            'storyNext',
            '',
            v.intro ? 'Ein Teller mehr abschließen' : 'Geschichte abschließen · Belohnung erhalten'
          )
        : '') +
    (f.branch
      ? '<p>Jeder Weg führt zum Ziel. Die dritte Route erfordert ein zusätzliches Verlies. Dort kannst du noch umkehren.</p>'
      : '') +
    (options ? '<div class="tale-list">' + options + '</div>' : '') +
    history +
    '</article>'
  )
}

const pips = [[], [4], [0, 8], [0, 4, 8], [0, 2, 6, 8], [0, 2, 4, 6, 8], [0, 2, 3, 5, 6, 8]]
function die(n, i, selectable, mask, animate) {
  const sides = [
    n,
    7 - n,
    ...[
      [2, 5],
      [3, 4],
      [1, 6],
    ]
      .filter((pair) => !pair.includes(n))
      .flat(),
  ]
  const tag = selectable ? 'button' : 'span'
  return (
    '<' +
    tag +
    ' class="pip-slot' +
    (animate ? ' tumble' : '') +
    '" ' +
    (selectable
      ? 'data-op="pickDie" data-item="' + i + '" aria-pressed="' + !!(mask & (1 << i)) + '"'
      : 'role="img"') +
    ' aria-label="Würfel ' +
    (i + 1) +
    ' · ' +
    n +
    ' Augen' +
    (selectable ? ' neu werfen' : '') +
    '"><span class="pip-cube">' +
    sides
      .map(
        (face) =>
          '<i>' +
          pips[face]
            .map((p) => '<b style="grid-area:' + (Math.floor(p / 3) + 1) + ' / ' + ((p % 3) + 1) + '"></b>')
            .join('') +
          '</i>'
      )
      .join('') +
    '</span></' +
    tag +
    '>'
  )
}
const seconds = (c, now) => Math.max(0, Math.ceil((c.until - now) / 1000))
export function cupPrompt(c, now) {
  if (!c) return ''
  return (
    {
      seat: '⚄ Hirschwurf · ' + c.place,
      roll: '⚄ ' + (c.locked ? 'Abgegeben' : 'Zweiter Wurf'),
      done: '⚄ Ergebnis',
      wait: '⚄ Eingeladen',
      accept: '⚄ Einladung · ' + c.other,
    }[c.phase] + (c.until ? ' · ' + seconds(c, now) + ' s' : '')
  )
}
export function cupPage(state, pick) {
  const c = state.cup,
    p = state.me
  const rules =
    '<details><summary>So spielt ihr Hirschwurf</summary><p>Jeder wirft drei Würfel. Wähle verdeckt, welche du einmal neu wirfst. Bei Ablauf bleiben die noch nicht bestätigten Würfel liegen, auch bei Verbindungsabbruch.</p><p>Drilling schlägt Paar, Paar schlägt Einzelwürfel. Erst zählen die gleichen Augen, dann die übrigen von hoch nach niedrig. Sieger erhalten den ganzen Topf. Bei Gleichstand bekommt jeder seinen Einsatz zurück.</p></details>'
  if (!c)
    return (
      '<p>Setz dich im Wirtshaus auf einen freien Stuhl. Für ein Spiel zu zweit nehmt am selben Tisch Platz.</p>' +
      rules
    )
  const head =
    '<div class="cup-head"><b>' +
    escape(c.other || c.place) +
    '</b><span>' +
    (c.until ? '<time id="cup-clock">' + seconds(c, state.now) + ' s</time> · ' : '') +
    (p.bag.gold || 0) +
    ' Gold</span></div>'
  let html = ''
  if (c.phase === 'seat') {
    const peers = [{ id: 'house', name: c.host }, ...c.peers]
    const to = peers.find((o) => o.id === pick.to) || peers[0]
    const cost = pick.stake
    html =
      '<div class="cup-invite"><div class="cup-art" aria-hidden="true">⚜</div><small>Gegenüber</small><div>' +
      peers.map((o) => act('opponent', escape(o.id), o.name, 'aria-pressed="' + (o === to) + '"')).join('') +
      '</div><p>' +
      (c.peers.length
        ? 'Beide bestätigen vor dem Wurf.'
        : 'Für eine Partie zu zweit setzt euch an denselben Tisch.') +
      '</p><small>Einsatz pro Person · Spielgold</small><div>' +
      [0, 5, 15, 30]
        .map((stake) =>
          act('stake', stake, stake ? stake + ' G' : 'Übung', 'aria-pressed="' + (stake === cost) + '"')
        )
        .join('') +
      '</div><p>' +
      (to.id === 'house' ? 'Tageskasse · ' + c.budget + ' Gold<br>' : '') +
      (cost ? 'Gewinn oder Verlust · ' + cost + ' Gold' : 'Bunte Bohnen · Kein Gold nötig') +
      '</p>' +
      act(
        'cupInvite',
        escape(to.id),
        cost
          ? (to.id === 'house' ? 'Einsetzen und würfeln' : 'Verbindlich einladen') + ' · ' + cost + ' Gold'
          : to.id === 'house'
            ? 'Kostenlos würfeln'
            : 'Zur Übung einladen',
        cost > (p.bag.gold || 0) || (to.id === 'house' && cost > c.budget) ? 'disabled' : ''
      ) +
      '</div>'
  } else {
    const price = c.stake
      ? c.stake + ' Gold je Person · Topf ' + 2 * c.stake + ' Gold'
      : 'Übung mit Bohnen · Kostenlos'
    html = '<p>' + price + '</p>'
    if (!c.dice)
      html +=
        c.phase === 'wait'
          ? '<p>Warte auf die Zusage.</p>' + act('cupCancel', '', 'Zurückziehen')
          : act(
              'cupAccept',
              '',
              c.stake ? 'Annehmen und ' + c.stake + ' Gold einsetzen' : 'Übung annehmen',
              c.stake > (p.bag.gold || 0) ? 'disabled' : ''
            ) + act('cupCancel', '', 'Ablehnen')
    else {
      const done = c.phase === 'done'
      const row = (i) =>
        '<div class="cup-row"><small>' +
        escape(i ? c.other : 'Du') +
        '</small><div>' +
        c.dice[i]
          .map((n, k) => die(n, k, !i && !done && !c.locked, pick.mask, done ? c.masks[i] & (1 << k) : !c.locked))
          .join('') +
        '</div></div>'
      html += '<div class="cup-felt">' + row(1) + row(0) + '</div>'
      if (done)
        html +=
          '<h3 role="status">' +
          ['Verloren', 'Gleichstand', 'Gewonnen'][1 + c.outcome] +
          (c.stake ? ' · ' + (c.outcome > 0 ? '+' : '') + c.outcome * c.stake + ' Gold' : '') +
          '</h3>' +
          act('cupDismiss', '', 'Ergebnis schließen')
      else
        html += c.locked
          ? '<p>Auswahl verdeckt abgegeben. Warte auf dein Gegenüber.</p>'
          : '<p>Tippe deine Würfel zum Neuwerfen an.</p>' +
            act('cupThrow', '', pick.mask ? 'Auswahl neu werfen' : 'Alle behalten')
    }
  }
  return (
    '<article class="chapter cup-board' +
    (state.voyage?.ending ? ' lapis' : '') +
    '">' +
    head +
    html +
    rules +
    '</article>'
  )
}
