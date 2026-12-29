// Isolated developer experiment. No persisted examples, weights or individual replays.
import { readFileSync } from 'node:fs'
import { controller, demonstrations, fresh, imitate } from './net.mjs'
import { alerts } from './alerts.mjs'
import { fight } from './arena.mjs'

const data = JSON.parse(readFileSync(0,'utf8'))
if (data.rows?.length === 0) {
  console.log('Noch keine freigegebenen Beispiele.')
  process.exit(0)
}
const rows = demonstrations(data)
const actions = rows.filter(row => row.action !== null)
console.log(rows.length, 'Beispiele, davon', actions.length, 'Aktionen')
if (actions.length < 20) {
  console.log('Für den Versuch fehlen noch bestätigte Aktionen. Mindestzahl 20.')
  process.exit(0)
}
const initial = fresh(74)
const base = JSON.parse(readFileSync(new URL('../../.private/lernarena/run3/netz-10000.json', import.meta.url))).weights
const policies = {
  Regeln:null,
  Zufall:controller(initial),
  Nachahmung:controller(imitate(initial,rows)),
  Simulation:controller(base),
  Kombination:controller(imitate(base,rows,3)),
}
for (const scene of ['wolf','pack','champion']) {
  let baseline
  for (const [label, policy] of Object.entries(policies)) {
    const cases = Array.from({length:40}, (_,i) =>
      fight(Math.imul(950000+i,0x9e3779b1)>>>0,scene,policy?'B':'A',policy))
    const wins = cases.filter(c=>c.win).length
    const deaths = cases.filter(c=>c.dead).length
    const avg = k => +(cases.reduce((a,b)=>a+b[k],0)/cases.length).toFixed(2)
    const row = {scene,label,n:40,ms:300,wins,deaths,timeout:40-wins-deaths,loss:avg('damage'),
      mana:avg('mana'),seconds:avg('seconds')}
    if (!policy) baseline = row
    else row.alert = alerts(row, baseline)
    console.log(JSON.stringify(row))
  }
}
