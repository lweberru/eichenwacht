import { readFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { pathToFileURL } from 'node:url'

const entries = JSON.parse(readFileSync(new URL('./site-files.json', import.meta.url)))
export const siteFile = name => entries.some(s => s.endsWith('/') ? name.startsWith(s) : name === s)
export const tracked = () => execFileSync('git', ['ls-files', '-z', '--', 'client', 'server', 'package.json'],
  { cwd: new URL('../', import.meta.url), encoding: 'utf8', maxBuffer: 8 * 1024 * 1024 }).split('\0').filter(Boolean)
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href)
  process.stdout.write(tracked().filter(name => !siteFile(name)).join('\0') + '\0')
