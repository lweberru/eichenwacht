// Start with an empty environment and a fresh world. Never inherit directory,
// model, admin, transport or save settings from a normal game process.
import { mkdtempSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const file = join(mkdtempSync(join(tmpdir(), 'eichenwacht-probe-')), 'world.json')
const port = process.env.PORT || '8092'
process.env = { HOST: '127.0.0.1', PORT: port, SAVE_FILE: file, KAMPFPROBE: '1' }
console.log('Kampfprobe · http://127.0.0.1:' + port + '/spielen · Spielstand ' + file)
const { names } = await import('../client/world.js')
const { martialItems } = await import('../client/martial.js')
Object.assign(names, martialItems)
await import('../server/main.js')
