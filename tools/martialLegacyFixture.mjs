// Run with the source checkout of 1.1.9 as the only argument. Start an empty
// in-memory world. Never open an operator save, user account or network socket.
import { readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import assert from 'node:assert/strict'

assert.ok(process.argv[2], 'Pfad zum Quellstand 1.1.9 angeben.')
const root = resolve(process.argv[2])
assert.equal(JSON.parse(readFileSync(resolve(root, 'package.json'))).version, '1.1.9')
const source = path => import(pathToFileURL(resolve(root, path)))
const { Game } = await source('server/game.js')
const { removeRackSpell } = await source('client/bindings.js')
const game = new Game({ spawns: [] })
assert.equal(game.martial, undefined, 'Für diese Spieldatei den Stand vor der Kampfprobe nutzen.')
for (const [key, mode, item] of [['one', 'blade', 'sword'], ['two', 'archery', 'bow']]) {
  const p = game.create(key, 'Probe ' + key)
  p.id = 'fixture-' + key
  p.skills[mode] = 38
  p.bag[item] = 1
  p.bag.gold = 231
  p.bag.arrow = 14
  p.book.push('ice', 'ward')
  p.practice = { [mode]: 2 }
  p.visitedTowns.push('Dornhafen')
  const s = game.login(key, () => {})
  game.handle(s, { op: 'equip', item, activate: true })
  game.handle(s, { op: 'bind', slot: 5, item: 'heal' })
  removeRackSpell(p, 'ward')
  assert.equal(p.weapon, mode)
  assert.equal(p.quick[5], 'heal')
  assert.ok(p.spellRack && !p.spellRack.includes('ward'))
  assert.ok(!p.arts)
}
// Retain the complete character records, omit generated scenery and timers.
const db = { players: game.db.players, spawns: [] }
writeFileSync(new URL('../tests/fixtures/martial119.json', import.meta.url), JSON.stringify(db, null, 2) + '\n')
