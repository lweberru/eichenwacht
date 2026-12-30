import { rooms, prizes, formats } from './arenaRooms.js'
import { addPhrases, t } from './i18n.js'

const words = [
  ['Waffe wählen', 'Choose weapon', 'Choisir une arme', 'Elegir arma'],
  ['Besichtigung', 'Preview', 'Visite', 'Visita'],
  ['Besichtigung beenden', 'End preview', 'Terminer la visite', 'Terminar la visita'],
  [
    'Arena · Besichtigung beendet',
    'Arena · Preview ended',
    'Arène · Visite terminée',
    'Arena · Visita terminada',
  ],
  ['Keine laufende Besichtigung.', 'No active preview.', 'Aucune visite en cours.', 'No hay visita activa.'],
  [
    'Arenen 1–4 besichtigen · /tp arena aus',
    'Preview arenas 1–4 · /tp arena aus',
    'Visiter les arènes 1–4 · /tp arena aus',
    'Visitar arenas 1–4 · /tp arena aus',
  ],
  ['Arena der Krone', 'Crown Arena', 'Arène de la Couronne', 'Arena de la Corona'],
  ['Saison', 'Season', 'Saison', 'Temporada'],
  ['Kronenmarken', 'Crown tokens', 'Jetons de la Couronne', 'Fichas de la Corona'],
  ['Platzierung', 'Placement', 'Placement', 'Clasificación'],
  ['Liga pausiert', 'League paused', 'Ligue suspendue', 'Liga pausada'],
  ['Suche starten', 'Join queue', 'Rejoindre la file', 'Buscar partida'],
  ['Nur Menschen', 'Humans only', 'Joueurs humains', 'Solo humanos'],
  ['Mit KI', 'Allow AI', 'Avec IA', 'Con IA'],
  ['Suche beenden', 'Leave queue', 'Quitter la file', 'Cancelar búsqueda'],
  [
    'Nur die Teamleitung kann die Suche starten.',
    'Only the leader can queue the team.',
    'Seul le chef peut lancer la recherche.',
    'Solo el líder puede iniciar la búsqueda.',
  ],
  ['Arena · Suche beendet', 'Arena · Queue left', 'Arène · Recherche terminée', 'Arena · Búsqueda terminada'],
  ['Liga pausieren', 'Pause league', 'Suspendre la ligue', 'Pausar liga'],
  ['Liga öffnen', 'Open league', 'Ouvrir la ligue', 'Abrir liga'],
  ['Gegnersuche', 'In queue', 'En attente', 'En cola'],
  ['Zusagen', 'Accept', 'Accepter', 'Aceptar'],
  ['Zugesagt', 'Ready', 'Prêt', 'Listo'],
  ['Aufstellungen', 'Lineups', 'Compositions', 'Alineaciones'],
  ['Persönlich', 'Individual', 'Individuel', 'Individual'],
  ['Gemischt', 'Mixed', 'Mixtes', 'Mixtos'],
  ['Letzte Kämpfe', 'Recent matches', 'Derniers combats', 'Últimos combates'],
  ['Vorsaison', 'Last season', 'Saison précédente', 'Temporada anterior'],
  [
    'In der Arena nicht verfügbar',
    'Unavailable in the arena',
    'Indisponible dans l’arène',
    'No disponible en la arena',
  ],
  [
    'Arena · Nur mit Teammitgliedern',
    'Arena · Teammates required',
    'Arène · Équipe requise',
    'Arena · Requiere compañeros',
  ],
  [
    'Team oder Einzelspieler, zu Fuß und kampffrei im Freien.',
    'Solo or full team, outdoors on foot and out of combat.',
    'Seul ou en équipe complète, dehors à pied et hors combat.',
    'En solitario o equipo completo, a pie, al aire libre y fuera de combate.',
  ],
  [
    'Keine Materialkosten. Zwei Heiltränke pro Runde. Mana und Ausdauer zählen.',
    'No material costs. Two potions per round. Mana and stamina apply.',
    'Aucun coût en matériaux. Deux potions par manche. Mana et endurance comptent.',
    'Sin coste de materiales. Dos pociones por ronda. Cuentan el maná y la energía.',
  ],
  [
    'Nur das eigene Team erhält Heilung und Schutz.',
    'Healing and protection apply only to your side.',
    'Soins et protection réservés à votre équipe.',
    'Solo tu equipo recibe curación y protección.',
  ],
  ['Du beobachtest', 'Watching', 'En observation', 'Observando'],
  ['Titel anlegen', 'Equip title', 'Équiper le titre', 'Equipar título'],
  ['Noch keine Ergebnisse', 'No results yet', 'Pas encore de résultats', 'Sin resultados'],
  ['Kämpfe', 'Matches', 'Combats', 'Combates'],
  ['Platin', 'Platinum', 'Platine', 'Platino'],
  ['Diamant', 'Diamond', 'Diamant', 'Diamante'],
  ['Großmeister', 'Grandmaster', 'Grand maître', 'Gran maestro'],
]
for (const [i, lang] of ['en', 'fr', 'es'].entries())
  addPhrases(Object.fromEntries(words.map((w) => [w[0], w[i + 1]])), lang)
const esc = (x) =>
  String(x).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;')
const btn = (action, label, item = '', active = false, disabled = false) =>
  '<button data-op="league" data-action="' +
  action +
  '" data-item="' +
  item +
  '" ' +
  (active ? 'class="on" aria-pressed="true"' : '') +
  (disabled ? ' disabled' : '') +
  '>' +
  label +
  '</button>'
export const leagueEntry = () => btn('open', '♛ ' + t('Arena der Krone'))
const format = (n) => n + ' vs ' + n
export function prompt(ticket, now) {
  if (!ticket) return ''
  const b = ticket,
    seconds = Math.max(0, Math.ceil((b.until - now) / 1000))
  const status = b.waiting ? t('Gegnersuche') : b.pair ? rooms[b.preview].name : t('Arena der Krone')
  return (
    '<b>♛ ' +
    status +
    ' · ' +
    format(b.n) +
    (b.until ? ' · ' + seconds + ' s' : '') +
    '</b>' +
    (b.waiting ? '' : b.ready ? ' ✓ ' + t('Zugesagt') : btn('accept', t('Zusagen'))) +
    btn('cancel', t('Suche beenden'))
  )
}
export function leagueView(state, view) {
  const n = view.n,
    d = view.data,
    team = state.party?.members || []
  const header = btn('back', '‹ ' + t('Team')) + '<h3>♛ ' + t('Arena der Krone') + '</h3>'
  const row = (items) => '<div class="league-row">' + items.join('') + '</div>'
  const tabs = row(formats.map((k) => btn('size', format(k), k, k === n)))
  if (!d) return header + tabs
  const w = d.wallet
  const line = (q) =>
    '<div class="league-place"><strong>' +
    (q.rank ? '#' + q.rank + ' ' : '') +
    esc(q.name) +
    '</strong><b>' +
    q.score +
    '</b>' +
    (q.tier
      ? '<small>' +
        esc(t(q.tier)) +
        ' · ' +
        q.wins +
        ' / ' +
        q.games +
        ' ' +
        t('Kämpfe') +
        (q.games < 10 ? ' · ' + q.games + '/10' : '') +
        '</small>'
      : '') +
    '</div>'
  const join = state.league
    ? t('Gegnersuche') + ' · ' + format(state.league.n)
    : !d.enabled
      ? t('Liga pausiert')
      : team.length && team[0].id !== state.me.id
        ? t('Nur die Teamleitung kann die Suche starten.')
        : row([
            btn('human', view.human ? t('Nur Menschen') : t('Mit KI')),
            btn('join', t('Suche starten'), n, true, (team.length || 1) !== n),
          ])
  return (
    header +
    '<div class="league-box"><b>' +
    t('Saison') +
    ' ' +
    d.number +
    ' · ' +
    new Date(d.end).toLocaleDateString() +
    '</b>' +
    tabs +
    '<p>' +
    t('Team oder Einzelspieler, zu Fuß und kampffrei im Freien.') +
    '</p><strong>' +
    (team.length ? team.map((q) => esc(q.name)).join(' + ') : esc(state.me.name)) +
    ' · ' +
    (team.length || 1) +
    ' / ' +
    n +
    '</strong>' +
    '<div class="league-row">' +
    join +
    '</div><small>' +
    t('Keine Materialkosten. Zwei Heiltränke pro Runde. Mana und Ausdauer zählen.') +
    ' ' +
    t('Nur das eigene Team erhält Heilung und Schutz.') +
    '</small></div>' +
    '<h3>' +
    t('Rangliste') +
    ' · ' +
    d.played +
    ' ' +
    t('Kämpfe') +
    ' · ' +
    t('Gegnersuche') +
    ' ' +
    d.waiting +
    '</h3>' +
    (n === 1
      ? ''
      : row([
          btn('teams', t('Persönlich'), 0, !view.teams),
          btn('teams', t('Aufstellungen'), 1, view.teams),
        ])) +
    row(
      ['all', 'human', 'mixed', 'ai']
        .filter((k) => k !== 'mixed' || (n > 1 && view.teams))
        .map((k) =>
          btn(
            'filter',
            t({ all: 'Alle', human: 'Nur Menschen', mixed: 'Gemischt', ai: 'KI' }[k]),
            k,
            k === view.category,
          ),
        ),
    ) +
    (d.mine && !d.rows.some((row) => row.rank === d.mine.rank)
      ? '<div class="league-box">' + line(d.mine) + '</div>'
      : '') +
    (d.rows.map(line).join('') || '<p>' + t('Noch keine Ergebnisse') + '</p>') +
    (d.pages > 1
      ? row([
          btn('page', '‹', d.page - 1, false, !d.page),
          d.page + 1 + ' / ' + d.pages,
          btn('page', '›', d.page + 1, false, d.page + 1 === d.pages),
        ])
      : '') +
    '<h3>♛ ' +
    w.marks +
    ' ' +
    t('Kronenmarken') +
    '</h3>' +
    prizes
      .map(
        ([name, price, tint], i) =>
          '<div class="league-row"><b style="color:#' +
          tint.toString(16) +
          '">♛ ' +
          name +
          '</b>' +
          btn(
            'prize',
            w.equipped === i ? '✓ ' + t('Ablegen') : w.owned.includes(i) ? t('Titel anlegen') : price + ' ♛',
            i,
            w.equipped === i,
            !w.owned.includes(i) && w.marks < price,
          ) +
          '</div>',
      )
      .join('') +
    (d.recent.length
      ? '<h3>' +
        t('Letzte Kämpfe') +
        '</h3>' +
        d.recent
          .map(
            (h) =>
              '<p>' +
              rooms[h.court].name +
              ' · ' +
              h.seconds +
              ' s<br>' +
              h.names
                .map((name, i) => (h.winner === i ? '♛ ' : '') + esc(name))
                .join(h.winner === -1 ? ' = ' : ' ⚔ ') +
              '</p>',
          )
          .join('')
      : '') +
    (d.previous?.length ? '<h3>' + t('Vorsaison') + '</h3>' + d.previous.map(line).join('') : '')
  )
}
