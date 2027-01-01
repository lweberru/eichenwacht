import { maxima } from '../client/progression.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import { Game } from '../server/game.js'
import { tickCompanion } from '../server/companionCombat.js'
import { species } from '../client/depths.js'
import { petMode, petMoves, petStats, companionList, modePanel } from '../client/companions.js'
import { dist } from '../client/world.js'

function setup(type = 'wolf', x = 1.4) {
  const g = new Game({ spawns: [] })
  g.create('Mara','Mara')
  const events = []
  const s = g.login('Mara', e => events.push(e)), p = s.p
  Object.assign(p, { x:1, z:-38, hp:50, sp:50, mp:50, pets:[type] })
  const m = { id:'enemy', type:'wolf', x, z:p.z, hp:90, max:200, target:p.id, base:{x,z:p.z} }
  g.mobs = [m]
  const step = (n=1) => {
    for(let i=0;i<n;i++) {
      g.now += 50
      tickCompanion(g,s,0.05)
    }
  }
  const mode = item => g.handle(s,{op:'petMode',item})
  return {g,s,p,m,events,step,mode}
}

test('All tameable companions have a named ability and individual hit feedback', () => {
  const types = Object.keys(species).filter(k=>species[k].companion)
  assert.deepEqual(Object.keys(petMoves).sort(), types.sort())
  for(const type of types) {
    const {g,s,p,m,events,step} = setup(type)
    m.hp = 900
    m.max = 2000
    const base = petStats(p).damage
    step()
    const hit = events.find(e=>e.fx==='companion')
    assert.equal(hit?.id, 'pet'+p.id, type)
    assert.equal(hit.motion.animal,type)
    assert.equal(hit.motion.special,true)
    assert.equal(hit.value,900-m.hp)
    assert.equal(petStats(p).xp,1)
    if(type==='hare') assert.equal(p.sp,54)
    if(type==='owl') assert.equal(p.mp,54)
    if(type==='starstag') assert.equal(p.hp,60)
    if(type==='stag') assert.equal(m.attackAt,g.now+1000)
    if(type==='boar' || type==='mistfox') assert.ok(m.slow>g.now)
    if(['fox','wolf','wyrm'].includes(type)) assert.ok(hit.value>base,type)
    assert.ok(!('enemy' in s.pet))
    step(28)
    assert.equal(petStats(p).xp,1)
    step()
    assert.equal(events.filter(e=>e.fx==='companion').at(-1).motion.special,false)
    step(174)
    assert.equal(events.filter(e=>e.fx==='companion').at(-1).motion.special,true)
  }
})

test('Assist needs an actual hit, closes distance, then returns and never follows a dead enemy', () => {
  const {g,s,p,m,step,mode} = setup('wolf',14)
  step(6)
  assert.equal(m.hp,90)
  mode('assist')
  step(3)
  assert.equal(m.hp,90)
  g.hit(p,m,1,true)
  const hp = m.hp
  step(12)
  assert.ok(s.pet.x > 3 && m.hp === hp)
  step(35)
  assert.ok(m.hp < hp && dist(s.pet,m) <= 1.65)
  m.hp = 0
  step(50)
  assert.ok(dist(s.pet,p) < 1.5)
})

test('Cover, lost focus, taming, stealth and peaceful orders stop assistance', () => {
  const {g,s,p,m,step,mode} = setup('wyrm',6)
  mode('assist')
  g.hit(p,m,1)
  const hp = m.hp
  g.db.homes.push({x:3,z:p.z,r:0.6})
  step()
  g.db.homes.pop()
  m.tamer = 'other'
  step(10)
  delete m.tamer
  m.trust = {owner:p.id,until:g.now+5000}
  step(10)
  delete m.trust
  mode('peaceful')
  step(15)
  assert.equal(m.hp,hp)
  mode('defend')
  p.invisibleUntil = g.now+1000
  step()
  assert.ok(!s.pet)
  delete p.invisibleUntil
  m.target = 'someone'
  step(6)
  assert.equal(m.hp,hp)
  m.target = p.id
  step(6)
  assert.ok(m.hp<hp && dist(s.pet,m)>3)
})

test('Modes persist per animal, swapping cannot refresh a special or carry a target', () => {
  const {g,s,p,step,mode,events} = setup()
  p.pets.push('wolf')
  assert.equal(petMode(p),'defend')
  mode('assist')
  step()
  const swap = () => g.handle(s,{op:'pet',index:1})
  swap()
  assert.equal(petMode(p),'defend')
  mode('__proto__')
  assert.equal(petMode(p),'defend')
  assert.ok(!s.petPrey && !s.petThreat)
  step(30)
  assert.deepEqual(events.filter(e=>e.fx==='companion').map(e=>e.motion.special),[true,false])
  mode('peaceful')
  swap()
  const saved = new Game(structuredClone(g.db)).db.players.Mara
  assert.deepEqual(saved.petProgress.map(a=>a.mode),['assist','peaceful'])
  const html = modePanel(saved) + companionList(saved,g.now,(_,text)=>text,()=> '')
  assert.match(html,/data-item="assist" aria-pressed="true"/)
  assert.match(html,/Doppelbiss/)
})

test('No slow against elites and no attacks on players or unrelated wildlife', () => {
  const {g,p,m,step} = setup('mistfox')
  m.elite = 'champion'
  step()
  assert.ok(m.hp<90 && !m.slow)
  const hp = m.hp
  g.mobs = [{...m,name:'Player'}, {...m,target:null}, {...m,type:'hare'}]
  step(60)
  assert.ok(g.mobs.every(e=>e.hp===hp))
  assert.equal(petStats(p).xp,1)
})

import { mounts } from '../client/mounts.js'
import { stables } from '../client/loadout.js'
test('Stall · jedes Reittier und jeder Begleiter zeigt sein eigenes 3D-Modell',()=>{
  const {p}=setup()
  const ids = html => Array.from(html.matchAll(/data-species="([^"]+)"/g),m=>m[1])
  p.steeds=Object.keys(mounts).slice(0,4)
  const html=stables(p,()=> '')
  assert.ok(html.includes('4 / '+Object.keys(mounts).length))
  assert.deepEqual(ids(html),Object.keys(mounts))
  for (const id of Object.keys(petMoves)) {
    p.pets=[id]
    assert.deepEqual(ids(modePanel(p)),[id])
    assert.deepEqual(ids(companionList(p,0,(_,text,buttons,portrait)=>portrait+text,()=>'')),[id])
  }
})

test('Confirming a release checks the displayed pet and progress, including the last active pet', () => {
  const {g,s,p,step} = setup()
  p.pets.push('owl')
  p.petProgress = [{type:'wolf',xp:37},{type:'owl',xp:1}]
  const release = (index,type,xp) => {
    g.now += 200
    g.handle(s,{op:'pet',release:true,index,type,xp})
  }
  release(0,'owl',1)
  release(0,'wolf',36)
  assert.deepEqual(p.pets,['wolf','owl'])
  release(1,'owl',1)
  assert.deepEqual(p.pets,['wolf'])
  assert.equal(p.petProgress[0].xp,37)
  release(0,'wolf',37)
  step()
  assert.deepEqual(g.snapshot(s).me.pets,[])
  assert.deepEqual(p.petProgress,[])
  assert.equal(s.pet,null)
})

test('Sternhirsch heals by pet level and respects healing modifiers and maximum health', () => {
  for (const [hp, factor, gain] of [[50,1,20],[50,.5,10]]) {
    const {g,p,step,events} = setup('starstag')
    p.petProgress = [{type:'starstag',xp:1000}]
    g.healing = (_,amount) => amount * factor
    step()
    assert.equal(p.hp,hp+gain)
    assert.equal(events.find(e=>e.fx==='companion').motion.gain,gain)
  }
  const {p,step} = setup('starstag')
  const max = maxima(p).hp
  p.hp = max - 1
  step()
  assert.equal(p.hp,max)
})


test('Nebelfrost spreads only to two additional nearby attackers, without damage or pulls', () => {
  for (const [xp,duration] of [[0,3000],[1000,4000]]) {
    const {g,p,m,step} = setup('mistfox')
    p.petProgress = [{type:'mistfox',xp}]
    const others = [{elite:true},{willUntil:g.now+5000},{target:null},{x:5.2},{},{},{}]
      .map((spec,i)=>({...m,id:'mob'+i,x:2,...spec}))
    g.mobs.push(...others)
    step()
    assert.equal(m.slow,g.now+duration)
    assert.deepEqual(others.map(o=>o.slow||0),[0,0,0,0,m.slow,m.slow,0])
    assert.ok(others.every(o=>o.hp===90))
  }
})
