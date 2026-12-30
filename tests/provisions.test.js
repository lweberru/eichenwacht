import test from 'node:test'
import assert from 'node:assert/strict'
import { Game } from '../server/game.js'
import { championSupplies, recordUse, supplyHistory } from '../server/provisions.js'
import { supplyPlan, supplyTargets, batchMs } from '../client/provisions.js'
import { arts, usesLeft, starterSalts } from '../client/martial.js'
import { catalog } from '../client/martialEconomy.js'
import { byproduct, exercises } from '../client/progression.js'
import { craftingQuantity } from '../client/equipment.js'
import { spells } from '../client/world.js'
import { supplyPanel } from '../client/supplyPanel.js'
import { shortcut } from '../client/bindings.js'

function setup() {
  const g = new Game({ spawns: [] }, { martial: true })
  const p = g.create('a', 'Alva')
  const s = g.login('a', () => true)
  p.artSupplies = {}
  p.bag = { resin: 15, nettle: 10, herb: 10, wood: 12, ore: 12 }
  const act = m => g.handle(s, m)
  const start = (targets = { emberSalt: 20 }, group = 'magic', alternative = 'nettle') =>
    act({ op:'supplies', group, targets, alternative })
  const tick = (ms = batchMs) => g.tick(.05, g.now + ms)
  return { g, p, s, act, start, tick }
}

test('All books use a single material and the remaining uses include bound doses and full series', () => {
  const { p } = setup()
  const book = { ...arts, ...spells }
  assert.equal(Object.keys(book).length, 83)
  for (const ability of Object.values(book)) assert.equal(Object.keys(ability.cost).length, 1)
  p.bag.emberSalt = 6
  p.artSupplies = { emberSalt: 1, arrow: 11 }
  assert.equal(usesLeft(p, spells.meteor.cost), 3)
  assert.equal(usesLeft(p, arts.F10.cost), 2)
  assert.equal(usesLeft(p, spells.meteor.cost, true), '∞')
  assert.equal(shortcut(p, 'fire').count, 7)
  p.weapon = 'magic'
  p.freeCombat = true
  assert.equal(shortcut(p, 'fire').count, '∞')
})

test('Salt yields and random fishing bonuses have deterministic boundaries', () => {
  const { recipes } = catalog(true)
  for (const [id, values] of Object.entries({emberSalt:[5,6,7,8], stormSalt:[8,10,12,14],
    frostSalt:[12,15,18,21], lifeEssence:[5,6,7,8]})) {
    assert.deepEqual([0,25,60,90].map(alchemy => craftingQuantity({skills:{alchemy}}, recipes[id])), values)
  }
  assert.equal(byproduct('fish', 75, .324), 7)
  assert.equal(byproduct('fish', 75, .325), 5)
  assert.equal(byproduct('wood', 100, .399), 5)
  assert.equal(byproduct('ore', 0, .1), 2)
})

test('A queued batch costs time, trains once and recalculates yield after a rank up', () => {
  const { g,p,s,start,tick } = setup()
  p.skills.alchemy = 24
  p.practice = { alchemy: exercises(24)-1 }
  start({emberSalt:11})
  assert.equal(s.supplyJob.total, 3)
  tick(599)
  assert.equal(p.bag.emberSalt, undefined)
  assert.equal(p.bag.nettle, 10)
  tick(1)
  assert.equal(p.skills.alchemy, 25)
  assert.equal(p.bag.emberSalt, 5)
  assert.equal(g.snapshot(s).supplyJob.done, 1)
  tick()
  assert.equal(p.bag.emberSalt, 11)
  assert.equal(p.bag.nettle, 8)
  assert.equal(p.practice.alchemy, 3) // One point carried from the first batch.
  assert.equal(s.supplyJob, undefined)
})

test('A series does not double spend, accelerate on repeated starts or train for free', () => {
  const { p,s,act,start,tick } = setup()
  start()
  tick(250)
  start()
  act({op:'craft',item:'emberSalt'})
  tick(350)
  assert.equal(p.bag.emberSalt,5)
  assert.equal(p.practice.alchemy,2)
  delete p.bag.nettle
  tick()
  assert.ok(!s.supplyJob)
  assert.equal(p.practice.alchemy,2)
  assert.equal(p.bag.resin,14)
})

test('Cancel, combat, movement, death and logout preserve only finished batches', () => {
  for (const action of ['cancel','combat','move','death','logout']) {
    const { p,s,act,start,tick,g } = setup()
    start()
    tick()
    if (action === 'cancel') act({op:'supplies',stop:true})
    if (action === 'combat') p.watchUntil = g.now + 12000
    if (action === 'move') act({op:'move',dx:1,dz:0})
    if (action === 'death') p.hp = 0
    if (action === 'logout') {
      g.leave(s, true)
      assert.ok(!g.login('a',()=>true).supplyJob)
    }
    tick(5000)
    assert.equal(p.bag.emberSalt,5,action)
    assert.equal(p.practice.alchemy,2,action)
    assert.ok(!s.supplyJob,action)
  }
})

test('Only permitted targets and unlocked recipes can be ordered. The selected plant is explicit.', () => {
  const { p,s,start,tick } = setup()
  for (const row of [{gold:5},{sword:1},{constructor:2},{arrow:1},{emberSalt:1.5},{mana:-1},{emberSalt:1e6}]) {
    start(row)
    tick()
    assert.ok(!s.supplyJob)
  }
  start({runeSteel:20},'melee')
  tick()
  assert.ok(!s.supplyJob)
  p.bag.sunleaf = 1
  start({emberSalt:10}, 'magic','sunleaf')
  assert.equal(s.supplyJob.total,1)
  tick()
  assert.ok(!p.bag.sunleaf)
  assert.equal(p.bag.nettle,10)
  assert.equal(p.bag.emberSalt,5)
})

test('The school plan allocates ingredients once, subtracts stock and scales recorded use', () => {
  const { p,start,tick } = setup()
  p.weapon='crossbow'
  p.bag.crossbow=1
  p.equipment={ranged:'crossbow'}
  p.bag.ore=3
  p.artSupplies.arrow=12
  const plan=supplyPlan(p,'ranged',{arrow:36,fireTip:8},'nettle')
  assert.equal(plan.total,2)
  assert.equal(plan.missing.ore,3)
  start({arrow:36,fireTip:8},'ranged')
  tick()
  tick()
  assert.equal(p.bag.arrow,24)
  assert.deepEqual([p.weapon,!!p.automated,!!p.freeCombat],['crossbow',false,false])
  for(let i=0;i<60;i++) recordUse(p,{arrow:1},1000*(i+1))
  assert.equal(supplyTargets('ranged',10,supplyHistory(p).ranged).arrow,600)
  assert.equal(supplyTargets('ranged',30,supplyHistory(p).ranged).arrow,1800)
  p.weapon='blade'
  start({weaponOil:4},'melee')
  tick()
  assert.equal(p.bag.weaponOil,4)
})

test('Champion credit is conserved across players, reloads and weapon changes', () => {
  const { g,p }=setup()
  const q=g.create('b','Bero')
  q.artSupplies={}
  q.weapon='magic'
  const split=[{p,weight:1},{p:q,weight:1}]
  championSupplies(g,split)
  assert.equal(p.kitCredit,.5)
  assert.deepEqual(q.artSupplies,{})
  const restored=new Game(JSON.parse(JSON.stringify(g.db)),{martial:true})
  const a=restored.db.players.a,b=restored.db.players.b
  a.weapon='crossbow'
  championSupplies(restored,[{p:a,weight:1},{p:b,weight:1}])
  assert.equal(a.artSupplies.huntingCord,2)
  assert.equal(b.artSupplies.emberSalt,3)
  assert.equal(b.kitCredit,0)
})

test('Existing pouches receive starting salts once, including after all doses are spent', () => {
  const {g,p}=setup()
  delete p.saltsGranted
  p.artSupplies={arrow:2}
  const reboot=game=>new Game(JSON.parse(JSON.stringify(game.db)),{martial:true})
  const loaded=reboot(g)
  assert.deepEqual(loaded.db.players.a.artSupplies,{arrow:2,...starterSalts})
  loaded.db.players.a.artSupplies={}
  assert.deepEqual(reboot(loaded).db.players.a.artSupplies,{})
})

test('Kampfvorrat unterscheidet Kampfzeit, eigene Ziele und Kräuter je Schule', () => {
  const { p } = setup()
  const state = { me: p, artActions: true }
  const panel = supplyPanel(() => {})
  panel.reset(state, 'emberSalt')
  panel.click(state, 'minutes.20')
  assert.match(panel.view(state), /minutes.20" aria-pressed="true"/)
  assert.match(panel.view(state), /Kraut für Glutsalz · Mondtrank/)
  panel.click(state, 'herb.sunleaf')
  assert.match(panel.view(state), /Pro Ansatz 1 × Sonnenblatt · gleicher Ertrag/)
  panel.click(state, 'less.emberSalt')
  const custom = panel.view(state)
  assert.match(custom, /custom" aria-pressed="true"/)
  assert.doesNotMatch(custom, /minutes.\d+" aria-pressed/)
  panel.click(state, 'minutes.20')
  assert.doesNotMatch(panel.view(state), /custom" aria-pressed/)
  assert.match(panel.view(state), /Die Mengen gelten für etwa 20 Minuten Kampf/)
  assert.match(panel.view(state), /herb.sunleaf" aria-pressed="true"/)
  for (const action of ['custom', 'more.emberSalt', 'skip.emberSalt']) {
    panel.click(state, action)
    assert.match(panel.view(state), /custom" aria-pressed="true"/)
    panel.click(state, 'minutes.30')
    assert.match(panel.view(state), /minutes.30" aria-pressed="true"/)
  }
  for (const [group, recipes] of [['melee','Kraftsalbe · Kampfpulver'], ['ranged','Giftessenz · Jagdschnur']]) {
    panel.click(state, 'group.' + group)
    panel.click(state, 'herb.lily')
    assert.ok(panel.view(state).includes('Kraut für ' + recipes))
  }
})

test('Sonnenblatt wird pro Ansatz Glutsalz verbraucht und schont die Silbernessel', () => {
  const { p, start, tick } = setup()
  p.bag.sunleaf = 1
  const qty = craftingQuantity(p, catalog(true).recipes.emberSalt)
  start({emberSalt: 2 * qty}, 'magic', 'sunleaf')
  tick()
  tick()
  assert.equal(p.bag.sunleaf || 0, 0)
  assert.equal(p.bag.nettle, 10)
  assert.equal(p.bag.resin, 14)
  assert.equal(p.bag.emberSalt, qty)
})
