import test from 'node:test'
import assert from 'node:assert/strict'
import { Game } from '../server/game.js'
import { rehearse } from '../server/runePractice.js'
import { runeDummies, runeItems, words, stoneId, smiths } from '../client/runeLore.js'
import { workshop } from '../client/runeWorkshop.js'
import { t } from '../client/i18n.js'
import { clear, objects } from '../client/world.js'

const simulate = (ids, choice) => rehearse(Game.prototype.damage, ids, choice)
const load = (w, tier = 2) => w.kinds.map((k) => stoneId(k, tier))

test('Alle 133 Leihsteine und 12 Wörter ändern messbare Werte der Probe', () => {
  const base = simulate([]).stats
  for (const id of Object.keys(runeItems)) {
    const { stats } = simulate([id])
    assert.notDeepEqual(stats, base, id)
    assert.ok(Object.values(stats).every(Number.isFinite), id)
  }
  const effects = {
    unyielding: 'bound',
    moon: 'steal',
    winter: 'energy',
    tempest: 'extra',
    hope: 'hope',
    ashes: 'spread',
    night: 'energy',
    oak: 'magic',
    dawn: 'refund',
    path: 'physical',
    bastion: 'recovery',
    rock: 'follow',
  }
  for (const w of words) {
    for (const tier of [2, 3, 4]) {
      const ids = load(w, tier)
      const result = simulate(ids, w.id)
      assert.equal(result.word, w.id)
      const key = effects[w.id]
      const single = ids.map((id) => simulate([id]).stats[key])
      assert.ok(!single.includes(result.stats[key]), w.id)
    }
    assert.equal(simulate(load(w, 1)).word, undefined)
  }
  const powers = {
    treant: 'recovery',
    troll: 'magic',
    drake: 'field',
    wyrm: 'magic',
    dragon: 'chain',
    orcChief: 'team',
    golem: 'magic',
    bear: 'hit',
  }
  for (const r of Object.values(runeItems).filter((o) => o.boss)) {
    const k = powers[r.boss]
    assert.notEqual(simulate([r.id]).stats[k], simulate([stoneId(r.kind, 4)]).stats[k], r.boss)
  }
})
test('Magische Puppen öffnen die Probe vor Ort und zeigen nur dem Auslöser die Reaktion', () => {
  const g = new Game({ spawns: [] }, { martial: true, runecraft: true })
  const p = g.create('test', 'Lara'),
    q = g.create('other', 'Arno')
  const out = [],
    s = g.login('test', (m) => out.push(m)),
    other = g.login('other', () => {})
  const w = workshop()
  for (const dummy of runeDummies) {
    assert.ok(clear(dummy, objects, 1))
    p.x = q.x = dummy.x
    p.z = q.z = dummy.z
    g.handle(s, { op: 'act', key: 0, id: dummy.id })
    assert.equal(out.at(-1).shop, dummy.id)
    const before = structuredClone(p)
    w.click('dummy', '', p)
    assert.match(w.render(p), /Winterjäger/)
    w.click('echoHit', '', p, (m) => g.handle(s, m))
    const result = out.at(-1).runePractice
    assert.ok(w.result(result))
    assert.ok(result.rows.some(([k, a, b]) => k === 'energy' && a === 0 && b === 3))
    assert.match(w.render(p), /Mit Runen/)
    assert.deepEqual(p, before)
    const at = (session) => g.snapshot(session).entities.find((o) => o.id === dummy.id).lastHit
    assert.equal(at(s), g.now)
    assert.equal(at(other), undefined)
    w.click('echoPreset', 'hope', p)
    assert.equal(w.result(result), false)
    assert.doesNotMatch(w.render(p), /Mit Runen/)
    p.x += 10
    assert.doesNotMatch(w.render(p), /Probekampf/)
    g.now += 1100
  }
  for (const word of [
    'Magische Übungspuppe',
    'Runen ausprobieren',
    'Vor Verarbeitung schützen',
    'Qualität verbessern',
    'Runenart wechseln',
    'Runenstaub gewinnen',
  ])
    assert.notEqual(t(word, 'en'), word)
})
test('Ungültige Versuche, Kampf und Entfernung bleiben ohne Wirkung', () => {
  const g = new Game({ spawns: [] }, { martial: true, runecraft: true })
  const p = g.create('test', 'Lara'),
    out = []
  const s = g.login('test', (m) => out.push(m))
  const { x, z } = smiths[0]
  Object.assign(p, { x, z })
  const attempt = (stones, word) => {
    g.now += 300
    g.handle(s, { op: 'forge', action: 'practice', requestId: 1, stones, word })
  }
  const frost = stoneId('frost', 3)
  for (const stones of [
    [],
    [frost, frost],
    ['__proto__'],
    [frost, stoneId('blood', 2)],
    Object.values(runeItems)
      .filter((r) => r.boss)
      .slice(0, 2)
      .map((r) => r.id),
  ])
    attempt(stones)
  attempt([frost], 'hope')
  p.watchUntil = g.now + 1500
  attempt([frost])
  p.watchUntil = 0
  p.x += 20
  attempt([frost])
  assert.ok(!out.some((m) => m.runePractice))
  assert.ok(!s.runeHit)
})
