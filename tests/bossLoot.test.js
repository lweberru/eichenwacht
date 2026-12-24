import test from 'node:test'
import assert from 'node:assert/strict'
import { treasure } from '../server/rewards.js'
import { bosses, bossFocusHint, martialRates, rates, relicId } from '../client/finds.js'
import { weapons } from '../client/progression.js'
import { guide } from '../client/fieldguide.js'
import { t } from '../client/i18n.js'

const sequence = (...values) => () => values.shift() ?? 0.99

test('Jede persönliche Weltbosschance skaliert mit dem Beitrag, auch ohne Hauptwaffe', () => {
  for (const [weight, steps] of [[1, 10000], [0.5, 20000]]) {
    const counts = [0, 0, 0, 0, 0]
    for (let n = 0; n < steps; n++) {
      const bag = {}
      const v = treasure(bag, 'boss', sequence((n + 0.5) / steps), 'dragon', weight, null)
      if (v) counts[v.tier - 1]++
      assert.equal(Object.keys(bag).length, v ? 1 : 0)
    }
    assert.deepEqual(counts, [0, 6000, 3200, 700, 100])
  }
  assert.equal(treasure({}, 'boss', () => 0, 'dragon', 0, 'magic'), undefined)
})

test('Die Hälfte der regulären Bossfunde passt zur Hauptwaffe, sonst zählt die Kreatur', () => {
  for (const [weapon, { group }] of Object.entries(weapons)) {
    const expected = group === 'magic' ? ['magic', 'cloak', 'amulet']
      : group === 'ranged' ? [weapon, 'ring', 'bracers']
      : [weapon === 'wrestle' ? 'ring' : weapon, 'shield', 'armor']
    for (const [i, slot] of expected.entries()) {
      for (const [ticket, tier] of [[0.01, 4], [0.08, 3], [0.4, 2]]) {
        const random = sequence(ticket, 0.49999, (i + 0.5) / 3)
        const v = treasure({}, 'boss', random, 'dragon', 1, weapon)
        assert.equal(v.tier, tier)
        assert.equal(v.slot, slot)
      }
    }
    assert.equal(treasure({}, 'boss', sequence(0.1, 0.5, 0.5999, 0), 'dragon', 1, weapon).slot, 'magic')
    assert.equal(treasure({}, 'boss', sequence(0.1, 0.5, 0.6, 0), 'dragon', 1, weapon).slot, 'axe')
  }
  assert.equal(treasure({}, 'boss', sequence(0.1, 0.15, 0.5), 'dragon', 1, null).slot, 'amulet')
})

test('Mythische Funde bleiben bossgebunden und alle anderen Beutequellen unverändert', () => {
  for (const type of Object.keys(bosses)) {
    assert.equal(treasure({}, 'boss', () => 0.00999, type, 1, 'archery').id, relicId(type))
    assert.equal(treasure({}, 'boss', () => 0.00999, type).tier, 4)
  }
  for (const key of Object.keys(rates)) {
    if (key === 'boss') continue
    assert.deepEqual(martialRates[key], rates[key])
    const roll = () => sequence(0, 0, 0)
    assert.equal(treasure({}, key, roll(), 'dragon', 1, 'axe'), treasure({}, key, roll(), 'dragon'))
  }
})

test('Die Beutehilfe zeigt die richtige Weltbosstabelle und erklärt beide Sprachen', () => {
  const view = p => guide('finds', () => '', p)
  const row = html => html.match(/<th>Weltboss<\/th>(.*?)<\/tr>/)[1].replace(/<[^>]*>/g, '')
  assert.equal(row(view({})), '100 %67,8 %25 %6 %1 %0,2 %')
  const current = view({ arts: [] })
  assert.equal(row(current), '100 %–60 %32 %7 %1 %')
  assert.ok(current.includes(bossFocusHint))
  assert.ok(!view({}).includes(bossFocusHint))
  assert.match(t(bossFocusHint, 'en'), /^Half of all rare/)
})
