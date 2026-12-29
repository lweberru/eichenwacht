// Install the test hooks into the disposable app, never into client/ or server/ in Git.
import fs from 'node:fs'
import { resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { execFileSync } from 'node:child_process'
import assert from 'node:assert/strict'
const src = dirname(fileURLToPath(import.meta.url))
const root = resolve(src, '../../..')
const name = process.argv[2]
assert(name && /^[a-zA-Z0-9_-]+$/.test(name))
const app = resolve(root, '.private/lernarena', name, 'app')
assert(fs.realpathSync(app) === app && fs.existsSync(resolve(app, '../start.json')))
const revision = fs.readFileSync(resolve(app, '../revision'), 'utf8').trim()
assert(/^[a-f0-9]{40}$/.test(revision))
for (const file of [
  'server/main.js',
  'server/game.js',
  'server/accounts.js',
  'server/decisions.js',
  'client/client.js',
]) {
  fs.writeFileSync(resolve(app, file), execFileSync('git', ['show', revision + ':' + file], { cwd: root }))
}
function patch(file, needle, replacement) {
  const dest = resolve(app, file)
  const text = fs.readFileSync(dest, 'utf8')
  assert.equal(text.split(needle).length, 2, needle)
  fs.writeFileSync(
    dest,
    text.replace(needle, () => replacement),
  )
}
patch('server/main.js', 'JSON.stringify(game.db)', 'JSON.stringify(game.lab.save())')
patch(
  'server/main.js',
  '  game.tick(Math.min',
  `  if(!Array.from(game.online.values()).some(s=>!s.p.automated)){
    game.now=last=now
    meter.finish(start)
    return
  }
  game.tick(Math.min`,
)
patch('server/main.js', 'accounts({ learning, rewards', 'accounts({ rewards')
patch(
  'server/main.js',
  'const port =',
  `import { install, ingress } from './preview.js'
const port =`,
)
patch(
  'server/main.js',
  'game.darknessPenalty = true',
  `install(game,file,host,port)
game.darknessPenalty = true`,
)
patch(
  'server/main.js',
  "  let name = req.url.split('?')[0]",
  `  if(!ingress(req,host,port)) {res.writeHead(403);return res.end()}
  if(req.url.startsWith('/api/')){res.writeHead(404);return res.end()}
  if(req.url==='/'){res.writeHead(302,{Location:'/spielen'});return res.end()}
  let name = req.url.split('?')[0]`,
)
patch(
  'server/main.js',
  '    if (!origin) return true',
  `    if(!ingress(req,host,port) || origin !== 'http://'+host+':'+port) return false`,
)
patch(
  'server/accounts.js',
  'if (!canRegister(ip))',
  "if (game.lab) return fail('Die Registrierung ist geschlossen.')\n        if (!canRegister(ip))",
)
patch(
  'server/accounts.js',
  '          game.handle(session, m)',
  `          if(m.op==='lab' && c.acc.admin && !session.match) return game.lab.command(session,m.action,m.facing)
          game.handle(session, m)`,
)
patch('server/game.js', '    this.trading.tick()', '    this.lab?.tick()\n    this.trading.tick()')
patch('server/game.js', '      state: true,', '      state: true,\n      lab: this.lab?.status(s),')
patch(
  'server/decisions.js',
  '  const raid=call?.event',
  `  const drill=g.lab?.opponent(p)
  if(drill) return fight(drill)
  const raid=call?.event`,
)
patch(
  'client/client.js',
  '      state = m',
  '      state = m\n      previewPanel(m.lab,send,()=>camera.forward)',
)
patch(
  'client/client.js',
  '  ready = false\n  state = null',
  '  previewPanel(null)\n  ready = false\n  state = null',
)
patch(
  'client/client.js',
  'import { clearShot }',
  "import { previewPanel } from './preview.js'\nimport { clearShot }",
)
fs.copyFileSync(src + '/panel.js', app + '/client/preview.js')
fs.copyFileSync(src + '/runtime.mjs', app + '/server/preview.js')
console.log('Private Testkopie vorbereitet')
