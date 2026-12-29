// Frozen measuring course v1. NEVER use scores or seeds to train, select or tune.
import { readFileSync } from 'node:fs'
import { battleNet, encounter } from './party.mjs'
import { manaNet, fieldNet } from './mana.mjs'

const file = process.argv[2]
const original = file === 'rules'
const w = original ? [] : JSON.parse(readFileSync(file, 'utf8'))
const net = [battleNet, manaNet, fieldNet].find((n) => n.size === w.length)
if (!original && (!net || !w.every(Number.isFinite))) throw Error('Modellformat')
const policy = net?.controller(w)
const bench = { solo: 0, group: 0, champion: 0, intact: 0, melee: 0, ranged: 0, magic: 0 }
for (let i = 0; i < 384; i++) {
  for (const team of [false, true]) {
    const r = encounter(720000 + i, team, policy, null, {
      baseline: original,
      rescue: true,
      ranks: true,
      site: i % 3,
      field: net === fieldNet,
      mana: net !== battleNet,
      lowMana: Math.floor(i / 48) % 4 === 2,
    })
    if (r.won) {
      bench[team ? (r.champion ? 'champion' : 'group') : 'solo']++
      if (!team) bench[r.school]++
      if (!r.deaths) bench.intact++
    }
  }
}
console.log(JSON.stringify(bench))
