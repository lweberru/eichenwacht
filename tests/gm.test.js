import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Game } from '../server/game.js'
import { gameMaster } from '../server/gm.js'
import { ranking } from '../server/survival.js'
import { destinations } from '../server/teleport.js'
import { fall } from '../server/defeat.js'
import { skills, spells, dist, clear, nearby, landmarks } from '../client/world.js'
import { places, supplies, help } from '../client/gmData.js'
import { maxima, skillValue } from '../client/progression.js'
import { equipped } from '../client/equipment.js'
import { depths } from '../client/depths.js'

function setup() {
  const g = new Game(),
    db = g.db
  const p = g.create('x', 'Arin'),
    q = g.create('y', 'Ada von See')
  const replies = [],
    s = g.login('x', (m) => replies.push(m))
  let saved = 0
  const account = { admin: true, chars: ['x'], id: 'owner' }
  const send = (text, extra = {}) =>
    gameMaster(g, account, s, { op: 'chat', text, ...extra }, () => saved++).gm
  const apply = (text, extra) => {
    const result = send(text, extra)
    assert.equal(result.error, undefined, text + ' · ' + result.error)
    return result
  }
  return { g, db, s, p, q, replies, send, apply, account, saves: () => saved }
}
test('Only an active admin can inspect or edit an explicit hero, even when offline', () => {
  const { g, p, q, db, apply, send, account, saves } = setup()
  const read = apply('/admin Ada von See')
  assert.equal(read.hero.id, q.id)
  assert.ok(!JSON.stringify(read).includes('owner'))
  assert.equal(read.rows.find((o) => o.id === q.id).active, false)
  assert.equal(saves(), 0)
  apply('/skill Magie 82', { op: 'gm', target: q.id })
  apply('/für Ada von See /zauber Chor des Lebens an')
  assert.equal(q.skills.magic, 82)
  assert.ok(q.book.includes('chorus'))
  assert.ok(!p.skills.magic)
  assert.equal(db.audit[0].target, q.id)
  assert.equal(db.audit[1].by, 'owner')
  assert.equal(saves(), 2)
  const next = new Game(structuredClone(g.db))
  const { p: restored } = next.login('y', () => {})
  assert.equal(restored.skills.magic, 82)
  assert.ok(restored.book.includes('chorus'))
  account.admin = false
  for (const text of ['/admin', '/skill alle 99', '/tp Frostwacht', '/hilfe']) {
    assert.ok(send(text).error)
    assert.ok(send(text, { op: 'gm', target: q.id }).error)
  }
  assert.equal(saves(), 2)
})
test('Character editor validates all changes before mutation and never accepts arbitrary keys or IDs', () => {
  const { g, db, p, q, send, saves } = setup()
  const before = structuredClone(p)
  for (const text of [
    '/skill __proto__ 4',
    '/wert constructor 8',
    '/item toString 7',
    '/wert admin 1',
    '/wert Leben 0',
    '/wert Leben 500',
    '/wert str 24',
    '/wert Gold -1',
    '/skill magic 100.1',
    '/skill alle 101',
    '/zauber Wort aus',
    '/tier Schwein 1',
    '/tier Waldwolf 7',
    '/reittier Eber an',
    '/look Volk Pirat',
    '/name Ada von See',
    '/name <img>',
    '/item Gold 1000001',
    '/tp 900 91',
    '/tp 3960 2',
    '/tp @Ada von See',
    '/tp @Arin',
    '/test 0',
    '/für Ada von See /tp Nele',
    '/wert Mana NaN',
    '/item Gold 1 /heilen',
    '/look __proto__ a',
    '/skill Magie 1e4',
    '/für Niemand /test 80',
    '/',
    'not slash',
    null,
    42,
    '/name ' + 'n'.repeat(160),
  ]) {
    assert.ok(send(text).error, String(text))
  }
  assert.ok(send('/heilen', { op: 'gm', target: 'unknown' }).error)
  assert.deepEqual(p, before)
  assert.equal(db.audit, undefined)
  assert.equal(saves(), 0)
  for (const state of ['trip', 'death', 'jail']) {
    q[state] = {}
    assert.ok(send('/heilen', { op: 'gm', target: q.id }).error)
    delete q[state]
  }
  g.leave(g.online.get(p.id))
  assert.ok(send('/test 100').error)
})
test('Edits use actual game rules for progress, equipment, belongings, appearance and animals', () => {
  const { p, apply, send } = setup()
  p.practice = { magic: 7, wood: 3 }
  p.idle = { magic: 479 }
  p.training.int = 33
  apply('/skill Magie 85')
  apply('/wert Intelligenz 99')
  apply('/heilen')
  assert.equal(skillValue(p, 'magic'), 85)
  assert.equal(p.practice.wood, 3)
  assert.ok(!p.idle.magic)
  assert.equal(p.training.int, 0)
  assert.equal(p.mp, 174)
  apply('/wert Intelligenz 25')
  assert.equal(p.mp, 100)
  apply('/wert Karma -20')
  assert.equal(p.karma, -20)
  apply('/item Holz 60')
  assert.equal(p.bag.wood, 60)
  apply('/item Holz 0')
  assert.ok(!Object.hasOwn(p.bag, 'wood'))
  apply('/zauber alle an')
  assert.equal(p.book.length, Object.keys(spells).length)
  apply('/zauber Chor des Lebens aus')
  assert.ok(!p.book.includes('chorus'))
  apply('/paket')
  assert.ok(supplies.every((k) => p.bag[k] > 0))
  apply('/ausrüsten Erstes Licht')
  assert.equal(equipped(p, 'magic').id, 'wand4')
  apply('/skill Magie 0')
  assert.ok(!equipped(p, 'magic'))
  assert.ok(send('/ausrüsten Erstes Licht').error)
  apply('/look Volk Waldelf')
  assert.equal(p.look.race, 1)
  apply('/look Kleidung Seidenrobe')
  assert.ok(p.clothes.includes(3))
  apply('/reittier Frostschimmel an')
  assert.ok(p.steeds.includes('frostmare'))
  apply('/tier Waldwolf 5')
  assert.ok(send('/tier Lindwurm 2').error)
  apply('/tier Waldwolf 0')
  assert.deepEqual(p.pets, [])
})
test('High-level test is temporary and does not inflate skills in rankings or restore spent or traded items', () => {
  const { g, p, s, apply } = setup()
  p.skills.magic = 26
  p.practice = { magic: 4 }
  p.training.dex = 12
  const before = structuredClone(p)
  const score = ranking(g)
  apply('/test 75')
  apply('/test 100')
  assert.ok(Object.keys(skills).every((k) => p.skills[k] === 100))
  assert.deepEqual(maxima(p), { hp: 175, sp: 175, mp: 175 })
  assert.equal(p.book.length, Object.keys(spells).length)
  assert.equal(g.snapshot(s).testing, true)
  assert.deepEqual(ranking(g), score)
  delete p.bag.bread
  apply('/test aus')
  for (const k of ['skills', 'practice', 'stats', 'book', 'training']) assert.deepEqual(p[k], before[k])
  assert.equal(p.hp, 100)
  assert.ok(!p.bag.bread)
  apply('/test 100')
  const restarted = new Game(structuredClone(g.db))
  assert.deepEqual(restarted.db.players.x.skills, before.skills)
  assert.equal(restarted.db.testProfiles[p.id], undefined)
  g.leave(s)
  assert.deepEqual(p.skills, before.skills)
  const ss = g.login('x', () => {})
  gameMaster(g, { admin: true }, ss, { op: 'chat', text: '/test 100' }, () => {})
  fall(g, p)
  assert.deepEqual(p.skills, before.skills)
  assert.equal(p.death.losses[0].key, 'magic')
})
test('Teleport resolves named sites, moving NPCs and players, clears motion and respects private rooms', () => {
  const { g, p, q, s, send, apply } = setup()
  assert.ok(places.length > 40)
  for (const [name, group, o] of destinations(g)) {
    apply('/tp ' + name)
    assert.ok(dist(p, o) <= 10.5, name)
    if (group === 'Hofstaat') assert.ok(p.room.royal)
    else assert.ok(clear(p, nearby(p, g.db.homes)), name)
  }
  const npc = g.quests.people.find((o) => o.id === 'nele')
  npc.x = 231
  npc.z = 87
  apply('/tp Nele')
  assert.ok(dist(p, npc) < 2.6)
  apply('/tp 245 81')
  assert.ok(
    dist(
      p,
      landmarks.find((o) => o.title === 'Feuer von Dornhafen'),
    ) < 4,
  )
  const other = g.login('y', () => {})
  Object.assign(other.p, { x: depths[0].x, z: 24 })
  Object.assign(s, { dx: 1, dz: 1, run: true, work: { kind: 'fish' }, goal: { x: 1, z: 0 } })
  apply('/tp @Ada von See')
  assert.ok(dist(p, q) < 3)
  assert.equal(s.dx, 0)
  assert.equal(s.work, null)
  assert.equal(s.goal, null)
  q.room = { id: 'locked' }
  assert.ok(send('/tp @Ada von See').error)
  q.room = { venue: 'abc', name: 'Hafen', x: 200000, size: 1, items: {} }
  apply('/tp @Ada von See')
  assert.equal(p.room.name, 'Hafen')
  assert.notEqual(p.room, q.room)
  apply('/tp Lichtfurt')
  assert.ok(!p.room)
})
test('All examples displayed in private help are executable', () => {
  const { g, q, apply } = setup()
  q.name = 'Ada'
  g.login('y', () => {})
  for (const [command] of help) apply(command)
})
