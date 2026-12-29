import { alerts } from './alerts.mjs'
// Paired transfer check. Never load a model in the game server.
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { arena } from './arena.mjs'
import { controller } from './net.mjs'

const root = new URL('../../.private/lernarena/', import.meta.url)
const rows = []
for (const [scene, start, n] of [['pack', 900000, 100], ['wolf', 910000, 50], ['champion', 920000, 30]]) {
  function measure(label, mode, policy, ticks = 6, baseline) {
    const cases = Array.from({length:n}, (_,i) => {
      const match = arena(Math.imul(start+i, 0x9e3779b1) >>> 0, scene, mode, policy, ticks)
      while (!match.done) match.step()
      return match.result()
    })
    const avg = key => +(cases.reduce((a,b) => a+Number(b[key]),0)/n).toFixed(2)
    const wins = cases.filter(c=>c.win).length
    const deaths = cases.filter(c=>c.dead).length
    const row = {scene, label, ms:ticks*50, n, wins, deaths, timeout:n-wins-deaths,
      loss:avg('damage'), mana:avg('mana'), seconds:avg('seconds')}
    if (baseline) row.alert = alerts(row,baseline)
    rows.push(row)
    return row
  }
  const baseline = measure('Regeln','A')
  measure('Fest','F',({mask})=>({move:0,action:[5,2,1].find(i=>mask[i])??0}),6,baseline)
  for (const run of [3,4,5]) for (const count of [1000,10000]) {
    const net = JSON.parse(readFileSync(new URL('run'+run+'/netz-'+count+'.json',root)))
    const model = controller(net.weights)
    measure(run+'/'+count,'B',model,6,baseline)
    if (count === 10000) measure(run+'/'+count,'B',model,2,baseline)
  }
  const mixed = new URL('mixed/run3/netz-10000.json',root)
  if (existsSync(mixed)) measure('Mischung','B',controller(JSON.parse(readFileSync(mixed)).weights),6,baseline)
  console.table(rows.filter(r=>r.scene===scene))
}
writeFileSync(new URL('monitor.json',root),JSON.stringify(rows),{mode:0o600})
