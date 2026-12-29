// Compare the entire combination against the selected local package in synthetic worlds.
// World file, players, recorded examples and regional memories never enter this lab.
import { fileURLToPath } from 'node:url'
import { bosses } from '../../client/finds.js'
import { useModels } from '../../server/combatAI.js'
import { approvedModels, approvedMonster } from '../../server/combatModels.js'
import { monsterNet } from '../../server/monsterAI.js'
import { loadPackage, modelPaths, selection, revision, changeModel } from '../../server/modelStore.js'
import { encounter } from './party.mjs'
import { skiffs } from './skiffs.mjs'

const modes = ['solo', 'team', 'champion', 'water', 'boss']
const sea = ['shark', 'serpent', 'croc']
const raids = Object.keys(bosses)

function fight(models, mode, i) {
  const boss = mode === 'boss' ? raids[i % raids.length] : undefined
  const team = !!boss || mode === 'team' || (mode !== 'solo' && i % 2 === 0)
  let world
  const r = encounter(7131413 + 53 * i + 100000 * modes.indexOf(mode), team, models.decide, null, {
    field: true,
    mana: true,
    rescue: true,
    ranks: true,
    lowMana: !boss && i % 5 === 0,
    boss,
    secondTeam: !!boss,
    rank: Math.floor(i / raids.length) % 2 ? 100 : 75,
    champion: mode === 'champion',
    site: mode === 'water' ? 0 : +(i % 7 === 0),
    family: mode === 'water' ? [sea[i % sea.length]] : undefined,
    prepare(g) {
      world = g
      if (mode === 'water') skiffs(g)
      useModels(g, models)
    },
  })
  if (world.monsterAI.status().errors || world.combatAI.status().errors) throw Error('Modellfehler')
  return {
    wins: +r.won,
    deaths: r.deaths,
    ticks: r.ticks,
    consumed: r.consumed,
    rejected: r.rejected,
    casts: r.casts,
    sideSteps: r.sideSteps || 0,
    meditations: r.meditations || 0,
    remaining: r.remaining ?? 0,
  }
}

export function concerns(a, b, n) {
  const flags = []
  if (Math.abs(a.wins - b.wins) > 0.08 * n) flags.push('wins')
  if (Math.abs(a.deaths - b.deaths) > 0.15 * n) flags.push('deaths')
  if (Math.abs(a.remaining - b.remaining) > 0.08 * n) flags.push('remaining')
  if (b.rejected > a.rejected + 0.05 * n) flags.push('rejected')
  if (Math.abs(a.ticks - b.ticks) > 0.2 * a.ticks) flags.push('ticks')
  if (b.consumed > a.consumed * 1.2 + n) flags.push('consumed')
  if (b.casts < a.casts * 0.8) flags.push('casts')
  return flags
}

export function compare(paths, id, n = 64, apply = false) {
  if (!Number.isSafeInteger(n) || n < 1 || n > 512) throw Error('Anzahl 1–512')
  const s = selection(paths)
  const staged = s.staged.find((p) => p.id === id)
  if (!staged || id === s.current) throw Error('Anderes bereitgestelltes Paket wählen')
  if (
    apply &&
    (n < 64 || s.frozen || staged.channel !== 'stable' || id === s.failed || s.history.includes(id))
  )
    throw Error('Freigabe gesperrt')
  const current =
    s.current === 'legacy'
      ? { ...approvedModels(paths.legacy), monster: monsterNet(approvedMonster(paths.legacy)) }
      : loadPackage(paths, s.current)
  const next = loadPackage(paths, id)
  const report = {
    reference: s.current,
    candidate: id,
    pairs: n * modes.length,
    groups: {},
    flags: [],
    applied: false,
  }
  for (const mode of modes) {
    const before = {},
      after = {}
    for (let i = 0; i < n; i++) {
      for (const [models, totals] of [
        [current, before],
        [next, after],
      ]) {
        const result = fight(models, mode, i)
        for (const [key, value] of Object.entries(result)) {
          if (!Number.isFinite(value)) throw Error('Ungültiger Messwert')
          totals[key] = (totals[key] ?? 0) + value
        }
      }
    }
    report.groups[mode] = { before, after }
    for (const key of concerns(before, after, n)) report.flags.push(mode + '.' + key)
  }
  if (apply && !report.flags.length) {
    changeModel(paths, 'select', { id, expected: revision(s) })
    report.applied = true
  }
  return report
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [id, n = '64', option, ...rest] = process.argv.slice(2)
  if (!process.env.SAVE_FILE || rest.length || (option !== undefined && option !== '--apply'))
    throw Error('SAVE_FILE und SHA256 [ANZAHL [--apply]] angeben')
  const report = compare(modelPaths(process.env.SAVE_FILE), id, Number(n), option === '--apply')
  console.log(JSON.stringify(report))
  if (report.flags.length) process.exitCode = 2
}
