// Loopback-only graphics fixture. No world, player accounts or game service.
import { createServer } from 'node:http'
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { once } from 'node:events'
import { resolve } from 'node:path'

const args = process.argv.slice(2)
const option = (name, fallback) => args.find(v => v.startsWith('--' + name + '='))?.split('=')[1] ?? fallback
const root = fileURLToPath(new URL('../', import.meta.url))
const frames = Number(option('bilder', 120))
if (!Number.isInteger(frames) || frames < 12 || frames > 3600) throw Error('12–3600 Bilder wählen')
const compare = args.includes('--vergleich')
const versions = compare ? {
  basis: resolve(option('basis', '../base119')),
  p05: resolve(option('p05', '../p05')),
  p08: root,
} : { p08: root }
for (const [name, dir] of Object.entries(versions)) {
  if (!existsSync(resolve(dir, 'client/models.js')) || (name !== 'basis') !== existsSync(resolve(dir, 'client/martialFX.js')))
    throw Error('Unerwarteter Stand ' + name + ' in ' + dir)
}

// A real iPad cannot reach another device's loopback interface. Prepare
// a private static site that can run on the tablet's own local HTTP server.
const output = option('export')
if (output) {
  mkdirSync(output)
  const copy = (src, dest) => copyFileSync(resolve(root, src), resolve(output, dest))
  copy('tools/kampfleistung.html', 'index.html')
  copy('tools/kampfleistung.js', 'szene.js')
  for (const dir of ['client', 'client/vendor']) {
    mkdirSync(resolve(output, dir))
    for (const file of readdirSync(resolve(root, dir))) {
      if (/\.js$|-LICENSE\.txt$/.test(file)) copy(dir + '/' + file, dir + '/' + file)
    }
  }
  for (const model of ['avatars/hero-ranger', 'foes/orc', 'foes/orcChief', 'weapons/battle-axe',
    'weapons/war-mace', 'weapons/bow-ranger', 'weapons/sword-knight', 'weapons/effects']) {
    const name = 'art/' + model + '.glb'
    mkdirSync(resolve(output, name, '..'), { recursive: true })
    copy('client/' + name, name)
  }
  console.log('Private Grafikprobe · ' + resolve(output))
  process.exit(0)
}

const site = createServer((req, res) => {
  if (req.url === '/art/weapons/effects.glb') req.url = '/p08' + req.url
  const match = /^\/(basis|p05|p08)\/(client\/(?:vendor\/)?[a-zA-Z0-9._-]+\.js|art\/(?:weapons|avatars|foes)\/[a-zA-Z0-9_-]+\.glb|szene\.js)?(?:\?.*)?$/.exec(req.url)
  if (req.method !== 'GET' || !match || !versions[match[1]]) return res.writeHead(404).end()
  const [, version, path] = match
  const model = path?.endsWith('.glb')
  const file = model ? resolve(versions[version], 'client', path)
    : path?.startsWith('client/') ? resolve(versions[version], path)
    : resolve(root, 'tools/kampfleistung.' + (path ? 'js' : 'html'))
  if (!existsSync(file)) return res.writeHead(404).end()
  res.writeHead(200, {
    'content-type': model ? 'model/gltf-binary' : (path ? 'text/javascript' : 'text/html') + '; charset=utf-8',
    'cache-control': 'no-store',
    'content-security-policy': "default-src 'self'; img-src 'self' data: blob:; connect-src 'self' blob:; style-src 'unsafe-inline'",
  })
  res.end(readFileSync(file))
})
const ipad = args.includes('--ipad')
site.listen(ipad ? 8093 : 0, '127.0.0.1')
await once(site, 'listening')
const host = 'http://127.0.0.1:' + site.address().port
if (ipad) {
  console.log('Safari · ' + host + '/p08/ · Beenden mit Strg+C')
} else {
  let browser
  try {
    const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright')
    browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] })
    const quality = args.includes('--sparsam') ? 'low' : 'high'
    for (const version of Object.keys(versions)) {
      const page = await browser.newPage({ viewport: { width: 1180, height: 800 }, deviceScaleFactor: 1, hasTouch: true })
      const errors = []
      page.on('pageerror', err => errors.push(err.message))
      page.on('response', r => { if (!r.ok()) errors.push(r.url()) })
      page.on('console', m => { if (m.type() === 'error') errors.push(m.text()) })
      await page.route('**/*', route => route.request().url().startsWith(host + '/') ? route.continue() : route.abort())
      await page.goto(host + '/' + version + '/?quality=' + quality)
      await page.waitForFunction(() => window.run || window.failure, null, { timeout: 60000 }).catch(error => {
        throw Error(errors.join('\n') || error.message)
      })
      const result = await page.evaluate(n => {
        if (window.failure) throw Error(window.failure)
        return window.run(n)
      }, frames)
      if (errors.length) throw Error(errors.join('\n'))
      console.log(JSON.stringify({ version, chromium: browser.version(), ...result }))
      await page.close()
    }
  } finally {
    await browser?.close()
    site.close()
  }
}
