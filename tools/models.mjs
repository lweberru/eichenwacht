// No network. An operator must explicitly select an already verified local file.
import fs from 'node:fs'
import { fileURLToPath } from 'node:url'
import { baseline, approvedModels } from '../server/combatModels.js'
import {
  compile,
  changeModel,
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
function describe(id) {
  if (id === 'legacy') {
    approvedModels(paths.legacy)
    return 'legacy'
  }
  return loadPackage(paths, id).label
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
    (['install', 'stage'].includes(cmd) && args.length === 2) ||
    (['rollback', 'default', 'freeze', 'unfreeze'].includes(cmd) && !args.length)
  ) {
    const state = changeModel(paths, cmd === 'default' ? 'select' : cmd, {
      id: cmd === 'default' ? 'default' : args[1],
      raw: args.length ? readData(args[0]) : undefined,
    })
    console.log(JSON.stringify(state))
  } else
    throw Error(
      'npm run models -- status | pack ID AUSGABE [SPIELER [VORHERSAGE [MONSTER]]] | check DATEI | stage DATEI SHA256 | install DATEI SHA256 | freeze | unfreeze | rollback | default',
    )
}
try {
  run()
} catch (e) {
  console.error(e instanceof SyntaxError ? 'Ungültiges JSON' : e.message)
  process.exitCode = 1
}
