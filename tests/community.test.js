import test from 'node:test'
import assert from 'node:assert/strict'
import { community } from '../server/community.js'

function setup() {
  let now = Date.parse('2026-01-02T07:00Z')
  const a = { id: 'a', name: 'A', chars: ['one'] },
    b = { id: 'b', name: 'B', chars: ['two'] }
  const one = { id: 1, bag: {} },
    two = { id: 2, bag: {}, x: 0, z: 0 }
  const game = { online: new Map(), db: { accounts: { a }, players: { one, two } } }
  const r = community(game, { hasAccount: (id) => id === 'a' }, () => now)
  const code = r.view(a).code
  const join = () => {
    assert.ok(r.register(b, code, 'ip'))
    game.db.accounts.b = b
    r.start(b, two)
  }
  const s = { p: two },
    c = { acc: b, sock: { readyState: 1 }, communitySession: () => s }
  const play = (n, move = true) => {
    game.online.set(two.id, s)
    for (let i = 0; i < n; i++) {
      now += 1000
      c.inputAt = now
      if (move) two.x++
      r.sample([c, c])
    }
  }
  return {
    game,
    a,
    b,
    one,
    two,
    r,
    code,
    join,
    s,
    play,
    day: () => {
      now += 86400000
      play(1)
    },
  }
}
test('Feedback rückwirkend, einmalig und nur an eigene sichere Figuren', () => {
  const { game, a, one, two, r } = setup()
  assert.equal(r.claim(a, two.id), false)
  assert.equal(r.claim(a, 1, 'legend'), false)
  assert.ok(r.claim(a, 1))
  assert.deepEqual(one.bag, { gold: 50, potion: 5, bread: 5 })
  r.rate(a)
  const restored = community(JSON.parse(JSON.stringify(game), (k, v) => (k === 'online' ? new Map() : v)))
  const copy = JSON.parse(JSON.stringify(game.db))
  const again = community({ db: copy, online: new Map() })
  assert.equal(again.claim(copy.accounts.a, 1), false)
  for (const [qualified, title] of [[10, 'ambassador'], [50, 'legend']]) {
    copy.accounts.a.community.qualified = qualified
    assert.ok(again.claim(copy.accounts.a, 1, title))
  }
  assert.ok(again.claim(copy.accounts.a, 1, 'voice'))
  assert.equal(restored.report().feedbackPaid, 1)
})
test('Zeitboni, drei aktive Tage, Titel und Startpaket genau einmal', () => {
  const { a, b, r, join, one, two, s, play, day, game } = setup()
  join()
  r.start(b, two)
  assert.deepEqual(two.bag, { gold: 25, potion: 3, bread: 5 })
  play(100, false)
  s.away = true
  play(200)
  s.away = false
  two.automated = true
  play(200)
  two.automated = false
  game.db.testProfiles = { 2: {} }
  play(200)
  delete game.db.testProfiles
  assert.equal(r.view(b).minutes, 0)
  play(1801)
  assert.equal(r.view(a).pending, 50)
  play(5400)
  assert.equal(r.view(a).qualified, 1)
  assert.ok(r.claim(a, 1, 'guide'))
  play(10800)
  assert.equal(r.view(b).step, 2)
  day()
  play(300)
  day()
  play(299)
  assert.equal(r.view(b).step, 2)
  play(1000)
  assert.equal(r.view(b).step, 3)
  assert.equal(r.claim(b, 2), false)
  game.online.clear()
  assert.ok(r.claim(b, 2))
  assert.ok(r.claim(a, 1))
  assert.equal(two.bag.gold, 325)
  assert.equal(one.bag.gold, 400)
  assert.equal(r.claim(b, 2), false)
  assert.equal(r.report().stage3, 1)
})
test('Ungültige Codes, gemeinsamer Anschluss, getrennte Auswertung und Löschung', () => {
  const { a, b, r, code, game, join } = setup()
  assert.equal(r.register(a, code), false)
  assert.equal(r.register(b, code, 'ip', a), false)
  assert.equal(r.register(b, 'invalid'), false)
  join()
  for (const id of ['c', 'd']) {
    const user = { id, name: 'Private' + id, chars: [] }
    assert.ok(r.register(user, code, 'ip'))
    game.db.accounts[id] = user
  }
  assert.equal(r.report(true).review.length, 1)
  assert.doesNotMatch(JSON.stringify(r.report()), /Private|review/)
  r.forget(a)
  assert.equal(b.community.inviter, undefined)
  assert.equal(r.register({ id: 'e' }, code), false)
})
