import test from 'node:test'
import assert from 'node:assert/strict'
import { Game } from '../server/game.js'
import { farms } from '../client/farms.js'
import { objects, dist, clear, nearby, safe, siteProblem } from '../client/world.js'
import { catalog } from '../client/progression.js'
import { biases, agentPanel } from '../client/agents.js'
import { gameGestures } from '../client/gestures.js'
import { lowQuality, rememberQuality } from '../client/quality.js'

function game() {
  const g = new Game({ spawns: [] })
  g.events.data.enabled = false
  g.attackRoll = () => 0
  g.gatherRoll = () => 0
  return g
}
function join(g, name = 'Fritzi') {
  g.create(name, name)
  return g.login(name, () => {})
}
const action = (g, s, o, key = 0) => {
  g.now += 1000
  g.handle(s, { op: 'act', key, id: o.id })
}
const farm = farms[1],
  crop = objects.find((o) => o.farmId === farm.id)
function visitors() {
  const g = game(),
    s = join(g),
    p = s.p
  const [farmer, cow, , pig] = g.farms.actors.filter((m) => m.holding === farm)
  Object.assign(p, { x: crop.x, z: crop.z })
  return { g, s, p, farmer, cow, pig }
}

test('High graphics by default, stored choice survives restart and private mode stays playable', () => {
  const data = new Map(),
    win = {
      location: { search: '' },
      localStorage: { getItem: (k) => data.get(k), setItem: (k, v) => data.set(k, v) },
    }
  assert.equal(lowQuality(win), false)
  win.location.search = '?lite'
  assert.equal(lowQuality(win), true)
  assert.ok(rememberQuality(false, win))
  assert.equal(lowQuality(win), false)
  win.location.search = ''
  assert.ok(rememberQuality(true, win))
  assert.equal(lowQuality({ ...win }), true)
  win.localStorage = null
  assert.equal(rememberQuality(false, win), false)
  assert.equal(lowQuality(win), false)
})

test('PWA checks on the next press when the last zoom event or pointerup went missing', () => {
  const hooks = {},
    meta = { content: 'width=device-width, initial-scale=1' },
    initial = meta.content,
    classes = new Set(),
    pending = []
  const on = (k, f) => (hooks[k] = f)
  const win = {
    addEventListener: on,
    navigator: { maxTouchPoints: 5 },
    setTimeout: (f) => pending.push(f),
    clearTimeout: () => {},
  }
  const doc = {
    defaultView: win,
    addEventListener: on,
    querySelector: () => meta,
    documentElement: {
      clientWidth: 1024,
      classList: { toggle: (k, b) => (b ? classes.add(k) : classes.delete(k)) },
    },
  }
  const viewport = { width: 1024, scale: 1, addEventListener: on }
  let release = 0,
    clear = 0
  const mode = gameGestures(
    doc,
    viewport,
    () => release++,
    () => clear++,
  )
  mode.setPlaying(true)
  assert.match(meta.content, /maximum-scale=1/)
  viewport.width = 510
  viewport.scale = 2
  hooks.resize()
  assert.equal(meta.content, initial)
  assert.ok(mode.recovering)
  viewport.width = 1024
  hooks.pointerdown()
  assert.ok(!mode.recovering && classes.has('game-input'))
  assert.equal(release, 2)
  hooks.touchcancel({ touches: [] })
  pending.at(-1)()
  assert.equal(clear, 1)
  mode.setPlaying(false)
  assert.equal(meta.content, initial)
})

test('Each farm has accessible crops, two cattle, two pigs, a protected plot and a gated pen', () => {
  const g = game()
  for (const f of farms) {
    const cells = objects.filter((o) => o.farmId === f.id)
    assert.equal(cells.length, 9)
    for (const o of cells) {
      assert.equal(objects[Number(o.id.slice(1))], o)
      assert.ok(!safe(o) && clear(o, nearby(o)))
    }
    assert.match(siteProblem(f, [], [], []), /Weiden/)
    const herd = g.farms.actors.filter((o) => o.holding === f)
    assert.deepEqual(
      herd.map((o) => o.type),
      ['farmer', 'cow', 'cow', 'pig', 'pig'],
    )
    assert.ok(herd.every((o) => !safe(o) && clear(o, nearby(o))))
    const gate = { x: f.x + 1, z: f.z }
    assert.ok(clear(gate, nearby(gate)))
    assert.ok(!clear({ ...gate, z: f.z + 3 }, nearby(gate)))
  }
})

test('Harvest requires two deliberate strokes, cooldown and dismount. Only the finishing player gets grain and loses karma', () => {
  const { g, s, p, farmer } = visitors()
  p.mount = 'horse'
  action(g, s, crop)
  assert.ok(!s.work)
  p.mount = null
  action(g, s, crop)
  assert.equal(s.work.done, 1)
  g.handle(s, { op: 'act', key: 0, id: crop.id })
  assert.equal(p.karma, 10)
  action(g, s, crop)
  assert.equal(p.bag.grain, 2)
  assert.equal(p.karma, -2)
  assert.equal(farmer.target, p.id)
  assert.ok(g.spent[crop.id] > g.now)
  action(g, s, crop)
  assert.equal(p.bag.grain, 2)
  g.handle(s, { op: 'craft', item: 'loaf' })
  assert.ok(!p.bag.loaf)
  g.now += 2000
  p.fire = { x: p.x, z: p.z, until: g.now + 50000 }
  g.handle(s, { op: 'craft', item: 'loaf' })
  assert.equal(p.bag.loaf, 1)
  g.now += 15000
  p.hp = 30
  g.handle(s, { op: 'eat', item: 'loaf' })
  assert.equal(p.hp, 48)
  assert.equal(p.bag.bread, 1)
  assert.equal(p.bag.loaf || 0, 0)
})

test('A hidden thief loses karma even if no farmer sees them', () => {
  const { g, s, p, farmer } = visitors()
  p.invisibleUntil = g.now + 60000
  action(g, s, crop)
  action(g, s, crop)
  assert.equal(p.karma, -2)
  assert.ok(!farmer.target)
})

test('Livestock requires targeting, grants meat only once, returns after a restart. The farmer pursues through the gate and arrests', () => {
  const { g, s, p, farmer, cow, pig } = visitors()
  Object.assign(p, { x: cow.x, z: cow.z })
  assert.equal(g.enemy(p, null, 32), undefined)
  assert.equal(g.enemy(p, farmer.id, 30), undefined)
  action(g, s, cow, 1)
  assert.ok(cow.hp < cow.max)
  assert.equal(farmer.target, p.id)
  g.hit(p, cow, 150)
  g.hit(p, cow, 150)
  assert.equal(p.bag.meat, 3)
  assert.equal(p.karma, -14)
  const copy = new Game(structuredClone(g.db))
  const waiting = copy.farms.actors.find((x) => x.id === cow.id)
  assert.equal(waiting.hp, 0)
  copy.now += 610000
  copy.farms.tick(0.1)
  assert.equal(waiting.hp, waiting.max)
  p.hp = 1
  for (let i = 0; i < 80 && !p.jail; i++) {
    g.now += 100
    g.farms.tick(0.1)
  }
  assert.ok(p.jail, JSON.stringify([p.x, p.z, farmer.x, farmer.z]))
  assert.ok(!p.death && !farmer.target)
  assert.equal(p.bag.meat, 3)
  assert.ok(pig.hp > 0)
})

test('A farmer survives a heavy first hit and can arrest the attacker', () => {
  const { g, p, farmer } = visitors()
  Object.assign(p, { x: farmer.x, z: farmer.z, hp: 1 })
  g.farms.alert(farmer.holding.id, p)
  assert.equal(farmer.target, p.id)
  g.hit(p, farmer, 400)
  assert.equal(farmer.hp, 600)
  g.farms.tick(0.05)
  assert.ok(p.jail && !p.death)
})

test('A staff shot hits the selected pig only on impact. Leaving the farm ends the chase', () => {
  const { g, s, p, pig, farmer } = visitors()
  g.now += 720000 - g.now % 1440000
  p.weapon = 'magic'
  action(g, s, pig, 1)
  assert.equal(pig.hp, pig.max)
  g.now += 1200
  g.projectiles.tick()
  assert.ok(pig.hp < pig.max)
  assert.equal(farmer.target, p.id)
  p.x += 70
  g.farms.tick(0.1)
  assert.ok(!farmer.target)
})
const profile = {
  action: 'agentSave',
  name: 'Marvin',
  story: 'Ein Goldsucher aus Lichtfurt.',
  profile: 'gatherer',
  ethic: 'good',
  play: 2,
  sleep: 1,
  weights: biases('gatherer'),
}
function spawn(g, extra = {}) {
  assert.equal(g.agents.manage({ ...profile, ...extra }), undefined)
  const id = g.agents.report().at(-1).id
  assert.ok(!g.connected(id))
  g.agents.manage({ action: 'agentOn', id })
  return g.online.get(id)
}
test('AI profiles validate names, schedules, ethics and every skill, and cannot found guilds or build', () => {
  const g = game()
  for (const data of [
    { name: '' },
    { story: '' },
    { ethic: 'boss' },
    { sleep: 0 },
    { play: 1.5 },
    { weights: {} },
  ])
    assert.ok(g.agents.manage({ ...profile, ...data }))
  assert.equal(g.agents.report().length, 0)
  const s = spawn(g)
  assert.equal(Object.keys(g.agents.report()[0].weights).length, Object.keys(catalog).length)
  assert.ok(g.agents.manage(profile))
  g.housing.handle = g.guilds.handle = () => assert.fail('forbidden action reached handler')
  g.handle(s, { op: 'guild', action: 'create' })
  g.handle(s, { op: 'build' })
  assert.match(
    agentPanel({ agents: g.agents.report() }, String, () => ''),
    /Marvin/,
  )
})

test('Sleep cycle, explicit deactivation and restart preserve character and time remaining', () => {
  const g = game(),
    s = spawn(g),
    id = s.p.id,
    start = g.now
  s.p.x = 79
  s.p.z = -17
  s.p.exposed = true
  const copy = new Game(structuredClone(g.db))
  assert.ok(!copy.online.has(id))
  copy.now = start + 110000
  copy.agents.tick()
  assert.equal(copy.online.get(id).p.x, 79)
  copy.now = start + 120001
  copy.agents.tick()
  assert.ok(!copy.online.has(id))
  assert.ok(!copy.agents.report()[0].awake)
  copy.now = start + 180001
  copy.agents.tick()
  assert.ok(copy.connected(id))
  copy.agents.manage({ action: 'agentOff', id })
  copy.now += 10000000
  copy.agents.tick()
  assert.ok(!copy.online.has(id) && !copy.agents.report()[0].enabled)
})

test('AI accepts invitations, leaves immediately when switched off and can invite with consent', () => {
  const g = game(),
    s = spawn(g),
    other = join(g)
  g.handle(other, { op: 'team', action: 'invite', id: s.p.id })
  g.agents.tick()
  assert.ok(other.p.team && other.p.team === s.p.team)
  g.agents.manage({ action: 'agentOff', id: s.p.id })
  assert.ok(!s.p.team)
  g.handle(other, { op: 'team', action: 'leave' })
  g.agents.manage({ action: 'agentOn', id: s.p.id })
  g.now += 15500
  g.agents.tick()
  assert.equal(other.invite.owner, s.p.id)
  assert.ok(!other.p.team)
  g.handle(other, { op: 'team', action: 'accept', id: other.invite.id })
  assert.equal(other.p.team, s.p.team)
})

test('Evil AI respects PvP rules, town protection, team membership and offline players', () => {
  for (const mode of ['town', 'no-pvp', 'team', 'away', 'allowed', 'good']) {
    const g = game(),
      s = spawn(g, { ethic: mode === 'good' ? 'good' : 'evil' }),
      other = join(g)
    const p = s.p,
      q = other.p
    if (mode !== 'town') for (const v of [p, q]) Object.assign(v, { x: 79, z: -17 })
    if (mode === 'no-pvp') g.rules.pvp = false
    if (mode === 'team') {
      g.handle(other, { op: 'team', action: 'invite', id: p.id })
      g.handle(s, { op: 'team', action: 'accept', id: s.invite.id })
    }
    if (mode === 'away') g.leave(other)
    g.agents.tick()
    assert.equal(q.hp < 100, mode === 'allowed', mode)
  }
})

test('The model may choose a skill, never issue commands, change possessions or awaken a sleeping character', async () => {
  const g = game(),
    s = spawn(g),
    r = g.agents.active.get(s.p.id)
  let calls = 0
  g.agents.planner = async (messages) => {
    calls++
    assert.ok(messages[1].content.includes(profile.story))
    return '{"skill":"ore"}'
  }
  g.agents.tick()
  await Promise.resolve()
  assert.equal(r.intent, 'ore')
  assert.equal(calls, 1)
  g.agents.planner = async () => '{"skill":"build","gold":999}'
  await g.agents.steer(r, profile)
  assert.equal(r.intent, 'ore')
  assert.equal(s.p.bag.gold, 10)
  g.agents.planner = async () => {
    throw Error('offline')
  }
  await g.agents.steer(r, profile)
  let answer
  g.agents.planner = () => new Promise((resolve) => (answer = resolve))
  const pending = g.agents.steer(r, profile)
  g.agents.manage({ action: 'agentOff', id: s.p.id })
  answer('{"skill":"wood"}')
  await pending
  assert.ok(!g.online.has(s.p.id))
  assert.equal(r.intent, 'ore')
})

test('A beginner finds Mira, gathers real wood, returns and earns a quest reward without the model', () => {
  const g = game(),
    s = spawn(g)
  for (let i = 0; i < 750 && !s.p.ordersDone; i++) g.tick(0.1, g.now + 100)
  assert.ok(s.p.ordersDone > 0, g.agents.report()[0].task)
  assert.ok(s.p.bag.gold > 10)
  assert.ok(s.p.practice.wood || s.p.skills.wood)
  assert.ok(dist(s.p, g.quests.people[0]) < 2.7)
})

test('A farmer pursuing the team leader is not mistaken for a monster by AI companions', () => {
  const { g, s, p, farmer } = visitors()
  const bot = spawn(g)
  Object.assign(bot.p, { x: p.x, z: p.z })
  g.handle(s, { op: 'team', action: 'invite', id: bot.p.id })
  g.handle(bot, { op: 'team', action: 'accept', id: bot.invite.id })
  action(g, s, crop)
  action(g, s, crop)
  assert.equal(farmer.target, p.id)
  g.agents.tick()
  assert.equal(farmer.hp, farmer.max)
  assert.equal(bot.p.team, p.team)
})
test('Stealing costs karma and a farmer behind the barn cannot see the offence', () => {
  const { g, s, p, farmer } = visitors()
  const other = join(g)
  Object.assign(other.p, { x: p.x, z: p.z })
  g.handle(s, { op: 'steal', id: other.p.id, item: 'gold' })
  assert.equal(p.karma, -2)
  Object.assign(farmer, { x: farm.x - 2, z: farm.z - 8 })
  g.farms.alert(farm.id, p)
  assert.ok(!farmer.target)
})
