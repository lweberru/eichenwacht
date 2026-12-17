import test from 'node:test'
import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { randomBytes } from 'node:crypto'
import { mkdtempSync, rmSync, readFileSync, writeFileSync, existsSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { setTimeout as wait } from 'node:timers/promises'
import nacl from '../server/vendor/nacl.cjs'
import { Game } from '../server/game.js'
test(
  'Accounts, protected profiles, legacy import, admin privileges, multiplayer and restart',
  { timeout: 30000 },
  async (t) => {
    const dir = mkdtempSync(join(tmpdir(), 'eichenwacht-test-'))
    const file = join(dir, 'world.json'),
      adminFile = file + '.admin-code'
    const legacy = randomBytes(32).toString('hex')
    const world = new Game()
    const old = world.create(legacy, 'Altspieler')
    old.bag.gold = 777
    delete old.arcana
    delete old.stats
    writeFileSync(file, JSON.stringify(world.db))
    let child, url
    const sockets = []
    async function start() {
      child = spawn(process.execPath, ['server/main.js'], {
        env: { ...process.env, TLS_CERT: '', PORT: '0', HOST: '127.0.0.1', SAVE_FILE: file },
      })
      child.stderr.pipe(process.stderr)
      const [out] = await once(child.stdout, 'data')
      url = out.toString().match(/http:\/\/[^\s]+/)[0]
    }
    async function stop() {
      sockets.forEach((s) => s.close())
      if (child?.exitCode === null) {
        child.kill('SIGTERM')
        await once(child, 'exit')
      }
    }
    t.after(async () => {
      await stop()
      rmSync(dir, { recursive: true, force: true })
    })
    async function client() {
      const ws = new WebSocket(url.replace('http', 'ws') + '/welt')
      sockets.push(ws)
      ws.sent = (m) => ws.send(JSON.stringify(m))
      ws.events = []
      ws.onmessage = (e) => {
        const m = JSON.parse(e.data)
        if (m.challenge) ws.key = m.challenge
        ws.events.push(m)
      }
      ws.wait = async (pred) => {
        for (let i = 0; i < 160; i++) {
          const index = ws.events.findIndex(pred)
          if (index >= 0) return ws.events.splice(0, index + 1).pop()
          await wait(20)
        }
        assert.fail('Message timeout ' + String(pred))
      }
      ws.request = (m, pred) => {
        ws.events = []
        ws.sent(m)
        return ws.wait(pred)
      }
      ws.secret = (payload, pred = (m) => m.roster) => {
        const key = nacl.box.keyPair(),
          nonce = nacl.randomBytes(24)
        const box = nacl.box(
          Buffer.from(JSON.stringify(payload)),
          nonce,
          Buffer.from(ws.key, 'base64'),
          key.secretKey,
        )
        const enc = (data) => Buffer.from(data).toString('base64')
        return ws.request(
          { op: 'secret', box: enc(box), nonce: enc(nonce), pub: enc(key.publicKey) },
          pred,
        )
      }
      await once(ws, 'open')
      await ws.wait((m) => m.challenge)
      return ws
    }
    await start()
    assert.equal((await fetch(url)).status, 200)
    for (const path of ['/server/main.js', '/data/world.json', '/data/world.json.admin-code'])
      assert.equal((await fetch(url + path)).status, 404)
    const name = 'Wanderer',
      password = 'Testkonto #' + randomBytes(16).toString('hex')
    const a = await client(),
      b = await client()
    const deny = (m) => m.accountError,
      roster = (m) => m.roster,
      state = (m) => m.state
    await a.request({ op: 'select', id: old.id }, deny)
    const first = await a.secret({ op: 'register', name, password, legacy: [legacy] })
    assert.equal(first.admin, false)
    assert.equal(first.old[0].name, old.name)
    const code = readFileSync(adminFile, 'utf8').trim()
    await a.secret({ op: 'activate', code: 'wrong' }, deny)
    let admin = await a.secret({ op: 'activate', code })
    assert.equal(admin.admin, true)
    assert.ok(!existsSync(adminFile))
    const imported = await a.request({ op: 'import', id: old.id }, roster)
    assert.equal(imported.chars[0].gold, 777)
    const second = await a.request({ op: 'create', name: 'Jarla', color: 2 }, roster)
    assert.equal(second.chars.length, 2)
    const other = await b.secret({ op: 'register', name: 'Heiler', password, legacy: [legacy] })
    assert.equal(other.old.length, 0)
    assert.equal(other.bootstrap, false)
    await b.secret({ op: 'activate', code }, deny)
    await b.request({ op: 'admin', action: 'spawns' }, deny)
    await b.request({ op: 'import', id: old.id }, deny)
    await b.request({ op: 'select', id: old.id }, deny)
    await b.request({ op: 'admin', action: 'list' }, deny)
    const mine = await b.request({ op: 'create', name: 'Nordwind' }, roster)
    const stats = await a.request(
      { op: 'admin', action: 'rules', weather: 'rain', pvp: false, harvest: 2, registration: true },
      (m) => m.adminState,
    )
    assert.equal(stats.weather, 'rain')
    assert.ok(!JSON.stringify(stats).includes('hash'))
    const target = stats.users.find((u) => u.name === 'Heiler')
    await a.request({ op: 'admin', action: 'block', id: target.id }, (m) => m.adminState)
    await b.wait((m) => m.logout)
    await b.secret({ op: 'login', name: 'Heiler', password }, deny)
    await a.request({ op: 'admin', action: 'unblock', id: target.id }, (m) => m.adminState)
    await b.secret({ op: 'login', name: 'Heiler', password })
    const manage = (s, action, id, success = (m) => m.adminOK) =>
      s.request({ op: 'admin', action, id }, success)
    await manage(b, 'startEvent', 'orcs', deny)
    await manage(a, 'startEvent', 'unknown', deny)
    const active = await manage(a, 'startEvent', 'orcs', (m) => m.adminState)
    assert.equal(active.worldEvent.kind, 'orcs')
    await manage(a, 'startEvent', 'ghosts', deny)
    await manage(a, 'stopEvent', 'wrong', deny)
    await manage(b, 'stopEvent', active.worldEvent.id, deny)
    await manage(a, 'stopEvent', active.worldEvent.id)
    const paused = await manage(a, 'automaticEvents', 'off', (m) => m.adminState)
    assert.equal(paused.automaticEvents, false)
    assert.equal(paused.worldEvent, null)
    await manage(a, 'demote', stats.founder, deny)
    await manage(a, 'promote', target.id)
    assert.equal((await b.wait((m) => m.role)).role, true)
    const role = await manage(b, 'list', '', (m) => m.adminState)
    assert.equal(role.canPromote, false)
    await manage(b, 'demote', stats.founder, deny)
    await manage(b, 'demote', target.id, deny)
    const point = {
      op: 'admin',
      action: 'spawn',
      type: 'bat',
      id: '',
      x: 500,
      z: 3,
      count: 4,
      seconds: 19,
    }
    const result = (m) => m.spawnState
    const base = await manage(b, 'spawns', '', result)
    await b.request({ ...point, x: 0, z: 0 }, deny)
    await b.request({ ...point, x: 1e90 }, deny)
    await b.request({ ...point, count: 9 }, deny)
    await b.request({ ...point, type: 'unknown-creature' }, deny)
    const add = await b.request(point, result)
    assert.equal(add.spawnState.length, base.spawnState.length + 1)
    const modify = { ...point, id: add.changed, version: 1, z: 5, seconds: 20 }
    const changed = await b.request(modify, result)
    assert.equal(changed.spawnState.find((p) => p.id === add.changed).seconds, 20)
    await b.request(modify, deny)
    const deleted = await b.request({ ...modify, action: 'removeSpawn', version: 2 }, result)
    assert.equal(deleted.spawnState.length, base.spawnState.length)
    const persist = await b.request(point, result)
    await manage(a, 'demote', target.id)
    await b.wait((m) => m.role === false)
    await b.request(point, deny)
    await manage(a, 'promote', target.id)
    await a.request({ op: 'admin', action: 'backup' }, (m) => m.adminOK)
    assert.ok(existsSync(file + '.backup'))
    await a.request({ op: 'select', id: old.id }, state)
    await b.request({ op: 'select', id: mine.chars[0].id }, state)
    const both = await a.wait((m) => m.state && m.online === 2)
    assert.equal(both.me.bag.gold, 777)
    assert.ok(!JSON.stringify(both).includes(password))
    a.sent({ op: 'chat', text: 'Grüße aus Lichtfurt' })
    assert.equal((await b.wait((m) => m.chat === 'Grüße aus Lichtfurt')).name, old.name)
    a.sent({ op: 'move', dx: 1, dz: 0 })
    await b.wait((m) => m.entities?.some((o) => o.name === old.name && o.x > 1))
    await a.request({ op: 'roster' }, roster)
    const picked = await a.request({ op: 'select', id: second.chars[1].id }, state)
    assert.equal(picked.me.color, 2)
    assert.equal(picked.me.bag.gold, 40)
    await a.request({ op: 'logout' }, (m) => m.logout)
    await a.request({ op: 'act', key: 1 }, deny)
    await stop()
    assert.ok(!readFileSync(file, 'utf8').includes(password))
    assert.ok(!readFileSync(file, 'utf8').includes(legacy))
    await start()
    const c = await client()
    await c.secret({ op: 'login', name, password: password + 'x' }, deny)
    const saved = await c.secret({ op: 'login', name, password })
    assert.equal(saved.chars.length, 2)
    assert.equal(saved.admin, true)
    const restored = await manage(c, 'spawns', '', result)
    assert.equal(restored.spawnState.find((p) => p.id === persist.changed).count, 4)
    assert.equal(
      restored.spawnState.some((p) => p.id === add.changed),
      false,
    )
    const access = await manage(c, 'list', '', (m) => m.adminState)
    assert.equal(access.canPromote, true)
    assert.equal(access.automaticEvents, false)
    assert.equal(access.users.filter((a) => a.admin).length, 2)
    assert.equal(existsSync(adminFile), false)
    const after = await c.request({ op: 'select', id: old.id }, state)
    assert.ok(after.me.x > 1)
    assert.equal(after.weather, 'rain')
    assert.equal(after.rules.pvp, false)
  },
)
