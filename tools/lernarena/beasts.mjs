// Generate counterfactual action values from synthetic situations only.
import { species } from '../../client/depths.js'
import { random } from '../../client/world.js'
import { temperament, observation, moves } from '../../server/monsterTraits.js'
import { writeFileSync } from 'node:fs'

export function rewards(x) {
  const [
    aggression,
    mind,
    social,
    life,
    drive,
    agility,
    anticipate,
    territory,
    risk,
    hp,
    range,
    d,
    inReach,
    ready,
    moving,
    wing,
    inside,
    ahead,
    exposure,
    ally,
    home,
    opening,
    rank,
    pressure,
  ] = x
  const distance = range ? 1 : 0
  // A mobile animal defending its own ground can cut a short corner.
  // A slow, persistent bruiser keeps pushing unless genuinely hurt.
  const territorial = territory * (1 - social) * (1 - drive) * aggression
  return [
    0.56 + 0.4 * aggression + 0.29 * drive + 0.13 * home * territory + 0.09 * d * drive,
    0.35 + 0.86 * anticipate + 0.27 * agility + 0.12 * drive + 0.12 * rank + 1.35 * territorial * (1 - home),
    0.05 + 0.89 * social + 0.55 * agility + 0.18 * pressure,
    0.08 +
      0.58 * life +
      0.32 * agility +
      0.34 * mind +
      0.36 * inside +
      0.85 * exposure -
      0.46 * risk +
      0.12 * rank +
      1.35 * territorial * (1 - hp) +
      0.75 * life * (1 - hp) * risk,
    0.19 + 0.51 * life + 0.32 * agility + 0.55 * distance + 0.38 * (1 - hp) - 0.34 * risk - 0.29 * drive,
    0.02 + 0.88 * social + 0.78 * mind + 0.18 * territory - 0.2 * distance,
    0.18 +
      0.44 * territory +
      0.52 * life +
      0.29 * agility -
      0.52 * social -
      0.3 * distance +
      0.27 * (1 - risk),
    1.65 + 0.32 * aggression + 0.25 * risk - 0.18 * inside,
    0.05 + 0.78 * agility + 0.56 * social + 0.27 * distance - 0.12 * territory,
  ]
}

if (process.argv[1] === new URL(import.meta.url).pathname) {
  const rand = random(651233)
  const kinds = Object.keys(species).filter((t) => species[t].dmg)
  const n = 120000,
    rows = []
  for (let i = 0; i < n; i++) {
    const type = kinds[i % kinds.length],
      kind = species[type],
      rank = i % 5 === 0 ? 1 + (i % 2) : 0
    const profile = temperament(type, i, rank)
    const { x, mask } = observation(profile, {
      hp: rand(),
      range: kind.range || 0,
      d: rand() ** 2 * 16,
      ready: rand() < 0.5,
      moving: rand() < 0.65,
      wing: rand() < 0.35,
      inside: rand() < 0.18,
      ahead: rand() < 0.28,
      exposure: [0, 0.5, 1][Math.floor(rand() * 3)],
      ally: rand() < 0.22,
      home: rand() * 25,
      opening: rand() < 0.18,
      rank,
      pressure: 1 + (i % 4),
    })
    rows.push(...x, ...rewards(x), ...mask.map(Number))
  }
  writeFileSync(process.argv[2], Buffer.from(new Float32Array(rows).buffer))
  console.log(n, kinds.length, moves.length)
}
