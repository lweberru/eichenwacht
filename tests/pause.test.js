import test from 'node:test'
import assert from 'node:assert/strict'
import { Game } from '../server/game.js'
import { quietLeave } from '../server/pause.js'
import { sleep } from '../server/survival.js'

function setup(wild=true){
  const g=new Game({spawns:[]},{adventures:true}), inbox=[]
  const p=g.create('Ada','Ada')
  if(wild) Object.assign(p,{x:0,z:-25})
  const s=g.login('Ada',m=>inbox.push(m))
  return {g,p,s,inbox}
}
test('An idle connection is never logged out. Exactly one unattended figure leaves after 60 safe seconds.',()=>{
  const {g,p,s}=setup()
  g.now+=62000
  quietLeave(g,s)
  assert.equal(g.online.get(p.id),s)
  g.leave(s,false,true)
  const away=g.online.get(p.id)
  assert.ok(away.away)
  g.now+=59999
  quietLeave(g,away)
  assert.ok(p.exposed)
  g.tickCount=9
  g.tick(.05,g.now+1)
  assert.equal(g.online.has(p.id),false)
  assert.ok(!p.exposed)
  assert.ok(!new Game(structuredClone(g.db)).online.has(p.id))
})
test('Attacks, PvP and monster pursuit restart the entire grace period',()=>{
  const {g,p,s}=setup()
  g.leave(s)
  const away=g.online.get(p.id)
  g.now+=58000
  p.lastHit=g.now
  p.duelUntil=g.now+20000
  quietLeave(g,away)
  g.now+=20000
  g.mobs.push({target:p.id,hp:10})
  quietLeave(g,away)
  g.now+=60000
  g.mobs.pop()
  quietLeave(g,away)
  g.now+=59999
  quietLeave(g,away)
  assert.ok(p.exposed)
  g.now++
  quietLeave(g,away)
  assert.ok(!g.online.has(p.id))
})
test('A restart gives a fresh grace period. A stale timeout cannot remove a reconnected player.',()=>{
  const {g,p,s}=setup()
  g.leave(s)
  g.now+=59000
  const copy=new Game(structuredClone(g.db))
  const away=copy.online.get(p.id)
  copy.now+=45000
  quietLeave(copy,away)
  const active=copy.login('Ada',()=>{})
  copy.now+=30000
  quietLeave(copy,away)
  assert.ok(active)
  assert.equal(copy.online.get(p.id),active)
  assert.equal(copy.online.size,1)
})
test('Town, jail, death and travelling do not create an exposed copy. Watch combat prevents sleep.',()=>{
  for(const key of ['town','jail','death','trip']){
    const {g,p,s}=setup(key!=='town')
    if(key!=='town') p[key]={}
    g.leave(s)
    assert.ok(!g.online.has(p.id),key)
  }
  const {g,p,s}=setup(false)
  assert.ok(sleep(g,s))
  p.watchUntil=g.now+22000
  assert.ok(!sleep(g,s))
  g.leave(s)
  assert.ok(g.online.get(p.id).away)
})
test('Optional private recap contains only progress from the previous visit and compares world on return',()=>{
  const {g,p,s}=setup()
  p.skills.wood=2
  p.deedRevision=(p.deedRevision||0)+1
  g.leave(s)
  const inbox=[]
  const back=g.login('Ada',m=>inbox.push(m))
  assert.ok(!inbox.some(m=>m.recap))
  g.handle(back,{op:'recap',owner:'stranger'})
  const msg=inbox.find(m=>m.recap)
  assert.equal(msg.owner,p.id)
  assert.deepEqual(msg.previous.ranks,[['wood',2]])
  assert.equal(msg.previous.marks,1)
  assert.equal(msg.previous.changedBoss,false)
})
