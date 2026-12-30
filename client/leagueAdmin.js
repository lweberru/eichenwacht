import { leagueFields } from './leagueSettings.js'
import { addPhrases, t } from './i18n.js'

const words = [
  ['Freie KI', 'Available AI', 'IA disponibles', 'IA disponibles'],
  ['Runden', 'Matches', 'Manches', 'Rondas'],
  ['KI-Suche starten', 'Start AI search', 'Lancer la recherche IA', 'Buscar IA'],
  [
    'Einmalige Suche mit den gespeicherten Regeln. Wartende Menschen haben Vorrang.',
    'One search using saved rules. Waiting players have priority.',
    'Recherche ponctuelle avec les règles enregistrées. Priorité aux joueurs en attente.',
    'Una búsqueda con las reglas guardadas. Los jugadores en espera tienen prioridad.',
  ],
  [
    'Keine freie, passende Paarung. Prüfe Liga, Warteschlange und verfügbare KI.',
    'No valid match. Check league, queue and available AI.',
    'Aucun match possible. Vérifie la ligue, la file et les IA disponibles.',
    'No hay partida posible. Revisa la liga, la cola y las IA disponibles.',
  ],
  [
    'Eigenständige KI-Runden',
    'Independent AI matches',
    'Matchs autonomes des IA',
    'Partidas autónomas de IA',
  ],
  [
    'Chance je Prüfung (%)',
    'Chance per check (%)',
    'Probabilité par essai (%)',
    'Probabilidad por intento (%)',
  ],
  ['Intervall (s)', 'Interval (s)', 'Intervalle (s)', 'Intervalo (s)'],
  [
    'Pause je KI nach der Runde (s)',
    'Rest per AI after a match (s)',
    'Repos par IA après le match (s)',
    'Descanso por IA tras la partida (s)',
  ],
  ['Gleichzeitige KI-Runden', 'Concurrent AI matches', 'Matchs IA simultanés', 'Partidas simultáneas de IA'],
  ['Gewichtung der Formate', 'Format weights', 'Poids des formats', 'Pesos de formatos'],
  [
    '0 schaltet ein Format aus. Eine höhere Zahl macht es wahrscheinlicher.',
    '0 disables a format. Higher numbers make it more likely.',
    '0 désactive un format. Une valeur élevée le favorise.',
    '0 desactiva un formato. Un valor mayor lo favorece.',
  ],
  ['Bei Spielersuche mit KI', 'Player queue with AI', 'File avec IA', 'Cola con IA'],
  ['Einspringen nach (s)', 'Fill after (s)', 'Renfort après (s)', 'Completar tras (s)'],
  [
    '0 deaktiviert die Aushilfe. Die Chance für eigene KI-Runden gilt hier nicht.',
    '0 disables assistance. The chance for independent AI matches does not apply here.',
    '0 désactive les renforts. La probabilité des matchs autonomes ne joue pas ici.',
    '0 desactiva la ayuda. Aquí no se aplica la probabilidad de partidas autónomas.',
  ],
  [
    'Letzte Partnersuche',
    'Last partner search',
    'Dernière recherche de partenaire',
    'Última búsqueda de pareja',
  ],
  ['Wieder zusammen?', 'Together again?', 'Encore ensemble ?', '¿Juntos de nuevo?'],
  ['Kämpfst du mit mir?', 'Will you fight with me?', 'Tu te bats avec moi ?', '¿Luchas conmigo?'],
  ['Ich bin dabei!', 'Count me in!', 'Je viens !', '¡Cuenta conmigo!'],
  ['Diesmal nicht.', 'Not this time.', 'Pas cette fois.', 'Esta vez no.'],
  [
    'PvP-Neigung und Ligaziele',
    'PvP affinity and league goals',
    'Affinité JcJ et objectifs',
    'Afinidad JcJ y objetivos',
  ],
  ['Runde gestartet', 'Match started', 'Match lancé', 'Partida iniciada'],
  ['Anfrage läuft', 'Request pending', 'Demande en cours', 'Solicitud en curso'],
  ['Suche zurückgestellt', 'Search deferred', 'Recherche reportée', 'Búsqueda aplazada'],
  ['Zu wenige freie KI', 'Too few available AI', 'Trop peu d’IA disponibles', 'Faltan IA disponibles'],
  ['Keine faire Paarung', 'No fair match', 'Pas de match équilibré', 'Sin partida equilibrada'],
]
for (const [i, lang] of ['en', 'fr', 'es'].entries())
  addPhrases(Object.fromEntries(words.map((row) => [row[0], row[i + 1]])), lang)

export function leagueAdmin(m, esc, button) {
  const { free, settings, profiles, result, invitations } = m.leagueAgents
  const field = (key, label) => {
    const [, min, max] = leagueFields[key]
    return (
      '<label>' +
      t(label) +
      '<input type="number" required name="' +
      key +
      '" min="' +
      min +
      '" max="' +
      max +
      '" value="' +
      settings[key] +
      '"></label>'
    )
  }
  const modes = [1, 2, 4]
  const status = {
    travel: 'Unterwegs',
    pending: 'Anfrage läuft',
    started: 'Runde gestartet',
    short: 'Zu wenige freie KI',
    balance: 'Keine faire Paarung',
    deferred: 'Suche zurückgestellt',
  }
  return (
    '<div class="topline"><b>' +
    t('Runden') +
    ' · ' +
    m.leagueActive +
    '　' +
    t('Warteschlange') +
    ' · ' +
    m.leagueWaiting +
    '　' +
    t('Freie KI') +
    ' · ' +
    free +
    '</b>' +
    button(
      t(m.leagueEnabled ? 'Liga pausieren' : 'Liga öffnen'),
      'leagueMode',
      m.leagueEnabled ? 'off' : 'on',
    ) +
    '</div>' +
    (m.leagueEnabled
      ? '<h3>' +
        t('KI-Suche starten') +
        '</h3><div class="ai-formats">' +
        modes.map((n) => button(n + ' vs ' + n, 'leagueTry', n)).join('') +
        '</div><small>' +
        t('Einmalige Suche mit den gespeicherten Regeln. Wartende Menschen haben Vorrang.') +
        '</small>'
      : '') +
    (status[result]
      ? '<p role="status">' +
        t(status[result]) +
        (result === 'travel' ? ' · ' + m.leagueAgents.travelling : '') +
        '</p>'
      : '') +
    (invitations?.length
      ? '<details><summary>' +
        t('Letzte Partnersuche') +
        '</summary>' +
        invitations
          .map(
            (a) =>
              '<p>' +
              esc(a.from) +
              ' → ' +
              esc(a.to) +
              ' · ' +
              a.n +
              ' vs ' +
              a.n +
              ' · ' +
              t(a.again ? 'Wieder zusammen?' : 'Kämpfst du mit mir?') +
              '<br>' +
              esc(a.to) +
              ' · ' +
              t(a.willing ? 'Ich bin dabei!' : 'Diesmal nicht.') +
              '</p>',
          )
          .join('') +
        '</details>'
      : '') +
    '<form id="league-settings"><h3>' +
    t('Eigenständige KI-Runden') +
    '</h3><div class="admin-rules">' +
    field('chance', 'Chance je Prüfung (%)') +
    field('interval', 'Intervall (s)') +
    field('parallel', 'Gleichzeitige KI-Runden') +
    field('cooldown', 'Pause je KI nach der Runde (s)') +
    '</div>' +
    '<h3>' +
    t('Gewichtung der Formate') +
    '</h3><div class="ai-formats">' +
    modes.map((n) => field('weight' + n, n + ' vs ' + n)).join('') +
    '</div><small>' +
    t('0 schaltet ein Format aus. Eine höhere Zahl macht es wahrscheinlicher.') +
    '</small>' +
    '<h3>' +
    t('Bei Spielersuche mit KI') +
    '</h3><div class="admin-rules">' +
    field('fill', 'Einspringen nach (s)') +
    '<small>' +
    t('0 deaktiviert die Aushilfe. Die Chance für eigene KI-Runden gilt hier nicht.') +
    '</small></div><button type="submit">' +
    t('Speichern') +
    '</button></form>' +
    '<hr><details><summary>' +
    t('PvP-Neigung und Ligaziele') +
    ' · 1 / 2 / 4</summary>' +
    profiles
      .map(
        (q) =>
          '<p><b>' +
          esc(q.name) +
          ' · ' +
          q.affinity +
          ' %</b><br>' +
          q.goals.map(esc).join('　·　') +
          '</p>',
      )
      .join('') +
    '</details>'
  )
}
