import test from 'node:test'
import assert from 'node:assert/strict'
import { Game } from '../server/game.js'
import { martialAttack } from '../server/agentMartial.js'
import { maxima } from '../client/progression.js'
import { taunt } from '../client/combat.js'

function setup() {
  const g = new Game({ spawns: [] }, { martial: true, trialKit: true })
  g.now += 720000 - g.now % 1440000
  const party = ['Alva', 'Bero', 'Cara', 'Dora'].map((name, i) => {
    const p = g.create(name, name)
    g.login(name, () => true)
    Object.assign(p, { x: 60, z: 60 + i, team: 'a', automated: i !== 1, weapon: i ? 'magic' : 'blade' })
    p.skills.magic = 50
    p.hp = maxima(p).hp
    p.book = ['heal', 'chorus', 'lifeflow', 'aegis']
    Object.assign(p.bag, { herb: 5, nettle: 5, shard: 5, dew: 5 })
    return p
  })
  g.teams.groups.a = party.map(p => p.id)
  const [tank, human, mage, dps] = party
  const base = { x: 60, z: 58 }
  const boss = { id: 'bear', type: 'bear', elite: 'boss', ...base, base, hp: 950, max: 1000,
    target: tank.id, hurtAt: g.now }
  g.mobs.push(boss)
  const act = (p, team = party) => martialAttack(g, { s: g.online.get(p.id) }, boss, team)
  return { g, tank, human, mage, dps, boss, act }
}

test('Nur ein KI-Magier schützt und heilt mit eigenen Vorräten. Die Spielerauswahl bleibt frei.', () => {
  const { g, tank, human, mage, dps, act } = setup()
  g.hunts.quakes = { warningFor: () => ({ until: g.now + 2200 }) }
  tank.hp = human.hp = 20
  assert.equal(act(dps), false)
  assert.ok(act(mage))
  assert.ok(tank.aegis > g.now && human.aegis > g.now)
  assert.equal(mage.bag.shard, 4)
  assert.equal(dps.bag.shard, 5)
  assert.equal(human.bag.shard, 5)
  g.now += 1500
  assert.ok(act(mage))
  assert.ok(tank.hp > 20 && human.hp > 20)
  assert.equal(mage.bag.dew, 4)
  g.now += 1500
  tank.hp = 1
  assert.ok(act(mage))
  assert.ok(tank.hp > 1)
  assert.equal(mage.bag.herb, 3)
})

test('Ohne Kräuter übernimmt ein anderer Magier und erneuert keinen aktiven Lebensstrom', () => {
  const { g, mage, dps, tank, act } = setup()
  mage.bag.herb = 0
  assert.equal(act(mage), false)
  assert.ok(act(dps))
  assert.equal(tank.lifeflow.caster, dps.id)
  g.now += 4000
  assert.equal(act(dps), false)
  assert.equal(dps.bag.herb, 4)
})

test('Keine Unterstützung solo, bei Champions, vor Kampfbeginn oder ohne Zutaten', () => {
  const { g, boss, mage, tank, act } = setup()
  tank.hp = 10
  assert.equal(act(mage, [mage]), false)
  boss.elite = 'champion'
  assert.equal(act(mage), false)
  boss.elite = 'boss'
  boss.hurtAt = 0
  assert.equal(act(mage), false)
  boss.hurtAt = g.now
  g.martial = false
  assert.equal(act(mage), false)
  g.martial = true
  mage.bag.herb = mage.bag.shard = 0
  assert.equal(act(mage), false)
  assert.equal(tank.hp, 10)
})

test('Nahkämpfer zieht den Boss vom Magier und bereitet bei Warnung das erlernte Banner vor', () => {
  const { g, boss, mage, tank, act } = setup()
  boss.target = mage.id
  const sp = tank.sp
  assert.ok(act(tank))
  assert.equal(boss.target, tank.id)
  assert.equal(tank.sp, sp - taunt.cost)
  g.now += 800
  tank.arts.push('N24')
  g.hunts.quakes = { warningFor: () => ({ until: g.now + 2200 }) }
  assert.ok(act(tank))
  assert.equal(g.online.get(tank.id).art.id, 'N24')
})
