import { settlements, ports } from '../client/provinces.js'
import { palace } from '../client/crown.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import { Game } from '../server/game.js'
import { conversationModel } from '../server/dialogue.js'
import { history, lore } from '../server/lore.js'
import { residents, patrons, traders, nearbyAction } from '../client/quests.js'
import { towns, weatherNames, dist, clear, nearby } from '../client/world.js'
import { hero } from '../client/models.js'

const settings = {
  OPENAI_API_KEY: 'test-secret',
  OPENAI_MODEL: 'test-model',
  OPENAI_BASE_URL: 'https://test.invalid/v1/',
}
const settle = () => new Promise((resolve) => setImmediate(resolve))
function fixture(reply, db) {
  const g = new Game(db, { weather: 'wind' }, null, reply)
  const p = g.db.players.one || g.create('one', 'Kornelius')
  const out = []
  const s = g.login('one', (m) => out.push(m))
  function tell(action, text, npc = 'mira') {
    g.handle(s, { op: 'dialogue', action, npc, text })
    return out.at(-1)
  }
  async function say(text, npc) {
    g.now += 2000
    tell('say', text, npc)
    await settle()
    return out.at(-1)
  }
  return { g, p, s, out, tell, say }
}

test('Each town has at least two walking contacts and a reachable merchant with individual memories, voice and costume', async () => {
  const prompts = []
  const { g, p, say, tell } = fixture(async (messages) => {
    prompts.push(messages)
    return 'Guten Tag.'
  })
  assert.equal(residents.length, 33)
  assert.deepEqual(Object.keys(lore).sort(), residents.map((r) => r.id).sort())
  for (const k of ['past', 'bond', 'aim', 'voice', 'everyday', 'question', 'greeting'])
    assert.equal(new Set(residents.map((n) => lore[n.id][k])).size, residents.length)
  for (const t of towns) {
    assert.equal(patrons.filter((n) => n.city === t.name).length, t.name === 'Lichtfurt' ? 3 : 2)
  }
  for (const t of settlements) {
    assert.equal(traders.filter((n) => n.city === t.name).length, 1)
  }
  for (const n of residents) {
    const location = n.market || n
    Object.assign(p, { x: location.x, z: location.z + (n.market ? 3 : 0) })
    if (n.venue) p.room = {kind:'council',venue:n.venue}
    else if (n.court) p.room = palace
    else {
      assert.ok(
        dist(
          p,
          [...settlements,...ports].find((t) => t.name === n.city),
        ) < 15,
      )
      assert.ok(clear(p, nearby(p)), n.name)
    }
    const m = tell('open', undefined, n.id)
    assert.ok(m.opened && m.enabled)
    assert.equal(m.greeting, lore[n.id].greeting)
    assert.deepEqual(m.turns, [])
    const r = await say(m.question, n.id)
    assert.equal(r.turns.length, 1)
    const content = prompts.at(-1)[0].content
    for (const v of [
      n.name,
      n.city,
      n.job,
      history,
      lore[n.id].past,
      lore[n.id].voice,
      lore[n.id].everyday,
      lore[n.id].bond,
      lore[n.id].aim,
    ])
      assert.ok(content.includes(v), n.id)
    const model = hero('npc', n.color, undefined, n.id)
    model.speak(2, 80)
    model.animate(3, 0, 0)
    model.updateMatrixWorld(true)
    model.traverse((o) => {
      assert.ok(o.matrixWorld.elements.every(Number.isFinite))
      if (o.geometry) assert.ok(o.geometry.attributes.position.array.every(Number.isFinite))
    })
  }
  assert.equal(prompts.length, residents.length)
  assert.equal(Object.keys(g.db.dialogues[p.id]).length, residents.length)
})

test('Model receives only this conversation, the current game context and no login, credentials or character name', async () => {
  const requests = []
  const reply = conversationModel(settings, async (url, o) => {
    assert.equal(url, settings.OPENAI_BASE_URL + 'chat/completions')
    assert.equal(o.headers.Authorization, 'Bearer ' + settings.OPENAI_API_KEY)
    assert.equal(o.redirect, 'error')
    const body = JSON.parse(o.body)
    assert.equal(body.model, settings.OPENAI_MODEL)
    requests.push(body.messages)
    return { ok: true, json: async () => ({ choices: [{ message: { content: 'Der Knoten!' } }] }) }
  })
  const { g, p, s, tell, say } = fixture(reply)
  g.handleOnboarding(s, { action: 'dismiss' })
  g.db.accounts = { privateLogin: { password: 'verySecret' } }
  const visible = []
  g.create('two', 'Paula')
  const other = g.login('two', (m) => visible.push(m))
  p.quests = [{ npc: 'mira', item: 'wood', done: 2, count: 4, visit: true }]
  p.journeys = { cargo: { step: 1, route: 1, counts: [1, 0, 0] } }
  g.events.start('orcs')
  assert.ok(tell('open').enabled)
  assert.equal(requests.length, 0)
  const original = structuredClone(p)
  await say('Meine Schwester heißt Jule.')
  g.handle(s, { op: 'dialogue', action: 'say', text: 'noch einmal', npc: 'mira' })
  assert.equal(requests.length, 1)
  await say('Wie heißt meine Schwester?')
  assert.equal(requests.length, 2)
  const [system, greeting, q, a, last] = requests.at(-1)
  assert.equal(system.role, 'system')
  for (const clue of ['Orkbande', weatherNames.wind, 'Die Besatzung retten', 'Westmühle', '2 von 4'])
    assert.ok(system.content.includes(clue), clue)
  assert.equal(greeting.role, 'assistant')
  assert.deepEqual(q, { role: 'user', content: 'Meine Schwester heißt Jule.' })
  assert.deepEqual(a, { role: 'assistant', content: 'Der Knoten!' })
  assert.equal(last.content, 'Wie heißt meine Schwester?')
  for (const v of ['privateLogin', 'verySecret', p.id, p.name, settings.OPENAI_API_KEY])
    assert.ok(!JSON.stringify(requests).includes(v))
  assert.deepEqual(original, p)
  g.handle(other, { op: 'dialogue', action: 'open', npc: 'mira', id: p.id })
  assert.deepEqual(visible.at(-1).turns, [])
  assert.doesNotMatch(JSON.stringify([visible, g.snapshot(other), g.snapshot(s)]), /Jule|Der Knoten!/)
})

test('The latest six pairs survive a restart and can be forgotten for just one character and resident', async () => {
  const reply = async (messages) => 'Antwort auf ' + messages.at(-1).content
  const { g, p, say } = fixture(reply)
  for (let i = 0; i < 8; i++) await say('Frage ' + i)
  const { tell, g: again } = fixture(reply, structuredClone(g.db))
  const turns = tell('open').turns
  assert.equal(turns.length, 6)
  assert.equal(turns[0].text, 'Frage 2')
  assert.equal(turns.at(-1).answer, 'Antwort auf Frage 7')
  again.create('two', 'Elin')
  const other = again.login('two', () => {})
  again.handle(other, { op: 'dialogue', action: 'forget', npc: 'mira', id: p.id })
  assert.equal(tell('open').turns.length, 6)
  assert.ok(tell('forget').forgotten)
  assert.deepEqual(tell('open').turns, [])
  assert.ok(!JSON.stringify(again.db).includes('Frage 7'))
})

test('Distant or invalid input is rejected before the request, unavailable or invalid AI gives no synthetic chat answer', async () => {
  let calls = 0
  const { say, g } = fixture(async () => {
    calls++
    return '<b>Test</b>'
  })
  for (const m of [[null], ['  '], ['a'.repeat(321)], ['Wie geht es dir?', 'nele']])
    assert.ok((await say(...m)).error)
  await say('Hallo', '__proto__')
  assert.equal(calls, 0)
  assert.ok((await say('Hallo')).error)
  assert.equal(calls, 1)
  assert.ok(!g.db.dialogues)
  assert.equal(conversationModel({}), null)
  for (const f of [
    null,
    async () => null,
    async () => {
      throw Error('timeout')
    },
  ]) {
    const world = fixture(f)
    assert.equal(world.tell('open').enabled, !!f)
    assert.ok((await world.say('Hallo')).error)
    assert.ok(!world.g.db.dialogues)
  }
})

test('Parallel, late and abandoned replies cannot cross sessions, restore a deleted memory or arrive at a distance', async () => {
  for (const mode of ['logout', 'forget', 'walk']) {
    let finish,
      calls = 0
    const { g, s, p, tell, out } = fixture(
      () =>
        new Promise((resolve) => {
          finish = resolve
          calls++
        }),
    )
    assert.equal(tell('say', 'Der Name ist Jule.').pending, 'Der Name ist Jule.')
    assert.ok(tell('say', 'Noch einmal').error)
    assert.equal(calls, 1)
    if (mode === 'logout') {
      g.leave(s)
      g.login('one', (m) => out.push(m))
    } else if (mode === 'forget') tell('forget')
    else p.x += 10
    finish('Schön, Jule.')
    await settle()
    assert.ok(!g.db.dialogues)
    assert.doesNotMatch(JSON.stringify(out), /Schön/)
    if (mode === 'walk') assert.match(out.at(-1).error, /Hörweite/)
  }
})

test('The action stays on the resident when a fox wanders closer, unless the fox is explicitly targeted', () => {
  const tilda = { ...patrons.find((n) => n.id === 'tilda'), type: 'npc' }
  const player = { x: tilda.x, z: tilda.z + 1 }
  const fox = { ...player, id: 'fox-1', type: 'fox' }
  assert.equal(nearbyAction([fox, tilda], player, null), tilda)
  assert.equal(nearbyAction([tilda, fox], player, fox.id), fox)
  assert.equal(nearbyAction([fox, traders[0].market], player, null), traders[0].market)
  assert.equal(nearbyAction([], player, null), undefined)
})

test('All residents greet privately on approach, including the actual stalls and the royal court', () => {
  for (const resident of residents) {
    let requests = 0
    const { g, p, s, out } = fixture(() => requests++)
    const others = []
    g.create('guest', 'Gast')
    g.login('guest', (m) => others.push(m))
    if (resident.court) p.room = palace
    if (resident.venue) p.room = {kind:'council',venue:resident.venue}
    const place = g.quests.people.find((n) => n.id === resident.id) || resident
    Object.assign(p, { x: place.x, z: place.z + 0.5 })
    const greet = () => g.dialogue.greet(s)
    greet()
    const first = out.at(-1)
    assert.equal(first.greet, resident.id)
    assert.equal(first.words, lore[resident.id].call)
    assert.ok(!others.some((m) => m.greet))
    g.now += 100000
    greet()
    assert.equal(out.filter((m) => m.greet).length, 1)
    p.z += 14
    greet()
    p.z -= 14
    greet()
    assert.equal(out.filter((m) => m.greet === resident.id).length, 2)
    assert.ok(!g.db.dialogues && !p.quests && requests === 0)
  }
})

test('Greetings respect visibility, combat, active conversations, reward status and independent cooldowns', () => {
  const { g, p, s, out } = fixture()
  g.handleOnboarding(s, { action: 'dismiss' })
  const greet = () => g.dialogue.greet(s)
  const mira = g.quests.people.find((n) => n.id === 'mira')
  Object.assign(p, { x: mira.x, z: mira.z })
  for (const key of ['invisibleUntil', 'hidden', 'watchUntil']) {
    p[key] = g.now + 3000
    greet()
    delete p[key]
  }
  s.pendingTalk = { npc: 'mira' }
  greet()
  delete s.pendingTalk
  assert.ok(!out.some((m) => m.greet))
  p.quests = [{ npc: 'mira', item: 'wood', count: 4, done: 4 }]
  p.bag.wood = 4
  g.tick(0.05, g.now + 900)
  for (let i = 0; i < 5; i++) g.tick(0.05, g.now + 50)
  assert.match(out.find((m) => m.greet)?.words, /Belohnung/)
  const move = (x, z) => {
    Object.assign(p, { x, z })
    greet()
  }
  move(-4.3, 1.3)
  move(40, 40)
  g.now += 10000
  move(mira.x, mira.z)
  assert.equal(out.filter((m) => m.greet).length, 1)
  move(-4.3, 1.3)
  assert.equal(out.at(-1).greet, 'alrik')
})

test('Market traders like Pera can be addressed directly by name or phonetic alias up to 9 m from their stall', async () => {
  const { traders } = await import('../client/quests.js')
  const pera = traders.find((t) => t.id === 'pera')
  const g = new Game({ spawns: [] })
  const out = []
  const p = g.create('tok_pera', 'Lukas')
  const s = g.login('tok_pera', (m) => out.push(m))
  // Stand 7 m in front of Pera's Goldhain stall (previously out of reach when measured to stall center).
  Object.assign(p, { x: pera.x, z: pera.z + 7.0 })
  assert.equal(g.dialogue.hear(s, 'Hallo Pera', () => true), true)
  assert.equal(s.talkNpc, 'pera')
  assert.ok(out.some((m) => m.talkNpc?.id === 'pera'))
  assert.ok(out.some((m) => m.greet === 'pera'))

  // Saying "Zeig mir deine Waren" triggers open_market.
  out.length = 0
  g.dialogue.reply = async () => JSON.stringify({ reply: 'Gern, schau dich um!', action: 'open_market' })
  assert.equal(g.dialogue.hear(s, 'Zeig mir deine Waren', () => true), true)
  await new Promise((r) => setTimeout(r, 15))
  assert.ok(out.some((m) => m.panel === 'market'))

  // Phonetic STT variant ("Hallo Vera") and role ("Hallo Händlerin") also reach Pera.
  g.dialogue.closeVoiceTalk(s, false)
  out.length = 0
  assert.equal(g.dialogue.hear(s, 'Hallo Vera', () => true), true)
  assert.equal(s.talkNpc, 'pera')
  g.dialogue.closeVoiceTalk(s, false)
  assert.equal(g.dialogue.hear(s, 'Hallo Händlerin', () => true), true)
  assert.equal(s.talkNpc, 'pera')
})
