import test from 'node:test'
import assert from 'node:assert/strict'
import { Game } from '../server/game.js'
import { storyteller } from '../server/story.js'
import { patrons, supplies, readyForReward } from '../client/quests.js'
import { objects, recipes, names, price, clear, nearby, dist, safe } from '../client/world.js'
import { pier, fishing } from '../client/land.js'

const secret = 'test-secret'
const settings = {
  OPENAI_API_KEY: secret,
  OPENAI_MODEL: 'test-model',
  OPENAI_BASE_URL: 'https://test.invalid/v1/',
}
const proposal = {
  item: 'bread',
  title: 'Die lange Nacht',
  speech: 'Die Wache hat Hunger.',
  visit: true,
}
const response = (data) => ({
  ok: true,
  json: async () => ({ choices: [{ message: { content: JSON.stringify(data) } }] }),
})
function fixture(generate, db) {
  const g = new Game(db, {}, generate)
  const p = g.db.players.one || g.create('one', 'Kornelius')
  const messages = []
  const s = g.login('one', (m) => messages.push(m))
  g.handleOnboarding(s, { action: 'dismiss' })
  const send = (m) => {
    g.now += 1000
    g.handle(s, m)
  }
  const talk = (id = 'mira') => send({ op: 'act', key: 0, id })
  const order = (action, q, npc = q.npc) =>
    send({ op: 'quest', action, id: q.id, npc, reward: { gold: 999999 } })
  return { g, p, s, messages, send, talk, order }
}
const settle = () => new Promise((resolve) => setImmediate(resolve))

test('The sixteen walking routes stay clear and in town, each tour has an accessible landmark', () => {
  const { g, p } = fixture()
  p.x = 50
  assert.equal(new Set(patrons.map((n) => n.city)).size, 10)
  for (const n of patrons) {
    assert.ok(n.site)
    assert.ok(
      Array.from({ length: 16 }, (_, i) => ({
        x: n.site.x + 4 * Math.cos(i),
        z: n.site.z + 4 * Math.sin(i),
      })).some((o) => clear(o, nearby(o))),
    )
    for (const k of n.items) {
      assert.ok(supplies[k] && price[k] && names[k])
      assert.ok(['wood', 'ore', 'fish', 'herb'].includes(k) || recipes[k])
    }
  }
  for (let i = 0; i < 300; i++) {
    g.quests.tick(0.05)
    for (const [j, n] of g.quests.people.entries()) {
      assert.ok(clear(n, nearby(n)) && safe(n))
      assert.ok(dist(n, patrons[j]) <= 1.26)
    }
  }
  const who = g.quests.people[0]
  assert.notEqual(who.z, 0)
  p.x = 0
  const stop = who.z
  g.quests.tick(0.1)
  assert.equal(who.z, stop)
})

test('AI is scoped, private, cannot mint items, and offers survive repeated conversations', async () => {
  let calls = 0,
    body,
    url,
    auth
  const generate = storyteller(settings, async (u, opts) => {
    calls++
    body = opts.body
    url = u
    auth = opts.headers.Authorization
    return response({ ...proposal, count: -12, reward: { ruby: 1000 } })
  })
  const { g, s, p, talk, messages, order } = fixture(generate)
  talk()
  talk()
  await settle()
  talk()
  assert.equal(calls, 1)
  assert.equal(url, settings.OPENAI_BASE_URL + 'chat/completions')
  assert.equal(auth, 'Bearer ' + secret)
  assert.equal(JSON.parse(body).model, settings.OPENAI_MODEL)
  assert.ok(body.includes('Mira') && body.includes('Westmühle') && body.includes('Sternkraut'))
  assert.ok(!body.includes(p.name) && !body.includes(secret))
  const q = messages.at(-1).quest
  assert.equal(q.ai, true)
  assert.equal(q.count, 1)
  assert.deepEqual(q.reward, { gold: price.bread + 20, rune: 1 })
  order('accept', q)
  assert.deepEqual(messages.at(-1), { conversation: q.npc, accepted: true, update: true })
  order('accept', q)
  assert.equal(p.quests.length, 1)
  g.create('two', 'Boreas')
  const other = g.login('two', () => {})
  assert.ok(!JSON.stringify(g.snapshot(other)).includes(q.title))
  assert.ok(!JSON.stringify([g.db, g.snapshot(s), messages]).includes(secret))
})

test('Only fresh, server-confirmed work and a real visit count, then the original NPC pays once after restart', async () => {
  const { g, p, send, talk, order, messages } = fixture(async () => proposal)
  talk()
  await settle()
  const q = messages.at(-1).quest
  p.z = 25
  order('accept', q)
  assert.ok(!p.quests)
  p.z = 0
  order('accept', q)
  send({ op: 'quest', action: 'progress', done: 1, visited: true, id: q.id, npc: q.npc })
  assert.equal(q.done, 0)
  assert.ok(p.bag.bread >= q.count)
  order('turnIn', q)
  assert.equal(p.bag.gold, 10)
  p.bag.fish = 1
  p.fire = { x: p.x, z: p.z, until: g.now + 9000 }
  send({ op: 'craft', item: 'bread' })
  assert.equal(q.done, 1)
  assert.equal(q.visited, false)
  order('turnIn', q)
  assert.equal(p.bag.gold, 10)
  const site = patrons[0].site
  p.x = site.x + 4
  p.z = site.z
  g.tick(0.05, g.now + 50)
  assert.ok(readyForReward(q, p.bag))
  const again = fixture(null, structuredClone(g.db))
  const a = again.p
  again.order('turnIn', q)
  assert.equal(a.bag.gold, 10)
  a.x = 0
  a.z = 0
  again.order('turnIn', q, 'nele')
  assert.equal(a.bag.gold, 10)
  a.bag.bread = 0
  again.order('turnIn', q)
  assert.equal(a.bag.gold, 10)
  a.bag.bread = 1
  again.order('turnIn', q)
  again.order('turnIn', q)
  assert.equal(a.bag.gold, 10 + q.reward.gold)
  assert.equal(a.bag.bread, undefined)
  assert.equal(a.bag.rune, 1)
  assert.equal(a.ordersDone, 1)
  const gratitude = again.messages.filter((m) => m.thanks)
  assert.equal(gratitude.length, 1)
  assert.equal(gratitude[0].conversation, q.npc)
  assert.deepEqual(a.quests, [])
  again.talk()
  assert.notEqual(again.messages.at(-1).quest.item, q.item)
})

test('All seven products are obtainable by actual harvesting or crafting', async () => {
  for (const item of Object.keys(supplies)) {
    const n = patrons.find((n) => n.items.includes(item))
    const { g, p, send, talk, messages, order } = fixture(async () => ({
      ...proposal,
      item,
      visit: false,
    }))
    g.gatherRoll = () => 0
    p.x = n.x
    p.z = n.z
    talk(n.id)
    await settle()
    const q = messages.at(-1).quest
    order('accept', q)
    const type = { wood: 'tree', ore: 'rock', herb: 'herb' }[item]
    if (type) {
      const o = objects.find((o) => o.type === type)
      p.x = o.x + 1
      p.z = o.z
      for (let i = 0; i < (type === 'herb' ? 2 : 5); i++) send({ op: 'act', key: 0, id: o.id })
    } else if (item === 'fish') {
      p.x = pier.x + pier.halfLength - 0.2
      p.z = pier.z
      assert.ok(fishing(p))
      for (let i = 0; i < 2; i++) {
        send({ op: 'act', key: 6 })
        g.now += 4000
        send({ op: 'act', key: 6 })
      }
    } else {
      Object.assign(p.bag, recipes[item].cost)
      if (item === 'bread') p.fire = { x: p.x, z: p.z, until: g.now + 9000 }
      send({ op: 'craft', item })
    }
    assert.ok(readyForReward(q, p.bag), item)
    p.x = n.x
    p.z = n.z
    order('turnIn', q)
    assert.equal(p.ordersDone, 1, item)
  }
})

test('Unavailable model, invalid proposals, markup, cancellation and logout cannot block a player', async () => {
  assert.equal(storyteller({}), null)
  for (const mock of [
    async () => ({ ok: false }),
    async () => response({ ...proposal, item: 'ruby' }),
    async () => response({ ...proposal, title: '<script>' }),
    async () => {
      throw new Error('timeout')
    },
  ]) {
    const { p, talk, messages, order } = fixture(storyteller(settings, mock))
    talk()
    await settle()
    const q = messages.at(-1).quest
    assert.ok(!q.ai && q.item === 'wood')
    order('accept', q)
    order('cancel', q)
    order('turnIn', q)
    assert.deepEqual(p.quests, [])
    assert.equal(p.bag.gold, 10)
  }
  const { g, s, talk, messages } = fixture(async () => proposal)
  talk()
  g.leave(s)
  await settle()
  assert.ok(!messages.some((m) => m.quest))
})
