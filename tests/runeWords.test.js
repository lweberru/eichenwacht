import test from 'node:test'
import assert from 'node:assert/strict'
import { Game } from '../server/game.js'
import { words, runeKinds, stoneId, tharionLessons, wordClue } from '../client/runeLore.js'
import { runeWords } from '../client/runeWords.js'
import { activeStone, gear, prepare } from '../client/gear.js'
import { socketKey } from '../client/runeSockets.js'
import { workshop } from '../client/runeWorkshop.js'
import { t } from '../client/i18n.js'
import { maxima } from '../client/progression.js'
import { endTest, testProfile } from '../server/testProfile.js'
import { syncWords, wordTick, wordSprint, spreadEmbers } from '../server/runeWords.js'
import { combatEffects } from '../client/martialRack.js'

function setup(db = { spawns: [] }) {
  const g = new Game(db, { martial: true, runecraft: true })
  const p = g.db.players.test || g.create('test', 'Lara')
  const s = g.login('test', () => {})
  for (const k of ['blade', 'archery', 'armoring', 'resist', 'magic', 'tactics']) p.skills[k] = 100
  Object.assign(p, { x: 0, z: -28, hp: 100, sp: 10, mp: 5 })
  const m = { x: 0, z: -29, type: 'golem', id: 'm', hp: 1000, max: 1000 }
  g.mobs = [m]
  g.attackRoll = () => 1
  g.statusRoll = () => 1
  const send = (msg) => {
    g.now += 500
    g.handle(s, msg)
  }
  const forge = (action, word, tier = 4) =>
    send({ op: 'forge', action, word, tier, revision: p.forgeRevision || 0 })
  const hit = (meta = {}, target = m, d = 50) =>
    g.hit(p, target, d, false, false, false, 'blade', activeStone(p, 0)?.id, meta)
  return { g, p, s, m, hit, send, forge }
}
function set(p, id, tier = 4) {
  const word = words.find((w) => w.id === id)
  for (const kind of word.kinds) {
    const slot = runeKinds[kind].slot
    const item = socketKey(['sword4', 'armor4', 'bracers4', 'boots4', 'amulet4'][slot], stoneId(kind, tier))
    p.bag[item] = 1
    assert.ok(prepare(p, gear[item], true))
  }
  return syncWords(p)
}
test('All twelve recipes use the weakest worn stone, remember discoveries and distinguish pack from equipment', () => {
  const { p } = setup()
  for (const word of words) {
    p.equipment = {}
    set(p, word.id, 1)
    assert.equal(runeWords(p).active, undefined)
    set(p, word.id, 2)
    assert.equal(runeWords(p).active.id, word.id)
    const { place } = gear[Object.values(p.equipment)[0]]
    const weakest = p.equipment[place]
    set(p, word.id, 4)
    p.equipment[place] = weakest
    assert.equal(runeWords(p).power, word.values[0])
    delete p.equipment[place]
    assert.equal(syncWords(p), undefined)
  }
  assert.deepEqual(
    p.knownWords,
    words.map((w) => w.id),
  )
})
test('Choice between two words is server validated, one active, preference returns on reload and weapon change', () => {
  const { p, g, forge, send } = setup()
  set(p, 'moon', 2)
  set(p, 'hope', 4)
  assert.equal(runeWords(p).active.id, 'hope')
  forge('word', 'night')
  assert.equal(p.preferredWord, undefined)
  p.lastHit = g.now
  forge('word', 'moon')
  assert.equal(p.preferredWord, undefined)
  g.now += 13000
  forge('word', 'moon')
  assert.equal(p.wordState.id, 'moon')
  const re = setup(structuredClone(g.db))
  assert.deepEqual(re.p.knownWords, ['moon', 'hope'])
  assert.equal(runeWords(re.p).active.id, 'moon')
  p.bag.bow = 1
  send({ op: 'equip', item: 'bow', activate: true })
  assert.equal(p.wordState.id, 'hope')
  send({ op: 'weapon', item: 'blade' })
  assert.equal(p.wordState.id, 'moon')
})
test('Admin trials are isolated, validate tier and work from the book, no permanent unlocks', () => {
  const { g, p, forge, send } = setup()
  const w = workshop()
  forge('tryWord', 'winter')
  assert.equal(p.runeTrial, undefined)
  testProfile(g, p, 100)
  forge('tryWord', 'winter', 5)
  forge('tryWord', 'constructor')
  assert.deepEqual(p.runeTrial, {})
  w.click('book', 'winter', p, send)
  assert.match(w.render(p), /Fehlt/)
  w.click('bookTier', '3', p, send)
  w.click('tryWord', 'winter', p, send)
  assert.match(w.render(p), /Winterjäger · Episch/)
  for (const word of words) {
    forge('tryWord', word.id)
    assert.equal(runeWords(p).active.id, word.id)
    assert.equal(Object.keys(p.runeTrial).length, 3)
  }
  assert.equal(p.knownWords, undefined)
  endTest(g, p)
  assert.equal(p.wordState, undefined)
  assert.equal(p.preferredWord, undefined)
  assert.equal(p.trialWord, undefined)
})
test('Winter hunter & Nightwalker require the right primary hit and respect cooldowns', () => {
  const { p, g, m, hit } = setup()
  set(p, 'winter')
  m.slow = g.now + 5000
  hit()
  assert.equal(p.sp, 10)
  hit({ crit: true })
  hit({ crit: true })
  assert.equal(p.sp, 17)
  set(p, 'night')
  hit()
  hit({ hidden: true })
  hit({ hidden: true })
  assert.equal(p.sp, 28)
})
test('Blood moon counts only actual direct loss at low health. Rockbreaker is single use on the same monster', () => {
  const { p, g, m, hit } = setup()
  set(p, 'moon')
  p.hp = 10
  hit()
  assert.equal(p.hp, 14.5)
  set(p, 'rock')
  hit({ crit: true })
  const before = m.hp
  hit({}, { ...m, id: 'other' })
  hit()
  assert.equal(before - m.hp, 60)
  hit()
  assert.equal(before - m.hp, 110)
  hit({ crit: true })
  g.now += 6100
  const prev = m.hp
  hit()
  assert.equal(prev - m.hp, 50)
})
test('Stormbringer counts one manoeuvre per attack even with several victims and no normal or periodic hits', () => {
  const { p, g, m, hit, send } = setup()
  set(p, 'tempest')
  p.sp = 100
  hit()
  g.hit(p, m, 5, false, false, true)
  assert.equal(p.wordState.count, undefined)
  g.attackRoll = () => 0
  g.mobs.push({ ...m, x: 0.6, id: 'n' })
  send({ op: 'act', key: 1, id: m.id, special: 2 })
  assert.equal(p.wordState.count, 1)
  g.attackRoll = () => 1
  for (let i = 0; i < 3; i++) hit({ technique: true })
  const before = m.hp
  hit({ technique: true })
  assert.equal(before - m.hp, 70)
  assert.equal(p.wordState.count, 0)
})
test('Embers spread once to an eligible nearby target and cannot make a chain', () => {
  const { p, g, m } = setup()
  set(p, 'ashes')
  const q = { ...m, x: 1, id: 'other' },
    r = { ...q, x: 2, id: 'last' }
  const spared = { ...q, type: 'wolf', id: 'spared', x: 0.5, tameGrace: new WeakMap([[p, g.now + 12000]]) }
  g.mobs.push(spared, q, r)
  m.burn = { until: g.now + 1000, by: p.id }
  m.hp = 10
  g.hit(p, m, 10, true, false, true)
  assert.equal(spared.burn, undefined)
  assert.equal(q.burn.dmg, 7)
  assert.ok(q.burn.spread)
  g.now += 4000
  spreadEmbers(g, p, q)
  assert.equal(r.burn, undefined)
})
test('Light of hope needs allied healing below threshold and shield absorbs once. Oak affects only its caster', () => {
  const { g, p, m } = setup()
  set(p, 'hope')
  const q = g.create('other', 'Hanna')
  Object.assign(q, { x: p.x, z: p.z, hp: 5 })
  g.support(p, q, 10, true)
  assert.equal(q.hopeHP, undefined)
  p.team = q.team = 't'
  g.support(p, q, 10, true)
  assert.equal(q.hopeHP, Math.ceil(maxima(q).hp * 0.11))
  g.receive(q, 4, m, [])
  assert.equal(q.hp, 5)
  assert.ok(combatEffects({ me: q, now: g.now }).some((e) => e.id === 'hope'))
  p.equipment = {}
  set(p, 'oak')
  g.support(p, q, 1)
  assert.equal(p.oakUntil, g.now + 5000)
  assert.equal(q.oakUntil, undefined)
  const base = g.damage(p, 100)
  assert.equal(g.hurt(p, 100, m), Math.round(base * 0.92))
})
test('Unyielding frees slow and roots, keeps stuns. Dawn watch needs mitigated magic, Path needs four metres', () => {
  const { g, p, m } = setup()
  set(p, 'unyielding')
  p.hp = 10
  p.slow = p.rootUntil = p.stunnedUntil = g.now + 1000
  wordTick(g, p)
  assert.equal(p.slow, undefined)
  assert.equal(p.rootUntil, undefined)
  assert.ok(p.stunnedUntil > g.now)
  p.slow = g.now + 1000
  wordTick(g, p)
  assert.ok(p.slow > g.now)
  p.hp = 150
  set(p, 'dawn')
  g.hurt(p, 20, m, true)
  g.hurt(p, 20, m, true)
  assert.equal(p.mp, 9)
  set(p, 'path')
  wordSprint(g, p, 3)
  assert.equal(p.pathUntil, undefined)
  wordSprint(g, p, 1)
  const d = g.damage(p, 50)
  assert.equal(g.hurt(p, 50, m), Math.round(d * 0.89))
  assert.equal(g.hurt(p, 50, m, false, 0, true), d)
  delete p.equipment.boots
  syncWords(p)
  assert.equal(p.pathUntil, undefined)
})
test('Last bastion heals for five ticks only after a real Guardian shield expires', () => {
  const { g, p, m } = setup()
  set(p, 'bastion')
  p.hp = 21
  g.receive(p, 1, m, [])
  assert.ok(p.guardianUntil > g.now)
  wordTick(g, p)
  assert.equal(p.bastionUntil, undefined)
  g.now += 9000
  wordTick(g, p)
  assert.ok(p.bastionUntil > g.now)
  g.now += 6000
  wordTick(g, p)
  assert.ok(Math.abs(p.hp - 20 - maxima(p).hp * 0.07) < 1e-8)
})
test('Tharion offers five optional narrated pages and a safe route into the book or practice, with translated clues', () => {
  const { p } = setup()
  Object.assign(p, { x: -144, z: 207 })
  const w = workshop()
  const before = structuredClone(p)
  assert.match(w.render(p), /Tharion, erklär/)
  for (const [i, lesson] of tharionLessons.entries()) {
    w.click('intro', String(i), p)
    const html = w.render(p, false, (id, line) => {
      assert.equal(id, 'tharion')
      assert.equal(line, lesson.de)
      return 'speech'
    })
    assert.ok(html.includes('speech') && html.includes(lesson.title))
    assert.equal(t(lesson.de, 'en'), lesson.en)
  }
  w.click('book', 'winter', p)
  assert.match(w.render(p), /Winterjäger/)
  w.click('forgeHome', '', p)
  w.click('intro', '3', p)
  p.x += 10
  assert.doesNotMatch(w.render(p), /word-glyphs/)
  p.x -= 10
  assert.deepEqual(p, before)
  assert.equal(t(wordClue('scroll_ice').de, 'en'), wordClue('scroll_ice').en)
})
