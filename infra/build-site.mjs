import { createHash } from 'node:crypto'
import { mkdirSync, readFileSync, writeFileSync, copyFileSync, lstatSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { siteFile, tracked } from './site-files.mjs'
import { preparePages, createPages } from '../server/pages.js'

const root = fileURLToPath(new URL('../client', import.meta.url))
const asset = name => siteFile('client/' + name) && !name.endsWith('.html')

// Relative imports of game modules stay at the game root. Website modules and
// dynamically composed media URLs always point to the same immutable bundle.
export function versioned(text, id) {
  return text.replace(/(__ORIGIN__|["'(=])(?:\.\/|\/)?(art\/vorschau\.(?:mp4|webm)|(?!__ORIGIN__)[\w.-]+\/|[\w.-]+\.(?:css|js)\b)/g,
    (match, start, name) => {
      if (asset(name)) return start + '/site/' + id + '/' + name
      if (match.startsWith(start + './')) return start + '/' + name
      return match
    })
}

export function buildSite(out, id, release) {
  if (![id, release].every(v => /^[a-f0-9]{64}$/.test(v))) throw Error('Invalid release ID')
  const hashes = []
  function put(name, data, copy) {
    const target = join(out, name)
    mkdirSync(dirname(target), { recursive: true })
    if (copy) copyFileSync(copy, target)
    else writeFileSync(target, data)
    hashes.push(createHash('sha256').update(copy ? readFileSync(target) : data).digest('hex') + '  ' + name)
  }
  for (const file of tracked().filter(siteFile)) {
    if (!file.startsWith('client/') || file.endsWith('.html')) continue
    const name = file.slice(7)
    const source = join(root, name)
    if (!lstatSync(source).isFile()) throw Error('Invalid asset ' + file)
    if (/\.(css|js)$/.test(name)) put('assets/' + name, versioned(readFileSync(source, 'utf8'), id))
    else put('assets/' + name, null, source)
  }
  const { version } = JSON.parse(readFileSync(join(root, '../package.json')))
  const pages = preparePages(root, true)
  const offline = createPages({ root, release: { version }, martial: true, env: { TRUST_LOCAL_PROXY: '1' } })
  const stamp = html => versioned(html, id).replace('<head>', '<head><meta name="eichenwacht-site" content="' + id + '">')
  for (const [lang, views] of Object.entries(pages)) {
    for (const [key, html] of Object.entries(views)) put('pages/' + lang + '/' + key + '.html', stamp(html))
    put('offline/' + lang + '.html', stamp(offline.render('home', {}, lang).toString()))
  }
  put('assets/version.json', JSON.stringify({ site: id, game: version, build: release }))
  writeFileSync(join(out, 'SHA256SUMS'), hashes.join('\n') + '\n')
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href)
  buildSite(process.argv[2], process.env.SITE_ID, process.env.RELEASE_ID)
