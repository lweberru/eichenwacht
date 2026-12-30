import { advanceArt } from '../server/martial.js'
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
    p.artSupplies = {}
    Object.assign(p.bag, { lifeEssence: 5, herb: 5, nettle: 5, shard: 5, dew: 5 })
    return p
  })
  g.teams.groups.a = party.map(p => p.id)
  const [tank, human, mage, dps] = party
  const base = { x: 60, z: 58 }
  const boss = { id: 'bear', type: 'bear', elite: 'boss', ...base, base, hp: 950, max: 1000,
    target: tank.id, hurtAt: g.now }
  g.mobs.push(boss)
  tank.a = Math.PI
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
  assert.equal(mage.bag.lifeEssence, 3)
  assert.equal(dps.bag.lifeEssence, 5)
  assert.equal(human.bag.lifeEssence, 5)
  g.now += 1500
  assert.ok(act(mage))
  finishHealing(g, mage)
  assert.ok(tank.hp > 20 && human.hp > 20)
  assert.equal(mage.bag.lifeEssence, 1)
  g.now += 1500
  tank.hp = 1
  assert.ok(act(mage))
  finishHealing(g, mage)
  assert.ok(tank.hp > 1)
  assert.equal(mage.bag.herb, 4)
})

test('Ohne Lebensessenz übernimmt ein anderer Magier und erneuert keinen aktiven Lebensstrom', () => {
  const { g, mage, dps, tank, act } = setup()
  mage.bag.lifeEssence = mage.bag.herb = 0
  assert.equal(act(mage), false)
  assert.ok(act(dps))
  assert.equal(tank.lifeflow.caster, dps.id)
  g.now += 4000
  assert.equal(act(dps), false)
  assert.equal(dps.bag.lifeEssence, 4)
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
  mage.bag.lifeEssence = mage.bag.herb = mage.bag.shard = 0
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

test('Feldheiler versorgt ein verwundetes Teammitglied und rechnet die echten Kosten ab', async () => {
  const { fieldSupport } = await import('../server/agentTactics.js')
  const {g,tank,mage,human,dps,boss} = setup()
  delete boss.elite
  const party = [tank,human,mage,dps]
  const support = q => fieldSupport(g,{s:g.online.get(q.id),style:{heal:0.7}},party,boss)
  human.hp = 25
  const herbs = mage.bag.herb
  assert.equal(support(dps),false)
  assert.ok(support(mage))
  finishHealing(g, mage)
  assert.ok(human.hp > 25)
  assert.equal(mage.bag.herb,herbs-1)
  assert.equal(support(dps),false)
  g.now+=5500
  mage.bag.lifeEssence = mage.bag.herb = 0
  human.hp=20
  assert.ok(support(dps))
  finishHealing(g, dps)
  assert.equal(dps.bag.herb,4)
})

test('Angriff auf die hintere Reihe hat Vorrang, unbeteiligte Monster bleiben unbehelligt', async () => {
  const {partyThreat,fieldSupport} = await import('../server/agentTactics.js')
  const {g,tank,mage,human,dps,boss} = setup()
  delete boss.elite
  const party = [tank,human,mage,dps]
  const wolf = {...boss,id:'wolf',type:'wolf',target:mage.id}
  const stray = {...wolf,id:'stray',hp:1,target:null}
  g.mobs.push(wolf,stray)
  assert.equal(partyThreat(g,tank,party,[boss,wolf,stray],()=>true,boss),wolf)
  assert.equal(partyThreat(g,tank,party,[boss,wolf,stray],q=>q!==wolf,boss),boss)
  const before = tank.sp
  assert.ok(fieldSupport(g,{s:g.online.get(tank.id)},party,wolf))
  assert.equal(wolf.target,tank.id)
  assert.equal(tank.sp,before-taunt.cost)
})

test('Fernkämpfer sucht hinter dem Tank Deckung, respektiert Fesseln und Hindernisse', async () => {
  const {fallBack}=await import('../server/agentTactics.js')
  const {g,tank,mage,boss}=setup()
  delete boss.elite
  Object.assign(tank,{x:70,z:-17})
  Object.assign(mage,{x:69,z:-17})
  Object.assign(boss,{x:67,z:-17,target:mage.id})
  const r={s:g.online.get(mage.id),style:{drink:0.5}}
  const move=()=>fallBack(g,r,[tank,mage],boss)
  mage.rootUntil=g.now+1500
  assert.equal(move(),false)
  g.now+=1600
  g.db.homes.push({x:71,z:-17,r:1})
  assert.equal(move(),false)
  g.db.homes.pop()
  assert.ok(move())
  assert.ok(r.s.goal.x>tank.x)
  assert.equal(move(),false)
})

test('Aufstellung · Fernkampf seitlich hinter der Front, Heilung weiter hinten, mit Deckung und Gefahren', async () => {
  const { takePosition } = await import('../server/agentTactics.js')
  const {g,tank,mage,human,dps,boss} = setup()
  Object.assign(tank,{x:129,z:-308})
  Object.assign(boss,{x:129,z:-310,base:{x:129,z:-310},elite:'champion'})
  const party = [tank,human,mage,dps]
  const move = (q,opts={}) => takePosition(g,{s:g.online.get(q.id),...opts},party,boss)
  for (const q of [mage,human,dps]) Object.assign(q,{x:129,z:-307})
  const goal = q => g.online.get(q.id).goal
  assert.ok(!move(tank))
  assert.ok(!move(mage,{hazards:[{}]}))
  g.db.homes.push({x:129,z:-305,r:1})
  assert.ok(!move(mage))
  g.db.homes.pop()
  for (const q of [mage,human,dps]) assert.ok(move(q),q.name)
  assert.ok(goal(mage).z > goal(dps).z && goal(dps).z > tank.z+4)
  assert.ok(goal(human).x < tank.x && goal(dps).x > tank.x)
  assert.ok(Math.hypot(goal(mage).x-tank.x,goal(mage).z-tank.z)<10)
  Object.assign(mage,goal(mage))
  assert.ok(!move(mage))
  Object.assign(dps,{x:129,z:-313})
  assert.ok(move(dps))
  assert.ok(Math.abs(goal(dps).x-boss.x)>3 && goal(dps).z===dps.z)
})

test('Abgesprochene Rollen steuern Heilung, Ersatz und Verspotten auch am Weltboss', async () => {
  const { fieldSupport } = await import('../server/agentTactics.js')
  const {g,tank,mage,human,dps,boss,act} = setup()
  const party = [tank,human,mage,dps]
  const assign = (p,key) => g.online.get(p.id).teamRole={team:p.team,key}
  const support = q => fieldSupport(g,{s:g.online.get(q.id),style:{heal:0.65}},party,boss)
  tank.hp = 10
  assign(dps,'heal')
  assert.equal(act(mage),false)
  assert.ok(act(dps))
  finishHealing(g, dps)
  g.now+=6000
  boss.elite='champion'
  tank.hp=10
  assert.equal(support(mage),false)
  assert.ok(support(dps))
  finishHealing(g, dps)
  g.now+=6000
  tank.hp=10
  dps.mp=0
  assign(mage,'damage')
  assert.equal(support(mage),false)
  delete g.online.get(mage.id).teamRole
  assert.ok(support(mage))
  finishHealing(g, mage)
  g.now+=5000
  tank.hp=maxima(tank).hp
  human.weapon='blade'
  boss.target=mage.id
  assign(human,'tank')
  assert.equal(support(tank),false)
  assert.equal(boss.target,mage.id)
  assign(tank,'damage')
  delete g.online.get(human.id).teamRole
  assert.equal(support(tank),false)
  assign(tank,'tank')
  assert.ok(support(tank))
  assert.equal(boss.target,tank.id)
})

function finishHealing(g, p) {
  const s = g.online.get(p.id)
  assert.ok(s.art?.spell)
  g.now = s.art.release
  advanceArt(g, s)
}
