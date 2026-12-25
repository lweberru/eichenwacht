import test from 'node:test'
import assert from 'node:assert/strict'
import { Game } from '../server/game.js'
import { journal, journeyRequest } from '../client/journal.js'
import { chapter, journeys, delivered, waypoints } from '../client/journeys.js'
import {
  objects,
  recipes,
  nearby,
  clear,
  buildable,
  move,
  travelSpeed,
  dist,
  SIZE,
} from '../client/world.js'
import { pier, swimming, fishing, river } from '../client/land.js'
import { depths, depthAt } from '../client/depths.js'

function setup(db) {
  const g = new Game(db)
  const p = g.db.players.one || g.create('one', 'Talia')
  const s = g.login('one', () => {})
  g.handleOnboarding(s, { action: 'dismiss' })
  const send = (m) => {
    g.now += 1200
    g.handle(s, m)
  }
  const go = (o) => Object.assign(p, { x: o.x, z: o.z })
  const at = (id) => go(g.quests.people.find((n) => n.id === id))
  const tick = () => g.tick(0.05, g.now + 50)
  function swim() {
    go({ x: river(0) - 3, z: 0 })
    for (let i = 0; i < 55; i++) {
      g.handle(s, { op: 'move', dx: 1, dz: 0 })
      tick()
    }
    send({ op: 'move', dx: 0, dz: 0 })
  }
  return { g, p, s, go, at, send, tick, swim }
}

// Exercise the action produced by the actual journal in both the NPC dialogue
// and the book. data-route belongs to the timetable, even for the value "0".
function buttons(f, series, speaker) {
  const empty = () => ''
  const html = journal(f.g.snapshot(f.s), speaker ? { conversation: speaker } : null, empty, true, empty)
  return [...html.matchAll(/<button (data-op="journey"[^>]*)>([^<]+)<\/button>/g)]
    .map(([, attrs, label]) => {
      const data = Object.fromEntries(
        [...attrs.matchAll(/data-(\w+)="([^"]*)"/g)].map(([, k, v]) => [k, v]),
      )
      assert.ok(!Object.hasOwn(data, 'route'))
      return { label, disabled: attrs.includes('disabled'), request: journeyRequest(data) }
    })
    .filter((b) => b.request.series === series)
}

test('Dornhafen hand-in shows the return trip, consumes one kit and rewards the player once', () => {
  const f = setup()
  const { p, at, send } = f
  p.journeys = { cargo: { step: 1, route: 0, counts: [1, 1], bonus: false } }
  Object.assign(p.bag, { chest: 2, gold: 10, bandage: 0 })
  at('nele')
  p.x += 13
  const [far] = buttons(f, 'cargo')
  assert.equal(far.label, 'Zurück zu Nele · W · 13 m')
  assert.ok(far.disabled)
  send(far.request)
  assert.equal(p.journeys.cargo.step, 1)
  at('nele')
  const [here] = buttons(f, 'cargo', 'nele')
  assert.equal(here.label, 'Kapitel abschließen')
  assert.ok(!here.disabled)
  assert.deepEqual(here.request, { op: 'journey', series: 'cargo', step: 1, route: 0 })
  send(here.request)
  send(here.request)
  assert.equal(p.journeys.cargo.step, 2)
  assert.equal(p.bag.chest, 1)
  assert.equal(p.bag.gold, 90)
  assert.equal(p.bag.bandage, 3)
})

test('Starting a series and choosing either branch through the journal preserve the quest route', () => {
  for (const series of journeys)
    for (const route of [0, 1]) {
      const f = setup()
      f.at(series.start)
      const [start] = buttons(f, series.id, series.start)
      assert.ok(!start.disabled)
      assert.equal(start.request.step, -1)
      f.send(start.request)
      const progress = f.p.journeys[series.id]
      const first = chapter(series, progress)
      f.at(first.npc)
      progress.counts = first.goals.map((g) => g.count)
      for (const g of first.goals) if (g.item) f.p.bag[g.item] = g.count
      const options = buttons(f, series.id)
      assert.deepEqual(
        options.map((o) => o.label),
        series.chapters[1].paths.map((path) => path.choice),
      )
      assert.ok(!options[route].disabled)
      f.send(options[route].request)
      assert.equal(f.p.journeys[series.id].step, 1)
      assert.equal(f.p.journeys[series.id].route, route)
    }
})

test('Players swim across a river, practise by distance and recover at rest without sprint credit', () => {
  const { p, s, g, go, send, swim, tick } = setup()
  swim()
  assert.ok(p.x > river(0) + 2.32)
  assert.equal(p.practice.swim, 1)
  assert.ok(p.sp < 100)
  assert.ok(p.swimMeters > 0 && p.swimMeters < 1)
  const before = p.swimMeters
  go({ x: river(3) - 3, z: 3 })
  send({ op: 'move', dx: 1, dz: 0 })
  for (let i = 0; i < 20; i++) tick()
  assert.equal(p.swimMeters, before)
  go({ x: -41, z: -19 })
  p.sp = 0
  send({ op: 'move', dx: 1, dz: 0, run: true })
  for (let i = 0; i < 12; i++) tick()
  assert.ok(p.x > -41 && p.x < -40)
  assert.equal(p.sp, 0)
  assert.equal(p.practice?.focus, undefined)
  const stopped = p.swimMeters
  send({ op: 'move', dx: 0, dz: 0 })
  for (let i = 0; i < 20; i++) tick()
  assert.ok(p.sp > 0)
  assert.equal(p.swimMeters, stopped)
  assert.ok(g.snapshot(s).entities.find((o) => o.id === p.id).swimming)
  const again = setup(structuredClone(g.db))
  assert.equal(again.p.x, p.x)
  assert.equal(again.p.swimMeters, p.swimMeters)
  const slow = travelSpeed(p, true, false, g.now)
  p.skills.swim = 100
  assert.ok(travelSpeed(p, true, false, g.now) > slow)
  assert.equal(travelSpeed(p, true, true, g.now), travelSpeed(p, true, false, g.now))
})

test('Water remains off limits to buildings and land spawns. Shores, piers, map bounds, walls and collisions still work', () => {
  const p = { x: river(0), z: 0 }
  assert.ok(swimming(p) && !fishing(p))
  assert.ok(!clear(p, nearby(p)))
  assert.ok(!buildable({ ...p, r: 3.75 }, [], [], []))
  const dock = { x: pier.x + 6, z: pier.z }
  assert.ok(!swimming(dock) && fishing(dock))
  const edge = { x: SIZE, z: 0 }
  move(edge, 4, 0, [])
  assert.equal(edge.x, SIZE)
  const wall = { x: 500, z: 15 }
  move(wall, 4, 0, [])
  assert.ok(wall.x < 2 + 500)
  const swum = move(p, 3, 0, [{ x: p.x + 1, z: p.z, r: 0.55 }])
  assert.ok(swum < 0.2)
  assert.equal(move(p, 0, 0, []), 0)
})

function produce(f, item) {
  f.g.gatherRoll = () => 0
  if (recipes[item]) {
    if (recipes[item].level)
      f.p.skills[recipes[item].skill] = Math.max(f.p.skills[recipes[item].skill] || 0, recipes[item].level)
    for (const [k, n] of Object.entries(recipes[item].cost)) f.p.bag[k] = (f.p.bag[k] || 0) + n
    if (item === 'bread') f.p.fire = { x: f.p.x, z: f.p.z, until: f.g.now + 9000 }
    f.send({ op: 'craft', item })
  } else if (item === 'fish') {
    f.go({ x: pier.x + 6, z: pier.z })
    for (let i = 0; i < 2; i++) {
      f.send({ op: 'act', key: 6 })
      f.g.now += 4000
      f.send({ op: 'act', key: 6 })
    }
  } else {
    const type = { wood: 'tree', ore: 'rock', herb: 'herb' }[item]
    const node = objects.find((o) => o.type === type && !f.g.spent[o.id])
    f.go({ x: node.x + 1, z: node.z })
    for (let i = 0; i < (type === 'herb' ? 2 : 5); i++) f.send({ op: 'act', key: 0, id: node.id })
  }
}
function order(f, id) {
  f.at(id)
  f.send({ op: 'act', key: 0, id })
  const q = f.s.offers.get(id)
  f.send({ op: 'quest', action: 'accept', npc: id, id: q.id })
  produce(f, q.item)
  f.at(id)
  f.send({ op: 'quest', action: 'turnIn', npc: id, id: q.id })
  assert.equal(f.p.ordersDone, 1)
}

for (const series of journeys)
  for (const route of [0, 1]) {
    test(
      series.name + ' · route ' + route + ' persists, verifies every chapter and pays only once',
      () => {
        let f = setup()
        const progress = () => f.p.journeys?.[series.id]
        const advance = (step, path = route) =>
          f.send({ op: 'journey', series: series.id, step, route: path, reward: { gold: 100000 } })
        f.go({ x: 40, z: 40 })
        advance(-1)
        assert.equal(progress(), undefined)
        f.at(series.start)
        advance(-1)
        for (let i = 0; i < series.chapters.length; i++) {
          const ch = chapter(series, progress())
          assert.equal(progress().step, i)
          if (i) assert.equal(progress().route, route)
          f.at(ch.npc)
          advance(i)
          assert.equal(progress().step, i)
          for (const goal of ch.goals) {
            if (goal.type === 'swim') f.swim()
            if (goal.type === 'order') order(f, goal.npc)
            if (goal.type === 'goods') produce(f, goal.item)
            if (goal.type === 'visit') {
              const dungeon = depthAt(goal.point)
              if (dungeon) {
                f.go(dungeon.gate)
                assert.ok(waypoints(f.p).includes(dungeon.gate))
              }
              const dest = dungeon
                ? goal.point
                : Array.from({ length: 16 }, (_, j) => ({
                    x: goal.point.x + 4 * Math.cos(j),
                    z: goal.point.z + 4 * Math.sin(j),
                  })).find((o) => clear(o, nearby(o)))
              assert.ok(clear(dest, nearby(dest)))
              f.go(dest)
              f.tick()
            }
          }
          if (ch.bonus !== undefined && route === 1) {
            const enemy = f.g.mobs.find((o) => depthAt(o) === depths[ch.bonus])
            f.g.hit(f.p, enemy, 999)
            assert.ok(progress().bonus)
          }
          assert.ok(delivered(ch, progress(), f.p.bag), ch.title)
          const goods = ch.goals.find((o) => o.type === 'goods')
          if (goods) {
            f.at(ch.npc)
            const stash = f.p.bag[goods.item]
            delete f.p.bag[goods.item]
            advance(i)
            assert.equal(progress().step, i)
            f.p.bag[goods.item] = stash
          }
          f.go({ x: 0, z: 100 })
          advance(i)
          assert.equal(progress().step, i)
          f.at(ch.npc)
          if (!i) {
            advance(i, 99)
            assert.equal(progress().step, 0)
          }
          const gold = f.p.bag.gold
          advance(i)
          advance(i)
          assert.equal(f.p.bag.gold, gold + ch.reward.gold)
          assert.equal(progress().step, i + 1)
          f = setup(JSON.parse(JSON.stringify(f.g.db)))
        }
        assert.equal(f.p.bag.ruby || 0, route)
        assert.equal(waypoints(f.p).length, 0)
        f.at(series.start)
        advance(-1)
        assert.equal(progress().step, series.chapters.length)
        assert.ok(
          dist(
            f.p,
            f.g.quests.people.find((n) => n.id === series.start),
          ) < 1,
        )
      },
    )
  }
