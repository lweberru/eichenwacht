import { gameDirectories } from './gameDirectories.js'
import { t } from './i18n.js'
const metrics = {
  page_home: ['Startseitenaufrufe', 'Homepage views'],
  clicks: ['Klicks auf Spielen', 'Play clicks'],
  registrations: ['Neue Konten', 'New accounts'],
  entries: ['Welteintritte', 'World entries'],
}
const names = {
  src_unknown: ['Direkt / unbekannt', 'Direct / unknown'], src_internal: ['Intern', 'Internal'],
  src_other: ['Andere', 'Other'], src_youtube: ['YouTube', 'YouTube'],
  page_home: ['Startseite', 'Homepage'], page_spielen: ['Spielseite', 'Play page'],
}
export function trafficPanel(report, period, en) {
  const label = (de, english) => en ? english : t(de,globalThis.document?.documentElement?.lang)
  const rows = Array.from({ length: 2 * period }, (_, i) => {
    const key = new Date(Date.parse(report.today) - i * 86400000).toISOString().slice(0, 10)
    return { key, values: report.days[key] }
  })
  const current = rows.slice(0, period), previous = rows.slice(period)
  const sum = (key, list = current) => list.reduce((total, row) => total + (row.values?.[key] || 0), 0)
  const keys = [...new Set(current.flatMap(row => Object.keys(row.values || {})))]
  const lang = en ? 'en' : globalThis.document?.documentElement?.lang
  const copy = {
    de: ['Spieleverzeichnisse', 'Heute läuft noch. Aufrufe sind keine einzelnen Personen.',
      'Erkannte Aufrufe der Start- und Spielseite. Neue Konten und Welteintritte zählen beim direkten Spielbesuch oder beim Wechsel von der Startseite ins Spiel. Spätere Besuche ohne Quelle lassen sich nicht zuordnen.'],
    en: ['Game directories', 'Today is incomplete. Views are not unique people.',
      'Recognised homepage and play page views. Accounts and world entries count when opening the game directly or from the homepage. Later visits without a source cannot be attributed.'],
    fr: ['Annuaires de jeux', 'La journée est en cours. Les vues ne représentent pas des personnes uniques.',
      'Vues identifiées de l’accueil et de la page de jeu. Les comptes et entrées sont comptés lors d’un accès direct au jeu ou depuis l’accueil. Les visites ultérieures sans source ne sont pas attribuées.'],
    es: ['Directorios de juegos', 'El día sigue en curso. Las visitas no equivalen a personas únicas.',
      'Visitas identificadas a la portada y a la página de juego. Se cuentan cuentas y entradas al acceder al juego directamente o desde la portada. Las visitas posteriores sin origen no se atribuyen.'],
  }
  const [heading, note, explanation] = copy[lang] || copy.de
  const directories = Object.entries(gameDirectories).map(([id, host]) =>
    '<div><strong>' + host + '</strong><dl>' +
    [['src', names.page_home], ['play', names.page_spielen], ['registrations', metrics.registrations],
      ['entries', metrics.entries]].map(([event, title]) =>
      '<dt>' + label(...title) + '</dt><dd>' + sum(event + '_' + id) + '</dd>').join('') +
    '</dl></div>').join('')
  function group(title, prefix) {
    const items = keys.filter(k => k.startsWith(prefix) && /^[a-z_]+$/.test(k)).sort((a,b) => sum(b) - sum(a))
    const total = items.reduce((n,k) => n + sum(k), 0)
    return '<h4>' + title + '</h4>' + (items.map(k => {
      const raw = k.slice(prefix.length)
      const name = (prefix === 'src_' && Object.hasOwn(gameDirectories, raw) && gameDirectories[raw]) ||
        (names[k] && label(...names[k])) || raw.charAt(0).toUpperCase() + raw.slice(1)
      return '<div class="traffic-row"><span>' + name + '</span><meter max="' + total + '" value="' +
        sum(k) + '"></meter><b>' + sum(k) + '</b></div>'
    }).join('') || label('Noch keine Daten', 'No data yet'))
  }
  const max = Math.max(1, ...current.map(r => r.values?.page_home || 0))
  const chart = current.slice().reverse().map(({ key, values }) => {
    const n = values ? values.page_home || 0 : '–'
    const date = key.slice(8) + '.' + key.slice(5,7) + '.'
    return '<div class="traffic-row"><span>' + date + '</span><meter max="' + max + '" value="' +
      (Number(n) || 0) + '"></meter><b>' + n + '</b></div>'
  }).join('')
  return '<div class="options">' + [1,7,30].map(n => '<button type="button" data-do="traffic" data-id="' +
    n + '" aria-pressed="' + (n === period) + '">' + (n === 1 ? label('Heute','Today') : n + label(' Tage',' days')) +
    '</button>').join('') + '</div><p>' + current.at(-1).key + ' – ' + report.today +
    ' · Europe/Berlin</p><div class="traffic-cards">' + Object.entries(metrics).map(([k, title]) =>
      '<div>' + label(...title) + '<strong>' + sum(k) + '</strong>' + label('Vorperiode ', 'Previous ') +
      (previous.every(r => r.values) ? sum(k, previous) : '–') + '</div>').join('') +
    '</div><p>' + note + '</p><h4>' + heading + '</h4>' +
    '<div class="directory-counts">' + directories + '</div><p>' + explanation + '</p>' +
    '<h4>' + label('Startseite pro Tag', 'Homepage by day') + '</h4>' + chart +
    group(label('Herkunft der Startseitenaufrufe','Homepage sources'), 'src_') +
    group(label('Markierte Kampagnen','Tagged campaigns'), 'tag_') +
    group(label('Seitenaufrufe','Page views'), 'page_')
}
