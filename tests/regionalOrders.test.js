import test from 'node:test'
import assert from 'node:assert/strict'
import { Game } from '../server/game.js'
import { homeRegion, regions, localChoices, payouts, shopPrice, day, heroCount } from '../client/reputation.js'
import { markets } from '../client/world.js'
import { venues } from '../client/provinces.js'
import { collectTrackedQuests } from '../client/questTracker.js'
import { questPins } from '../client/markers.js'
import { reputationPanel } from '../client/regionalJournal.js'
import { recoverFame, karmaFor } from '../server/regionalOrders.js'
import { treasure } from '../server/rewards.js'
import { gear } from '../client/gear.js'
import { journeys } from '../client/journeys.js'

function setup(db) {
  const g = new Game(db, { martial: true, runecraft: true })
  const p = g.db.players.one || g.create('one', 'Kornelius')
  const s = g.login('one', () => {})
  g.handleOnboarding(s, { action: 'dismiss' })
  const send = (action, id) => g.handle(s, { op: 'quest', action, id, gold: 999999, tier: 4 })
  return { g, p, s, send }
}
function move(p, { x, z }) {
  Object.assign(p, { x, z })
}
function collect(g, p, q) {
  p.bag[q.item] = q.count
  g.quests.collect(p, q.item, q.count)
}
test('All ten towns support local contracts, independent of NPCs, with server-side ranks and return checks', () => {
  const { g, p, send } = setup()
  assert.equal(regions.length, 10)
  for (const [i, town] of regions.entries()) {
    move(p, town)
    assert.equal(homeRegion(p), town.name)
    const key = i + '/gather/0'
    send('commission', i + '/gather/4')
    send('commission', i + '/scout/0')
    send('commission', i + 1 + '/gather/0')
    assert.ok(!p.quests?.length)
    send('commission', key)
    const q = p.quests[0]
    assert.equal(q.tier, 0)
    p.bag[q.item] = q.count
    send('turnIn', q.id)
    assert.equal(p.quests.length, 1)
    collect(g, p, q)
    move(p, regions[(i + 1) % 10])
    const state = { me: p, entities: [], now: g.now }
    assert.ok(questPins(state).some((pin) => pin.key === 'return' && pin.title === town.name))
    assert.ok(collectTrackedQuests(state).items.some((row) => row.ready && row.title.includes(town.name)))
    assert.match(reputationPanel(state), /Zurück nach/)
    send('turnIn', q.id)
    assert.equal(p.quests.length, 1)
    move(p, town)
    const old = p.bag.gold
    send('turnIn', q.id)
    send('turnIn', q.id)
    assert.equal(p.bag.gold, old + q.reward.gold)
    assert.equal(p.localFame[town.name], 20)
    send('commission', key)
    assert.equal(p.quests.length, 0)
  }
  assert.equal(p.ordersDone, 10)
})
test('Legacy reputation credits only known deliveries, milestones and completed steps once', () => {
  const p = {
    lastOrder: { mira: 'bread', brann: 'ore' },
    ordersDone: 130,
    council: { 0: { index: 1 } },
    innTales: [4, 0],
    journeys: { [journeys[0].id]: { step: 1 } },
  }
  recoverFame(p)
  assert.equal(p.localFame.Lichtfurt, 135)
  assert.equal(p.localFame.Falkenfels, 15)
  assert.equal(Object.keys(p.localFame).length, 2)
  recoverFame(p)
  assert.equal(p.localFame.Lichtfurt, 135)
  assert.equal(shopPrice(p, markets[0], 100), 100)
  p.localFame.Lichtfurt = 300
  assert.equal(shopPrice(p, markets[0], 100), 95)
  assert.equal(shopPrice(p, markets[1], 100), 100)
  assert.equal(
    shopPrice(
      p,
      venues.find((o) => o.kind === 'forge' && o.station === 0),
      42,
    ),
    40,
  )
  assert.equal(
    shopPrice(
      p,
      venues.find((o) => o.harbor === 1),
      100,
    ),
    100,
  )
})
test('Skill, standing, five slots and cooldowns apply to AI and humans, active route survives reload', () => {
  const { g, p, send } = setup()
  move(p, regions[0])
  p.automated = true
  p.skills.wood = 75
  p.localFame.Lichtfurt = 749
  const key = '0/gather/3'
  send('commission', key)
  assert.ok(!p.quests?.length)
  p.localFame.Lichtfurt = 750
  p.quests = Array.from({ length: 5 }, (_, i) => ({ npc: 'x' + i }))
  send('commission', key)
  assert.equal(p.quests.length, 5)
  p.quests = []
  send('commission', key)
  let q = p.quests[0]
  assert.equal(q.route.length, 2)
  collect(g, p, q)
  move(p, q.site)
  g.quests.explore(p)
  assert.equal(q.route.length, 1)
  move(p, regions[0])
  delete p.automated
  const next = setup(structuredClone(g.db))
  q = next.p.quests[0]
  next.send('turnIn', q.id)
  assert.equal(next.p.quests.length, 1)
  for (let i = 0; i < 2; i++) {
    move(next.p, q.site)
    next.g.quests.explore(next.p)
  }
  move(next.p, regions[0])
  next.send('turnIn', q.id)
  assert.equal(next.p.localFame.Lichtfurt, 830)
  assert.ok(next.p.runeDust >= 15 && next.p.runeDust <= 35)
  assert.equal(next.p.orderWait[key], next.g.now + 1800000)
})
test('Heroic reward budget survives relog, fourth pays at master rate and UTC resets without blocking play', () => {
  const { g, p, send } = setup()
  move(p, regions[0])
  p.skills.wood = 90
  p.localFame.Lichtfurt = 1500
  p.heroDay = day(g.now)
  p.heroCount = 3
  send('commission', '0/gather/4')
  const q = p.quests[0]
  assert.equal(q.tier, 4)
  collect(g, p, q)
  for (let i = 0; i < 4; i++) {
    move(p, q.site)
    g.quests.explore(p)
  }
  move(p, regions[0])
  send('turnIn', q.id)
  assert.equal(heroCount(p, g.now), 4)
  assert.equal(heroCount(p, (day(g.now) + 1) * 86400000), 0)
  assert.ok(p.runeDust >= 15 && p.runeDust <= 35)
  assert.ok(p.bag.gold < 1200)
  assert.deepEqual(
    Array.from({ length: 7 }, () => karmaFor(p, 0, g.now)),
    [2, 2, 2, 1, 1, 1, 0],
  )
  assert.equal(karmaFor(p, 0, g.now + 1800000), 2)
})
test('All reward tables are exclusive and never mint relics or boss tokens', () => {
  for (const [i, row] of payouts.entries()) {
    const counts = [0, 0, 0, 0, 0]
    for (let j = 0; j < 10000; j++) {
      const bag = {}
      const found = treasure(bag, row[6], () => (j + 0.5) / 10000)
      if (found) {
        assert.ok(gear[found.id])
        counts[found.tier - 1]++
      }
    }
    assert.deepEqual(counts, row[6])
    assert.equal(counts[4], 0)
    assert.equal(
      counts.reduce((a, b) => a + b),
      [500, 800, 1500, 2500, 4000][i],
    )
  }
})
test('Regional hunt counts only the assigned area and species, cancellation never pays', () => {
  const { g, p, send } = setup()
  move(p, regions[0])
  send('commission', '0/hunt/0')
  const q = p.quests[0],
    h = q.hunt
  g.quests.victory(p, { ...h, x: h.x + 200 })
  assert.equal(h.kills, 0)
  g.quests.victory(p, { ...h })
  assert.equal(h.kills, 1)
  send('cancel', q.id)
  assert.equal(p.quests.length, 0)
  assert.equal(p.bag.gold, 10)
  assert.equal(localChoices(p, 'Lichtfurt').find((o) => o.key === q.key).until, 0)
})
test('Journal separates local standing, equipment chance, dust and return instructions', () => {
  const p = { x: 0, z: 0, localFame: { Lichtfurt: 300 }, skills: { wood: 50 } }
  const html = reputationPanel({ me: p, now: 100, runecraft: true })
  assert.match(html, /Freund des Ortes/)
  assert.match(html, /Ausrüstung 5 %/)
  assert.match(html, /2–5 Runenstaub/)
  assert.match(html, /Alle Orte/)
  assert.doesNotMatch(html, /undefined|NaN|Zurück nach/)
})
