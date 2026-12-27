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
  assert.ok(tank.hp > 20 && human.hp > 20)
  assert.equal(mage.bag.lifeEssence, 1)
  g.now += 1500
  tank.hp = 1
  assert.ok(act(mage))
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
  assert.ok(human.hp > 25)
  assert.equal(mage.bag.herb,herbs-1)
  assert.equal(support(dps),false)
  g.now+=5500
  mage.bag.lifeEssence = mage.bag.herb = 0
  human.hp=20
  assert.ok(support(dps))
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
