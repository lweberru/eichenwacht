import test from 'node:test'
import assert from 'node:assert/strict'
import { loadPackage } from '../server/modelStore.js'
import { useModels } from '../server/combatAI.js'
import { Game } from '../server/game.js'
import { worldExperience } from '../server/worldExperience.js'
import { monsterController } from '../server/monsterAI.js'
import { combatMode } from '../client/admin.js'
import { dist } from '../client/world.js'
import { setup } from '../tools/lernarena/party.mjs'

const meadow = { x: 60, z: 60 },
  woods = { x: -90, z: 185 }
const wolf = (base) => ({ ...base, base, type: 'wolf', id: 'local', hp: 100, max: 100, level: 2 })
function world() {
  const {
    g,
    sessions: [{ p }, { p: q }],
    add,
  } = setup(2, ['archery', 'magic'])
  p.automated = true
  g.experience = worldExperience(g)
  function encounter(base = meadow, far = true) {
    Object.assign(p, base)
    Object.assign(q, base)
    p.hp = 68
    g.now += 11000
    const m = add(base.x, base.z, 'wolf')
    p.z -= far ? 6 : 1
    g.hit(p, m, 4)
    if (far) {
      g.receive(p, 10, m, 0)
      g.support(q, p, 10, true)
    }
    g.hit(q, m, 100000)
    Object.assign(p, base)
    assert.ok(m.hp <= 0)
    return m
  }
  return { g, p, q, encounter }
}

test('Regionale Erfahrung aus gemischten Teams bleibt nach Neustart erhalten und verblasst', () => {
  const { g, p, q, encounter } = world()
  const e = g.experience
  assert.equal(e.status().mode, 'observe')
  encounter()
  assert.equal(e.status().areas[0].solidarity, 0)
  for (let i = 1; i < 6; i++) encounter()
  const m = wolf(meadow)
  assert.equal(e.read(m).distance, 0)
  assert.equal(e.follow(p, 5), 5)
  const status = e.status()
  assert.equal(status.areas[0].count, 6)
  assert.ok(status.areas[0].solidarity > 0.4)
  assert.ok(status.areas[0].caution < 0)
  const markup = combatMode({ enabled: true }, (label) => label, null, status)
  assert.match(markup, /frühere Hilfe im Team/)
  assert.match(markup, /Beobachten/)
  assert.match(markup, /Anwenden/)
  assert.deepEqual(Object.keys(g.db.worldExperience.rows[0]).sort(), [
    'aid',
    'at',
    'count',
    'harm',
    'key',
    'range',
  ])
  e.switch('active')
  assert.ok(e.follow(p, 5) < 5)
  assert.equal(e.follow(q, 5), 5)
  assert.equal(e.read({ ...m, type: 'bear' }).distance, 0)
  assert.equal(e.read({ ...m, elite: 'boss' }).distance, 0)
  const copy = new Game(JSON.parse(JSON.stringify(g.db)))
  copy.now = g.now
  const loaded = worldExperience(copy)
  assert.deepEqual(loaded.status(), e.status())
  assert.ok(loaded.read(m).distance > 0.4)
  copy.now += 36 * 3600000 * 5
  assert.equal(loaded.read(m).distance, 0)
  assert.equal(loaded.follow(p, 5), 5)
})

test('Gleiche Wölfe entwickeln je nach Erfahrung weitere oder engere Bögen und können umlernen', () => {
  const { g, p, encounter } = world()
  g.experience.switch('active')
  for (let i = 0; i < 6; i++) {
    encounter()
    encounter(woods, false)
  }
  const radius = (base) => {
    Object.assign(p, base)
    const m = { ...wolf(base), x: base.x + 1, target: p.id, attackAt: g.now + 5000 }
    g.mobs = [m]
    const ai = monsterController(g, () => 'circle', [[], [], [], [], [[0], [0]], [0, 0]])
    ai.switch(true)
    const order = ai.order(m, p, 1, [p], () => true)
    assert.equal(order?.action, 'circle')
    return dist(order.dest, m)
  }
  assert.ok(radius(meadow) > 1.5)
  assert.ok(radius(woods) < 1.5)
  for (let i = 0; i < 8; i++) encounter(meadow, false)
  assert.ok(radius(meadow) < 1.5)
  g.experience.switch('off')
  assert.ok(Math.abs(radius(meadow) - 1.5) < 1e-8)
})

test('Keine reine Menschengruppe, Sonderkämpfe, veraltete Kontakte oder doppelten Einträge', () => {
  const { g, p, encounter } = world()
  const e = g.experience
  p.automated = false
  encounter()
  p.automated = true
  e.switch('off')
  encounter()
  assert.equal(e.switch('bad'), false)
  e.switch('active')
  const m = wolf(meadow)
  g.mobs = [m]
  for (const flags of [{ eventId: 'wave' }, { practice: true }, { elite: 'champion' }, { owner: 'pet' }]) {
    const excluded = { ...m, ...flags }
    g.mobs.push(excluded)
    e.strike(p, excluded)
    e.finish(excluded, false)
  }
  e.strike(p, m)
  g.now += 16000
  e.finish(m, false)
  assert.equal(e.status().areas.length, 0)
  for (let i = 0; i < 5; i++) {
    g.now += 11000
    p.hp = 1
    e.wound(p, m)
    e.finish(m, true, p)
    e.finish(m, false)
    e.strike(p, m)
    e.finish(m, false)
  }
  assert.equal(e.status().areas[0].count, 5)
  assert.ok(e.read(m).caution > 0.4)
  assert.ok(e.follow(p, 5) < 5)
  g.rules.learnedCombat = false
  assert.equal(e.read(m).caution, 0)
  assert.equal(e.status().running, false)
})

test('Auch ein verlorener Kampf einer KI allein prägt den Ort, unabhängig von einem Modellwechsel', () => {
  const { g, p } = world()
  delete p.team
  const m = wolf(meadow)
  g.mobs = [m]
  g.receive(p, 10000, m, 0)
  assert.ok(p.hp <= 0 || p.death)
  useModels(g, loadPackage({}, 'default'))
  const rows = g.db.worldExperience.rows
  assert.equal(rows[0].harm.sum, 1)
  assert.equal(rows[0].aid, undefined)
  assert.equal(rows[0].count, 1)
  assert.equal(g.experience.status().areas[0].count, 1)
  g.experience.finish(m, false)
  assert.equal(g.db.worldExperience.rows[0].count, 1)
})

test('M2 zeigt den Unterschied auch bei freier Manöverwahl mit denselben 1000 Ausgangslagen', () => {
  const { g, p, encounter } = world()
  const model = loadPackage({}, 'default')
  for (let i = 0; i < 6; i++) encounter()
  const start = g.now
  function mean(mode) {
    g.now = start
    g.experience.switch(mode)
    useModels(g, model)
    let sum = 0,
      count = 0
    for (let i = 0; i < 1000; i++) {
      const m = {
        ...wolf(meadow),
        id: 'local' + i,
        hp: 10 + 10 * (i % 10),
        x: meadow.x + (0.5 + (i % 11) * 0.1),
        target: p.id,
        attackAt: g.now + 5000,
      }
      g.mobs = [m]
      g.now++
      const plan = g.monsterAI.order(m, p, dist(p, m), [p], () => true)
      if (plan?.action === 'circle') {
        sum += dist(m, plan.dest)
        count++
      }
    }
    assert.equal(g.monsterAI.status().errors, 0)
    assert.ok(count > 0)
    return sum / count
  }
  const ordinary = mean('observe')
  assert.ok(Math.abs(ordinary - 1.5) < 1e-8)
  assert.ok(mean('active') > ordinary + 0.1)
})

test('Erstaktivierung lässt gespeicherte Weltregeln und spätere Adminwahl unangetastet', () => {
  const g = new Game({ spawns: [], settings: { harvest: 3 } })
  assert.equal(worldExperience(g, 'unknown').status().mode, 'observe')
  assert.equal(worldExperience(g, 'active').status().mode, 'active')
  assert.deepEqual(g.db.settings, { harvest: 3, worldLearning: 'active' })
  const copy = new Game(structuredClone(g.db))
  const e = worldExperience(copy)
  assert.equal(e.status().mode, 'active')
  e.switch('off')
  assert.equal(worldExperience(new Game(structuredClone(copy.db)), 'active').status().mode, 'off')
})
