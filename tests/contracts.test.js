import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Game} from '../server/game.js'
import {markets,price,sellPrice} from '../client/world.js'
import {shopPrice} from '../client/reputation.js'
import {sellSurplus} from '../server/agentMarket.js'
import {expireContracts} from '../server/contracts.js'
import {deleteOwned} from '../server/deletion.js'

function setup(){
  const rules={adventures:true,martial:true}
  const g=new Game({spawns:[]},rules)
  const [a,b,c]=['Ada','Bela','Cara'].map(key=>{
    const p=g.create(key,key)
    Object.assign(p,{x:markets[0].x,z:markets[0].z,onboarding:{dismissed:true},bag:{wood:8,ore:10,gold:100}})
    return g.login(key,()=>{})
  })
  const post={op:'contract',action:'post',gold:12,balance:100,item:'sword',qty:1,hours:1}
  const act=(s,m)=>{g.now+=1000;g.handle(s,m)}
  const fill=(s,id)=>act(s,{op:'contract',action:'fill',id})
  return {g,rules,a,b,c,post,act,fill}
}
test('An empty board, prepaid craft, duplicate submission and two simultaneous deliveries',()=>{
  const {g,a,b,c,post,act,fill}=setup()
  assert.deepEqual(g.snapshot(a).contracts,[])
  act(a,post)
  act(a,post)
  assert.deepEqual(a.p.bag,{wood:6,ore:6,gold:88})
  assert.equal(g.db.contracts.length,1)
  const {id}=g.db.contracts[0]
  fill(a,id)
  b.p.skills.smith=55
  b.p.bag.sword=1
  fill(b,id)
  fill(c,id)
  assert.equal(g.db.contracts.length,0)
  assert.equal(a.p.bag.sword,1)
  assert.equal(a.p.makers.sword,b.p.name)
  assert.equal(b.p.bag.sword,1)
  assert.equal(b.p.bag.gold,112)
  assert.equal(c.p.bag.gold,100)
})
test('Escrow survives save and is returned only once on expiry, cancellation or character deletion cleanup',()=>{
  const {g,rules,a,b,act,post}=setup()
  act(a,post)
  const copy=new Game(JSON.parse(JSON.stringify(g.db)),rules)
  copy.now=g.now+3600001
  expireContracts(copy)
  expireContracts(copy)
  assert.deepEqual(copy.db.players.Ada.bag,{gold:100,wood:8,ore:10})
  const cancel={op:'contract',action:'cancel',id:g.db.contracts[0].id}
  act(b,cancel)
  assert.equal(g.db.contracts.length,1)
  act(a,cancel)
  act(a,cancel)
  assert.deepEqual(a.p.bag,{gold:100,wood:8,ore:10})
  act(a,post)
  const other=new Game(structuredClone(g.db),rules)
  const owner={id:'a',name:'A',chars:['Ada']}
  other.db.accounts={a:owner}
  deleteOwned(other,owner,{op:'deleteCharacter',id:a.p.id,confirmation:a.p.name},()=>{})
  assert.equal(other.db.contracts.length,0)
  assert.equal(other.db.players.Bela.bag.gold,100)
})
test('Materials need actual surplus, travel and stock. AI can supply an open request once.',()=>{
  const {g,a,b,c,act,fill,post}=setup()
  act(a,{...post,item:'wood',qty:5,gold:35})
  const {id}=g.db.contracts[0]
  c.p.bag.wood=4
  fill(c,id)
  b.p.x+=30
  fill(b,id)
  assert.equal(g.db.contracts.length,1)
  g.now+=1000
  b.p.x=a.p.x
  b.p.bag.wood=20
  b.p.automated=true
  assert.ok(sellSurplus(g,{s:b,profile:{},project:{}}))
  assert.equal(b.p.bag.wood,15)
  assert.equal(a.p.bag.wood,13)
  assert.equal(b.p.bag.gold,135)
  assert.equal(g.db.contracts.length,0)
})
test('Invalid orders and unavailable ingredients do not charge. Rank gates apply to commissions.',()=>{
  const {g,a,b,act,fill,post}=setup()
  for(const overrides of [{item:'gold'},{item:'__proto__'},{item:'ruby'},{qty:-1},{hours:0},{gold:1.2},{item:'bracers3'}])
    act(a,{...post,...overrides})
  assert.equal(a.p.bag.gold,100)
  a.p.bag.shard=3
  act(a,{...post,item:'bracers1'})
  const {id}=g.db.contracts[0]
  b.p.skills.smith=0
  fill(b,id)
  assert.equal(g.db.contracts.length,1)
  b.p.skills.smith=12
  fill(b,id)
  assert.equal(a.p.bag.bracers1,1)
})
test('Stock prices are bounded and no NPC buyback exceeds even the lowest purchase cost',()=>{
  const p={skills:{trade:100}}
  for(const k of ['ore','wood','fish','resin','herb','dew']){
    const base=price[k]*5
    assert.equal(shopPrice(p,markets[0],base,k,[],5),base+Math.floor(base/20))
    const cheap=shopPrice(p,markets[0],base,k,[],24)
    assert.equal(cheap,base-Math.floor(base/20))
    assert.ok(cheap*0.75>sellPrice(p,k)*5)
  }
})
