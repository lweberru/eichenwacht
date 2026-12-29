// Exercises the private copy entirely in memory. Does not listen or save.
import fs from 'node:fs'
import assert from 'node:assert/strict'
import { fileURLToPath } from 'node:url'
const name = process.argv[2]
assert(name && /^[a-zA-Z0-9_-]+$/.test(name))
const dir = new URL('../../../.private/lernarena/' + name + '/', import.meta.url)
const { Game } = await import(new URL('app/server/game.js', dir))
const { installCombat } = await import(new URL('app/server/combatAI.js', dir))
const { install, ingress } = await import(new URL('app/server/preview.js', dir))
const host = '127.0.0.1',
  port = 18177
const req = { headers: { host: host + ':' + port }, socket: { remoteAddress: host } }
assert(ingress(req, host, port))
assert(!ingress({ ...req, socket: { remoteAddress: '203.0.113.1' } }, host, port))
assert(!ingress({ ...req, headers: { host: 'other' } }, host, port))
const db = JSON.parse(fs.readFileSync(new URL('start.json', dir)))
const g = new Game(db, { martial: true, runecraft: true, adventures: true })
const file = fileURLToPath(new URL('world.json', dir))
assert.throws(() => install(g, file, '0.0.0.0', port))
assert.throws(() => install(g, file + '.other', host, port))
installCombat(g, fileURLToPath(new URL('combat-s7-s13/', dir)))
install(g, file, host, port)
g.monsterAI?.switch(false)
const s = g.login(Object.values(db.accounts)[0].chars[0], () => {})
const pos = () => [s.p.x, s.p.z]
const origin = pos()
const tick = (n) => {
  for (let i = 0; i < n; i++) g.tick(0.05, g.now + 50)
}
const status = () => g.lab.status(s)
tick(12)
g.lab.command(s, 'trial')
assert.equal(status().enemies, 3, 'Übungsplatz')
assert.equal(status().actor, 'Jorin')
const health = () => g.mobs.filter((m) => m.preview).map((m) => m.max)
const normal = health()
assert(!g.lab.save().players['preview-actor'] && !g.lab.save().agents['preview-actor'])
assert.notDeepEqual(pos(), origin)
assert.equal(status().countdown, 4)
tick(80)
assert(!status().countdown)
tick(140)
const { calls, leads, errors } = status()
console.log({ calls, leads, errors })
assert.equal(errors, 0)
assert(calls > 0 && leads > 0)
g.lab.command(s, 'switch')
tick(25)
assert(!status().enabled && !status().calls && !status().leads)
g.lab.command(s, 'switch')
tick(12)
assert(status().enabled)
g.lab.command(s, 'return')
assert.deepEqual(pos(), origin)
assert(!status().back && !status().actor && !g.mobs.some((m) => m.preview))
tick(12)
g.lab.command(s, 'long', Math.PI)
assert(status().endurance)
assert.deepEqual(
  health(),
  normal.map((h) => h * 4),
)
assert.equal(status().enemies, 3)
tick(80)
for (const m of g.mobs) if (m.preview) m.hp = 0
tick(1)
assert.match(status().result, /Alle drei besiegt/)
g.lab.command(s, 'return')
assert(!g.db.agents['preview-actor'])
assert.deepEqual(pos(), origin)
if (fs.existsSync(new URL('combat-s7-s13/monster-2.json', dir))) {
  assert.ok(g.monsterAI)
  tick(12)
  g.lab.command(s, 'monsters')
  assert.ok(status().monsters.enabled)
  for (const name of ['pack', 'swarm', 'drow', 'ambush']) {
    const before = status().monsters.calls
    tick(12)
    g.lab.command(s, name)
    assert.equal(status().enemies, 3)
    tick(164)
    assert.ok(status().monsters.calls > before, name)
    assert.equal(status().monsters.errors, 0)
    g.lab.command(s, 'return')
    assert.deepEqual(pos(), origin)
  }
  tick(12)
  g.lab.command(s, 'monsters')
  assert.ok(!status().monsters.enabled && status().enabled)
}
console.log('Spielprobe bestanden')
