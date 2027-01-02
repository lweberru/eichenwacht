import { arenaReports } from './arenaReports.js'
import { gameTitles } from '../client/languages.js'
import { community } from './community.js'
import { feedbackStore } from './feedback.js'
import { opsPulse } from './opsPulse.js'
import { infoFeed } from './infoFeed.js'
import { requestLanguage } from './language.js'
import { chatTranslator, questTranslator } from './translation.js'
import { biographer } from './biography.js'
import { completion } from './model.js'
import { commandModel } from './assaults.js'
import { conversationModel } from './dialogue.js'
import { storyteller } from './story.js'
import { createVoices } from './voices.js'
import { createSTT } from './stt.js'
import { releaseInfo, transfers } from './updates.js'
import { createDirectory, startHeartbeat } from './directory.js'
import { compactPages, publishedPages, resolveOrigin } from './pageRouter.js'
import { adventureStats } from './adventureStats.js'
import { exchangeFooter } from './trafficExchange.js'
import { traffic, shortcuts } from './traffic.js'
import { learningStore } from './learning.js'
import { accounts } from './accounts.js'
import https from 'node:https'
import { spawn } from 'node:child_process'
import http from 'node:http'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { WebSocketServer } from './vendor/ws/wrapper.mjs'
import { directoryCache } from './agentDirectory.js'
import { startModels } from './modelStore.js'
import { worldExperience } from './worldExperience.js'
import { Game } from './game.js'
import { awardDragons } from './dragonLoans.js'
import { importDeeds } from './deedHistory.js'
import { stepMeter } from './diagnostics.js'

const port = Number(process.env.PORT || 8080),
  host = process.env.HOST || '127.0.0.1'
const root = fileURLToPath(new URL('../client/', import.meta.url))
const file = process.env.SAVE_FILE || fileURLToPath(new URL('../data/world.json', import.meta.url))
fs.mkdirSync(path.dirname(file), { recursive: true, mode: 0o700 })
const release = releaseInfo(path.dirname(path.resolve(root)))
const stats = traffic(file + '.traffic.json', Date.now, process.env)
const feedback = feedbackStore({ file: file + '.feedback.json', version: release.version,
  output: process.env.MCP_EXPORT && process.env.MCP_EXPORT + '.feedback' })
function trimFeedback() {
  try { feedback.prune() } catch { console.warn('Feedback-Bereinigung ausstehend.') }
}
trimFeedback()
setInterval(trimFeedback, 3600000).unref()
const handoff = transfers(file, release.build)
const siteRoot = process.env.SITE_ROOT
const compact = !siteRoot && (!fs.existsSync(path.join(root, 'home.html')) || !fs.existsSync(new URL('./pages.js', import.meta.url)))
const gameOnly = compact || process.argv.includes('--game-only') || process.env.GAME_ONLY === '1'
const dashboard = fs.readFileSync(path.join(root, 'statistik.html'), 'utf8')
const index = Buffer.from(
  fs.readFileSync(path.join(root, 'index.html'), 'utf8').replace('__BUILD__', release.build)
    .replace('<head>', gameOnly ? '<head><meta name="game-only" content="' + (compact ? 'compact' : 'yes') + '">' : '<head>'),
)
const englishIndex = Buffer.from(index.toString()
  .replace('<html lang="de">','<html lang="en">')
  .replace('game.webmanifest?v=3', 'game.webmanifest?lang=en')
  .replace('Eichenwacht spielen · Anmeldung &amp; Spielwelt', 'Play Eichenwacht · Sign in &amp; enter the world')
  .replace(/<meta name="description".*?\/>/, '<meta name="description" content="Sign in to Eichenwacht, choose your character and explore Lichtfurt in a shared 3D world in your browser." />'))
const gameIndexes = { de:index, en:englishIndex }
for (const lang of ['fr','es']) {
  const description = lang === 'fr'
    ? 'Connecte-toi à Eichenwacht, choisis ton personnage et explore Lichtfurt dans un monde en 3D partagé.'
    : 'Entra en Eichenwacht, elige tu personaje y explora Lichtfurt en un mundo compartido en 3D.'
  gameIndexes[lang] = Buffer.from(index.toString()
    .replace('<html lang="de">', '<html lang="' + lang + '">')
    .replace('game.webmanifest?v=3', 'game.webmanifest?lang=' + lang)
    .replace('Eichenwacht spielen · Anmeldung &amp; Spielwelt', gameTitles[lang])
    .replace(/<meta name="description".*?\/>/, '<meta name="description" content="' + description + '" />'))
}
const game = new Game(
  fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : undefined,
  {
    martial: true,
    adventures: true,
    regionalWeather: true,
    runecraft: true,
    trialKit: process.env.KAMPFPROBE === '1' && host === '127.0.0.1' &&
      !fs.existsSync(file) && process.env.KAMPFPROBE_KIT === '1',
    pvp: process.env.PVP !== 'off',
    harvest: Math.max(1, Math.min(5, parseInt(process.env.HARVEST, 10) || 1)),
  },
  storyteller(process.env),
  conversationModel(process.env),
  commandModel(process.env),
)
game.adventureStats=adventureStats(game,stats)
const arena = arenaReports(file)
const publicAgents = directoryCache(game)
game.bandConverse = completion(process.env, fetch, {
  budget: 180, timeout: 11500, limit: 170, temperature: 0.67, parallel: 3, json: true,
})
game.translate = chatTranslator(process.env)
game.translateQuest = questTranslator(process.env)
game.experience = worldExperience(game, process.env.WORLD_LEARNING_INIT)
startModels(game, file)
game.darknessPenalty = true
game.damageRoll = Math.random
game.critRoll = Math.random
game.agents.planner = completion(process.env, fetch, {
  budget: 180,
  timeout: 8500,
  limit: 64,
  temperature: 0.65,
})
// Separate public invitations, party deliberation and direct conversations.
game.agents.interpret = completion(process.env, fetch, {
  budget: 180, timeout: 4000, limit: 110, temperature: 0.1, parallel: 4, json: true,
})
game.agents.regionDecision = completion(process.env, fetch, {
  budget: 120, timeout: 5000, limit: 160, temperature: 0.72, parallel: 4,
})
game.agents.teamDecision = completion(process.env, fetch, {
  budget: 120, timeout: 5000, limit: 160, temperature: 0.72, parallel: 4,
})
game.agents.converse = completion(process.env, fetch, {
  budget: 120,
  timeout: 11000,
  limit: 240,
  temperature: 0.72,
})
// A shot can arrive between two simulation ticks. Count its full flight
// from receipt instead of backdating it to the last frame.
game.projectiles.clock = Date.now
const mime = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.webmanifest': 'application/manifest+json',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.jpg': 'image/jpeg',
  '.png': 'image/png',
  '.mp3': 'audio/mpeg',
  '.zip': 'application/zip',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.woff2': 'font/woff2',
  '.glb': 'model/gltf-binary',
  '.bin': 'application/octet-stream',
}
const directory = createDirectory({ game, release, env: process.env })
const pages = compact ? compactPages(release)
  : siteRoot ? publishedPages(siteRoot, release)
  : (await import('./pages.js')).createPages({ root, release, martial: game.martial, gameOnly })
const heartbeat = startHeartbeat({ game, release, env: process.env })
const clientIp = (req) => {
  const address = req.socket.remoteAddress
  const viaProxy = process.env.TRUST_LOCAL_PROXY === '1' && address === '127.0.0.1'
  return viaProxy ? req.headers['x-real-ip'] || address : address
}
const sendBuffer = (req, res, status, type, body, extra = {}) => {
  res.writeHead(status, {
    'Content-Length': body.length,
    'Content-Type': type,
    'Referrer-Policy': 'no-referrer',
    'X-Frame-Options': 'DENY',
    'X-Content-Type-Options': 'nosniff',
    ...extra,
  })
  res.end(req.method === 'HEAD' ? undefined : body)
}
const readJsonBody = (req, limit = 4096) =>
  new Promise((resolve, reject) => {
    let size = 0
    const chunks = []
    req.on('data', (chunk) => {
      size += chunk.length
      if (size > limit) {
        reject(Object.assign(new Error('too-large'), { status: 413 }))
        req.destroy()
        return
      }
      chunks.push(chunk)
    })
    req.on('end', () => {
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString('utf8')))
      } catch {
        reject(Object.assign(new Error('invalid-json'), { status: 400 }))
      }
    })
    req.on('error', () => reject(Object.assign(new Error('read-error'), { status: 400 })))
  })
const secure = process.env.TLS_CERT && process.env.TLS_KEY
const app = secure
  ? https.createServer({
      cert: fs.readFileSync(process.env.TLS_CERT),
      key: fs.readFileSync(process.env.TLS_KEY),
    })
  : http.createServer()
app.on('request', async (req, res) => {
  let name = req.url.split('?')[0]
  const invite = /^\/einladung\/([A-Z2-9]{10})\/?$/i.exec(name)
  if (invite && ['GET', 'HEAD'].includes(req.method)) {
    if (req.method === 'GET') rewards.visit(invite[1])
    res.writeHead(302, { Location: '/spielen#invite=' + invite[1].toUpperCase(), 'Cache-Control':'no-store', 'Referrer-Policy':'no-referrer' })
    return res.end()
  }
  if (shortcuts.has(name)) {
    res.writeHead(302, { Location: '/?utm_medium=social&utm_source=' + shortcuts.get(name), 'Cache-Control': 'no-store' })
    return res.end()
  }
  if (name === '/api/home-exchange' && req.method === 'POST') {
    stats.exchangeClick(req)
    res.writeHead(204)
    return res.end()
  }
  if (name === '/api/home-play' && req.method === 'POST') {
    if (req.headers['sec-fetch-site'] === 'same-origin') stats.count('clicks')
    res.writeHead(204)
    return res.end()
  }
  if (name === '/game.webmanifest' && requestLanguage(req) !== 'de') {
    const app = JSON.parse(fs.readFileSync(path.join(root, 'game.webmanifest'), 'utf8'))
    return sendBuffer(req, res, 200, mime['.webmanifest'], Buffer.from(JSON.stringify({ ...app, lang:requestLanguage(req) })), {
      'Vary':'Accept-Language, Cookie', 'Cache-Control':'no-cache',
    })
  }
  if (name === '/version.json') {
    return sendBuffer(req, res, 200, 'application/json; charset=utf-8', Buffer.from(JSON.stringify(release)), {
      'Cache-Control': 'no-store',
    })
  }
  if (gameOnly && name === '/robots.txt') {
    return sendBuffer(req, res, 200, 'text/plain; charset=utf-8', Buffer.from('User-agent: *\nDisallow: /\n'))
  }
  if (gameOnly && name === '/sitemap.xml') {
    res.writeHead(404)
    return res.end()
  }
  if (name === '/robots.txt') {
    return sendBuffer(req, res, 200, 'text/plain; charset=utf-8', pages.robots(req), {
      'Cache-Control': 'public, max-age=3600',
    })
  }
  if (name === '/sitemap.xml') {
    return sendBuffer(req, res, 200, 'application/xml; charset=utf-8', pages.sitemap(req), {
      'Cache-Control': 'public, max-age=3600',
    })
  }
  if (name === '/api/lernarena') {
    if (['GET','HEAD'].includes(req.method)) {
      return sendBuffer(req,res,200,'application/json; charset=utf-8',arena.read(),{'Cache-Control':'no-cache'})
    }
    if (req.method !== 'POST') {
      res.writeHead(405,{Allow:'GET, HEAD, POST'})
      return res.end()
    }
    try {
      const report=await readJsonBody(req,16384)
      res.writeHead(arena.submit(report,req.headers['x-arena-signature']))
    } catch (e) { res.writeHead(e.status || 400) }
    return res.end()
  }
  if (name === '/api/league' && ['GET','HEAD'].includes(req.method)) {
    const params=new URLSearchParams(req.url.split('?')[1])
    const n=[2,4].includes(+params.get('n')) ? +params.get('n') : 1
    const board=game.duels.league.board(n,params.get('teams')==='1')
    return sendBuffer(req,res,200,'application/json; charset=utf-8',Buffer.from(JSON.stringify(board)),{'Cache-Control':'public, max-age=30'})
  }
  if (name === '/api/adventurers') {
    if (!['GET','HEAD'].includes(req.method)) {
      res.writeHead(405, { Allow: 'GET, HEAD' })
      return res.end()
    }
    return sendBuffer(req, res, 200, 'application/json; charset=utf-8', publicAgents(requestLanguage(req)), {
      'Cache-Control': 'no-store',
    })
  }
  if (name === '/api/servers') {
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      res.writeHead(405, { Allow: 'GET, HEAD' })
      return res.end()
    }
    const body = Buffer.from(JSON.stringify(directory.list(resolveOrigin(req, process.env))))
    return sendBuffer(req, res, 200, 'application/json; charset=utf-8', body, {
      'Cache-Control': 'no-store',
      'Access-Control-Allow-Origin': '*',
    })
  }
  if (name === '/api/servers/heartbeat') {
    if (req.method !== 'POST') {
      res.writeHead(405, { Allow: 'POST' })
      return res.end()
    }
    try {
      const payload = await readJsonBody(req)
      const result = directory.register(payload, clientIp(req))
      const body = Buffer.from(JSON.stringify(result))
      return sendBuffer(req, res, result.status, 'application/json; charset=utf-8', body, {
        'Cache-Control': 'no-store',
      })
    } catch (err) {
      const code = err.status || 400
      const msg = code === 413 ? 'Anfrage zu groß.' : 'Ungültige JSON-Daten.'
      return sendBuffer(
        req,
        res,
        code,
        'application/json; charset=utf-8',
        Buffer.from(JSON.stringify({ status: code, error: msg })),
        { 'Cache-Control': 'no-store' },
      )
    }
  }
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.writeHead(405, { Allow: 'GET, HEAD' })
    return res.end()
  }
  if (['/statistik', '/statistik/', '/statistik.html'].includes(name)) {
    const lang = requestLanguage(req)
    const html = dashboard.replace('<html lang="de">', '<html lang="' + lang + '">')
    return sendBuffer(req, res, 200, 'text/html; charset=utf-8', Buffer.from(html), {
      'Cache-Control': 'no-store', 'Content-Language': lang, 'X-Robots-Tag': 'noindex',
    })
  }
  if (name === '/spielen/' || name === '/feedback/' || name === '/medien/' || name === '/handbuch/' || name === '/impressum/' || name === '/datenschutz/') {
    const query = req.url.includes('?') ? req.url.slice(req.url.indexOf('?')) : ''
    res.writeHead(308, { Location: name.slice(0, -1) + query })
    return res.end()
  }
  if (gameOnly && name === '/') {
    const query = req.url.slice(1)
    res.writeHead(302, { Location: '/spielen' + query, 'Cache-Control': 'no-store' })
    return res.end()
  }
  const gamePage = name === '/spielen' || name === '/index.html'
  const page = name === '/' ? 'home'
    : ['/feedback', '/medien', '/handbuch', '/impressum', '/datenschutz'].includes(name) ? name.slice(1)
    : /^\/(voelker|gegner|tiere|kreaturen|ortschaften|angriffe|vergleich)\.html$/.exec(name)?.[1]
  if (gameOnly && page && !['impressum', 'datenschutz'].includes(page) &&
      (compact || !['feedback', 'handbuch'].includes(page))) {
    res.writeHead(404)
    return res.end()
  }
  if (gamePage || page) {
    const directoryKey = stats.visit(req, gamePage ? 'spielen' : page)
    const lang = requestLanguage(req)
    let body
    try {
      body = gamePage ? gameIndexes[lang] : await pages.render(page, req, lang)
    } catch {
      res.writeHead(503, { 'Cache-Control': 'no-store', 'Retry-After': '5' })
      return res.end()
    }
    if (page === 'home') body = exchangeFooter(body, stats.trial())
    if (directoryKey) {
      body = Buffer.from(body.toString().replace('<head>', '<head><meta name="game-directory" content="' + directoryKey + '">'))
    }
    return sendBuffer(req, res, 200, 'text/html; charset=utf-8', body, {
      'Vary': 'Cookie, Accept-Language',
      'Content-Language': lang,
      'Cache-Control': 'no-store',
    })
  }
  const target = path.resolve(root, '.' + name),
    ext = path.extname(target),
    type = mime[ext]
  let stat = null
  if (gameOnly && (ext === '.html' || /^(home|presse|filme|vergleich)\//.test(path.relative(root, target).split(path.sep).join('/')) ||
      /^art\/vorschau\./.test(name.slice(1)))) {
    res.writeHead(404)
    return res.end()
  }
  if (target.startsWith(root) && type) {
    try {
      stat = fs.statSync(target, { throwIfNoEntry: false })
    } catch {
      stat = null
    }
  }
  if (!target.startsWith(root) || !type || !stat?.isFile()) {
    res.writeHead(404)
    res.end()
    return
  }
  const mediaCache = /\.(mp4|webm|jpg|png|webp|woff2|svg|mp3)$/.test(ext) ? 'public, max-age=3600' : 'no-cache'
  const baseHeaders = {
    'Referrer-Policy': 'no-referrer',
    'X-Frame-Options': 'DENY',
    'Content-Type': type,
    'Cache-Control': mediaCache,
    'X-Content-Type-Options': 'nosniff',
    'Accept-Ranges': 'bytes',
  }
  const range = req.headers.range
  if (range && /^bytes=\d*-\d*$/.test(range)) {
    const [rawStart, rawEnd] = range.slice(6).split('-')
    let start = rawStart ? Number(rawStart) : 0
    let end = rawEnd ? Number(rawEnd) : stat.size - 1
    if (!rawStart && rawEnd) {
      start = Math.max(0, stat.size - Number(rawEnd))
      end = stat.size - 1
    }
    if (Number.isNaN(start) || Number.isNaN(end) || start > end || start >= stat.size) {
      res.writeHead(416, { 'Content-Range': `bytes */${stat.size}` })
      return res.end()
    }
    end = Math.min(end, stat.size - 1)
    res.writeHead(206, {
      ...baseHeaders,
      'Content-Range': `bytes ${start}-${end}/${stat.size}`,
      'Content-Length': end - start + 1,
    })
    if (req.method === 'HEAD') return res.end()
    fs.createReadStream(target, { start, end }).pipe(res)
    return
  }
  res.writeHead(200, {
    ...baseHeaders,
    'Content-Length': stat.size,
  })
  if (req.method === 'HEAD') return res.end()
  fs.createReadStream(target).pipe(res)
})
const voices =
  process.env.TTS_HOME &&
  createVoices({ home: process.env.TTS_HOME, dir: path.join(path.dirname(file), 'voices') })
const stt = process.env.STT_HOME && createSTT({ home: process.env.STT_HOME })
const deedFile = file + '.deeds-v1.json'
let imported = false
if (!game.db.deedHistoryVersion && fs.existsSync(deedFile)) {
  const count = importDeeds(game.db, JSON.parse(fs.readFileSync(deedFile,'utf8')))
  imported = game.db.deedHistoryVersion === 1
  console.log('Abenteuerbuch · ergänzte Figuren',count)
}
game.db.accounts ??= {}
const rewards = community(game, feedback)
const feed = process.env.MCP_EXPORT ? infoFeed({ rewards, feedback, file, directory, stats, game, output: process.env.MCP_EXPORT }) : null
const pulse = opsPulse(process.env.OPS_PULSE, release.version)
setInterval(() => attach.sampleRewards(), 1000).unref()
// Existing worlds retain their voluntary programme. New installations opt in explicitly.
const collect = process.env.LEARNING === undefined ? fs.existsSync(file + '.learning') : process.env.LEARNING === 'on'
const learning = learningStore(file, game, collect)
const attach = accounts({ learning, rewards, feedback, pulse, feed, stats, file, game, save, voices, stt, release, handoff, author: biographer(process.env) })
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
const meter = stepMeter()
ws.on('connection', (sock, req) => {
  let worldAt = -Infinity, sample
  let count = 0,
    at = 0
  sock.alive = true
  sock.on('close',code=>{ if(code===1006 && Number.isFinite(worldAt)) pulse?.add('disconnected') })
  sock.on('pong', () => (sock.alive = true))
  const send = (m) => {
    if (sock.readyState !== 1 || sock.bufferedAmount >= 262144) return false
    if (m.state) { worldAt = last; pulse?.snapshot() }
    sock.send(JSON.stringify(m))
    return true
  }
  const address = req.socket.remoteAddress
  const viaProxy = process.env.TRUST_LOCAL_PROXY === '1' && address === '127.0.0.1'
  const handle = attach(sock, send, viaProxy ? req.headers['x-real-ip'] || address : address,
    req.headers.dnt==='1'||req.headers['sec-gpc']==='1')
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
    if (m?.op === 'probe') {
      if (Date.now() - worldAt > 2500) return
      const response = meter.probe(sample ??= {}, m.id, m.restart === true)
      if (response) send(response)
      return
    }
    handle(m)
  })
  sock.on('error', () => sock.terminate())
})
function save() {
  learning.flush()
  stats.flush()
  fs.writeFileSync(file + '.tmp', JSON.stringify(game.db), { mode: 0o600 })
  fs.renameSync(file + '.tmp', file)
  if (imported) {
    imported = false
    try { fs.unlinkSync(deedFile) } catch { console.warn('Nachweisdatei noch vorhanden.') }
  }
  pulse?.saved()
}
let last = Date.now(), nextAwardCheck = 0
setInterval(() => {
  const start = meter.begin()
  const now = Date.now()
  const gap = now - last
  game.tick(Math.min(0.1, (now - last) / 1000), now)
  if (now >= nextAwardCheck) {
    nextAwardCheck = Math.floor(now / 1000) * 1000 + 1000
    if (awardDragons(game)) save()
  }
  last = now
  for (const s of game.online.values()) if (!s.away && !s.p.automated) game.sendSnapshot(s)
  meter.finish(start)
  pulse?.step(gap,Date.now()-now)
}, 50)
let presence = 0
setInterval(() => {
  game.adventureStats.sample()
  const feedOK = feed?.sample(attach.population())
  save()
  pulse?.publish(game, feedOK)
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
    heartbeat.stop()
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
