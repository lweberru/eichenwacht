import test from 'node:test'
import assert from 'node:assert/strict'
import { town } from '../client/world.js'
import { venues } from '../client/provinces.js'
import { worldExperience } from '../server/worldExperience.js'
import { Game } from '../server/game.js'
import { localPrice, recoveryPlans } from '../client/impacts.js'
import { regions,shopPrice } from '../client/reputation.js'

function setup(kind='orcs'){
  const g=new Game({spawns:[]},{adventures:true})
  const p=g.create('Ada','Ada')
  p.onboarding={dismissed:true}
  const s=g.login('Ada',()=>{})
  assert.equal(g.events.start(kind),undefined)
  const r=g.events.data.recovery[0]
  const city=regions.find(t=>t.name===r.city)
  function deliver(){g.handle(s,{op:'supplyRegion',id:r.id})}
  return {g,p,s,r,city,deliver}
}
test('Orcs muster at the camp before raiding. Prices, aid and celebration are local and capped.',()=>{
  const {g,p,s,r,city,deliver}=setup()
  const e=g.events.data.active
  assert.ok(e.arrival>g.now && !e.members.length)
  Object.assign(p,{x:r.camp.x,z:r.camp.z})
  assert.ok(g.snapshot(s).entities.some(o=>o.id==='supply/camp/'+e.id))
  g.now+=45000
  g.events.tick()
  assert.equal(e.members.length,4)
  g.now+=76000
  g.events.tick()
  assert.equal(r.stage,'shortage')
  const shop={type:'stall',x:city.x,z:city.z}
  assert.equal(shopPrice(p,shop,90,'bread',[r]),99)
  assert.equal(shopPrice(p,shop,90,'ore',[r]),90)
  assert.equal(localPrice('bread','other',[r],90),90)
  p.bag.wood=12
  deliver()
  assert.equal(p.bag.wood,12)
  Object.assign(p,{x:city.x,z:city.z})
  p.watchUntil=g.now+12000
  deliver()
  assert.equal(p.bag.wood,12)
  g.now+=13000
  deliver()
  assert.equal(r.done,2)
  assert.equal(p.bag.wood,8)
  deliver()
  assert.equal(p.bag.wood,8)
  const gold=p.bag.gold
  g.events.finish('victory')
  assert.equal(r.stage,'fest')
  assert.equal(p.bag.gold,gold+12)
  assert.equal(shopPrice(p,shop,90,'bread',[r]),81)
  g.now+=300000
  g.events.tick()
  assert.ok(!g.events.data.recovery.length)
})
test('Escorts resume after a restart. No progress from an absent or disconnected character.',()=>{
  const {g,p,s:initial}=setup('dragons')
  g.events.finish('victory')
  const r=g.events.data.recovery[0]
  Object.assign(p,r.cart.path[0])
  for (let i=0;i<5;i++) { g.now+=100; g.events.tick() }
  assert.equal(r.cart.index,0)
  assert.deepEqual(r.cart.steps,{})
  g.handle(initial,{op:'act',key:0,id:'supply/guide/'+r.id})
  assert.equal(initial.escort,r.id)
  for (let i=1;i<=4;i++) {
    g.now+=50
    g.events.tick()
    assert.equal(r.cart.index+r.cart.fraction,i/4)
  }
  assert.equal(r.cart.index,1)
  const copy=new Game(structuredClone(g.db),{adventures:true})
  copy.experience=worldExperience(copy)
  const state=copy.events.data.recovery[0]
  copy.now+=3000
  copy.events.tick()
  assert.equal(state.cart.index,1)
  const s=copy.login('Ada',()=>{})
  const view=copy.snapshot(s)
  assert.ok(view.entities.some(o=>o.part==='supplyCart'))
  assert.ok(!JSON.stringify(view.impacts).includes('path'))
  let gold=s.p.bag.gold
  copy.handle(s,{op:'escortCart',id:state.id,join:true})
  let defended=false
  for(let n=0;n<330 && state.cart;n++){
    if(state.cart.attackers){
      defended=true
      for(const m of state.cart.attackers) copy.hit(s.p,m,500)
      gold=s.p.bag.gold // ordinary combat loot is separate from festival gold
    }
    Object.assign(s.p,state.cart.path[state.cart.index])
    copy.now+=200
    copy.events.tick()
  }
  assert.ok(defended)
  assert.equal(state.stage,'fest')
  assert.equal(copy.experience.status().roads[0].arrived,1)
  assert.equal(s.p.bag.gold,gold+12)
  assert.ok(!state.cart)
})
test('No permanent shortages or blockers after defeat or administrative stop',()=>{
  const {g,r}=setup('ghosts')
  g.events.finish('expired')
  assert.equal(r.stage,'build')
  g.now+=360001
  g.events.tick()
  assert.ok(!g.events.data.recovery.length)
  g.events.start('frost')
  g.events.finish('stopped')
  assert.ok(!g.events.data.recovery.length)
  for(const [kind,[,key]] of Object.entries(recoveryPlans))
    for(const n of [1,6,9,10,49,150]){
      const cost=stage=>localPrice(key,'x',[{kind,city:'x',stage}],n)
      assert.ok(cost('fest')>=n*0.9 && cost('shortage')<=n*1.1)
    }
})
test('The actual bakery debits exactly the displayed regional price. Starter characters are exempt.',()=>{
  const {g,s,p,r}=setup()
  const baker=venues.find(o=>o.kind==='baker' && town(o)?.name===r.city)
  r.stage='shortage'
  p.room={venue:baker.id,kind:'baker'}
  p.bag.gold=500
  const buy=()=>g.handle(s,{op:'buy',item:'bread',qty:10})
  buy()
  assert.equal(p.bag.gold,500-shopPrice(p,baker,90,'bread',[r]))
  g.now+=3000
  p.onboarding={active:true,delivery:true,steps:{}}
  assert.equal(g.snapshot(s).impacts,undefined)
  buy()
  assert.equal(p.bag.gold,311)
})

import { recoveryPanel, localKey } from '../client/recoveryPanel.js'
test('Frostwacht · Ortsziel, Wartezeit und laufender Einkaufsrabatt sind eindeutig',()=>{
  const r={city:'Frostwacht',kind:'ghosts',stage:'fest',done:4,until:300000}
  const s={me:{x:0,z:0,bag:{}},impacts:[r],now:0}
  const html=recoveryPanel(s)
  assert.match(html,/Stadtfest · Frostwacht · 5 min/)
  assert.match(html,/Sternkraut · Bis zu 10 % günstiger beim Einkauf/)
  assert.match(html,/Keine Abgabe mehr nötig/)
  assert.doesNotMatch(html,/button|4\/4/)
  assert.notDeepEqual(localKey(s),localKey({...s,now:60000}))
  r.stage='supplied'
  assert.match(recoveryPanel(s),/Das Fest beginnt nach dem Ereignis/)
  r.done=2
  assert.match(recoveryPanel(s),/Ortsziel 2\/4/)
  assert.match(recoveryPanel(s),/data-supply/)
})

import { events } from '../client/events.js'
import { names } from '../client/world.js'
test('Alle Ortsziele nennen Weltereignis, konkretes Ziel, Weg, Beitrag und Festbelohnung',()=>{
  for(const [kind,[title,good,material,n]] of Object.entries(recoveryPlans)) {
    const r={id:'event',city:'Lichtfurt',kind,stage:'raid',done:2,helped:true,until:19*60000}
    const s={me:{x:0,z:0,bag:{}},impacts:[r],worldEvent:{id:r.id,points:[{x:0,z:123}]},now:0}
    const html=recoveryPanel(s)
    for(const text of [title,events[kind].title,events[kind].goal,'123 m','12 Gold',names[good],
      '19 min','5 min',n+' × '+names[material],'Du hast bereits geliefert.','bei Sieg','Eine andere Figur'])
      assert.ok(html.includes(text),text)
    assert.doesNotMatch(html,/data-supply|±0|Versorgungswagen/)
    r.stage='build'
    r.cart={x:22,z:20}
    const after=recoveryPanel(s)
    assert.ok(after.includes(events[kind].title))
    assert.ok(!after.includes(events[kind].goal))
    assert.match(after,/Versorgungswagen/)
    delete r.cart
    assert.doesNotMatch(recoveryPanel(s),/Versorgungswagen|bei Sieg/)
    r.helped=false
    assert.match(recoveryPanel(s),/data-supply/)
    r.stage='fest'
    assert.ok(recoveryPanel(s).includes(events[kind].title))
  }
})

test('Abgelehntes Geleit bleibt stehen. Ein unbewachter Hinterhalt gefährdet den Fahrer auch nach Neustart',()=>{
  const {g,s,p,r}=setup('orcs')
  g.events.finish('victory')
  const c=r.cart
  c.index=Math.ceil(c.path.length*.4)
  const order=join=>g.handle(s,{op:'escortCart',join,id:r.id})
  Object.assign(p,c.path[c.index],{x:c.path[c.index].x+7})
  order(true)
  assert.ok(!s.escort)
  Object.assign(p,c.path[c.index])
  order(true)
  order(false)
  g.events.tick()
  g.now+=200
  g.events.tick()
  assert.ok(!c.attackers)
  order(true)
  g.now+=50
  g.events.tick()
  assert.equal(c.attackers.length,2)
  assert.equal(c.hp,100)
  const copy=new Game(JSON.parse(JSON.stringify(g.db)),{adventures:true})
  copy.experience=worldExperience(copy)
  const restored=copy.events.data.recovery[0]
  assert.equal(copy.mobs.filter(m=>m.ambush===r.id).length,2)
  for(let i=0;i<60;i++) copy.tick(.05,copy.now+50)
  assert.equal(restored.cart.hp,100)
  assert.equal(restored.cart.index,c.index)
  for(let i=0;i<600 && restored.cart;i++) copy.tick(.05,copy.now+50)
  assert.equal(restored.failed,true)
  assert.equal(copy.experience.status().roads[0].lost,1)
  assert.equal(restored.done,2)
  assert.ok(!restored.cart)
  assert.ok(!copy.mobs.some(m=>m.ambush))
})

test('Wer vor den Wagen tritt, zieht die Angreifer auf sich. Bei Zeitablauf bleibt kein Gegner zurück.',()=>{
  const {g,s,p,r}=setup('dragons')
  g.events.finish('victory')
  const c=r.cart
  c.index=Math.ceil(c.path.length*.4)
  Object.assign(p,c.path[c.index])
  g.handle(s,{op:'escortCart',join:true,id:r.id})
  g.events.tick()
  g.now+=50
  g.events.tick()
  const index=c.index
  Object.assign(p,c.path[index+16])
  for (let i=0;i<20;i++) g.tick(.05,g.now+50)
  assert.ok(c.attackers.some(m=>m.target===p.id))
  assert.equal(c.hp,100)
  assert.equal(c.index,index)
  g.now=r.until
  g.events.tick()
  assert.ok(!g.mobs.some(m=>m.ambush))
  assert.ok(!s.escort)
})
