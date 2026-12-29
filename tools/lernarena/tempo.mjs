// Secondary test on previously unseen starts. Same trained weights, no selection.
import { readFileSync } from 'node:fs'
import { arena } from './arena.mjs'
import { controller } from './net.mjs'

const root = new URL('../../.private/lernarena/', import.meta.url)
for (const path of ['', 'run1/', 'run2/']) {
  const net = JSON.parse(readFileSync(new URL(path + 'netz-1000.json', root)))
  const choose = controller(net.weights)
  for (const ticks of [6, 2]) {
    const n = 40
    let wins = 0, deaths = 0, time = 0, loss = 0, mana = 0
    for (let i = 0; i < n; i++) {
      const match = arena(Math.imul(800000 + i, 0x9e3779b1) >>> 0, 'pack', 'B', choose, ticks)
      while (!match.done) match.step()
      const fight = match.result()
      wins += Number(fight.win)
      deaths += Number(fight.dead)
      time += fight.seconds
      loss += fight.damage
      mana += fight.mana
    }
    console.log(path || 'run0/', ticks * 50, 'ms', wins, 'Siege', deaths, 'Tode', n - wins - deaths,
      'Zeitabläufe · s, LP, MP', ...[time, loss, mana].map(v => (v / n).toFixed(2)))
  }
}
