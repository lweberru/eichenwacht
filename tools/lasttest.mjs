// Steady play on loopback only. No account credentials, production saves or external target.
import { once } from 'node:events'
import { randomUUID } from 'node:crypto'
import { setTimeout as wait } from 'node:timers/promises'
import { Game } from '../server/game.js'
import { WebSocket, WebSocketServer } from '../server/vendor/ws/wrapper.mjs'
import { towns } from '../client/world.js'
import { createVoices } from '../server/voices.js'

const crowded = process.argv.includes('--platz')
const home = process.env.TTS_HOME
const openVoice = home && createVoices({ home })
const p95 = (a) => a.sort((x, y) => x - y)[Math.ceil(0.95 * a.length) - 1]
async function measure(n) {
  const game = new Game()
  game.events.data.enabled = false
  const path = '/' + randomUUID()
  const server = new WebSocketServer({ host: '127.0.0.1', port: 0, path, maxPayload: 1024 })
  await once(server, 'listening')
  let bytes = 0,
    ticks = 0,
    frames = 0,
    clips = 0
  const clients = [],
    gaps = [],
    cost = [],
    lag = []
  server.on('connection', (socket) => {
    const i = game.online.size
    const p = game.create(String(i), 'Test' + i)
    const town = towns[crowded ? 0 : i % towns.length]
    p.x += town.x
    p.z += town.z
    const s = game.login(String(i), (msg) => {
      if (socket.bufferedAmount >= 262144) return false
      if (msg.state && s.stamp) {
        msg.stamp = s.stamp
        s.stamp = 0
      }
      const data = JSON.stringify(msg)
      bytes += Buffer.byteLength(data)
      socket.send(data)
    })
    socket.on('message', (raw) => {
      const m = JSON.parse(raw)
      if (m.op === 'move') s.stamp = m.stamp
      game.handle(s, m)
    })
    if (i === 0 && openVoice) s.voice = openVoice(p, s.send)
  })
  for (let i = 0; i < n; i++) {
    const ws = new WebSocket('ws://127.0.0.1:' + server.address().port + path)
    ws.on('message', (raw) => {
      const m = JSON.parse(raw)
      if (m.state) frames++
      if (m.bytes) clips++
      if (m.stamp) lag.push(performance.now() - m.stamp)
    })
    await once(ws, 'open')
    clients.push(ws)
  }
  const request = (clip) => {
    const s = game.online.values().next().value
    if (!s.voice) return
    const text =
      'Die Wache wartet am Stadttor. Bring die Nachricht an die Fähre. Heute passieren hier ' +
      n +
      ' Reisende. Stunde ' +
      clip +
      '.'
    s.voice.hear({ greet: 'mira', words: text })
    return s.voice.read({ id: 'mira', text, clip })
  }
  // Send 5 movement updates per second and an attack every two seconds per player.
  let step = 0
  const input = setInterval(() => {
    for (const [i, ws] of clients.entries()) {
      if ((i + step) % 4 === 0) {
        const a = i + step / 22
        ws.send(
          JSON.stringify({ op: 'move', dx: Math.sin(a), dz: Math.cos(a), stamp: performance.now() }),
        )
      }
      if ((i + step) % 40 === 0) ws.send(JSON.stringify({ op: 'act', key: 1 }))
    }
    step++
  }, 50)
  let prev = performance.now()
  const tick = setInterval(() => {
    const now = performance.now()
    gaps.push(now - prev)
    game.tick(Math.min(0.1, (now - prev) / 1000), Date.now())
    prev = now
    for (const s of game.online.values()) game.sendSnapshot(s)
    cost.push(performance.now() - now)
    ticks++
  }, 50)
  await wait(1800)
  bytes = ticks = frames = 0
  gaps.length = cost.length = lag.length = 0
  const start = performance.now(),
    cpu = process.cpuUsage()
  const speech = request(1)
  await wait(6000)
  const more = request(2)
  await wait(6000)
  const elapsed = (performance.now() - start) / 1000
  const { user, system } = process.cpuUsage(cpu)
  clearInterval(input)
  clearInterval(tick)
  const result = {
    players: n,
    hz: +(ticks / elapsed).toFixed(1),
    frameHz: +(frames / n / elapsed).toFixed(1),
    tickP95ms: Math.ceil(p95(cost)),
    gapP95ms: Math.ceil(p95(gaps)),
    inputP95ms: Math.ceil(p95(lag)),
    nodeCpu: Math.round((user + system) / elapsed / 10000),
    mbit: +((bytes * 8) / elapsed / 1e6).toFixed(1),
    clips,
  }
  for (const s of game.online.values()) s.voice?.close()
  for (const ws of clients) ws.terminate()
  server.close()
  await Promise.all([speech, more])
  return result
}
console.log(crowded ? 'Marktplatz' : 'Fünf Orte', home ? 'mit Piper' : 'ohne Piper')
for (const n of [5, 10, 20, 30, 40, 60, 80, 100, 120]) {
  const r = await measure(n)
  console.log(JSON.stringify(r))
  if (r.frameHz < 18 || r.nodeCpu > 82 || r.inputP95ms > 120) break
}
process.exit(0)
