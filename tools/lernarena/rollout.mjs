import { prepare, finish } from './sparring.mjs'
const { explore } = await import('./experience.mjs')
const [folder, part, parts] = process.argv.slice(2)
explore(folder, Number(part), Number(parts), 1536, prepare)
finish()
