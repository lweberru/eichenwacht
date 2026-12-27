import test from 'node:test'
import assert from 'node:assert/strict'
import { materialCost } from '../tools/martial-cost.mjs'

test('Gathering credits both products of a tree or mine and prices items individually', () => {
  const bill = materialCost({ wood: 4, resin: 2, ore: 3, shard: 2 }, 0)
  assert.equal(bill.gold, 4 * 6 + 2 * 8 + 3 * 9 + 2 * 9)
  assert.equal(bill.estimated, bill.gold)
  assert.ok(Math.abs(bill.seconds - 2 * 4.05 * 2 / 2.1) < 1e-8)
  const oil = materialCost({ weaponOil: 4 }, 0)
  assert.equal(oil.gold, 20)
  assert.ok(Math.abs(oil.seconds - 4.05 * (1 / 2.1 + 1 / 6)) < 1e-8)
})

test('Unlisted herbs, potion batches and hunting effort remain visible in the model', () => {
  const bill = materialCost({ ember: 1, mana: 3, huntingCord: 6 }, 75)
  assert.equal(bill.gold, 30)
  assert.equal(bill.estimated, 30 + 8 + 8 + 7)
  assert.equal(bill.leather, 1)
  const herbTime = 3 * 1.6 / (0.97 * 8.65)
  const fishingTime = (3.5 - 1.5 + 0.7495 + 0.85) / 5.65
  assert.ok(Math.abs(bill.seconds - herbTime - fishingTime) < 1e-8)
  assert.throws(() => materialCost({ unknown: 1 }, 50), /Unbekannter/)
})
