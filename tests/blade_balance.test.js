import test from 'node:test'
import assert from 'node:assert/strict'
import { Game } from '../server/game.js'
import { techniques, techniqueRange } from '../client/combat.js'
import { gear } from '../client/gear.js'
import { dist } from '../client/world.js'

test('Wuchthieb lunges up to 4.6 m toward targets safely', () => {
  assert.equal(techniques.blade[0].effect, 'lunge')
  assert.equal(techniqueRange('blade', techniques.blade[0]), 4.6)

  const g = new Game()
  const p = g.create('tok_lunge', 'Klinge')
  const s = g.login('tok_lunge', () => true)
  p.x = 60
  p.z = 60
  p.skills.blade = 30
  const mob = { id: 'orc_lunge', type: 'orc', x: 60, z: 64.4, base: { x: 60, z: 64.4 }, hp: 200, max: 200, a: 0 }
  g.mobs.push(mob)

  assert.ok(Math.abs(dist(p, mob) - 4.4) < 0.01)
  g.handle(s, { op: 'weapon', item: 'blade' })
  g.now += 200
  g.handle(s, { op: 'act', key: 1, special: 0, id: mob.id })
  // Lunge closed the gap from 4.4 m down to ~1.9 m!
  assert.ok(dist(p, mob) < 2.2, 'expected lunge to close distance, got ' + dist(p, mob))
})

test('Klingenwall clears existing slow and halves new slows, and melee + shield mitigates ranged projectiles', () => {
  const g = new Game()
  const a = g.create('tok_k', 'Ritter')
  const sa = g.login('tok_k', () => true)
  const b = g.create('tok_b', 'Schütze')
  const sb = g.login('tok_b', () => true)
  a.x = 60
  a.z = 60
  a.skills.blade = 50
  b.x = 66
  b.z = 60
  b.skills.archery = 50

  // Klingenwall clears active slow immediately.
  a.slow = g.now + 4000
  g.handle(sa, { op: 'weapon', item: 'blade' })
  g.now += 200
  g.handle(sa, { op: 'act', key: 1, special: 1 })
  assert.ok(a.brace > g.now)
  assert.equal(a.slow, 0)

  // New slow while braced is halved (PvP snare 1300 ms -> 650 ms).
  const bowKey = Object.keys(gear).find((k) => gear[k].slot === 'archery')
  b.bag[bowKey] = 1
  b.bag.arrow = 20
  b.equipment = { archery: bowKey }
  g.handle(sb, { op: 'weapon', item: 'archery' })
  g.attackRoll = () => 0
  g.now += 200
  b.a = Math.atan2(a.x - b.x, a.z - b.z)
  g.handle(sb, { op: 'act', key: 1, special: 1, id: a.id })
  for (let i = 0; i < 40; i++) {
    g.now += 50
    g.projectiles.tick()
  }
  assert.ok(a.slow > 0 && a.slow <= g.now + 700, 'slow should be halved while braced')

  // Shield reduces ranged projectile damage when wielding a melee weapon (-15% PvE, -4% PvP).
  const shieldKey = Object.keys(gear).find((k) => gear[k].slot === 'shield')
  a.bag[shieldKey] = 1
  a.equipment = { shield: shieldKey }
  a.brace = 0
  a.weapon = 'blade'
  const meleeDmg = g.duelDamage(a, 50, false, false)
  const rangedDmg = g.duelDamage(a, 50, false, true)
  assert.ok(rangedDmg < meleeDmg, `expected shield+melee to reduce PvP ranged dmg (${rangedDmg} < ${meleeDmg})`)
  const pveMelee = g.damage(a, 40, false, 0, false)
  const pveRanged = g.damage(a, 40, false, 0, true)
  assert.ok(pveRanged < pveMelee, `expected shield+melee to reduce PvE ranged dmg (${pveRanged} < ${pveMelee})`)

  // Holding a bow while wearing a shield does NOT grant the melee shield projectile bonus.
  a.weapon = 'archery'
  assert.equal(g.damage(a, 40, false, 0, true), pveMelee)
})
