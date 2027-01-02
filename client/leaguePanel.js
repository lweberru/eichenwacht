import { accessHint } from './arenaAccess.js'
import { profileLink, rankedLink } from './heroLinks.js'
import { rooms, prizes, formats } from './arenaRooms.js'
import { addPhrases, t } from './i18n.js'

const words = [
  ['Arena', 'Arena', 'Arène', 'Arena'],
  ['Antreten', 'Play', 'Jouer', 'Jugar'],
  ['Belohnungen', 'Rewards', 'Récompenses', 'Recompensas'],
  ['Zufälliger Partner', 'Random partner', 'Partenaire aléatoire', 'Pareja aleatoria'],
  ['Partner suchen', 'Find partner', 'Chercher un partenaire', 'Buscar pareja'],
  [
    'Das Duo gilt für eine Runde.',
    'For this round only.',
    'Pour cette manche uniquement.',
    'Solo para esta ronda.',
  ],
  ['KI-Hilfe nach', 'AI assistance after', 'Renfort IA après', 'Ayuda de IA tras'],
  [
    'KI auf den Aufruf hin bereit oder unterwegs',
    'AI ready or on the way after a call',
    'IA prêtes ou en route après un appel',
    'IA listas o en camino tras el aviso',
  ],
  ['KI-Hilfe aus', 'AI assistance off', 'Renfort IA désactivé', 'Ayuda de IA desactivada'],
  [
    'ich kämpfe an deiner Seite!',
    'I will fight by your side!',
    'je combats à tes côtés !',
    '¡lucharé a tu lado!',
  ],
  ['Besetzung', 'Lineup', 'Composition', 'Composición'],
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
  (active ? 'class="on" aria-pressed="true"' : action === 'tab' ? 'aria-pressed="false"' : '') +
  (disabled ? ' disabled' : '') +
  '>' +
  label +
  '</button>'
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
    (b.randomPartner ? ' · ' + (b.partner ? esc(b.partner) : t('Zufälliger Partner')) : '') +
    (b.until ? ' · ' + seconds + ' s' : '') +
    '</b>' +
    (b.waiting ? '' : b.ready ? ' ✓ ' + t('Zugesagt') : btn('accept', t('Zusagen'))) +
    btn('cancel', t('Suche beenden'))
  )
}
export function leagueView(state, view) {
  const tab = view.tab || 'play',
    n = tab === 'play' ? view.playSize : view.n,
    d = view.data,
    team = state.party?.members || []
  const header =
    '<div class="panel-tabs league-tabs">' +
    [
      ['play', 'Antreten'],
      ['training','Training'],
      ['ranking', 'Rangliste'],
      ['prizes', 'Belohnungen'],
    ]
      .map(([id, label]) => btn('tab', t(label), id, tab === id))
      .join('') +
    '</div>'
  const row = (items) => '<div class="league-row">' + items.join('') + '</div>'
  const tabs = row(formats.map((k) => btn('size', format(k), k, k === n)))
  const controls = state.league ? '<div class="league-row">' + prompt(state.league, state.now) + '</div>' : ''
  if(tab==='training')return header+controls
  if (!d) return header + controls
  const w = d.wallet
  const names = (members,name) => members?.map(rankedLink).join(' + ') || esc(name)
  const line = (q) =>
    '<div class="league-place"><strong>' +
    (q.rank ? '#' + q.rank + ' ' : '') +
    names(q.members,q.name) +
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
  const randomPartner = n === 2 && !team.length
  const hint = accessHint(state, 'queue') || (!randomPartner && (team.length || 1) !== n
    ? '<p class="arena-hint">' + t('Passe die Teamgröße oder den Modus an.') + '</p>' : '')
  const join = state.league
    ? controls
    : !d.enabled
      ? t('Liga pausiert')
      : team.length && team[0].id !== state.me.id
        ? t('Nur die Teamleitung kann die Suche starten.')
        : hint + row([
            btn('human', view.human ? t('Nur Menschen') : t('Mit KI')),
            btn(
              'join',
              t(randomPartner ? 'Partner suchen' : 'Suche starten'),
              n,
              true,
              !!hint,
            ),
          ])
  if (tab === 'prizes')
    return (
      header +
      controls +
      '<h3>♛ ' +
      w.marks +
      ' ' +
      t('Kronenmarken') +
      '</h3><div class="league-box"><strong>' + t('Himmelsdrache') + '</strong><p>' +
      t('Jede Nacht um 0 Uhr (Berliner Zeit) erhält die höchste persönliche Saisonwertung aus 1v1, 2v2 und 4v4 den Leihdrachen. KI und Admins zählen nicht. Du findest ihn unter Heim & Tiere → Tiere.') + '</p></div>' +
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
              w.equipped === i
                ? '✓ ' + t('Ablegen')
                : w.owned.includes(i)
                  ? t('Titel anlegen')
                  : price + ' ♛',
              i,
              w.equipped === i,
              !w.owned.includes(i) && w.marks < price,
            ) +
            '</div>',
        )
        .join('')
    )
  if (tab === 'play')
    return (
      header +
      '<div class="league-box"><b>' +
      t('Saison') +
      ' ' +
      d.number +
      ' · ' +
      new Date(d.end).toLocaleDateString() +
      '</b>' +
      (state.league ? '' : tabs) +
      '<p>' +
      t('Team oder Einzelspieler, zu Fuß und kampffrei im Freien.')+' '+t('Beim Warten kannst du weiterlaufen und sammeln. Beim Eintritt endet eine laufende Ernte.') +
      '</p><strong>' +
      t('Besetzung') +
      ' · ' +
      (team.length ? team.map((q) => profileLink(q.id,q.name)).join(' + ') : esc(state.me.name)) +
      (randomPartner
        ? ' + ' + (esc(state.league?.partner || '') || t('Zufälliger Partner'))
        : ' · ' + (team.length || 1) + ' / ' + n) +
      '</strong>' +
      '<p>' +
      (randomPartner ? t('Das Duo gilt für eine Runde.') + ' ' : '') +
      (view.human
        ? t('Nur Menschen')
        : d.fill === 0
          ? t('KI-Hilfe aus')
          : t('KI-Hilfe nach') + ' ' + (d.fill ?? 10) + ' s') +
      '</p>' +
      (d.volunteers?.n === n && d.volunteers.until > state.now && !view.human && !state.league?.pair
        ? '<p>' + t('KI auf den Aufruf hin bereit oder unterwegs') + ' · ' + d.volunteers.count + '</p>'
        : '') +
      '<div class="league-actions">' +
      join +
      '<button data-go="team">' +
      t('Team') +
      '</button>' +
      '</div><small>' +
      t('Keine Materialkosten. Zwei Heiltränke pro Runde. Mana und Ausdauer zählen.') +
      ' ' +
      t('Nur das eigene Team erhält Heilung und Schutz.') +
      '</small></div>'
    )
  return (
    header +
    controls +
    tabs +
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
                .map((name, i) => (h.winner === i ? '♛ ' : '') + names(h.members?.[i],name))
                .join(h.winner === -1 ? ' = ' : ' ⚔ ') +
              '</p>',
          )
          .join('')
      : '') +
    (d.previous?.length ? '<h3>' + t('Vorsaison') + '</h3>' + d.previous.map(line).join('') : '')
  )
}
