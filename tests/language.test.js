import test from 'node:test'
import assert from 'node:assert/strict'
import { EventEmitter } from 'node:events'
import { randomBytes } from 'node:crypto'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import nacl from '../server/vendor/nacl.cjs'
import { Game } from '../server/game.js'
import { accounts } from '../server/accounts.js'
const enc = (bytes) => Buffer.from(bytes).toString('base64')
const dec = (str) => new Uint8Array(Buffer.from(str, 'base64'))

function makeClient(attach, ip = '198.51.100.1') {
  const sock = Object.assign(new EventEmitter(), { readyState: 1 })
  const inbox = []
  let challenge = null
  const handle = attach(
    sock,
    (msg) => {
      if (msg.challenge) challenge = dec(msg.challenge)
      inbox.push(msg)
      return true
    },
    ip
  )
  const sendSecret = async (payload) => {
    const start = inbox.length
    const pair = nacl.box.keyPair()
    const nonce = nacl.randomBytes(nacl.box.nonceLength)
    const box = nacl.box(Buffer.from(JSON.stringify(payload)), nonce, challenge, pair.secretKey)
    await handle({ op: 'secret', box: enc(box), nonce: enc(nonce), pub: enc(pair.publicKey) })
    return inbox.slice(start)
  }
  const send = (msg) => {
    const start = inbox.length
    handle(msg)
    return inbox.slice(start)
  }
  return { sock, inbox, send, sendSecret }
}
import { readFileSync } from 'node:fs'
import { setLanguage, language } from '../client/i18n.js'
import { localPacket, preferences, prepareQuests, requestLanguage, t } from '../server/language.js'
import { chapters } from '../client/crown.js'
import { book } from '../server/secondBook.js'
import { lore } from '../server/lore.js'
import { contents } from '../client/loadout.js'
import { lookupHandbook } from '../server/handbookKnowledge.js'
import { ONBOARDING_STEPS } from '../client/onboarding.js'
import { storyteller } from '../server/story.js'
import { patrons } from '../client/quests.js'

test('First visit uses supported browser preferences, cookie and explicit link in order', () => {
  const req = { url: '/spielen', headers: { 'accept-language': 'fr, de-AT;q=0.1, en-US;q=0.9' } }
  assert.equal(requestLanguage(req), 'en')
  req.headers.cookie = 'ew_lang=de; other=x'
  assert.equal(requestLanguage(req), 'de')
  req.url = '/spielen?lang=en'
  assert.equal(requestLanguage(req), 'en')
  req.url = '/spielen?lang=fr'
  assert.equal(requestLanguage(req), 'de')
  assert.equal(requestLanguage({ headers: { 'accept-language': 'en-US;q=0' } }), 'de')
  assert.deepEqual(preferences({}, 'en'), { lang: 'en', translateChat: true })
})

test('Account language and chat opt-out survive a new device and a roster change', async (ctx) => {
  const dir = mkdtempSync(join(tmpdir(), 'ew-lang-'))
  ctx.after(() => rmSync(dir, { recursive: true, force: true }))
  const game = new Game()
  const attach = accounts({
    game,
    file: join(dir, 'world.json'),
    save() {},
    release: { build: 'a'.repeat(64) },
    handoff: { revoke() {} },
  })
  const client = makeClient(attach)
  const credentials = { name: 'TestSprache', password: randomBytes(18).toString('hex') }
  const reply = await client.sendSecret({ op: 'register', ...credentials, lang: 'en' })
  assert.equal(reply.find((m) => m.roster).preferences.lang, 'en')
  const roster = client.send({ op: 'create', name: 'Winter Rose' }).find((m) => m.roster)
  client.send({ op: 'select', id: roster.chars[0].id })
  const s = game.online.get(roster.chars[0].id)
  assert.equal(s.lang, 'en')
  client.send({ op: 'preferences', lang: 'de', translateChat: false })
  client.send({ op: 'preferences', lang: 'xml', translateChat: 1 })
  assert.equal(s.lang, 'de')
  assert.equal(s.translateChat, false)
  const device = makeClient(attach)
  const second = await device.sendSecret({ op: 'login', ...credentials, lang: 'en' })
  assert.deepEqual(second.find((m) => m.roster).preferences, { lang: 'de', translateChat: false })
  assert.equal(device.send({ op: 'roster' }).find((m) => m.roster).preferences.lang, 'de')
  assert.equal(device.send({ op: 'preferences', lang: 'en' })[0].preferences.lang, 'en')
})

test('Local English covers both stories, the tutorial, NPC greetings and labels without publishing the manuscript', () => {
  const publicCatalog = readFileSync(new URL('../client/english.js', import.meta.url), 'utf8')
  for (const chapter of Object.values(book))
    for (const line of chapter.lines) {
      assert.notEqual(t(line, 'en'), line, line)
      if (line.length > 65) assert.equal(publicCatalog.includes(line.slice(3, -3)), false)
    }
  for (const entry of [...chapters, ...ONBOARDING_STEPS, ...Object.values(lore)]) {
    for (const text of [entry.line, entry.goal, entry.greeting, entry.hint, entry.question].filter((v) => typeof v === 'string')) {
      assert.notEqual(t(text, 'en'), text, text)
      assert.equal(t(text, 'de'), text)
    }
  }
  for (const town of [
    'Lichtfurt',
    'Dornhafen',
    'Frostwacht',
    'Goldhain',
    'Falkenfels',
    'Hochquell',
    'Weidenbrück',
  ]) {
    assert.equal(t(town, 'en'), town)
  }
  assert.equal(t('Mit Alrik reden', 'en'), 'Talk to Alrik')
  assert.equal(t('O · 42 m', 'en'), 'E · 42 m')
  assert.equal(t('25,0', 'en'), '25.0')
  assert.equal(t('Gold · 3 × Sternkraut', 'en'), 'Gold · 3 × Starwort')
  assert.ok(lookupHandbook('How do I cast spells?')?.length)
  const original = {
    folio: { heading: book.gast.title, lines: [{ id: 'mira', text: book.gast.lines[0] }], turn: 2 },
  }
  const packet = localPacket(original, 'en')
  assert.equal(packet.folio.lines[0].id, 'mira')
  assert.notEqual(packet.folio.lines[0].text, original.folio.lines[0].text)
  assert.equal(localPacket(original, 'de'), original)
})

test('Inventory search accepts translated names without changing stored IDs', () => {
  const p = { bag: { herb: 3, ore: 2 }, equipment: {} }
  try {
    setLanguage('en')
    assert.deepEqual(contents(p, 0, { search: 'Starwort' }), ['herb'])
    assert.deepEqual(contents(p, 0, { search: 'Eisenerz' }), ['ore'])
    setLanguage('unsupported')
    assert.equal(language(), 'en')
  } finally {
    setLanguage('de')
  }
})

test('New English model quests preserve game IDs, old orders translate only when needed', async () => {
  let messages
  const story = storyteller(
    { OPENAI_API_KEY: 'fake', OPENAI_MODEL: 'test', OPENAI_BASE_URL: 'https://test.invalid' },
    async (_, options) => {
      messages = JSON.parse(options.body).messages
      return {
        ok: true,
        json: async () => ({
          choices: [
            {
              message: {
                content: JSON.stringify({
                  title: 'Timber for winter',
                  speech: 'I need some wood for the mill.',
                  item: 'wood',
                  visit: false,
                }),
              },
            },
          ],
        }),
      }
    }
  )
  const offer = await story(patrons[0], ['wood'], 'sun', 'en')
  assert.match(messages[0].content, /English/)
  assert.equal(offer.item, 'wood')
  const q = { id: 'locked-id', ai: true, item: 'wood', done: 2, title: 'Holz', speech: 'Ich brauche Holz.' }
  const session = { p: { quests: [q] }, lang: 'en' }
  let calls = 0
  const game = {
    translateQuest: async (text, from, to) => {
      calls++
      assert.deepEqual([from, to], ['de', 'en'])
      return text === q.title ? 'Wood' : 'I need wood.'
    },
  }
  await prepareQuests(game, session)
  await prepareQuests(game, session)
  assert.equal(calls, 2)
  const m = localPacket({ me: session.p }, 'en')
  assert.equal(m.me.quests[0].speech, 'I need wood.')
  assert.equal(localPacket({ quest: q }, 'de').quest.speech, 'Ich brauche Holz.')
  assert.equal(q.speech, 'Ich brauche Holz.')
  assert.equal(m.me.quests[0].done, 2)
  assert.equal(m.me.quests[0].id, q.id)
  assert.equal(m.me.quests[0].translated, undefined)
})

test('NPCs answer in the active language, with the original memory and permissions', async () => {
  let prompt
  const game = new Game(undefined, {}, null, async (messages) => {
    prompt = messages
    return 'I am waiting for the miller.'
  })
  const p = game.create('one', 'Soraya')
  const messages = []
  const s = game.login('one', (m) => messages.push(m))
  s.lang = 'en'
  const mira = game.quests.people.find((n) => n.id === 'mira')
  p.x = mira.x
  p.z = mira.z
  game.handle(s, { op: 'dialogue', action: 'say', text: 'Who are you waiting for?', npc: 'mira' })
  await new Promise((resolve) => setImmediate(resolve))
  assert.match(prompt[0].content, /natural English/)
  assert.equal(messages.at(-1).turns.at(-1).answer, 'I am waiting for the miller.')
})
