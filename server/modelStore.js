// Operator-selected, data-only packages. Never fetch, train or execute package code.
import fs from 'node:fs'
import { dirname, join } from 'node:path'
import { createHash, randomUUID } from 'node:crypto'
import { baseline, playerModels, approvedModels } from './combatModels.js'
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

export const revision = (state) => digest(JSON.stringify(state))
const hash = (id) => valid(id) && id.length === 64
const channels = ['stable', 'experimental', 'local']
export function selection(paths) {
  const state = fs.existsSync(paths.pointer)
    ? JSON.parse(readData(paths.pointer, 8192))
    : { current: fs.existsSync(paths.legacy) ? 'legacy' : 'default', previous: null }
  const {
    generation = 0,
    current,
    previous,
    frozen = false,
    history = previous ? [previous] : [],
    staged = [],
    failed = null,
  } = state
  if (
    !Number.isSafeInteger(generation) ||
    generation < 0 ||
    !valid(current) ||
    (previous !== null && !valid(previous)) ||
    typeof frozen !== 'boolean' ||
    !Array.isArray(history) ||
    history.length > 5 ||
    !history.every(valid) ||
    (history[0] ?? null) !== previous ||
    !Array.isArray(staged) ||
    staged.length > 8 ||
    !staged.every((item) => hash(item?.id) && channels.includes(item.channel)) ||
    (failed !== null && !hash(failed))
  )
    throw Error('Ungültige Modellauswahl')
  return {
    generation,
    current,
    previous,
    frozen,
    history,
    staged: staged.map(({ id, channel }) => ({ id, channel })),
    failed,
  }
}

function atomic(file, data) {
  const tmp = file + '.' + randomUUID() + '.tmp'
  fs.writeFileSync(tmp, data, { flag: 'wx', mode: 0o600 })
  try {
    fs.renameSync(tmp, file)
  } finally {
    fs.rmSync(tmp, { force: true })
  }
}

function describe(paths, id) {
  if (id === 'legacy') {
    approvedModels(paths.legacy)
    return 'Altbestand'
  }
  return loadPackage(paths, id).label
}

// CLI and admin share the same lock. Only the local tools can supply new bytes.
export function changeModel(paths, action, { id, raw, channel = 'local', expected } = {}) {
  fs.mkdirSync(paths.dir, { recursive: true, mode: 0o700 })
  const lock = join(paths.dir, 'switch.lock')
  fs.writeFileSync(lock, String(process.pid), { flag: 'wx', mode: 0o600 })
  try {
    const s = selection(paths)
    if (expected !== undefined && revision(s) !== expected)
      throw Error('Auswahl wurde geändert. Bitte aktualisieren.')
    if (action === 'freeze' || action === 'unfreeze') s.frozen = action === 'freeze'
    else {
      if (s.frozen && !['stage', 'recover'].includes(action)) throw Error('Modellwechsel eingefroren')
      if (action === 'install' || action === 'stage') {
        if (!Buffer.isBuffer(raw) || raw.length > 524288 || digest(raw) !== id || !channels.includes(channel))
          throw Error('Ungültige Datei oder SHA-256')
        compile(JSON.parse(raw))
        atomic(join(paths.dir, id + '.json'), raw)
        s.staged = [{ id, channel }, ...s.staged.filter((p) => p.id !== id)].slice(0, 8)
      } else if (action === 'recover') {
        if (!hash(s.current)) throw Error('Kein Wechselpaket')
        s.failed = s.current
        s.frozen = true
        id = s.previous || 'default'
        try {
          describe(paths, id)
        } catch {
          id = 'default'
        }
      } else if (action === 'rollback') id = s.previous
      else if (action !== 'select') throw Error('Unbekannte Aktion')
      if (action !== 'stage' && id !== s.current) {
        if (!id || (id !== 'default' && !s.history.includes(id) && !s.staged.some((p) => p.id === id)))
          throw Error('Kein passendes Modell')
        describe(paths, id)
        s.history = [s.current, ...s.history].filter((p) => p !== id && p !== s.failed).slice(0, 5)
        s.previous = s.history[0] ?? null
        s.current = id
        if (id === s.failed) s.failed = null
      }
    }
    s.generation++
    atomic(paths.pointer, JSON.stringify(s) + '\n')
    return s
  } finally {
    fs.unlinkSync(lock)
  }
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
    else {
      const models = loadPackage(paths, id)
      const stats = { calls: 0, ms: 0, slow: 0 }
      for (const field of ['decide', 'monster']) {
        const fn = models[field]
        models[field] = (...args) => {
          const start = performance.now()
          try {
            return fn(...args)
          } finally {
            const dt = performance.now() - start
            stats.calls++
            stats.ms += dt
            if (stats.slow < 5) stats.slow = dt > 5 ? stats.slow + 1 : 0
          }
        }
      }
      useModels(game, models)
      counters = stats
    }
    if (id === 'legacy') counters = undefined
    game.experience?.resetContacts()
    active = id
    console.error(
      'Kampfmodell',
      game.combatAI.status().model || 'legacy',
      game.combatAI.status().enabled ? 'aktiv' : 'aus',
      '· Monster',
      game.monsterAI?.enabled ? 'aktiv' : 'aus',
    )
  }
  let cache, counters
  function refresh() {
    let choice
    try {
      choice = selection(paths)
      activate(choice.current)
    } catch {
      console.warn('Kampfmodell abgewiesen. Vorherigen Stand beibehalten.')
      if (!active) {
        for (const id of [choice?.previous, 'default']) {
          if (!id) continue
          try {
            activate(id)
            break
          } catch {
            /* try next known-good source */
          }
        }
      }
    }
    cache = undefined
    if (!choice) return
    const { current, history, staged, frozen, failed } = choice
    const ids = new Set([current, ...history, ...staged.map((p) => p.id), 'default'])
    const packages = Array.from(ids, (id) => {
      let label
      try {
        label = describe(paths, id)
      } catch {
        /* keep unreadable packages visible */
      }
      return {
        id,
        label,
        previous: history.indexOf(id) + 1,
        channel: staged.find((p) => p.id === id)?.channel,
      }
    })
    cache = { current, active, frozen, failed, packages, revision: revision(choice) }
  }
  function check() {
    if (!hash(active) || !cache || cache.current !== active) return
    const errors = game.combatAI.status().errors || game.monsterAI?.status().errors
    if (!errors && counters.slow < 5) return
    try {
      changeModel(paths, 'recover', { expected: cache.revision })
      console.warn('Kampfmodell zurückgenommen und Wechsel eingefroren', active.slice(0, 10))
      refresh()
    } catch {
      refresh()
    }
  }
  game.modelStore = {
    status: () => cache && { ...cache, metrics: counters && { ...counters } },
    change(action, id, expected) {
      if (!cache || expected !== cache.revision) throw Error('Modellstand veraltet')
      if (action === 'modelFreeze' && ['on', 'off'].includes(id))
        changeModel(paths, id === 'on' ? 'freeze' : 'unfreeze', { expected })
      else if (action === 'modelSelect' && cache.packages.some((p) => p.id === id && p.label))
        changeModel(paths, 'select', { id, expected })
      else throw Error('Ungültige Modellauswahl')
      refresh()
    },
    check,
  }
  refresh()
  const timer = setInterval(check, 3000)
  timer.unref()
  fs.watchFile(paths.pointer, { interval: 3000, persistent: false }, refresh)
  return () => {
    clearInterval(timer)
    fs.unwatchFile(paths.pointer, refresh)
  }
}
