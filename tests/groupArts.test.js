import test from 'node:test'
import assert from 'node:assert/strict'
import { Game } from '../server/game.js'
import { arts } from '../client/martial.js'
import { insideField } from '../client/elements.js'
import { comboBadge, currentArt, artStatus } from '../client/martialRack.js'
import { maxima } from '../client/progression.js'

function team() {
  const g = new Game({ spawns: [] }, { martial: true, trialKit: true })
  g.attackRoll = () => 0
  g.damageRoll = () => 0.5
  g.critRoll = () => 1
  const hero = (id, z) => {
    const p = g.create(id, id)
    g.login(id, () => true)
    return Object.assign(p, { x: 60, z, team: 'clan', arts: Object.keys(arts) })
  }
  const p = hero('Alva', 60), mage = hero('Erna', 62)
  const ice = (z = 64, enemy) => {
    g.fields.prepare(mage, 'frostfield', 16, { x: 60, z }, enemy)()
    return g.fields.active.at(-1).area
  }
  function bear(z) {
    const base = { x: 60, z }
    const m = { id: 'bear' + z, type: 'bear', base, ...base, a: 0, hp: 1000, max: 1000,
      windupUntil: g.now + 60000, attackAt: g.now + 60000 }
    g.mobs.push(m)
    return m
  }
  return { g, p, mage, bear, hero, ice }
}

test('N22 cuts just the intersection, damages once across two friendly ice fields and leaves frozen water alone', () => {
  const { g, p, ice, bear } = team()
  const a = ice(), b = ice(63)
  const m = bear(62), outside = bear(58), edge = bear(66)
  const water = structuredClone(g.elements.ice)
  g.shatterIce(p, [m, m, outside, edge], 100, new Map())
  assert.equal(m.hp, 1000 - g.mobDamage(m, 80))
  assert.equal(outside.hp, 1000)
  assert.equal(edge.hp, 1000)
  for (const x of [a, b]) {
    assert.equal(insideField(x, m), false)
    assert.equal(insideField(x, edge), true)
    assert.ok(x.cuts[0].at === g.now)
  }
  assert.equal(g.canShatterIce(p), false)
  assert.deepEqual(g.elements.ice, water)
  for (const f of g.fields.active) assert.deepEqual(g.fields.targets(f), [edge])
})

test('Empty N22 needs allied active ice at start and release. Leaving the team cancels before payment', () => {
  const { g, p, mage, ice } = team()
  const s = g.online.get(p.id), cast = () => g.handle(s, { op: 'art', art: 'N22' })
  const steel = p.bag.runeSteel
  cast()
  assert.ok(!s.art)
  const area = ice()
  cast()
  assert.equal(s.art.id, 'N22')
  delete mage.team
  g.tick(0.05, g.now + 700)
  assert.ok(!area.cuts)
  assert.equal(p.bag.runeSteel, steel)
  mage.team = p.team
  g.tick(0.05, g.now + 2500)
  cast()
  g.tick(0.05, g.now + 700)
  assert.equal(area.cuts.length, 1)
  assert.equal(p.bag.runeSteel, steel - 1)
})

test('Shards never opt a bystander into PvP, exceed 5% or exceed the total 35% budget', () => {
  for (const [direct, spent, result] of [[false, 0, 0], [true, 0, 5], [true, 34, 1], [true, 35, 0]]) {
    const { g, p, ice, hero } = team()
    const q = hero('Kuno', 63)
    delete q.team
    ice(63, direct ? q : undefined)
    let damage = 0
    g.hit = (source, target, amount) => { if (target === q) damage += amount }
    const hp = maxima(q).hp
    g.shatterIce(p, [q], 1000, new Map([[q, Math.floor(hp * spent / 100)]]))
    assert.equal(damage, result === 1 ? Math.floor(hp * 0.35) - Math.floor(hp * 0.34) : Math.floor(hp * result / 100))
  }
})

test('F07 to N11 requires a real active poison on the same monster from a teammate', () => {
  const { g, p, mage, bear } = team()
  const target = bear(62)
  g.war.add('F07', mage, target, 6000, { total: 25, pulses: 0 })
  assert.equal(g.woundStrength(p, target), 0.5)
  assert.equal(g.woundStrength(p, bear(63)), 0.4)
  assert.equal(g.woundStrength(mage, target), 0.4)
  assert.equal(g.woundStrength(p, mage), 0.35)
  g.war.onHit({ id: 'N11', art: arts.N11, mode: 'blade' }, p, target, 40, 10)
  assert.equal(g.healing(target, 100), 50)
  delete mage.team
  assert.equal(g.woundStrength(p, target), 0.4)
  mage.team = p.team
  g.now += 6001
  assert.equal(g.woundStrength(p, target), 0.4)
})

test('Book, bars and cost hints follow the matching server window and clear at expiry', () => {
  const b = { dataset: {} }, state = { now: 100, artCombos: [{ id: 'N03', to: 'wolf', until: 2101, min: 2, sp: 9 }] }
  assert.equal(comboBadge(b, 'N03', state, 'wolf'), '3s')
  assert.equal(comboBadge(b, 'N03', state, 'orc'), '')
  const p = { bag: { powerBalm: 1 }, sp: 10, skills: { blade: 10 }, arts: ['N03'], weapon: 'blade' }
  assert.equal(artStatus(p, 'N03', state.now, currentArt(state, 'N03', 'wolf')).reason, '')
  assert.match(artStatus(p, 'N03', state.now, currentArt(state, 'N03', 'orc')).reason, /Ausdauer/)
  state.now = 2101
  assert.equal(comboBadge(b, 'N03', state, 'wolf'), '')
  assert.equal(currentArt(state, 'N03', 'wolf'), arts.N03)
})
