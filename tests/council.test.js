import test from 'node:test'
import assert from 'node:assert/strict'
import { interactionIcon } from '../client/strikepad.js'
import { Game } from '../server/game.js'
import { clear, nearby, objects, dist } from '../client/world.js'
import { councilOrder, mayors } from '../client/council.js'
import { visitPanel, municipalJournal } from '../client/visits.js'
import { collectTrackedQuests } from '../client/questTracker.js'
import { questPins } from '../client/markers.js'
import { venueX, venues, settlements } from '../client/provinces.js'
import { chapters } from '../client/crown.js'
import { voyageView } from '../server/voyage.js'
import { storyKey, storyBearing } from '../client/tales.js'

function approach(o) {
  for (let i = 0; i < 32; i++) {
    const a = (o.a || 0) + (i * Math.PI) / 16
    const q = { x: o.x + (o.r + 1.1) * Math.sin(a), z: o.z + (o.r + 1.1) * Math.cos(a) }
    if (clear(q, nearby(q))) return q
  }
  assert.fail('Kein Zugang zu ' + o.title)
}
function setup() {
  const g = new Game({ spawns: [] })
  g.events.data.enabled = false
  g.create('one', 'Mara')
  const messages = []
  const s = g.login('one', (m) => messages.push(m))
  const p = s.p
  function op(op, data = {}, actor = s) {
    g.now += 300
    g.handle(actor, { op, ...data })
  }
  function visit(o) {
    Object.assign(p, approach(o))
    op('act', { key: 0, id: o.id })
  }
  return { g, p, s, messages, op, visit }
}
test('A moving Kuno never replaces Alrik’s dialogue and study buttons while a click is pending', () => {
  const { g, p } = setup()
  p.crown = { stage: chapters.length, ending: 1 }
  p.voyage = { origin: 'bund', id: 'tor', index: 0, turn: 5, choices: {}, log: [], kills: 0 }
  const before = voyageView(g, p)
  assert.match(before.task, /Kuno/)
  g.quests.people.find((n) => n.id === 'kuno').x += 4
  const after = voyageView(g, p)
  assert.notDeepEqual(before.point, after.point)
  for (const page of ['quests', 'chronicle', 'venue', 'voyage'])
    assert.deepEqual(storyKey(before, page), storyKey(after, page))
  assert.notEqual(storyBearing({ me: p, voyage: before }), storyBearing({ me: p, voyage: after }))
  assert.notEqual(storyKey(before, 'quests'), storyKey({ ...before, task: 'Ein neues Ziel' }, 'quests'))
  assert.notDeepEqual(storyKey(after, 'voyage'), storyKey({ ...after, ready: true }, 'voyage'))
})
test('All seven council halls have accessible, distinct circuits with server-checked local deliveries and rewards', async () => {
  const { g, p, s, messages, op, visit } = setup()
  g.handleOnboarding(s, { action: 'dismiss' })
  assert.equal(mayors.length, settlements.length)
  assert.equal(new Set(mayors.flatMap((m) => m.tasks.map((t) => t.title))).size, 14)
  const button = (t, op, item, disabled) => (disabled ? '' : op + ' ' + item)
  for (const mayor of mayors) {
    const hall = mayor.hall
    assert.equal(hall.type, 'hall')
    assert.equal(interactionIcon({ me: p }, hall), 'home')
    assert.ok(venues.includes(hall))
    for (const [index, task] of mayor.tasks.entries()) {
      const key = hall.id + '/' + index
      const start = { item: 'start/' + key },
        finish = { item: 'finish/' + key }
      const { gold } = p.bag
      const karma = p.karma
      op('council', start)
      assert.ok(!councilOrder(p, mayor).active)
      visit(hall)
      assert.equal(p.room?.x, venueX(hall))
      assert.equal(p.room?.station, mayor.station)
      assert.equal(p.room.venue, mayor.venue)
      const panel = () => visitPanel(g.snapshot(s), 'venue', hall.id, button, null, () => '')
      assert.ok(panel().includes(mayor.name))
      assert.ok(panel().includes('council ' + start.item))
      await g.dialogue.handle(s, { npc: mayor.id, action: 'open' })
      assert.ok(messages.at(-1).opened)
      await g.dialogue.handle(s, { npc: mayors[(mayor.station + 1) % 7].id, action: 'open' })
      assert.ok(messages.at(-1).error)
      op('council', { item: 'start/wrong/' + index })
      assert.ok(!councilOrder(p, mayor).active)
      op('council', start)
      op('council', finish)
      assert.equal(p.bag.gold, gold)
      assert.ok(municipalJournal(p).includes(task.title))
      op('exit')
      assert.ok(!p.room)
      assert.ok(clear(p, nearby(p)))
      assert.ok(dist(p, hall) < hall.r + 2.4)
      for (const [step, stop] of task.stops.entries()) {
        const snap = g.snapshot(s)
        assert.ok(questPins(snap).some((o) => o.x === stop.x && o.z === stop.z))
        assert.ok(collectTrackedQuests(snap, 10).items.some((o) => o.title === task.title && !o.ready))
        Object.assign(p, approach(stop))
        g.tick(0.05, g.now + 100)
        assert.equal(councilOrder(p, mayor).step, step + 1, stop.title)
      }
      visit(hall)
      if (task.item) {
        p.bag[task.item] = task.count - 1
        op('council', finish)
        assert.equal(p.bag.gold, gold)
        p.bag[task.item] = task.count + 1
      }
      assert.ok(panel().includes('council ' + finish.item))
      op('council', finish)
      op('council', finish)
      assert.equal(p.bag.gold, gold + task.gold)
      assert.equal(p.karma, karma + 3)
      if (task.item) assert.equal(p.bag[task.item], 1)
      op('exit')
    }
    assert.equal(councilOrder(p, mayor), undefined)
  }
  assert.equal(municipalJournal(p), '')
})
test('A saved council order resumes after a restart without shifting existing shops', () => {
  const { g, p, s, op, visit } = setup()
  g.handleOnboarding(s, { action: 'dismiss' })
  const n = mayors[0]
  assert.equal(venues.indexOf(n.hall), 62)
  visit(n.hall)
  op('council', { item: 'start/' + n.venue + '/0' })
  op('exit')
  Object.assign(p, approach(n.tasks[0].stops[0]))
  g.tick(0.05, g.now + 100)
  g.leave(s)
  const restored = new Game(JSON.parse(JSON.stringify(g.db)))
  const login = restored.login('one', () => {})
  assert.equal(councilOrder(login.p, n).step, 1)
  assert.equal(councilOrder(login.p, n).point.kind, 'post')
})
test('Park seats are exclusive and visible, release on a second use, movement and disconnect, and never save a player inside a solid bench', () => {
  const { g, p, s, op, visit } = setup()
  const q = g.create('two', 'Ada')
  const b = g.login('two', () => {})
  const seats = objects.filter((o) => o.type === 'seat')
  assert.equal(seats.length, 2)
  for (const o of seats) {
    Object.assign(q, approach(o))
    const use = { key: 0, id: o.id }
    visit(o)
    const own = g.snapshot(s)
    assert.equal(own.innSeat, o.id)
    assert.equal(interactionIcon(own, o), 'home')
    assert.equal(dist(own.me, o), 0)
    assert.ok(clear(p, nearby(p)))
    const remote = g.snapshot(b).entities.find((e) => e.id === p.id)
    assert.equal(remote.innSeat, o.id)
    assert.equal(remote.a, o.a)
    assert.equal(dist(remote, o), 0)
    op('act', use, b)
    assert.ok(!g.snapshot(b).innSeat)
    op('act', use)
    assert.ok(!g.snapshot(s).innSeat)
    op('act', use, b)
    assert.equal(g.snapshot(b).innSeat, o.id)
    op('move', { dx: 1, dz: 0 }, b)
    assert.ok(!g.snapshot(b).innSeat)
  }
  visit(seats[1])
  g.leave(s)
  op('act', { key: 0, id: seats[1].id }, b)
  assert.equal(g.snapshot(b).innSeat, seats[1].id)
  const again = g.login('one', () => {})
  assert.ok(!g.snapshot(again).innSeat)
  assert.ok(clear(again.p, nearby(again.p)))
})
