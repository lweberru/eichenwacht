import test from 'node:test'
import assert from 'node:assert/strict'
import { Game } from '../server/game.js'
import { strength } from '../server/frontier.js'
import { weapons } from '../client/progression.js'
import { dist } from '../client/world.js'
import { sight, species } from '../client/depths.js'

function encounter() {
  const g = new Game({ spawns: [] })
  g.rules.weather = 'sun'
  // Clear, level ground east of the spawn, away from roads and protected areas.
  const base = { x: -90, z: 185 }
  const wolf = {
    ...base,
    base,
    id: 'wolf',
    type: 'wolf',
    level: 2,
    rangeId: 'pack',
    hp: species.wolf.hp,
    max: species.wolf.hp,
  }
  g.mobs = [wolf]
  const p = g.create('Scout', 'Scout')
  Object.assign(p, { x: base.x + 20, z: base.z, weapon: 'magic' })
  const s = g.login('Scout', () => {})
  const tick = () => g.tick(0.05, g.now + 50)
  const move = (run) => g.handle(s, { op: 'move', dx: 1, dz: 0, run })
  return { g, p, s, wolf, tick, move }
}

test('A wolf closes a 20 m gap against a retreating caster without gaining attack reach', () => {
  const { g, p, wolf, tick, move } = encounter()
  // Use low damage to isolate the chase from kill time. 196 ticks cover 54.88 m at 5.6 m/s.
  for (let i = 0; i < 196 && !p.lastHit; i++) {
    if (i % 20 === 0) {
      move(false)
      if (dist(wolf, p) <= 21) g.hit(p, wolf, 1, true)
    }
    tick()
    assert.ok(Math.abs(p.x - wolf.base.x - 20 - (i + 1) * 0.28) < 0.01)
  }
  assert.ok(p.lastHit, 'wolf should get a normal melee attack before the caster reaches 75 m')
  assert.ok(dist(p, wolf) <= 1.52)
  assert.equal(wolf.attackAt - g.now, 1300)
})

test('A slow still buys distance against a pursuing wolf', () => {
  const { g, p, wolf, tick, move } = encounter()
  p.x = wolf.x + 12
  wolf.slow = g.now + 4100
  for (let i = 0; i < 80; i++) {
    if (i % 20 === 0) {
      move(false)
      if (dist(wolf, p) <= 21) g.hit(p, wolf, 1, true)
    }
    tick()
  }
  assert.ok(dist(p, wolf) > 12)
  assert.ok(!p.lastHit)
})

test('Breaking off and sprinting escapes the wolf, which returns even with no players nearby', () => {
  const { g, p, s, wolf, tick, move } = encounter()
  g.hit(p, wolf, 1, true)
  let furthest = 0
  for (let i = 0; i < 200; i++) {
    if (i % 20 === 0) move(true)
    tick()
    furthest = Math.max(furthest, dist(wolf, wolf.base))
  }
  assert.ok(furthest > 5)
  assert.ok(dist(p, wolf.base) > 105)
  assert.ok(!p.lastHit)
  g.leave(s, true)
  for (let i = 0; i < 600 && dist(wolf, wolf.base) > 3; i++) tick()
  assert.ok(!wolf.target)
  assert.ok(dist(wolf, wolf.base) <= 3)
})

test('New hits cannot pull a retreating wolf indefinitely away from its spawn', () => {
  const { g, p, wolf, tick } = encounter()
  // Keep the attacker in range until the wolf breaks off, then hold position and keep firing.
  let furthest = 0
  for (let i = 0; i < 800; i++) {
    p.x = wolf.base.x + furthest + 10
    if (i % 20 === 0 && dist(wolf, p) <= 21) g.hit(p, wolf, 1, true)
    tick()
    const d = dist(wolf, wolf.base)
    furthest = Math.max(furthest, d)
    if (furthest > 35 && d <= 3) break
  }
  assert.ok(furthest > 35 && furthest <= 100, 'pursuit must be persistent but bounded')
  assert.ok(dist(wolf, wolf.base) <= 3)
  assert.ok(!wolf.target && !p.lastHit)
})

test('Normal staff, bow and crossbow shots from maximum range draw a level four wolf into melee', () => {
  for (const weapon of ['magic', 'archery', 'crossbow']) {
    const { g, p, s, wolf, tick, move } = encounter()
    const stats = strength({ x: -310, z: 0, type: 'wolf' })
    Object.assign(wolf, stats, { hp: stats.max })
    const { item, range } = weapons[weapon]
    if (item) p.bag[item] = 1
    g.handle(s, { op: 'weapon', item: weapon })
    assert.equal(p.weapon, weapon)
    g.now += 2000
    // Guarantee contact even if the wolf takes a lateral step before the first hit.
    g.attackRoll = () => 0.21
    g.now += 720000 - g.now % 1440000
    p.x = wolf.x + range
    for (let i = 0; i < 160 && !p.lastHit && wolf.hp > 0; i++) {
      if (i % 20 === 0) g.handle(s, { op: 'move', dx: 1, dz: 0, facing: -Math.PI / 2 })
      if (i % 4 === 0) g.handle(s, { op: 'act', key: 1, id: wolf.id })
      tick()
    }
    assert.ok(wolf.hp > 0 && wolf.hp < stats.max, weapon)
    assert.ok(p.lastHit && dist(wolf, p) <= 1.52, weapon)
    assert.equal(wolf.max, stats.max)
    assert.equal(wolf.strike, stats.strike)
  }
})

test('A rush warns first, a slow interrupts it and a second attacker cannot reset recovery', () => {
  const { g, s, p, wolf, tick } = encounter()
  p.x = wolf.x + 12
  const view = () => g.snapshot(s).entities.find((o) => o.id === wolf.id)
  g.hit(p, wolf, 1)
  tick()
  const ready = wolf.rushReady
  const warning = view().rushAt
  assert.ok(warning - g.now >= 550 && warning - g.now <= 850)
  while (g.now < warning) tick()
  assert.ok(!view().rushAt)
  const before = wolf.x
  tick()
  assert.ok(wolf.x - before > 0.55)
  wolf.slow = g.now + 100
  tick()
  assert.ok(wolf.x - before < 0.7)
  const ally = g.create('Hunter', 'Hunter')
  g.login('Hunter', () => {})
  Object.assign(ally, { x: p.x, z: p.z + 1 })
  g.hit(ally, wolf, 1)
  tick()
  assert.equal(wolf.target, p.id)
  p.invisibleUntil = g.now + 1000
  g.hit(ally, wolf, 1)
  tick()
  assert.equal(wolf.target, ally.id)
  assert.equal(wolf.rushReady, ready)
  assert.ok(!view().rushAt)
})

test('Burning does not renew a rush after the attacker stops firing', () => {
  const { g, p, wolf, tick, move } = encounter()
  g.hit(p, wolf, 1)
  wolf.burn = { by: p.id, dmg: 1, next: g.now + 1000, until: g.now + 5000 }
  for (let i = 0; i < 64; i++) {
    if (i % 20 === 0) move(false)
    tick()
  }
  assert.equal(wolf.hp, wolf.max - 4)
  const before = wolf.x
  tick()
  assert.ok(wolf.x > before && wolf.x - before < 0.2)
  assert.ok(!p.lastHit)
})

test('A hill leaves only a brief last sighting, hiding removes even that', () => {
  const { g, p, wolf, tick } = encounter()
  Object.assign(wolf, { x: -25, z: -32, base: { x: -25, z: -32 } })
  Object.assign(p, { x: -25, z: -36 })
  assert.ok(sight(wolf, p))
  g.hit(p, wolf, 1)
  tick()
  p.z = -43
  assert.ok(!sight(wolf, p))
  tick()
  assert.ok(!wolf.target)
  assert.equal(wolf.chase.seen.z, -36)
  p.z = -36
  tick()
  assert.equal(wolf.target, p.id)
  p.hidden = g.now + 3000
  tick()
  assert.ok(!wolf.chase && !wolf.target && wolf.homeward)
})

test('A passer-by does not trigger a sprint and a starter wolf remains easier to escape', () => {
  const { g, p, wolf, tick, move } = encounter()
  wolf.level = 1
  p.x = wolf.x + 7
  tick()
  assert.equal(wolf.target, p.id)
  assert.ok(!wolf.chase)
  g.hit(p, wolf, 1)
  for (let i = 0; i < 80; i++) {
    if (i % 20 === 0) move(true)
    tick()
  }
  assert.ok(!p.lastHit && dist(wolf, p) > 7)
})

function packMate(g,wolf,id,dx,attrs={}) {
  const base={x:wolf.x+dx,z:wolf.z}
  const a={...wolf,...base,base,id,...attrs}
  g.mobs.push(a)
  return a
}

test('Direkter Fernangriff ruft die zwei nächsten freien Rudelwölfe, ohne Kettenalarm oder Extrasprint',()=>{
  const {g,p,wolf,tick}=encounter()
  wolf.x = wolf.base.x = -73
  p.x = -53
  const reserve=packMate(g,wolf,'reserve',-14)
  const a=packMate(g,wolf,'a',-3)
  const b=packMate(g,wolf,'b',10)
  const far=packMate(g,wolf,'far',-20)
  g.hit(p,wolf,1,true)
  const x=a.x
  tick()
  assert.equal(a.target,p.id)
  assert.equal(b.target,p.id)
  assert.ok(a.x>x && a.x-x<=0.18)
  assert.ok(!a.chase && !b.chase)
  g.hit(p,a,1,true)
  for(let i=0;i<20;i++) tick()
  assert.ok(!reserve.target && !far.target)
  p.invisibleUntil=g.now+5000
  tick()
  assert.ok(!b.target && !b.retaliation)
})

test('Auch ein tödlicher Treffer ruft im Startgebiet nur einen Helfer. Schutz und fremde Rudel bleiben gültig',()=>{
  const {g,p,wolf,tick}=encounter()
  wolf.level=1
  const ignored=[{rangeId:'other'},{type:'fox'},{elite:'champion'},{peace:g.now+10000},{tamer:'other'},
    {trust:{until:g.now+5000}},{pet:true},{homeward:{locked:true}},{target:'other'},{hp:0},
    {eventId:'raid'},{stunnedUntil:g.now+2000},{owner:'other'}]
    .map((attrs,i)=>packMate(g,wolf,'ignore'+i,1,attrs))
  const a=packMate(g,wolf,'a',4),b=packMate(g,wolf,'b',6)
  g.hit(p,wolf,1000,true)
  assert.ok(wolf.hp<=0)
  assert.equal(a.target,p.id)
  assert.ok(!b.target)
  assert.ok(ignored.every(m=>m.target!==p.id))
  g.mobs=[a,b]
  Object.assign(p,{x:0,z:0})
  tick()
  assert.ok(!a.target)
})

test('Kein Rudelruf durch Schaden über Zeit oder verborgene Angreifer. Helfer lassen Flüchtende ziehen',()=>{
  const {g,p,wolf,tick}=encounter()
  const a=packMate(g,wolf,'a',3)
  g.hit(p,wolf,1,true,false,true)
  assert.ok(!a.target && !a.warned)
  p.hidden=g.now+1000
  g.hit(p,wolf,1,true)
  assert.ok(!a.target)
  p.hidden=0
  g.hit(p,wolf,1,true)
  assert.equal(a.target,p.id)
  p.x+=100
  for(let i=0;i<200;i++) tick()
  assert.ok(!a.target && !a.chase && dist(a,a.base)<4)
})
