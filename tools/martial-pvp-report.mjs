// Markdown tables from the aggregate counters. No game state is required.
import { readFileSync } from 'node:fs'
import { weapons } from '../client/progression.js'
const data = JSON.parse(readFileSync(process.argv[2] || 0, 'utf8'))
const pairs = ['NR','RM','MN','NN','RR','MM']
const names = { N: 'Krieger', R: 'Jäger', M: 'Magier' }
const label = pair => [...pair].map(k => names[k]).join(' gegen ')
const fmt = (n, digits = 1) => n.toFixed(digits).replace('.', ',')
const avg = (v, k, scale = 1, digits = 1) => fmt(v[k] * scale / v.n, digits)
const win = v => v ? avg(v, 'wins', 100) : '–'
function interval(v) {
  const n = v.n / 2
  if (n < 2) return '–'
  const mean = (v.wins + v.draws / 2) / v.n
  const margin = 196 * Math.sqrt(Math.max(0, v.squares / n - mean ** 2) / (n - 1))
  return fmt(mean * 100) + ' ± ' + fmt(margin)
}
function table(title, cols, rows) {
  const line = cells => '| ' + cells.join(' | ') + ' |'
  console.log('## ' + title + '\n')
  console.log(line(cols))
  console.log(line(cols.map(() => '---')))
  for (const row of rows) console.log(line(row))
  console.log()
}

table('Siegquoten in Prozent mit Vorräten',
  ['Paar', 'Duelle', 'Siege', 'Zeitlimit', 'Punkte ± 95 %', 'Dauer in s'], pairs.map(pair => {
    const v = data[pair + '/full']
    return [label(pair), v.n, win(v), v.draws, interval(v), avg(v,'time',0.001)]
  }))
for (const supply of ['full','empty']) {
  table('Gleiche Startwerte ' + (supply === 'full' ? 'mit' : 'ohne') + ' Vorräte' + (supply === 'full' ? 'n' : ''),
    ['Paar', 'Je Stand', '1.1.9', 'P07', 'P08', 'Alle P08', 'Punkte ± 95 %'], pairs.map(pair => {
      const key = pair + '/' + supply
      return [label(pair), data['matched/' + key]?.n ?? '–', win(data['old/' + key]), win(data['prior/' + key]),
        win(data['matched/' + key]), win(data[key]), interval(data[key])]
    }))
}

table('Unterschiede mit Vorräten', ['Profil', 'Krieger gegen Jäger', 'Jäger gegen Magier', 'Magier gegen Krieger'],
  Object.entries({ rank0:'Rang 0', rank10:'Rang 10', rank25:'Rang 25', rank50:'Rang 50', rank75:'Rang 75',
    rank100:'Rang 100', dist2:'2 m', dist9:'9 m', dist17:'17 m', mobile0:'Ohne Ausweichen', mobile1:'Mit Ausweichen',
    strategy0:'Standard', strategy1:'Eröffnung A', strategy2:'Eröffnung B', mixed0:'Spezialisiert', mixed1:'Gemischt' })
    .map(([k,name]) => [name, ...pairs.slice(0,3).map(pair => win(data[pair + '/full/' + k]))]))

for (const stock of [1,0]) {
  table(stock ? 'Verbrauch und Restwerte mit Vorräten' : 'Restwerte ohne Vorräte',
    ['Waffe', 'Einsätze', 'Sieg %', 'Zeit s', 'Betäubung ms', 'Rückzug s', 'Gelöst', 'Leben / Mana / Ausdauer',
      ...(stock ? ['Gold / Ersatz', 'Sammeln s', 'Leder'] : [])],
    Object.entries(weapons).flatMap(([k,w]) => {
      const v = data['weapon/' + k + '/' + stock]
      if (!v) return []
      return [[w.name, v.n, win(v), avg(v,'time',0.001), avg(v,'control'), avg(v,'run',0.001,2), v.escaped,
        ['hp','mp','sp'].map(k => avg(v,k)).join(' / '),
        ...(stock ? [avg(v,'gold') + ' / ' + avg(v,'cost'), avg(v,'gather'), avg(v,'leather',1,2)] : [])]]
    }))
}
table('Begonnene Kombinationen', ['Folge', 'Einsätze mit Folge', 'Sieg %', 'Dauer s'],
  Object.keys(data).filter(k => k.startsWith('chain/')).sort().map(k => {
    const v = data[k]
    return [k.slice(6).replace('-', ' → '), v.n, win(v), avg(v,'time',0.001)]
  }))
table('Gegenprobe zur Tarnung', ['Jäger gegen', 'Je Variante', 'F19 gelernt', 'Ohne F19'],
  ['NR','RM'].map(pair => {
    const key = 'cloak/' + pair + '/'
    return [names[pair.replace('R','')], data[key + 'on']?.n ?? '–', win(data[key + 'on']), win(data[key + 'off'])]
  }))
