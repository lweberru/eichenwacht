import { rooms } from './arenaRooms.js'
import { t, addPhrases } from './i18n.js'

const words = [
  ['Rot', 'Red', 'Rouge', 'Rojo'],
  ['Blau', 'Blue', 'Bleu', 'Azul'],
  ['Sieg', 'Victory', 'Victoire', 'Victoria'],
  ['Niederlage', 'Defeat', 'Défaite', 'Derrota'],
  ['Unentschieden', 'Draw', 'Match nul', 'Empate'],
  ['Deine Seite', 'Your side', 'Ton camp', 'Tu bando'],
  ['Gegenseite', 'Opponents', 'Adversaires', 'Rivales'],
  ['Überlebende', 'Survivors', 'Survivants', 'Supervivientes'],
  ['Restleben', 'Health left', 'Vie restante', 'Vida restante'],
  ['Deine Wertung', 'Your rating', 'Ta cote', 'Tu puntuación'],
  ['Teamwertung', 'Team rating', 'Cote d’équipe', 'Puntos de equipo'],
  ['Zurück in die Welt in', 'Returning to the world in', 'Retour dans le monde dans', 'Regreso al mundo en'],
  ['Zeit abgelaufen', 'Time up', 'Temps écoulé', 'Fin del tiempo'],
  ['Runde beendet', 'Round complete', 'Manche terminée', 'Fin de la ronda'],
]
for (const [i, lang] of ['en', 'fr', 'es'].entries())
  addPhrases(Object.fromEntries(words.map((row) => [row[0], row[i + 1]])), lang)

const emblem = `<svg viewBox="0 0 160 66" aria-hidden="true">
  <defs>
    <linearGradient id="victory-gold" x2="0" y2="1"><stop stop-color="#fff5c3"/><stop offset=".5" stop-color="#efbd62"/><stop offset="1" stop-color="#a86929"/></linearGradient>
    <g id="victory-branch">
      <path d="M66 58 Q32 54 19 13" fill="none" stroke="#dcac5c" stroke-width="1.4"/>
      <path d="M24 25 Q14 18 18 6 Q26 12 24 25 M30 35 Q18 33 12 22 Q23 23 30 35 M39 45 Q24 46 18 36 Q30 35 39 45 M51 53 Q36 59 28 48 Q39 45 51 53 M63 58 Q52 66 40 59 Q49 54 63 58 M30 33 Q24 23 30 13 Q36 25 30 33 M38 43 Q30 34 39 24 Q43 34 38 43 M49 50 Q39 43 46 35 Q52 41 49 50 M61 56 Q51 54 52 43 Q60 46 61 56"/>
    </g>
  </defs>
  <g fill="url(#victory-gold)"><use href="#victory-branch"/><use href="#victory-branch" transform="translate(160 0) scale(-1 1)"/>
    <path d="M53 21 L70 32 80 10 90 32 107 21 99 46 H61Z M61 49 H99 V53 H61Z"/>
    <circle cx="53" cy="19" r="3"/><circle cx="80" cy="7" r="3"/><circle cx="107" cy="19" r="3"/>
  </g><path d="M80 27 l6 8 -6 8 -6 -8Z" fill="var(--jewel)" stroke="#ffedba"/></svg>`

const signed = (n) => (n > 0 ? '+' : '') + n

function draw(dialog, duel) {
  const { sides, side, winner, seconds, timeout, score, delta, group, marks } = duel.outcome
  const n = sides[0].names.length
  const draw = winner < 0
  const won = winner === side
  const health = timeout && sides[0].living === sides[1].living
  const metric = (i) => (health ? sides[i].health + '%' : sides[i].living)
  const stat = (label, value) => '<div><small>' + t(label) + '</small><strong>' + value + '</strong></div>'
  const lineup = (i) =>
    '<section class="team-' +
    (sides[i].color === 'Blau' ? 'blue' : 'red') +
    '"><b>' +
    t(i === side ? 'Deine Seite' : 'Gegenseite') +
    ' · ' +
    t(sides[i].color) +
    '</b><div class="names"></div></section>'
  dialog.dataset.outcome = draw ? 'draw' : won ? 'won' : 'lost'
  dialog.innerHTML =
    emblem +
    '<div class="match-heading">' +
    t(rooms[duel.court].name) +
    '　·　' +
    n +
    ' vs ' +
    n +
    '　·　' +
    Math.floor(seconds / 60) +
    ':' +
    String(seconds % 60).padStart(2, '0') +
    '</div>' +
    '<h2 id="match-verdict">' +
    t(draw ? 'Unentschieden' : won ? 'Sieg' : 'Niederlage') +
    '</h2>' +
    '<div class="match-reason">' +
    t(timeout ? 'Zeit abgelaufen' : 'Runde beendet') +
    ' · ' +
    t(health ? 'Restleben' : 'Überlebende') +
    '</div>' +
    '<div class="match-sides">' +
    lineup(side) +
    '<strong>' +
    metric(side) +
    ' <i>:</i> ' +
    metric(1 - side) +
    '</strong>' +
    lineup(1 - side) +
    '</div>' +
    '<div class="match-rewards">' +
    stat('Deine Wertung', score + ' <em>(' + signed(delta) + ')</em>') +
    (group === null ? '' : stat('Teamwertung', signed(group))) +
    stat('Kronenmarken', '♛ ' + signed(marks)) +
    '</div>' +
    '<div class="match-clock" role="timer"></div><div class="match-track"><div></div></div>'
  const containers = dialog.querySelectorAll('.names')
  for (const [index, team] of [sides[side], sides[1 - side]].entries())
    for (const name of team.names) {
      const label = document.createElement('span')
      label.textContent = name
      containers[index].append(label)
    }
}

let dialog
export function arenaResult(duel, now) {
  if (!duel?.outcome) {
    if (dialog) {
      dialog.close()
      dialog.remove()
      dialog = null
    }
    return
  }
  if (!dialog) {
    dialog = document.createElement('dialog')
    dialog.id = 'arena-result'
    dialog.setAttribute('aria-labelledby', 'match-verdict')
    dialog.oncancel = (e) => e.preventDefault()
    document.body.append(dialog)
  }
  if (dialog.dataset.match !== duel.id) {
    dialog.dataset.match = duel.id
    dialog.seconds = null
    draw(dialog, duel)
    if (!dialog.open) dialog.showModal()
  }
  const left = Math.ceil((duel.outcome.returnAt - now) / 1000)
  if (dialog.seconds === left) return
  dialog.seconds = left
  dialog.querySelector('.match-clock').textContent =
    left > 5 ? '◆' : t('Zurück in die Welt in') + ' ' + Math.max(1, left) + ' s'
  dialog.querySelector('.match-track div').style.transform =
    'scaleX(' + Math.min(1, Math.max(0, (left - 1) / 5)) + ')'
}
