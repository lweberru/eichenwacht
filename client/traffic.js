import { combatPanel } from './combatPanel.js'
import { gameSources } from './gameDirectories.js'
import { catalog } from './skillCatalog.js'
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
  const lang = en ? 'en' : globalThis.document?.documentElement?.lang || 'de'
  const copy = {
    de: ['Spieleverzeichnisse und Reddit', 'Heute läuft noch. Aufrufe sind keine einzelnen Personen.',
      'Erkannte Aufrufe der Start- und Spielseite. Neue Konten und Welteintritte zählen beim direkten Spielbesuch oder beim Wechsel von der Startseite ins Spiel. Spätere Besuche ohne Quelle lassen sich nicht zuordnen.'],
    en: ['Game directories and Reddit', 'Today is incomplete. Views are not unique people.',
      'Recognised homepage and play page views. Accounts and world entries count when opening the game directly or from the homepage. Later visits without a source cannot be attributed.'],
    fr: ['Annuaires de jeux et Reddit', 'La journée est en cours. Les vues ne représentent pas des personnes uniques.',
      'Vues identifiées de l’accueil et de la page de jeu. Les comptes et entrées sont comptés lors d’un accès direct au jeu ou depuis l’accueil. Les visites ultérieures sans source ne sont pas attribuées.'],
    es: ['Directorios de juegos y Reddit', 'El día sigue en curso. Las visitas no equivalen a personas únicas.',
      'Visitas identificadas a la portada y a la página de juego. Se cuentan cuentas y entradas al acceder al juego directamente o desde la portada. Las visitas posteriores sin origen no se atribuyen.'],
  }
  const [heading, note, explanation] = copy[lang] || copy.de
  const labels = {
    de:['Spieldaten ab', 'Besuchertausch', 'Ausgehende Klicks', 'Eingänge nicht separat erkennbar', 'Messtage'],
    en:['Game data from', 'Traffic exchange', 'Outbound clicks', 'Incoming visits cannot be distinguished', 'Days measured'],
    fr:['Données de jeu depuis le', 'Échange de trafic', 'Clics sortants', 'Visites entrantes non identifiables séparément', 'Jours mesurés'],
    es:['Datos de juego desde el', 'Intercambio de tráfico', 'Clics salientes', 'Visitas entrantes no distinguibles por separado', 'Días medidos'],
  }
  const [since, exchange, outgoing, unknown, measured] = labels[lang] || labels.de
  const fields = [['src', names.page_home], ['play', names.page_spielen], ['registrations', metrics.registrations],
    ['entries', metrics.entries]]
  function totals(id, list, available) {
    return fields.map(([event, title]) => {
      const known = available || (id === 'reddit' && event === 'src')
      return '<dt>' + label(...title) + '</dt><dd>' + (known ? sum(event + '_' + id, list) : '–') + '</dd>'
    }).join('')
  }
  const directories = Object.entries(gameSources).map(([id, host]) => {
    const recent = ['reddit','gameballot','browsergamestopcom'].includes(id)
    const first = recent && current.findLast(row => row.values?.['play_' + id] !== undefined)?.key
    const coverage = first && first !== current.at(-1).key ? '<small>' + since + ' ' + first + '</small>' : ''
    return '<div><strong>' + host + '</strong><dl>' + totals(id, current, !recent || first) + '</dl>' + coverage + '</div>'
  }).join('')
  // Fixed windows from trial start, independent of the dashboard's rolling period.
  const trial = Object.values(report.days).filter(row => row.exchangeDay >= 1 && row.exchangeDay <= 30)
  const windows = !trial.length ? '' : '<h4>BrowserGamesTop · ' + exchange + '</h4><div class="directory-counts">' +
    [7,30].map(limit => {
      const list = trial.filter(row => row.exchangeDay <= limit).map(values => ({values}))
      const tagged = list.length && list.every(r => Number.isSafeInteger(r.values.play_browsergamestop_exchange))
      return '<div><strong>' + measured + ' ' + list.length + '/' + limit + '</strong><dl><dt>' + outgoing +
        '</dt><dd>' + sum('exchangeClicks', list) + '</dd>' +
        (tagged ? totals('browsergamestop_exchange', list, true) : '') + '</dl>' +
        (tagged ? '' : '<small>' + unknown + '</small>') + '</div>'
    }).join('') + '</div>'
  function group(title, prefix) {
    const items = keys.filter(k => k.startsWith(prefix) && /^[a-z_]+$/.test(k)).sort((a,b) => sum(b) - sum(a))
    const total = items.reduce((n,k) => n + sum(k), 0)
    return '<h4>' + title + '</h4>' + (items.map(k => {
      const raw = k.slice(prefix.length)
      const name = (prefix === 'src_' && Object.hasOwn(gameSources, raw) && gameSources[raw]) ||
        (names[k] && label(...names[k])) || (raw === 'browsergamestop_exchange' && 'BrowserGamesTop · ' + exchange) || raw.charAt(0).toUpperCase() + raw.slice(1)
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
  const stat=(group,key)=>sum('playtime_'+group+'_'+key)
  const adventure=['human','ai','test'].map((group,i)=>{
    const n=key=>stat(group,key)
    const mins=key=>Math.round(n(key)*5/6)/10
    const entries=[['started','Neue Figuren'],['watchman','Verwundete Wache'],['basic','Erster Angriff'],['combat','Erster Sieg'],
      ['skip','Übersprungene Schritte'],['done','Einführung beendet'],['dismiss','Einführung abgebrochen'],
      ['return1','Rückkehr am Folgetag'],['return7','Rückkehr an Tag 7']]
    const figures=i?'':entries.map(([key,title])=>t(title,lang)+' · '+n(key)).join('<br>')
    const time=[['fight','Kampf'],['supply','Beschaffung'],['travel','Unterwegs'],['menu','Menüs'],['team','Im Team mit KI']]
      .map(([key,title])=>t(title,lang)+' · '+mins(key)+' min').join('<br>')
    const uses=Object.entries(catalog).filter(([k])=>n('use_'+k)>0).map(([k,[name]])=>t(name,lang)+' · '+n('use_'+k))
    const ranks=i?'':[75,90,100].map(r=>'L'+r+' · '+n('rank'+r)+' ×'+
      (n('rank'+r)>=10?' · Ø '+Math.round(n('seconds'+r)/3600/n('rank'+r))+' h':'')).join('<br>')
    return '<details><summary>'+t(['Spielfiguren','KI-Figuren','Testwelt und Testprofile'][i],lang)+'</summary><p>'+figures+
      '</p><p>'+time+'</p><p>'+ranks+'</p><p>'+uses.join(' · ')+'</p></details>'
  }).join('')
  return '<div class="options">' + [1,7,30].map(n => '<button type="button" data-do="traffic" data-id="' +
    n + '" aria-pressed="' + (n === period) + '">' + (n === 1 ? label('Heute','Today') : n + label(' Tage',' days')) +
    '</button>').join('') + '</div><p>' + current.at(-1).key + ' – ' + report.today +
    ' · Europe/Berlin</p><div class="traffic-cards">' + Object.entries(metrics).map(([k, title]) =>
      '<div>' + label(...title) + '<strong>' + sum(k) + '</strong>' + label('Vorperiode ', 'Previous ') +
      (previous.every(r => r.values) ? sum(k, previous) : '–') + '</div>').join('') +
    '</div><p>' + note + '</p>' + combatPanel(report.combat,lang) + '<h4>' + heading + '</h4>' +
    '<div class="directory-counts">' + directories + '</div>' + windows + '<p>' + explanation + '</p>' +
    '<h4>' + label('Startseite pro Tag', 'Homepage by day') + '</h4>' + chart +
    '<h4>'+t('Spielverlauf',lang)+'</h4><p>'+t('Zeit und Fertigkeitsfortschritt in Fünf-Sekunden-Stichproben. Ab 1.3.104 zählt die Rückkehr neuer Figuren am Folge- und siebten Tag auch über Neustarts hinweg. Automatische Wiederverbindungen nach Updates zählen nicht. Kleine Stichproben sind nicht repräsentativ.',lang)+'</p>'+adventure+
    group(label('Herkunft der Startseitenaufrufe','Homepage sources'), 'src_') +
    group(label('Markierte Kampagnen','Tagged campaigns'), 'tag_') +
    group(label('Seitenaufrufe','Page views'), 'page_')
}
