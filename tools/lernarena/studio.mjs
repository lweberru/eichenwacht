// No game server, login or account data. Static report by default. Optional
// loopback mode lets a human play a fresh match one decision at a time.
import { readFileSync, writeFileSync } from 'node:fs'
import { createServer } from 'node:http'
import { arena, moves, actions } from './arena.mjs'

const file = new URL('../../.private/lernarena/', import.meta.url)
const dev = process.argv.includes('--dev')
const runs = []
const first = Number(process.env.START_RUN ?? 0)
if (!Number.isInteger(first) || first < 0 || first > 20) throw Error('START_RUN 0–20')
for (let i = first; i < first + 3; i++) {
  try {
    runs.push(JSON.parse(readFileSync(new URL((i ? 'run' + i + '/' : '') + 'report.json', file))))
  } catch (e) {
    if (i === first || e.code !== 'ENOENT') throw e
  }
}
const html = readFileSync(new URL('studio.html', import.meta.url), 'utf8')
let choice
const step = (match) => {
  for (let i = 0; i < 6 && !match.done; i++) match.step()
}
const snapshot = (match) => ({ frame: match.frame(), sample: match.sample() })
const make = (id, scene) => arena(Math.imul(600000 + id, 0x9e3779b1) >>> 0, scene, 'human', () => choice)

// Label independent situations, never frames from the test split.
const cards = []
for (let i = 0; i < 24; i++) {
  const match = make(i, i % 3 === 0 ? 'wolf' : 'pack')
  choice = { move: i % 5, action: [0, 1, 3, 2][i % 4] }
  const states = [snapshot(match)]
  for (let j = 0; j < i % 10 && !match.done; j++) {
    step(match)
    if (!match.done) states.push(snapshot(match))
  }
  cards.push(states.at(-1))
}
// Only the visual playback needs rounded positions. Leave teaching inputs exact.
for (const run of runs)
  for (const { frames } of run.replays)
    for (const f of frames) {
      for (const key of ['x', 'z']) f[key] = +f[key].toFixed(3)
      for (const w of f.wolves) for (const i of [0, 1]) w[i] = +w[i].toFixed(3)
    }
const data = { runs, cards, moves, actions, dev }
const page = html.replace('ARENA_DATA', () => JSON.stringify(data).replaceAll('<', '\\u003c'))
if (!dev) {
  writeFileSync(new URL('Lernarena.html', file), page, { mode: 0o600 })
  console.log('.private/lernarena/Lernarena.html')
} else {
  const host = '127.0.0.1:8098'
  let turn = 0,
    game,
    id = 100
  createServer((req, res) => {
    const finish = (status, body = '') => {
      res.writeHead(status, {
        'Content-Type': req.method === 'GET' ? 'text/html; charset=utf-8' : 'application/json',
        'Cache-Control': 'no-store',
        'X-Frame-Options': 'DENY',
        'Content-Security-Policy':
          "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; connect-src 'self'",
      })
      res.end(body)
    }
    if (req.headers.host !== host) return finish(403)
    if (req.method === 'GET' && req.url === '/') return finish(200, page)
    if (
      req.method !== 'POST' ||
      req.headers.origin !== 'http://' + host ||
      req.headers['x-lernarena'] !== '1'
    )
      return finish(403)
    const start = /^\/new\/(wolf|pack|champion)$/.exec(req.url)
    const play = /^\/step\/(\d+)\/([0-4])\/([0-7])$/.exec(req.url)
    if (start) game = make(id++, start[1])
    else if (play && game && !game.done && +play[1] === turn && game.sample().mask[+play[3]]) {
      choice = { move: +play[2], action: +play[3] }
      step(game)
    } else return finish(409)
    finish(200, JSON.stringify({ ...snapshot(game), turn: ++turn }))
  }).listen(8098, '127.0.0.1', () => console.log('Lernarena · http://' + host + ' · ein lokaler Sitzplatz'))
}
