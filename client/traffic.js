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
  function group(title, prefix) {
    const items = keys.filter(k => k.startsWith(prefix) && /^[a-z_]+$/.test(k)).sort((a,b) => sum(b) - sum(a))
    const total = items.reduce((n,k) => n + sum(k), 0)
    return '<h4>' + title + '</h4>' + (items.map(k => {
      const raw = k.slice(prefix.length)
      const name = (names[k] && label(...names[k])) || raw.charAt(0).toUpperCase() + raw.slice(1)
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
    '</div><p>' + label('Heute läuft noch. – steht für fehlende Daten. Aufrufe sind keine einzelnen Personen. Konten und Eintritte werden unabhängig von der Quelle gezählt.',
    'Today is incomplete. – indicates missing data. Views are not unique people. Accounts and entries are counted independently of source.') + '</p>' +
    '<h4>' + label('Startseite pro Tag', 'Homepage by day') + '</h4>' + chart +
    group(label('Herkunft der Startseitenaufrufe','Homepage sources'), 'src_') +
    group(label('Markierte Kampagnen','Tagged campaigns'), 'tag_') +
    group(label('Seitenaufrufe','Page views'), 'page_')
}
