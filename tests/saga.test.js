import assert from 'node:assert/strict'
import test from 'node:test'
import { Game } from '../server/game.js'
import { victories } from '../server/crown.js'
import { advanceTrip } from '../server/visits.js'
import { schedule, lines, priceForTrip } from '../client/routes.js'
import { chapters, palace, throne, endings } from '../client/crown.js'
import { chapterFor, objective, inHunt, floorFor, firstPost, wins } from '../client/questTargets.js'
import { chroniclePanel } from '../client/chronicle.js'
import { depthAt } from '../client/depths.js'
import { nearby, clear, castle } from '../client/world.js'

function setup(data) {
  const g = new Game(data),
    messages = []
  if (!data) g.create('one', 'Mailin')
  const s = g.login('one', (m) => messages.push(m)),
    p = s.p
  g.handleOnboarding(s, { action: 'dismiss' })
  const op = (op, fields = {}) => {
    g.now += 400
    g.handle(s, { op, ...fields })
  }
  return { g, p, s, messages, op }
}
function approach(p, o) {
  for (let i = 0; i < 64; i++) {
    const a = (i * Math.PI) / 32,
      q = { x: o.x + ((o.r || 0) + 1.2) * Math.cos(a), z: o.z + ((o.r || 0) + 1.2) * Math.sin(a) }
    if (clear(q, nearby(q), 0.32, true)) return Object.assign(p, q)
  }
  assert.fail('Kein Zugang zu ' + o.title)
}
test('An invitation for a returning character with no gold follows the official timetable, then guides them to the throne', () => {
  const { g, p, s, op } = setup()
  p.bag.gold = 0
  const o = firstPost()
  assert.equal(objective(p).point, o)
  assert.match(
    chroniclePanel(
      p,
      null,
      () => '',
      () => '',
    ),
    /Startauftrag/,
  )
  approach(p, o)
  op('act', { key: 0, id: o.id })
  const line = lines.find((l) => l.id === 'post-0-3')
  const ticket = { item: line.id, departure: schedule(line, g.now + 90000).departure }
  op('board', ticket)
  assert.ok(!p.trip && !p.royalRide)
  g.now = ticket.departure - 6000
  op('board', ticket)
  assert.ok(p.trip && p.royalRide)
  assert.equal(p.bag.gold, 0)
  advanceTrip(s, p.trip.arrival + 1)
  assert.equal(objective(p).point, throne)
  const next = setup(structuredClone(g.db))
  assert.equal(priceForTrip(next.p, line), line.fare)
  Object.assign(p, { x: throne.x, z: throne.z + 8 })
  op('act', { key: 0, id: castle.id })
  assert.equal(objective(p).point.id, 'aldren')
  assert.ok(!objective(p).ready)
})
for (const trail of [0, 1])
  test(
    '54 chapters: all contacts, doors, regional encounters, riddles, seals, save and finale on path ' +
      trail,
    () => {
      let { g, p, op } = setup()
      assert.equal(chapters.length, 54)
      let regions = 0,
        vaults = 0,
        n = 0
      for (let stage = 0; stage < chapters.length; stage++) {
        delete p.room
        Object.assign(p, { x: 0, z: 0 })
        const c = chapterFor(p),
          choice = c.answer ?? trail
        const send = () => op('chapter', { stage, choice })
        send()
        assert.equal(p.crown?.stage || 0, stage, 'cannot skip ' + c.title)
        const { place } = objective(p, g.quests.people)
        if (wins(c)) {
          let monsters
          if (c.hunt) {
            regions++
            monsters = g.mobs.filter((m) => m.type === c.hunt.type && inHunt(m, c))
          } else {
            vaults++
            const d = floorFor(c)
            monsters = g.mobs.filter((m) => depthAt(m) === d)
          }
          assert.ok(monsters.length >= wins(c), c.title)
          for (const m of monsters.slice(0, wins(c))) {
            Object.assign(p, { x: m.x, z: m.z })
            g.hit(p, m, 50000)
            n++
          }
          assert.equal(p.crown.kills, wins(c), c.title)
          if (!c.hunt) {
            send()
            assert.equal(p.crown.stage, stage)
            const d = floorFor(c)
            p.seals ??= {}
            p.seals[d.x] = (1 << d.seals.length) - 1
          }
        } else if (c.who) Object.assign(p, { room: structuredClone(palace), x: place.x, z: place.z + 1 })
        else {
          approach(p, place)
          if (c.venue || c.relic || c.sign !== undefined) {
            if (c.venue) {
              send()
              assert.equal(p.crown?.stage, stage)
            }
            g.now += 20000
            op('act', { key: 0, id: place.id })
            if (c.venue) assert.equal(p.room?.venue, place.id)
            if (c.relic) assert.ok(p.discoveries.includes(c.relic))
          }
        }
        assert.ok(objective(p, g.quests.people).ready, c.title)
        const page = chroniclePanel(
          p,
          null,
          () => '',
          () => '',
          g.quests.people,
        )
        assert.ok(page.includes('data-step="' + stage + '"'), c.title)
        if (c.cost) {
          for (const key of Object.keys(c.cost)) p.bag[key] = 0
          send()
          assert.equal(p.crown.stage, stage)
          Object.assign(p.bag, c.cost)
        }
        if (c.choices) {
          op('chapter', { stage, choice: c.question ? 0 : 4 })
          assert.equal(p.crown.stage, stage)
        }
        send()
        assert.equal(p.crown.stage, stage + 1, c.title)
        const bag = { ...p.bag }
        send()
        assert.deepEqual(p.bag, bag)
        if (c.branch) {
          ;({ g, p, op } = setup(structuredClone(g.db)))
          assert.equal(p.crown.trail, trail)
        }
      }
      assert.deepEqual([regions, vaults, n], [7, 5, 36])
      assert.equal(p.honor, endings[trail].title)
    },
  )
test('Regional kills require the right living team, species, place and chapter, survive logout and stop at the required count', () => {
  const { g, p } = setup()
  const stage = chapters.findIndex((c) => c.hunt?.type === 'wolf'),
    c = chapters[stage]
  const q = g.create('two', 'Halit')
  g.login('two', () => {})
  for (const player of [p, q])
    Object.assign(player, { x: c.hunt.x, z: c.hunt.z, team: 'a', crown: { stage, kills: 0 } })
  const m = { x: p.x, z: p.z, type: 'wolf', id: 'a' }
  for (const diff of [{ eventId: 'a' }, { x: p.x + 60 }, { type: 'bear' }, { pet: true }])
    victories(g, p, { ...m, ...diff })
  assert.equal(p.crown.kills, 0)
  q.x += 19
  victories(g, p, m)
  assert.equal(q.crown.kills, 0)
  q.x = p.x
  victories(g, p, m)
  assert.equal(q.crown.kills, 1)
  assert.equal(setup(structuredClone(g.db)).p.crown.kills, 2)
  for (let i = 0; i < 4; i++) victories(g, p, m)
  assert.equal(p.crown.kills, 3)
})
test('Original honours and earnings are retained without revealing the unwitnessed middle chapters', () => {
  const { g, p } = setup()
  p.crown = { stage: 9, ending: 0, kills: 3 }
  p.honor = endings[0].title
  const restored = setup(structuredClone(g.db))
  assert.equal(restored.p.crown.stage, chapters.length)
  assert.doesNotMatch(
    chroniclePanel(
      restored.p,
      '',
      () => '',
      () => '',
    ),
    /Ein Fleck aus Mehl/,
  )
  restored.op('chapter', { stage: chapters.length - 1, choice: 1 })
  assert.equal(restored.p.honor, p.honor)
  assert.deepEqual(restored.p.bag, p.bag)
})
