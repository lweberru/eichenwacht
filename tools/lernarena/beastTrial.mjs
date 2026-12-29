// Standalone, synthetic worlds. No connection to the game or the reporting feed.
import { readFileSync, writeFileSync } from 'node:fs'
import { encounter } from './party.mjs'
import { rewards } from './beasts.mjs'
import { approvedModels, controller, defaultDir } from '../../server/combatModels.js'
import { monsterNet, monsterController } from '../../server/monsterAI.js'
import { combatController } from '../../server/combatAI.js'
import { boatPlans } from '../../client/boats.js'
import { bosses } from '../../client/finds.js'
import { species } from '../../client/depths.js'
import { familyOf } from '../../server/monsterTraits.js'

const [mode, folder, part, workers, total] = process.argv.slice(2)
const read = (file) => JSON.parse(readFileSync(file))
const live = approvedModels(defaultDir)
const training = mode === 'train',
  review = mode === 'review'
const net = monsterNet(read(training ? 'm1.json' : 'm2.json'))
const candidate = training || review ? null : controller(read('weights.json'))
const rows = [],
  players = [],
  monsters = []
const types = Object.keys(species).filter(
  (t) => species[t].dmg && (review || (!species[t].aquatic && !species[t].amphibious)),
)
const groups = [
  ['wolf'],
  ['drowBlade', 'drowScout', 'drowMage'],
  ['orc', 'orcChief', 'orc'],
  ['bat'],
  ['harpy'],
  ['spider'],
  ['golem'],
  ['bear'],
  ['lich'],
]
const names = Object.keys(bosses)
for (
  let i = Number(part);
  i < (review ? names.length * 16 + types.length * 48 : Number(total));
  i += Number(workers)
) {
  const j = i - names.length * 16
  const boss = review
    ? j < 0
      ? names[i % names.length]
      : null
    : !training && i < names.length * 2
      ? names[i % names.length]
      : null
  const team = !!boss || (review ? j % 48 >= 24 : i % 2 === 1),
    seed = review
      ? 9700000 + i * 53 + Math.floor(i / 48) * 7
      : (training ? 9028800 : 9153696) + Math.floor(i / 2)
  const type = review ? boss || types[Math.floor(j / 48)] : types[Math.floor(i / 2) % types.length]
  const family = review ? [type] : i % 4 < 2 ? [type] : groups[Math.floor(i / 4) % groups.length]
  const rank = (review ? i % (names.length * 2) : i) < names.length ? 75 : 100
  const arm = (enabled, policy, fixedAxis = false) => {
    let brain
    const actions = {}
    const water = !boss && familyOf(type) === 'water'
    const options = {
      family,
      field: true,
      mana: true,
      rescue: true,
      ranks: true,
      site: !water && i % 7 === 0 ? 1 : 0,
      boss,
      secondTeam: !!boss,
      rank,
      champion: review ? !boss && j % 48 >= 36 : undefined,
      prepare(g) {
        if (water) {
          // Isolated stretch of deep water in Drachensee, identical offsets in both arms.
          for (const actor of new Set([...g.players, ...g.mobs, ...g.mobs.map((m) => m.base)])) {
            actor.x += 63
            actor.z -= 163
          }
          // Swimming blocks attacks. Give each fighter a real skiff, with regular
          // movement, facing, boarding and retaliation rules.
          for (const [index, p] of g.players.entries()) {
            const id = 'skiff-' + p.id
            if (index === 3) p.z -= 4
            if (index === 1) p.x += 2
            if (index === 2) p.x -= 2
            g.db.boats.push({
              id,
              owner: p.id,
              size: 0,
              x: p.x,
              z: p.z,
              a: 0,
              hp: boatPlans[0].hp,
              visited: g.now,
              crew: [],
              helm: null,
              fireUntil: 0,
            })
            g.boats.board(g.online.get(p.id), id)
            if (p.boat !== id) throw Error('Boot fehlt')
          }
        }
        g.combatAI = combatController(g, live)
        if (!enabled) return
        brain = g.monsterAI = monsterController(
          g,
          (row) => {
            const choice = net(row)
            actions[choice] = (actions[choice] || 0) + 1
            if (training) monsters.push(...row.x, ...rewards(row.x), ...row.mask.map(Number))
            return choice
          },
          live.gru,
        )
        brain.switch(true)
        if (fixedAxis) brain.waveAxis = (m, q, point, a) => a + Math.PI / 2
      },
    }
    const collect =
      training && !policy
        ? (row) => players.push(...row.x, ...row.mask.map(Number), row.move, row.action)
        : null
    const r = encounter(seed, team, policy, collect, options)
    if (brain?.status().errors) throw Error('Modellfehler')
    return {
      school: r.school,
      won: +r.won,
      deaths: r.deaths,
      ticks: r.ticks,
      actions,
      remaining: r.remaining,
      rank: boss ? rank : r.level,
      champion: r.champion,
    }
  }
  if (training) arm(true, i % 3 === 0 ? live.decide : null)
  else
    rows.push({
      team,
      boss,
      type,
      group: familyOf(boss || family[0]),
      id: i,
      live: arm(false, live.decide),
      new: arm(true, live.decide),
      ...(review
        ? boss
          ? { fixedAxis: arm(true, live.decide, true) }
          : {}
        : { both: arm(true, candidate) }),
    })
}
if (training) {
  for (const [key, data] of [
    ['batch', players],
    ['mob', monsters],
  ])
    writeFileSync(folder + '/' + key + '-' + part, Buffer.from(new Float32Array(data).buffer))
} else writeFileSync(folder + (review ? '/review-' : '/results-') + part + '.json', JSON.stringify(rows))
