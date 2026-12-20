import { biographer } from './biography.js'
import { completion } from './model.js'
import { commandModel } from './assaults.js'
import { conversationModel } from './dialogue.js'
import { storyteller } from './story.js'
import { createVoices } from './voices.js'
import { createSTT } from './stt.js'
import { releaseInfo, transfers } from './updates.js'
import { accounts } from './accounts.js'
import https from 'node:https'
import { spawn } from 'node:child_process'
import http from 'node:http'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { WebSocketServer } from './vendor/ws/wrapper.mjs'
import { Game } from './game.js'

const port = Number(process.env.PORT || 8080),
  host = process.env.HOST || '127.0.0.1'
const root = fileURLToPath(new URL('../client/', import.meta.url))
const file = process.env.SAVE_FILE || fileURLToPath(new URL('../data/world.json', import.meta.url))
fs.mkdirSync(path.dirname(file), { recursive: true, mode: 0o700 })
const release = releaseInfo(path.dirname(path.resolve(root)))
const handoff = transfers(file, release.build)
const index = Buffer.from(
  fs.readFileSync(path.join(root, 'index.html'), 'utf8').replace('__BUILD__', release.build),
)
const game = new Game(
  fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : undefined,
  {
    pvp: process.env.PVP !== 'off',
    harvest: Math.max(1, Math.min(5, parseInt(process.env.HARVEST, 10) || 1)),
  },
  storyteller(process.env),
  conversationModel(process.env),
  commandModel(process.env),
)
game.agents.planner = completion(process.env, fetch, {
  budget: 180,
  timeout: 8500,
  limit: 64,
  temperature: 0.65,
})
game.agents.converse = completion(process.env, fetch, {
  budget: 120,
  timeout: 11000,
  limit: 90,
  temperature: 0.72,
})
// A shot can arrive between two simulation ticks. Count its full flight
// from receipt instead of backdating it to the last frame.
game.projectiles.clock = Date.now
const mime = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css',
  '.webmanifest': 'application/manifest+json',
  '.js': 'text/javascript',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.jpg': 'image/jpeg',
  '.png': 'image/png',
  '.mp3': 'audio/mpeg',
  '.woff2': 'font/woff2',
}
const secure = process.env.TLS_CERT && process.env.TLS_KEY
const app = secure
  ? https.createServer({
      cert: fs.readFileSync(process.env.TLS_CERT),
      key: fs.readFileSync(process.env.TLS_KEY),
    })
  : http.createServer()
app.on('request', (req, res) => {
  let name = req.url.split('?')[0]
  if (name === '/version.json') {
    res.writeHead(200, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' })
    return res.end(JSON.stringify(release))
  }
  if (name === '/') name = '/index.html'
  const target = path.resolve(root, '.' + name),
    type = mime[path.extname(target)]
  if (!target.startsWith(root) || !type || !fs.statSync(target, { throwIfNoEntry: false })?.isFile()) {
    res.writeHead(404)
    res.end()
    return
  }
  const entry = target === path.join(root, 'index.html')
  res.writeHead(200, {
    'Content-Length': entry ? index.length : fs.statSync(target).size,
    'Referrer-Policy': 'no-referrer',
    'X-Frame-Options': 'DENY',
    'Content-Type': type,
    'Cache-Control': entry ? 'no-store' : 'no-cache',
    'X-Content-Type-Options': 'nosniff',
  })
  if (entry) return res.end(index)
  fs.createReadStream(target).pipe(res)
})
const voices =
  process.env.TTS_HOME &&
  createVoices({ home: process.env.TTS_HOME, dir: path.join(path.dirname(file), 'voices') })
const stt = process.env.STT_HOME && createSTT({ home: process.env.STT_HOME })
const attach = accounts({ file, game, save, voices, stt, release, handoff, author: biographer(process.env) })
const ws = new WebSocketServer({
  server: app,
  path: '/welt',
  maxPayload: 524288,
  verifyClient: ({ origin, req }) => {
    if (!origin) return true
    try {
      return new URL(origin).host === req.headers.host
    } catch {
      return false
    }
  },
})
ws.on('connection', (sock, req) => {
  let count = 0,
    at = 0
  sock.alive = true
  sock.on('pong', () => (sock.alive = true))
  const send = (m) => {
    if (sock.readyState !== 1 || sock.bufferedAmount >= 262144) return false
    sock.send(JSON.stringify(m))
    return true
  }
  const address = req.socket.remoteAddress
  const viaProxy = process.env.TRUST_LOCAL_PROXY === '1' && address === '127.0.0.1'
  const handle = attach(sock, send, viaProxy ? req.headers['x-real-ip'] || address : address)
  sock.on('message', (data) => {
    if (Date.now() > at) {
      at = Date.now() + 1000
      count = 0
    }
    if (++count > 100) return sock.close(1008)
    let m
    try {
      m = JSON.parse(data.toString())
    } catch {
      return sock.close(1007)
    }
    if (data.length > 8192 && m?.op !== 'stt') return sock.close(1009)
    if (m?.token && !m.op) return sock.close(4002, 'update')
    handle(m)
  })
  sock.on('error', () => sock.terminate())
})
function save() {
  fs.writeFileSync(file + '.tmp', JSON.stringify(game.db), { mode: 0o600 })
  fs.renameSync(file + '.tmp', file)
}
let last = Date.now()
setInterval(() => {
  const now = Date.now()
  game.tick(Math.min(0.1, (now - last) / 1000), now)
  last = now
  for (const s of game.online.values()) if (!s.away && !s.p.automated) game.sendSnapshot(s)
}, 50)
let presence = 0
setInterval(() => {
  save()
  if (presence !== game.presence) {
    presence = game.presence
    const packet = JSON.stringify({ population: game.onlineCount })
    for (const socket of ws.clients)
      if (socket.readyState === 1 && socket.bufferedAmount < 262144) socket.send(packet)
  }
}, 5000)
setInterval(() => {
  for (const socket of ws.clients) {
    if (!socket.alive) socket.terminate()
    else {
      socket.alive = false
      socket.ping()
    }
  }
}, 15000)
for (const signal of ['SIGINT', 'SIGTERM'])
  process.on(signal, () => {
    save()
    handoff.prepare(game.online)
    process.exit(0)
  })

ws.on('error', (error) => {
  console.error(
    error.code === 'EADDRINUSE'
      ? 'Port ' + port + ' wird schon benutzt. Wähle einen anderen PORT.'
      : error.message,
  )
  process.exit(1)
})
app.listen(port, host, () => {
  const url =
    (secure ? 'https://' : 'http://') +
    (host === '0.0.0.0' ? '127.0.0.1' : host) +
    ':' +
    app.address().port
  console.log('Eichenwacht · ' + url)
  if (!process.argv.includes('--open')) return
  const [cmd, ...args] =
    process.platform === 'win32'
      ? ['rundll32.exe', 'url.dll,FileProtocolHandler', url]
      : process.platform === 'darwin'
        ? ['open', url]
        : ['xdg-open', url]
  const appProcess = spawn(cmd, args, { stdio: 'ignore', detached: true })
  appProcess.on('error', () => console.log('Öffne ' + url + ' im Browser.'))
  appProcess.unref()
})
