import { t } from './i18n.js'
import { bosses } from './finds.js'
import { events, grades } from './events.js'

const words = {
  title:['Kämpfe in der Spielwelt','World combat','Combats dans le monde','Combates en el mundo'],
  since:['Erfasst seit','Tracking since','Suivi depuis le','Registro desde'],
  all:['Gesamt','All time','Total','Total'],
  selected:['Gewählter Zeitraum','Selected period','Période sélectionnée','Periodo seleccionado'],
  history:['Weltbosse · letzte 24 Auftritte und laufender Kampf','World bosses · last 24 and current encounter','Boss mondiaux · 24 derniers combats et combat actuel','Jefes mundiales · últimos 24 encuentros y combate actual'],
  monsters:['Monster','Monsters','Monstres','Monstruos'],
  champions:['Champions','Champions','Champions','Campeones'],
  bosses:['Weltbosse','World bosses','Boss mondiaux','Jefes mundiales'],
  events:['Weltereignisse','World events','Événements mondiaux','Eventos mundiales'],
  kills:['Besiegt','Killed','Vaincus','Derrotados'],
  human:['Mensch','Human','Humain','Persona'],
  ai:['KI','AI','IA','IA'],
  both:['Beide','Both','Les deux','Ambos'],
  eventKills:['Davon im Event','In events','Dont en événement','En eventos'],
  starts:['Gestartet','Started','Débuts','Inicios'],
  inherited:['Übernommen','Carried over','Déjà en cours','En curso al inicio'],
  attacked:['Angegriffen','Attacked','Attaqués','Atacados'],
  deaths:['Tode Mensch / KI','Deaths human / AI','Morts humain / IA','Muertes humano / IA'],
  when:['Stand / Ende','As of / end','Relevé / fin','Registro / fin'],
  status:['Ausgang','Outcome','Résultat','Resultado'],
  hp:['Wenigste LP','Lowest HP','PV minimum','Vida mínima'],
  record:['Wenigste LP bei Rückzug','Lowest HP on retreat','PV minimum lors du retrait','Vida mínima en retirada'],
  damage:['Schaden durch','Damage by','Dégâts par','Daño por'],
  last:['Letzter Treffer','Last hit','Dernier coup','Último golpe'],
  active:['Aktiv','Active','En cours','En curso'],
  won:['Gewonnen','Won','Gagnés','Ganados'],
  victory:['Sieg','Victory','Victoire','Victoria'],
  defeat:['Verloren','Lost','Perdus','Perdidos'],
  expired:['Abgelaufen','Expired','Expirés','Caducados'],
  stopped:['Gestoppt','Stopped','Arrêtés','Detenidos'],
  engaged:['Mit Beitrag','With contributions','Avec participation','Con participación'],
  mean:['Ø Beteiligte','Avg. participants','Participants moy.','Participantes prom.'],
  empty:['Noch keine Ergebnisse','No results yet','Pas encore de résultats','Aún sin resultados'],
  note:[
    'Jeder Gegner zählt einmal. Mensch und KI zeigen den letzten Treffer. Eventgegner zählen als Monster. Starts und Ergebnisse zählen am jeweiligen Tag. Übernommen bedeutet bereits bei Beginn der Erfassung aktiv.',
    'Each enemy counts once. Human and AI refer to the last hit. Event enemies count as monsters. Starts and results count on their respective dates. Carried over means active when tracking began.',
    'Chaque ennemi compte une fois. Humain et IA indiquent le dernier coup. Les ennemis des événements comptent comme monstres. Débuts et résultats sont comptés à leur date respective. Déjà en cours désigne les rencontres actives au début du suivi.',
    'Cada enemigo cuenta una vez. Persona e IA indican el último golpe. Los enemigos de eventos cuentan como monstruos. Inicios y resultados se cuentan en sus fechas respectivas. Los encuentros heredados ya estaban activos al iniciar el registro.'
  ]
}
const escape = s => String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const groups = ['monsters','champions','bosses','events']
const sum = (data,group) => Object.values(data[group] || {})
  .reduce((n,r) => n + (group === 'events' ? r.victory || 0 : r.kills || 0),0)

export function combatPanel(report,lang = 'de') {
  if (!report) return ''
  const index = Math.max(0,['de','en','fr','es'].indexOf(lang))
  const word = key => words[key]?.[index] ?? '–'
  const date = new Intl.DateTimeFormat(lang,{timeZone:'Europe/Berlin',dateStyle:'short',timeStyle:'short'})
  const number = new Intl.NumberFormat(lang,{maximumFractionDigits:1})
  const name = key => t(key,lang) || '–'
  const cards = groups.map(group => '<div>' + word(group) + ' · ' + word(group === 'events' ? 'won' : 'kills') +
    '<strong>' + number.format(sum(report.current,group)) + '</strong>' +
    word('all') + ' ' + number.format(sum(report.totals,group)) + '</div>').join('')
  function table(fields, rows) {
    if (!rows.length) return ''
    return '<div class="combat-table"><table><thead><tr>' + fields.map(key=>'<th scope="col">'+word(key)+'</th>').join('') +
      '</tr></thead><tbody>' + rows.map(([first,...cells])=>'<tr><th scope="row">'+escape(first)+'</th>'+
        cells.map(v=>'<td>'+escape(v ?? 0)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'
  }
  function breakdown(data) {
    const sections = groups.map(group => {
      const entries = Object.entries(data[group] || {})
      if (group === 'events') return table([group,'starts','inherited','won','defeat','expired','stopped','engaged','mean'],
        entries.map(([key,r]) => {
          const [kind,grade,elite] = key.split('/')
          const completed = (r.victory || 0) + (r.expired || 0) + (r.defeat || 0)
          const label = name(events[kind]?.title) + ' · ' + name(grades[grade]) + (elite === '1' ? ' · Elite' : '')
          return [label,r.starts,r.inherited,r.victory,r.defeat,r.expired,r.stopped,r.engaged,
            completed ? number.format(r.participants/completed) : '–']
        }))
      if (group === 'monsters') return table([group,'kills','human','ai','eventKills'],
        entries.sort((a,b)=>b[1].kills-a[1].kills).map(([type,r])=>[name(report.names[type]),r.kills,r.human,r.ai,r.eventKills]))
      const boss = group === 'bosses'
      return table([group,'starts','inherited','attacked','kills','expired','human','ai',...(boss?['deaths','record']:[])],
        entries.map(([type,r])=>[name(boss ? bosses[type] : report.names[type]),r.starts,r.inherited,r.attacked,
          r.kills,r.expired,r.human,r.ai,...(boss ? [(r.humanDeaths || 0)+' / '+(r.aiDeaths || 0), r.lowest == null ? '–' : number.format(r.lowest*100)+' %'] : [])]))
    })
    return sections.join('') || '<p>'+word('empty')+'</p>'
  }
  const log = report.active ? [report.active,...report.recent] : report.recent
  const history = table(['bosses','when','status','hp','damage','last','deaths'],log.map(r=>[
    name(bosses[r.type]),date.format(r.at),word(r.phase),number.format(r.lowest*100)+' %',
    word(r.human && r.ai ? 'both' : r.human ? 'human' : r.ai ? 'ai' : ''),word(r.last),(r.humanDeaths || 0)+' / '+(r.aiDeaths || 0)
  ]))
  return '<section class="combat-stats"><h4>'+word('title')+'</h4><div class="traffic-cards">'+cards+
    '</div><p>'+word('since')+' '+date.format(report.since)+' · Europe/Berlin</p>'+
    '<details><summary>'+word('history')+'</summary>'+(history || '<p>'+word('empty')+'</p>')+'</details>'+
    ['selected','all'].map((key,i)=>'<details><summary>'+word(key)+'</summary><p>'+word('note')+'</p>'+
      breakdown(i ? report.totals : report.current)+'</details>').join('')+'</section>'
}
