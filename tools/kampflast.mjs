// Deterministic local battle fixture. Optional sockets use loopback only. No saves.
import { pathToFileURL, fileURLToPath } from 'node:url'
import { resolve } from 'node:path'
import { performance } from 'node:perf_hooks'

const lineup = ['N01', 'N05', 'N02', 'N24', 'N25', 'F07', 'F11', 'F05', 'F17', 'F24']
const ticks = 80
const here = fileURLToPath(new URL('../', import.meta.url))
const ms = n => Number(n.toFixed(3))
function stats(values) {
  values.sort((a, b) => a - b)
  const quantile = p => ms(values[Math.ceil(values.length * p) - 1])
  return { p50: quantile(0.5), p95: quantile(0.95), max: quantile(1), over3: values.filter(v => v > 3).length }
}

function battle(Game, arts) {
  const g = new Game({ spawns: [] }, { martial: !!arts, trialKit: !!arts })
  g.events.data.enabled = false
  g.now += 720000 - g.now % 1440000
  g.attackRoll = g.statusRoll = () => 0
  const players = lineup.map((id, i) => {
    const p = g.create('p' + i, 'Test' + i)
    const s = g.login('p' + i, () => true)
    p.bag.bow = 1
    Object.assign(p.skills, { archery: 65, blade: 65 })
    if (id.startsWith('F')) g.handle(s, { op: 'weapon', item: 'archery' })
    Object.assign(p, { x: 60 + (i % 5 - 2) * 0.3, z: i < 5 ? 60 : 54 })
    if (arts) {
      p.arts = Object.keys(arts)
      p.artSupplies = { ...arts[id].cost }
    }
    return s
  })
  for (let i = 0; i < 5; i++) {
    const base = { x: 60 + (i - 2) * 0.3, z: 62 }
    g.mobs.push({ id: 'm' + i, type: i === 4 ? 'orcChief' : 'orc', base, ...base, a: 0,
      hp: 10000, max: 10000, windupUntil: g.now + 60000, attackAt: g.now + 60000 })
  }
  return { g, players }
}

function opening(g, arts, i) {
  const art = lineup[i], m = g.mobs[i % 5]
  return { op: 'art', art, id: m.id,
    point: arts[art].target === 'ground' ? { x: m.x, z: m.z } : undefined }
}

// A second pass measures the incremental combat work without AI, world
// updates or unrelated snapshot fields. The ten actors share line of sight.
function effectsOnly(martial, g, players) {
  g.now += 50
  g.war.tick()
  for (const s of players) if (s.art) martial.advanceArt(g, s, onlyBound)
  g.projectiles.tick()
  g.hunterFields.tick()
  for (const { p } of players) {
    JSON.stringify([martial.artView(g, p, () => true), g.war.comboView?.(p)])
  }
}
function onlyBound(_p, regular) {
  if (Object.keys(regular).length) throw Error('Fehlender Testvorrat')
  return true
}

export async function measure(dir = here, rounds = 12, mode = 'effects') {
  if (!Number.isInteger(rounds) || rounds < 1 || rounds > 100) throw Error('1–100 Runden wählen')
  const load = path => import(pathToFileURL(resolve(dir, path)))
  const { Game } = await load('server/game.js')
  const martial = mode !== 'base' && await load('server/martial.js')
  const arts = martial && (await load('client/martial.js')).arts
  const samples = [], snapshots = []
  let bytes = 0, peak = 0
  for (let round = -2; round < rounds; round++) {
    const { g, players } = battle(Game, arts)
    for (let t = 0; t < ticks; t++) {
      const start = performance.now()
      if (t === 0 && arts && mode !== 'idle') {
        players.forEach((s, i) => g.handle(s, opening(g, arts, i)))
      }
      if (mode === 'effects') effectsOnly(martial, g, players)
      else g.tick(0.05, g.now + 50)
      const elapsed = performance.now() - start
      if (mode !== 'effects') {
        const send = performance.now()
        for (const s of players) {
          const payload = JSON.stringify(g.snapshot(s))
          if (round >= 0) bytes += Buffer.byteLength(payload)
        }
        if (round >= 0) snapshots.push(performance.now() - send)
      }
      if (round >= 0) samples.push(elapsed)
      if (g.war) peak = Math.max(peak, g.war.list.filter(e => !e.flash).length + g.hunterFields.active.length)
    }
    if (arts && mode !== 'idle') {
      for (const [i, s] of players.entries()) if (!s.p.cooldowns[lineup[i]]) throw Error('Aktion fehlt ' + lineup[i])
    }
  }
  return { mode, players: lineup.length, ticks: samples.length, peak, stepMs: stats(samples),
    ...(snapshots.length && { snapshotsMs: stats(snapshots), meanBytesPerPlayer: Math.round(bytes / snapshots.length / lineup.length) }) }
}

// Real-time control run. One isolated server and ten loopback clients share
// an event loop. Measure until the last recipient has decoded its snapshot.
async function sockets() {
  const { once } = await import('node:events')
  const { randomUUID } = await import('node:crypto')
  const { setTimeout: wait } = await import('node:timers/promises')
  const { WebSocket, WebSocketServer } = await import('../server/vendor/ws/wrapper.mjs')
  const { Game } = await import('../server/game.js')
  const { arts } = await import('../client/martial.js')
  const path = '/' + randomUUID()
  const server = new WebSocketServer({ host: '127.0.0.1', path, port: 0, maxPayload: 256 })
  await once(server, 'listening')
  const clients = [], peers = [], costs = [], gaps = []
  let frames = 0, bytes = 0
  server.on('connection', socket => peers.push(socket))
  try {
    for (let i = 0; i < lineup.length; i++) {
      const client = new WebSocket('ws://127.0.0.1:' + server.address().port + path)
      await once(client, 'open')
      clients.push(client)
    }
    for (let round = -1; round < 3; round++) {
      const { g, players } = battle(Game, arts)
      const starts = peers.map((socket, i) => {
        players[i].send = m => { if (m.state) socket.send(JSON.stringify(m)) }
        const start = once(socket, 'message').then(([data]) => {
          const msg = opening(g, arts, i)
          if (data.toString() !== JSON.stringify(msg)) throw Error('Unerwartete Aktion')
          g.handle(players[i], msg)
        })
        clients[i].send(JSON.stringify(opening(g, arts, i)))
        return start
      })
      await Promise.all(starts)
      let previous = performance.now()
      for (let i = 0; i < ticks; i++) {
        const replies = clients.map(c => once(c, 'message').then(([data]) => {
          if (!JSON.parse(data).state) throw Error('Fehlender Zustand')
          if (round >= 0) { frames++; bytes += data.length }
        }))
        await wait(Math.max(0, 50 - (performance.now() - previous)))
        const start = performance.now()
        if (round >= 0) gaps.push(start - previous)
        previous = start
        g.tick(0.05, g.now + 50)
        for (const s of players) g.sendSnapshot(s)
        await Promise.all(replies)
        if (round >= 0) costs.push(performance.now() - start)
      }
      if (!players.every((s, i) => s.p.cooldowns[lineup[i]])) throw Error('Aktion fehlt')
    }
    return { players: clients.length, frames, meanBytes: Math.round(bytes / frames),
      gapP95ms: stats(gaps).p95, allReceivedMs: stats(costs) }
  } finally {
    for (const socket of clients) socket.terminate()
    server.close()
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2)
  if (args.includes('--sockets')) {
    console.log(JSON.stringify(await sockets()))
    process.exit(0)
  }
  const option = (name, fallback) => args.find(v => v.startsWith('--' + name + '='))?.split('=')[1] ?? fallback
  const rounds = Number(option('runden', 12))
  const run = async (version, dir, mode) => console.log(JSON.stringify({ version, ...await measure(dir, rounds, mode) }))
  if (args.includes('--vergleich')) {
    await run('1.1.9', option('basis', '../base119'), 'base')
    for (const mode of ['idle', 'active', 'effects']) await run('P05', option('p05', '../p05'), mode)
  }
  for (const mode of ['idle', 'active', 'effects']) await run('P08', here, mode)
}
