// Operator-selected, data-only packages. Never fetch, train or execute package code.
import fs from 'node:fs'
import { dirname, join } from 'node:path'
import { createHash } from 'node:crypto'
import { baseline, playerModels } from './combatModels.js'
import { useModels, installCombat } from './combatAI.js'
import { monsterNet } from './monsterAI.js'

// Increment when the meaning or order of observation/action fields changes.
export const format = 'eichenwacht-combat-1'
export const digest = (data) => createHash('sha256').update(data).digest('hex')
const valid = (id) => typeof id === 'string' && /^(default|legacy|[0-9a-f]{64})$/.test(id)
export function readData(file, max = 512 * 1024) {
  const stat = fs.lstatSync(file)
  if (!stat.isFile() || !stat.size || stat.size > max) throw Error('Ungültige Modelldatei')
  return fs.readFileSync(file)
}

export function compile(bundle) {
  const { version, players, prediction, monsters } = bundle
  if (
    bundle.format !== format ||
    typeof version !== 'string' ||
    !/^[a-zA-Z0-9][a-zA-Z0-9._-]{0,39}$/.test(version) ||
    Object.keys(bundle).sort().join(',') !== 'format,monsters,players,prediction,version'
  )
    throw Error('Paketformat oder Kennung ungültig')
  const pair = playerModels(players, prediction)
  const decide = monsterNet(monsters)
  return { ...pair, monster: decide, label: version }
}

export function modelPaths(file) {
  const dir = file + '.models'
  const legacy = join(dirname(file), 'combat-s7-s13')
  return {
    dir,
    legacy,
    pointer: join(dir, 'active.json'),
  }
}

export function selection(paths) {
  if (!fs.existsSync(paths.pointer))
    return { current: fs.existsSync(paths.legacy) ? 'legacy' : 'default', previous: null }
  const { current, previous } = JSON.parse(readData(paths.pointer, 1024))
  if (!valid(current) || (previous !== null && !valid(previous))) throw Error('Ungültige Modellauswahl')
  return { current, previous }
}

export function loadPackage(paths, id) {
  if (!valid(id) || id === 'legacy') throw Error('Ungültige Paketkennung')
  if (id === 'default') return compile({ format, version: 'S7-S13-M2', ...baseline() })
  const data = readData(join(paths.dir, id + '.json'))
  if (digest(data) !== id) throw Error('Prüfsumme stimmt nicht')
  const models = compile(JSON.parse(data))
  models.label += ' · ' + id.slice(0, 10)
  return models
}

export function startModels(game, file) {
  const paths = modelPaths(file)
  let active
  function activate(id) {
    if (active === id) return
    // Build both controllers before touching the world. Synchronous exchange between ticks.
    if (id === 'legacy') installCombat(game, paths.legacy)
    else useModels(game, loadPackage(paths, id))
    active = id
    console.error(
      'Kampfmodell',
      game.combatAI.status().model || 'legacy',
      game.combatAI.status().enabled ? 'aktiv' : 'aus',
      '· Monster',
      game.monsterAI?.enabled ? 'aktiv' : 'aus',
    )
  }
  function refresh() {
    let choice
    try {
      choice = selection(paths)
      activate(choice.current)
    } catch {
      console.warn('Kampfmodell abgewiesen. Vorherigen Stand beibehalten.')
      if (active) return
      for (const fallback of [choice?.previous, 'default']) {
        if (!fallback) continue
        try {
          activate(fallback)
          return
        } catch {
          /* try next known-good source */
        }
      }
      console.warn('Kampfmodelle fehlen oder ungültig, bisherige Steuerung aktiv')
    }
  }
  refresh()
  fs.watchFile(paths.pointer, { interval: 3000, persistent: false }, refresh)
  return () => fs.unwatchFile(paths.pointer, refresh)
}
