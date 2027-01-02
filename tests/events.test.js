import test from 'node:test'
import assert from 'node:assert/strict'
import { Game } from '../server/game.js'
import { clear, nearby, dist, safe } from '../client/world.js'
import { trails } from '../client/land.js'
import { depths } from '../client/depths.js'

function setup() {
  const g = new Game({ spawns: [] })
  const messages = [[], []]
  const sessions = messages.map((log, i) => {
    g.create('c' + i, 'Reisender ' + i).onboarding = { dismissed: true }
    return g.login('c' + i, (m) => {
      if (m.worldMessage) log.push(m.worldMessage.phase)
    })
  })
  Object.assign(sessions[1].p, { x: depths[0].x, z: 24 })
  return { g, messages, sessions }
}
const reload = (g) => new Game(JSON.parse(JSON.stringify(g.db)))
const step = (g, ms = 50) => g.tick(0.05, g.now + ms)

test('Only populated worlds schedule events. Surface, dungeon and late arrivals all hear the call', () => {
  const g0 = new Game()
  step(g0, 3600000)
  assert.equal(g0.events.data.nextAt, 0)
  const { g, messages, sessions } = setup()
  const data = g.events.data
  step(g)
  assert.ok(data.nextAt >= g.now + 90000 && data.nextAt <= g.now + 150000)
  step(g, data.nextAt - g.now - 1)
  assert.equal(data.active, undefined)
  step(g, 1)
  const { kind, id } = data.active
  assert.ok(g.events.start('orcs'))
  for (const s of sessions) {
    const e = g.snapshot(s).worldEvent
    assert.equal(e.id, id)
    assert.ok(!('participants' in e || 'route' in e || 'members' in e))
  }
  const late = []
  g.create('c2', 'Nachzügler').onboarding = { dismissed: true }
  g.login('c2', (m) => {
    if (m.worldMessage) late.push(m.worldMessage.phase)
  })
  assert.deepEqual(late, ['join'])
  step(g, 1140000)
  step(g)
  step(g, 59950)
  assert.ok(messages.every((m) => m.filter((x) => x !== 'wave').join(',') === 'start,warning,expired'))
  assert.equal(g.events.snapshot(), null)
  assert.ok(data.nextAt >= g.now + 480000 && data.nextAt <= g.now + 900000)
  assert.ok(!g.db.loot.length && !g.mobs.length)
  data.enabled = false
  step(g, 900000)
  assert.equal(data.active, undefined)
  data.enabled = true
  step(g)
  assert.notEqual(data.active.kind, kind)
})

test('Road patrols respect the new town outskirts in either direction', (t) => {
  const { g } = setup()
  const original = Math.random
  const roll = t.mock.method(Math, 'random', original)
  for (let i = 0; i < trails.length; i++) {
    for (const direction of [0.25, 0.75]) {
      // Pick the first candidate road and its direction. In particular,
      // both approaches to Goldhain cross plots outside its old radius.
      roll.mock.mockImplementationOnce(() => (i + 0.5) / trails.length)
      roll.mock.mockImplementationOnce(() => direction, roll.mock.callCount() + 1)
      g.events.start('orcs')
      const route = g.events.data.active?.route
      assert.ok(route?.length >= 160 && route.every(p => !safe(p)), i + '/' + direction)
      delete g.events.data.active
    }
  }
})

test('Patrol walks both ways off screen, chases outside towns and retraces its steps', () => {
  const { g, sessions } = setup()
  g.events.start('orcs')
  const e = g.events.data.active,
    chief = e.members[0]
  assert.equal(chief.type, 'orcChief')
  assert.ok(e.members.every((m) => dist(m, sessions[0].p) >= 20))
  assert.ok(e.route.every((p) => !safe(p) && clear(p, nearby(p))))
  assert.ok(g.events.blocks({ ...e.route[68], r: 3 }))
  assert.equal(g.db.spawns.length, 0)
  const before = { ...chief }
  for (let i = 0; i < 200; i++) step(g)
  assert.ok(dist(chief, before) > 8)
  for (let i = 0; i < 2500 && e.step === 1; i++) step(g)
  assert.equal(e.step, -1)
  const p = sessions[0].p
  Object.assign(p, e.route[e.index + chief.slot - 9])
  for (let i = 0; i < 35; i++) step(g)
  assert.ok(chief.track.length > 0)
  assert.ok(p.hp < 100)
  Object.assign(p, { x: 0, z: 0 })
  for (let i = 0; i < 90; i++) step(g)
  assert.equal(chief.track.length, 0)
  assert.ok(e.index + chief.slot < e.route.length - 3)
})

test('Single payout includes assists and disconnected contributors across restart, no respawns', () => {
  const { g, sessions } = setup()
  g.events.start('ghosts')
  const [a, b] = sessions,
    members = g.events.data.active.members
  g.create('other', 'Zuschauer')
  // Both solo characters are fighting this wave on the surface.
  for (const s of [a, b]) Object.assign(s.p, { x: members[0].x, z: members[0].z })
  g.shareRoll = () => 0.75
  g.hit(a.p, members[0], 1)
  g.hit(b.p, members[0], 300)
  const assistGold = a.p.bag.gold
  assert.ok(assistGold > 10)
  const gold = b.p.bag.gold
  assert.ok(gold > assistGold)
  g.hit(b.p, members[0], 300)
  assert.equal(b.p.bag.gold, gold)
  assert.equal(g.db.loot.length, 0)
  for (const s of [a, b]) Object.assign(s.p, { x: 0, z: 0 })
  const saved = reload(g)
  const msgs = []
  saved.login('c1', (m) => {
    if (m.worldMessage) msgs.push(m.worldMessage.phase)
  })
  step(saved, 90000)
  assert.equal(saved.events.snapshot().points.length, 3)
  const { c0, c1, other } = saved.db.players
  for (const m of saved.mobs.slice(1)) saved.hit(c1, m, 300)
  assert.equal(saved.events.snapshot().wave, 2)
  assert.equal(c0.bag.gold, assistGold)
  step(saved, 90000)
  let afterLoot
  const reward = saved.teams.reward.bind(saved.teams)
  saved.teams.reward = (...args) => {
    reward(...args)
    afterLoot = c1.bag.gold
  }
  for (const m of [...saved.mobs]) saved.hit(c1, m, 500)
  const earnings = c1.bag.gold
  saved.events.finish('victory')
  assert.deepEqual(msgs, ['join', 'muster', 'wave', 'victory'])
  assert.equal(saved.mobs.length, 0)
  assert.equal(saved.db.loot.length, 0)
  assert.equal(c0.bag.gold, assistGold + 55)
  assert.ok(afterLoot > gold)
  assert.equal(earnings, afterLoot + 55)
  assert.equal(c1.bag.gold, earnings)
  for (const p of [c0, c1]) {
    assert.equal(p.bag.rune, 1)
  }
  assert.equal(other.bag.gold, 10)
  assert.equal(reload(saved).events.snapshot(), null)
})

test('Star pickup requires proximity, cannot be replayed and credits all collectors', () => {
  const { g, sessions } = setup()
  g.events.start('stars')
  const recaps = []
  sessions[0].send = m => { if (m.victory) recaps.push(m.victory) }
  const stars = [...g.db.loot]
  const take = (s, o) => g.handle(s, { op: 'act', key: 0, id: o.id })
  take(sessions[0], stars[0])
  assert.equal(g.events.snapshot().points.length, 6)
  for (const [i, o] of stars.entries()) {
    const s = sessions[i % 2]
    Object.assign(s.p, { x: o.x, z: o.z })
    take(s, o)
    step(g, 2000)
    take(s, o)
    step(g, 2000)
  }
  assert.equal(g.events.snapshot(), null)
  assert.equal(g.db.loot.length, 0)
  assert.equal(recaps.length, 1)
  assert.deepEqual(recaps[0].party.map(row => row.goals), [3,3])
  assert.equal(recaps[0].items.shard, 6)
  for (const { p } of sessions) {
    assert.equal(p.bag.gold, 45)
    assert.equal(p.bag.shard, 6)
    assert.equal(p.bag.rune, 1)
  }
})

test('Cancellation and offline expiry clean up temporary objects only and award no bonus', () => {
  const { g, sessions } = setup()
  g.db.loot.push({ id: 'mine', type: 'loot', bag: {}, until: g.now + 900000 })
  g.events.start('stars')
  g.events.data.active.expires = Date.now() - 1
  const saved = reload(g)
  assert.equal(saved.events.snapshot(), null)
  assert.equal(saved.db.loot.length, 1)
  assert.equal(saved.db.loot[0].id, 'mine')
  g.events.finish('stopped')
  g.events.start('orcs')
  g.hit(sessions[0].p, g.mobs[0], 1)
  g.events.finish('stopped')
  assert.equal(g.mobs.length, 0)
  assert.equal(sessions[0].p.bag.gold, 10)
})

test('Ereigniswellen · mehr Leben pro Grad, unveränderte Schlagkraft und keine Heilung beim Neustart', () => {
  const { g } = setup()
  for (const [grade, factor] of [[1,1.30],[2,1.30],[3,1.35],[4,1.40],[5,1.40]]) {
    const e = { kind:'orcs', wave:2, grade, members:[] }
    const m = g.events.add(e, { type:'orc' })
    assert.equal(m.hp, Math.round(3.4 * 48 * 1.25 ** grade * factor))
    assert.equal(m.strike, Math.round(13 * 1.12 * 1.085 ** (grade - 1)))
  }
  g.events.start('orcs')
  const e = g.events.data.active
  e.members[0].hp = 0
  e.members[1].hp -= 17
  const vitals = ({ members }) => members.map(m => [m.hp, m.max, m.strike])
  assert.deepEqual(vitals(reload(g).events.data.active), vitals(e))
})

test('Solo-Ergebnis fasst die echte Beute aller Wellen zusammen, auch nach erneutem Laden', () => {
  const {g,sessions:[s]} = setup()
  const results = []
  const receive = m => { if (m.victory) results.push(m.victory) }
  s.send = receive
  g.events.start('ghosts')
  const gold = s.p.bag.gold || 0
  for (const m of [...g.mobs]) g.hit(s.p,m,5000)
  assert.equal(results.length,0)
  const old = g.events.data.active.recap[s.p.id].dealt
  const saved = reload(g)
  const p = saved.login('c0',receive).p
  step(saved,90000)
  for (const m of [...saved.mobs]) saved.hit(p,m,5000)
  assert.equal(results.length,1)
  assert.equal(results[0].kind,'event')
  assert.equal(results[0].party.length,1)
  assert.ok(results[0].party[0].dealt > old)
  assert.equal(results[0].items.gold,p.bag.gold-gold)
  assert.ok(results[0].items.rune)
  saved.events.start('orcs')
  saved.events.credit(p)
  saved.events.finish('defeat')
  assert.equal(results.length,1)
})
