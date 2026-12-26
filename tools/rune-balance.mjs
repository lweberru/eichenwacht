// node tools/martial-pve.mjs --runen
// Same loaded Game, seeds, party, inventories and decisions on both sides.
import { duel } from './martial-pvp.mjs'
import { gear, prepare, activeMyth } from '../client/gear.js'
import { maxima, weapons } from '../client/progression.js'
import { stoneId } from '../client/runeLore.js'
import { clampGearEffects } from '../server/gearTransfer.js'

const builds = {
  blade: ['blood', 'guardian', 'power', 'freedom', 'healing'],
  archery: ['frost', 'iron', 'precision', 'wind', 'focus'],
  healer: ['blood', 'life', 'power', 'stamina', 'community'],
  magic: ['ember', 'mirror', 'skill', 'stamina', 'focus'],
}
function fit(rank, variant) {
  return (p, role) => {
    const slots = [weapons[p.weapon].group, 'armor', 'bracers', 'boots', 'amulet']
    const special = { blade: 1, archery: 0, magic: 0, healer: 4 }[role]
    if (variant !== 'plain')
      for (const [i, kind] of builds[role].entries()) {
        const id = p.equipment[slots[i]]
        const tier = variant === 'myth' && i === special ? 5 : rank === 50 ? 3 : 4
        const key = id + '~' + stoneId(kind, tier)
        p.bag[key] = 1
        if (!gear[key] || !prepare(p, gear[key])) throw Error('Missing fixture ' + key)
        delete p.bag[id]
      }
    clampGearEffects(p)
    if (variant === 'myth' && !activeMyth(p)) throw Error('Inactive mythic')
    Object.assign(p, maxima(p))
  }
}

export function benchmark(Game, run) {
  for (const rank of [50, 75, 100])
    for (const variant of rank === 50 ? ['plain', 'regular'] : ['plain', 'regular', 'myth']) {
      const dress = fit(rank, variant)
      const result = { rank, variant }
      for (const party of [['magic'], ['blade', 'archery', 'healer', 'magic']]) {
        const group = party.length === 4
        const summary = { win: 0, loss: 0, timeout: 0, seconds: 0, reset: 0 }
        for (let index = 0; index < 8; index++) {
          const row = run(
            Game,
            { kind: 'boss', type: 'dragon', party, rank, index, fit: dress },
            1041 + index,
            10,
            true,
          )
          summary[row.result]++
          summary.seconds += row.seconds
          summary.reset += Number(row.reset)
        }
        summary.seconds = Math.round(summary.seconds / 8)
        result[group ? 'team' : 'solo'] = summary
      }
      const pvp = { blade: 0, archery: 0, magic: 0, draw: 0 }
      for (const [a, b] of [
        ['blade', 'archery'],
        ['archery', 'magic'],
        ['magic', 'blade'],
      ])
        for (let i = 0; i < 3; i++)
          for (const reverse of [false, true]) {
            const row = duel(
              Game,
              true,
              {
                a,
                b,
                rank,
                tier: rank === 50 ? 3 : 4,
                seed: 4401 + i,
                stock: true,
                tactic: i,
                distance: [2, 9, 17][i],
                mobile: i > 0,
                fit: dress,
              },
              reverse,
            )
            pvp[row.win > 0 ? a : row.win < 0 ? b : 'draw']++
          }
      console.log(JSON.stringify({ ...result, pvp }))
    }
}

// Cross distance and tactic instead of pairing the same opener and range.
// Six separate seeds for each combination, same draws and swapped sides.
export function archeryCheck(Game) {
  for (const variant of ['plain', 'regular']) {
    for (const b of ['blade', 'magic']) {
      const row = { variant, opponent: b, archery: 0, other: 0, draw: 0 }
      for (const distance of [2, 9, 17])
        for (const tactic of [0, 1, 2])
          for (let i = 0; i < 6; i++)
            for (const reverse of [false, true]) {
              const config = {
                a: 'archery',
                b,
                rank: 50,
                tier: 3,
                seed: 8007 + i,
                stock: true,
                tactic,
                distance,
                mobile: !!(i % 2),
                fit: fit(50, variant),
              }
              const { win } = duel(Game, true, config, reverse)
              row[win > 0 ? 'archery' : win < 0 ? 'other' : 'draw']++
            }
      console.log(JSON.stringify(row))
    }
  }
}
