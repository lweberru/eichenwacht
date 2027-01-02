import test from 'node:test'
import assert from 'node:assert/strict'
import { Game } from '../server/game.js'
import { ability } from '../server/abilities.js'
import { pulseLife } from '../server/magic.js'
import { groupSpell } from '../server/combat.js'
import { checkHiding, climbPractice, earned, available } from '../server/practice.js'
import { catalog, exercises, pointsFor, practicePoints, train, weapons } from '../client/progression.js'
import { practiceInfo } from '../client/practiceGuide.js'

function setup() {
  const g = new Game({spawns:[]})
  const p = g.create('one','Mara')
  const s = g.login('one',()=>{})
  return {g,p,s}
}

test('All 47 skills have weights. Only weapon skills switch at 50. Old balances and fractional carry survive.', () => {
  const {p,g} = setup()
  assert.deepEqual(Object.keys(practicePoints).sort(),Object.keys(catalog).sort())
  for (const k in catalog) {
    const isWeapon = Object.hasOwn(weapons,k)
    assert.equal(pointsFor(k,49),isWeapon ? 1 : practicePoints[k])
    assert.equal(pointsFor(k,50),practicePoints[k])
    for (const lang of [false,true]) assert.doesNotMatch(practiceInfo(p,k,lang), /NaN|undefined|Infinity/)
  }
  p.skills.blade = 49
  p.practice = { blade:exercises(49)-1 }
  train(p,'blade')
  assert.equal(p.skills.blade,50)
  for (let i=0;i<10;i++) train(p,'blade','tactics','anatomy')
  assert.equal(p.practice.blade,14)
  assert.equal(p.practice.tactics,11.5)
  assert.equal(p.training.int,10)
  p.practice.anatomy = exercises(0)-0.25
  train(p,'anatomy')
  const copy = new Game(JSON.parse(JSON.stringify(g.db))).db.players.one
  assert.equal(copy.practice.anatomy,1.05)
  assert.equal(copy.skills.anatomy,1)
  assert.equal(copy.practice.blade,14)
  assert.match(practiceInfo(copy,'blade'),/1,4 je Einsatz/)
  assert.match(practiceInfo(copy,'blade',true),/1.4 per use/)
})

test('One exercise cannot skip a rank and never multiplies an attribute', () => {
  const {p,g} = setup()
  train(p,'firemaking')
  assert.equal(p.skills.firemaking,1)
  assert.equal(p.practice.firemaking,0)
  assert.equal(p.training.dex,1)
  p.skills.firemaking = 99
  p.practice.firemaking = 5499
  train(p,'firemaking')
  assert.equal(p.skills.firemaking,100)
  assert.equal(p.practice.firemaking,0)
  assert.equal(practiceInfo(p,'firemaking'),'')
  assert.ok(available(p,'tame',g.now,60000,'wolf'))
  assert.ok(!available(p,'tame',g.now+59999,60000,'wolf'))
  assert.ok(available(p,'tame',g.now+1,60000,'fox'))
  assert.ok(available(p,'tame',g.now+60000,60000,'wolf'))
})

test('Only effective healing trains once, independently of party size and pulse count', () => {
  const {g,p} = setup()
  const q = g.create('two','Maris')
  g.login('two',()=>{})
  q.lifeflow = { caster:p.id, power:3, next:g.now, until:g.now+8000 }
  pulseLife(g,q)
  assert.ok(!p.practice?.heal)
  q.hp = 5
  for (let i=0;i<4;i++) { g.now+=1000; pulseLife(g,q) }
  assert.equal(p.practice.heal,6)
  assert.equal(p.practice.magic,1)
  p.hp = 5
  groupSpell(g,p,'chorus',[p,q])
  assert.equal(p.practice.heal,12)
  assert.equal(p.practice.spirit,12)
  assert.equal(p.practice.magic,3)
  assert.equal(p.training.int,2)
  p.hp = q.hp = 100
  groupSpell(g,p,'chorus',[p,q])
  assert.equal(p.training.int,2)
})

test('Incoming magic trains once per enemy per second. Same source, own and non-magical hits do not double count.', () => {
  const {p,g} = setup()
  const foe = { id:'imp', type:'wolf', hp:50, x:p.x, z:p.z }
  g.hurt(p,1,p,true)
  g.hurt(p,1,foe,false)
  assert.ok(!p.practice?.resist)
  g.hurt(p,1,foe,true)
  g.hurt(p,1,foe,true)
  assert.equal(p.practice.resist,8)
  g.hurt(p,1,{...foe,id:'wolf2'},true)
  assert.equal(p.practice.resist,16)
  g.now+=1000
  g.hurt(p,1,foe,true)
  assert.equal(p.skills.resist,1)
  assert.equal(p.practice.resist,3)
})

test('Timed bonuses require real restoration and movement. Hiding finishes one original exercise.', () => {
  const {p,g,s} = setup()
  p.mp = 124
  ability(g,s,'meditation')
  assert.equal(p.practice.meditation,1)
  p.mp = 40
  g.now += 39999
  ability(g,s,'meditation')
  assert.equal(p.mp,40)
  assert.equal(p.practice.meditation,1)
  g.now++
  ability(g,s,'meditation')
  assert.equal(p.practice.meditation,7)
  ability(g,s,'music')
  assert.equal(p.practice.music,1)
  p.sp = 10
  g.now+=2500
  ability(g,s,'music')
  g.now+=2500
  ability(g,s,'music')
  assert.equal(p.practice.music,5)
  climbPractice(p,8,g.now)
  climbPractice(p,8,g.now)
  assert.equal(p.practice.climb,6)
  Object.assign(p,{ x:60,z:60 })
  ability(g,s,'hide')
  assert.equal(p.practice.hide,1)
  const dex = p.training.dex
  checkHiding(p,g.now+7999)
  assert.equal(p.practice.hide,1)
  checkHiding(p,g.now+8000)
  checkHiding(p,g.now+8100)
  assert.equal(p.practice.hide,8)
  assert.equal(p.training.dex,dex)
})

test('Resale and mixed market stacks consume only verified personal product credits, capped at five', () => {
  const {p,g,s} = setup()
  Object.assign(p,{ x:6,z:-2 })
  p.bag.wood=8
  earned(p,'wood',2)
  g.handle(s,{op:'sell',item:'wood',qty:7})
  assert.equal(p.bag.wood,1)
  assert.equal(p.practice.trade,11)
  assert.equal(p.earnedStock.wood,undefined)
  g.now+=3000
  g.handle(s,{op:'sell',item:'wood',qty:1})
  assert.equal(p.practice.trade,12)
})
