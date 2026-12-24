import test from 'node:test'
import assert from 'node:assert/strict'
import { measure } from '../tools/kampflast.mjs'

test('Zehn gleichzeitige Kampfaktionen laufen im Lasttest bis zur Auslösung und im isolierten Vergleich', async () => {
  const full = await measure(undefined, 1, 'active')
  const isolated = await measure(undefined, 1, 'effects')
  for (const result of [full, isolated]) {
    assert.equal(result.players, 10)
    assert.equal(result.peak, 10)
    assert.equal(result.ticks, 80)
    assert.ok(result.stepMs.p50 <= result.stepMs.p95 && result.stepMs.p95 <= result.stepMs.max)
  }
  assert.ok(full.meanBytesPerPlayer > 0)
  assert.ok(full.snapshotsMs.p95 > 0)
  assert.equal(isolated.snapshotsMs, undefined)
})
