// No network. An operator must explicitly select an already verified local file.
import fs from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { randomUUID } from 'node:crypto'
import { baseline, approvedModels } from '../server/combatModels.js'
import {
  compile,
  digest,
  format,
  loadPackage,
  modelPaths,
  readData,
  selection,
} from '../server/modelStore.js'

const paths = modelPaths(
  process.env.SAVE_FILE || fileURLToPath(new URL('../data/world.json', import.meta.url)),
)
const [cmd, ...args] = process.argv.slice(2)
function atomic(file, data) {
  const temp = file + '.' + randomUUID() + '.tmp'
  fs.writeFileSync(temp, data, { flag: 'wx', mode: 0o600 })
  fs.renameSync(temp, file)
}
function describe(id) {
  if (id === 'legacy') {
    approvedModels(paths.legacy)
    return 'legacy'
  }
  return loadPackage(paths, id).label
}
function change() {
  const state = selection(paths)
  let current
  if (cmd === 'install') {
    const [file, expected] = args
    const raw = readData(file)
    current = digest(raw)
    if (current !== expected) throw Error('SHA-256 fehlt oder stimmt nicht')
    compile(JSON.parse(raw))
    atomic(join(paths.dir, current + '.json'), raw)
  } else if (cmd === 'rollback') {
    if (!state.previous) throw Error('Kein Vorgänger')
    current = state.previous
  } else current = 'default'
  const label = describe(current)
  if (current !== state.current)
    atomic(paths.pointer, JSON.stringify({ current, previous: state.current }) + '\n')
  console.log('Ausgewählt', label)
}
function run() {
  if (cmd === 'status' && !args.length) {
    const state = selection(paths)
    console.log(JSON.stringify({ ...state, version: describe(state.current) }))
  } else if (cmd === 'check' && args.length === 1) {
    const data = readData(args[0])
    console.log(compile(JSON.parse(data)).label, digest(data))
  } else if (cmd === 'pack' && args.length >= 2 && args.length <= 5) {
    const [version, out, ...files] = args
    const bundle = { format, version, ...baseline() }
    for (const [i, key] of ['players', 'prediction', 'monsters'].entries())
      if (files[i] && files[i] !== '-') bundle[key] = JSON.parse(readData(files[i]))
    compile(bundle)
    const data = JSON.stringify(bundle) + '\n'
    fs.writeFileSync(out, data, { mode: 0o600, flag: 'wx' })
    console.log(version, digest(data))
  } else if (
    (cmd === 'install' && args.length === 2) ||
    (['rollback', 'default'].includes(cmd) && !args.length)
  ) {
    fs.mkdirSync(paths.dir, { recursive: true, mode: 0o700 })
    const lock = join(paths.dir, 'switch.lock')
    fs.writeFileSync(lock, String(process.pid), { flag: 'wx', mode: 0o600 })
    try {
      change()
    } finally {
      fs.unlinkSync(lock)
    }
  } else
    throw Error(
      'npm run models -- status | pack ID AUSGABE [SPIELER [VORHERSAGE [MONSTER]]] | check DATEI | install DATEI SHA256 | rollback | default',
    )
}
try {
  run()
} catch (e) {
  console.error(e instanceof SyntaxError ? 'Ungültiges JSON' : e.message)
  process.exitCode = 1
}
