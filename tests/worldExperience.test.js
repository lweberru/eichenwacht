import test from 'node:test'
import assert from 'node:assert/strict'
import { loadPackage } from '../server/modelStore.js'
import { useModels } from '../server/combatAI.js'
import { approach } from '../server/navigation.js'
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
    'days',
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

test('Sieben UTC-Tage zeigen den letzten Tagesstand und lassen unbeobachtete Tage frei', () => {
  const { g, encounter } = world()
  const day = 86400000
  const start = Math.floor(g.now / day)
  for (let i = 0; i < 9; i++) {
    if (i === 6) continue
    g.now = (start + i) * day
    for (let n = 0; n < 5; n++) encounter(meadow, i < 7)
  }
  const state = g.experience.status()
  const { days } = state.areas[0]
  assert.deepEqual(
    days.map((d) => d[0] - start),
    [2, 3, 4, 5, 7, 8],
  )
  assert.ok(days[0][3] > 0 && days.at(-1)[3] < 0)
  const html = combatMode({ enabled: true }, (label) => label, null, state)
  assert.match(html, /Keine Begegnung/)
  assert.match(html, /Umkreisen/)
  const copy = new Game(structuredClone(g.db))
  copy.now = g.now + day * 8
  const restored = worldExperience(copy)
  assert.deepEqual(restored.status().areas[0].days, [])
  assert.equal(restored.status().areas[0].count, 40)
})

test('Ein verlorener Wagen führt zum Umweg, zwei sichere Geleite öffnen die Strecke wieder', () => {
  const { g, p } = world()
  delete p.team
  const site = { x: -72, z: -16 },
    target = { x: -56, z: -16 },
    e = g.experience
  function walk(onMission = false) {
    Object.assign(p, { x: -82, z: -16 })
    const r = { s: g.online.get(p.id), profile: { traits: { courage: 1 } }, onMission }
    approach(g, r, target)
    assert.ok(r.path?.length)
    return Math.min(...r.path.map((q) => dist(q, site)))
  }
  e.wagon(site, false)
  const direct = walk()
  assert.ok(direct < 2)
  e.switch('active')
  assert.ok(walk() > direct + 2)
  assert.equal(walk(true), direct)
  assert.equal(e.detours(p, site).length, 0)
  assert.equal(e.detours({ ...p, automated: false }, target).length, 0)
  const copy = new Game(structuredClone(g.db))
  copy.now = g.now
  const loaded = worldExperience(copy)
  assert.ok(loaded.detours(p, target).length)
  copy.now += 86400000 * 20
  assert.deepEqual(loaded.detours(p, target), [])
  e.switch('off')
  e.wagon(site, true)
  assert.equal(e.status().roads[0].arrived, 0)
  assert.equal(walk(), direct)
  e.switch('active')
  e.wagon(site, true)
  assert.ok(e.detours(p, target, 1).length)
  assert.equal(e.detours(p, target, 5).length, 0)
  e.wagon(site, true)
  assert.equal(walk(), direct)
  const markup = combatMode({ enabled: true }, (label) => label, null, e.status())
  assert.match(markup, /2 angekommen · 1 verloren · Weg wieder frei/)
  const m = wolf(meadow)
  g.mobs = [m]
  e.strike(p, m)
  e.finish(m, false)
  assert.equal(g.db.worldExperience.roads.length, 1)
  assert.equal(g.db.worldExperience.rows.length, 1)
})

test('Ältere Regionen bleiben einzeln einsehbar, Straßenhinweise sind begrenzt', () => {
  const { g } = world()
  const e = g.experience
  for (let i = 0; i < 60; i++) e.wagon({ x: i * 8, z: 0 }, false)
  assert.equal(g.db.worldExperience.roads.length, 48)
  const state = e.status()
  const regions = [
    'Wolfswald',
    'Weltengrat',
    'Weidenland',
    'Irrlichtermoor',
    'Nordfrost',
    'Honigauen',
    'Kupfersteppe',
  ]
  state.areas = regions.map((region) => ({ key: region + '/pack', count: 3 }))
  const latest = combatMode({ enabled: true }, (label) => label, null, state)
  assert.match(latest, /id="habit-region"/)
  assert.doesNotMatch(latest, /<b>Kupfersteppe · Rudel/)
  const single = combatMode({ enabled: true }, (label) => label, null, state, 'Kupfersteppe/pack')
  assert.match(single, /<b>Kupfersteppe · Rudel/)
  assert.doesNotMatch(single, /<b>Wolfswald · Rudel/)
})
