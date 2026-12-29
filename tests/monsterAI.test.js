import test from 'node:test'
import assert from 'node:assert/strict'
import { Game } from '../server/game.js'
import { species } from '../client/depths.js'
import { dist, wet } from '../client/world.js'
import { pursue } from '../server/pursuit.js'
import { dangers, monsterNet, monsterController } from '../server/monsterAI.js'
import { familyOf, temperament, observation, moves } from '../server/monsterTraits.js'

const zeros = (n) => Array(n).fill(0)
const matrix = (n, k) => Array.from({ length: n }, () => zeros(k))
const gru = [matrix(36, 4), matrix(36, 12), zeros(36), zeros(36), matrix(2, 12), zeros(2)]

function setup(type = 'wolf', decide = () => 'close') {
  const g = new Game({ spawns: [] }, { martial: true })
  const base = { x: -90, z: 185 }
  const q = g.create('Scout', 'Scout')
  Object.assign(q, { ...base, x: base.x + 6 })
  g.login('Scout', () => {})
  const m = { ...base, base, id: 'a', type, level: 2, hp: 200, max: 200, target: q.id }
  g.mobs = [m]
  const ai = (g.monsterAI = monsterController(g, decide, gru))
  ai.switch(true)
  const order = () => ai.order(m, q, dist(m, q), [q], () => true)
  return { g, m, q, ai, order }
}
test('Jede Kampfart erbt ein stabiles Profil, friedliche Wesen bleiben ausgenommen', () => {
  const groups = new Set()
  for (const [type, kind] of Object.entries(species)) {
    const p = temperament(type, 'a')
    if (!kind.dmg) {
      assert.equal(p, undefined)
      continue
    }
    groups.add(p.group)
    assert.deepEqual(p, temperament(type, 'a'))
    assert.notDeepEqual(p.traits, temperament(type, 'b').traits)
    assert.ok(p.traits.length === 9 && p.traits.every((x) => x >= 0 && x <= 1))
  }
  assert.equal(groups.size, 9)
  assert.equal(familyOf('unknown', { dmg: 5, magic: true, range: 5 }), 'caster')
  assert.equal(familyOf('unknown', { dmg: 5, aquatic: true }), 'water')
})
test('Illegale Aktionen und ungültige Gewichte bleiben gesperrt', () => {
  const net = monsterNet([matrix(32, 24), zeros(32), matrix(9, 32), moves.map((_, i) => i)])
  const row = observation(temperament('wolf', 'one'), {
    hp: 1,
    range: 0,
    d: 6,
    ready: true,
    moving: false,
    wing: false,
    inside: false,
    ahead: false,
    exposure: 0,
    ally: false,
    home: 0,
    opening: false,
    rank: 0,
    pressure: 1,
  })
  assert.equal(net(row), 'close')
  row.mask[7] = true
  assert.equal(net(row), 'attack')
  assert.throws(() => monsterNet([]))
  assert.throws(() => net({ ...row, mask: zeros(9) }))
})
test('Helfer nutzen die Flanke und respektieren Reichweite, Fesseln und Sonderkämpfe', () => {
  const { g, m, q, ai, order } = setup('wolf', (row) => (row.mask[2] ? 'flank' : 'close'))
  g.mobs.push({ ...m, id: '0', x: m.x - 1 })
  assert.equal(order().action, 'flank')
  assert.equal(order().action, 'flank')
  assert.equal(ai.status().calls, 1)
  q.x = m.x + 1
  assert.equal(order(), null)
  for (const key of ['rootUntil', 'eventId', 'ambush', 'practice', 'pet', 'anger']) {
    m[key] = g.now + 50
    assert.equal(order(), undefined)
    delete m[key]
  }
  ai.switch(false)
  assert.equal(order(), undefined)
  assert.equal(ai.status().calls, 0)
})
test('Nur aktive sichtbare Schadensfelder lösen Ausweichen aus', () => {
  const { g, m, q, order } = setup('wolf', (row) => (row.mask[3] ? 'avoid' : 'close'))
  const area = { ...m.base, a: 0, start: g.now, until: g.now + 3000, key: 'trap' }
  g.fields.active.push({ owner: q, area })
  assert.equal(dangers(g, m).length, 0)
  area.key = 'firewall'
  assert.equal(order().action, 'avoid')
  area.until = g.now
  assert.equal(dangers(g, m).length, 0)
})
test('Hai und Seeschlange bleiben im See, Krokodil kann ans Ufer', () => {
  for (const type of ['shark', 'serpent', 'croc']) {
    const { g, m, q, ai } = setup(type)
    Object.assign(q, { x: 123, z: -103 })
    Object.assign(m, { x: 126, z: -103, base: { x: 126, z: -103 } })
    for (let i = 0; i < 16; i++) g.tick(0.05, g.now + 50)
    assert.ok(ai.status().calls > 0 && (species[type].range ? m.attackAt > g.now : m.x < 126), type)
    Object.assign(q, { x: 173, z: -103 })
    Object.assign(m, { x: 164, z: -103, base: { x: 164, z: -103 } })
    for (let i = 0; i < 40; i++) {
      const cmd = ai.order(m, q, dist(m, q), [q], () => true)
      pursue(g, m, cmd?.dest || q, q, 0.2)
      if (type !== 'croc') assert.ok(wet(m))
      g.now += 50
    }
    assert.equal(wet(m), type !== 'croc')
    assert.equal(ai.status().errors, 0)
  }
})

test('Weltboss richtet die zweite Welle nur auf eine beteiligte sichtbare andere Gruppe aus', () => {
  const { g, m, q, ai } = setup('bear')
  m.elite = 'boss'
  m.type = 'bear'
  const second = g.create('Arne', 'Arne')
  Object.assign(second, { x: q.x, z: q.z + 2, team: 'other' })
  g.login('Arne', () => {})
  q.team = 'front'
  const direction = () => ai.waveAxis(m, q, q, 0)
  const original = Math.PI / 2
  assert.equal(direction(), original)
  g.teams.contributions.fights.set(m, new Map([[second.id, { last: g.now }]]))
  assert.equal(direction(), 0)
  second.hidden = g.now + 500
  assert.equal(direction(), original)
  second.hidden = 0
  second.team = q.team
  assert.equal(direction(), original)
  assert.equal(m.target, q.id)
})
test('Ungültiger Vorschlag schaltet nur die neue Taktik ab', () => {
  const { ai, order } = setup('wolf', () => 'attack')
  assert.equal(order(), undefined)
  assert.deepEqual(ai.status(), { enabled: false, calls: 0, errors: 1 })
  assert.equal(order(), undefined)
  assert.equal(ai.status().errors, 1)
})

test('Kurzzeitgedächtnis trennt Angreifer und zählt eine Feuerwand nur einmal', () => {
  let row
  const { g, m, q, order, ai } = setup('orc', (r) => {
    row = r
    return 'close'
  })
  const field = (owner = q) => ({
    owner, area: { x: m.x, z: m.z, start: g.now - 1, until: g.now + 30000, key: 'firewall', a: 0 },
  })
  const advance = (n = 6) => {
    for (let i = 0; i < n; i++) {
      g.now += 50
      order()
    }
    assert.ok(ai.enabled && row.mask[3])
    return row.bias[3]
  }
  g.fields.active.push(field())
  order()
  assert.equal(advance(36), 0)
  g.fields.active[0] = field({ ...q, id: 'foreign' })
  assert.equal(advance(), 0)
  g.fields.active[0] = field()
  assert.ok(advance() > 0)
  const other = { ...q, id: 'other' }
  ai.order(m, other, dist(m, other), [other], () => true)
  assert.equal(row.bias[3], 0)
  assert.equal(advance(), 0)
  g.fields.active[0] = field()
  assert.ok(advance() > 0)
  assert.equal(advance(408), 0)
  g.fields.active[0] = field()
  assert.equal(advance(), 0)
  g.fields.active[0] = field()
  assert.ok(advance() > 0)
  ai.switch(false)
  ai.switch(true)
  assert.equal(advance(), 0)
})

test('Hinterhalt nach Entkommen nur kurz verzögern, bereiten Schlag nie verschleppen', () => {
  const { m, q, g, order } = setup('spider', (r) => r.mask[6] ? 'wait' : 'close')
  const advance = (d) => {
    q.x = m.x + d
    let o
    for (let i = 0; i < 6; i++) {
      g.now += 50
      o = order()
    }
    return o?.action
  }
  advance(2)
  advance(2)
  advance(2)
  assert.equal(advance(3), 'wait')
  q.x = m.x + 1
  assert.equal(order(), null)
  assert.equal(advance(3), 'wait')
  assert.equal(advance(3), undefined)
  advance(2)
  assert.equal(advance(3), undefined)
})

test('Nahe Bewertungen variieren je Begegnung, klare Entscheidungen bleiben stabil', () => {
  const net = (lead) => monsterNet([matrix(32, 24), zeros(32), matrix(9, 32), [1, lead, ...zeros(7)]])
  const tied = net(1), clear = net(1.2)
  let row
  const { m, q, g, ai, order } = setup('wolf', (r) => {
    row = r
    return tied(r)
  })
  const choices = new Set()
  for (let n = 0; n < 48; n++) {
    ai.forget(m)
    q.x = m.x + 6
    for (let i = 0; i < 13; i++) {
      g.now += 50
      q.x += 0.05
      order()
    }
    assert.ok(row.mask[1])
    choices.add(tied(row))
    assert.equal(clear(row), 'lead')
    assert.equal(tied(row), tied(row))
  }
  assert.equal(choices.size, 2)
})


test('Wölfe lernen aus dem Rückzug, bei wiederholten Finten halten sie weniger weit vor', () => {
  const net = [matrix(36, 4), matrix(36, 12), zeros(36), zeros(36), matrix(2, 12), [0.6, 0]]
  const { g, m, q } = setup()
  const run = (history) => {
    const ai = monsterController(g, (row) => row.mask[1] ? 'lead' : 'close', net)
    let o
    for (const x of [...history, 6, 6, 6, 7, 8]) {
      q.x = m.x + x
      for (let i = 0; i < 6; i++) {
        g.now += 50
        const plan = ai.order(m, q, dist(m, q), [q], () => true)
        if (!i) o = plan
      }
    }
    assert.equal(o.action, 'lead')
    return o.dest.x - q.x
  }
  const direct = run([6, 6, 6, 6, 6, 6])
  assert.ok(run([1, 2, 3, 4, 5, 6]) > direct)
  assert.ok(run([5, 6, 5, 6, 5, 6]) < direct)
})
