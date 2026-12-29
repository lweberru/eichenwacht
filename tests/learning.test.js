import test from 'node:test'
import { execFileSync } from 'node:child_process'
import assert from 'node:assert/strict'
import { mkdtempSync, rmSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { Game } from '../server/game.js'
import { learningStore } from '../server/learning.js'
import { demonstrations } from '../tools/lernarena/net.mjs'
import { learningPanel, learningPrivacy } from '../client/learningPanel.js'

function setup(t) {
  const dir = mkdtempSync(join(tmpdir(),'ew-learn-'))
  t.after(()=>rmSync(dir,{recursive:true,force:true}))
  const file = join(dir,'world.json')
  const g = new Game({spawns:[]})
  const a = {id:'private-account'}
  g.db.accounts = {[a.id]:a}
  const store = learningStore(file,g)
  g.create('one','Testheld')
  const s = g.login('one',()=>{})
  const p = s.p
  Object.assign(p,{x:-84,z:185,a:-Math.PI/2,mp:70,hp:65,weapon:'magic',
    book:['fire','ice','heal'],equipment:{magic:'wand'},bag:{wand:1,herb:10,emberSalt:5,frostSalt:5}})
  p.skills.magic = 35
  const wolf = {id:'unique-wolf',x:-90,z:185,hp:65,max:65,type:'wolf',target:p.id}
  g.mobs = [wolf]
  s.demonstrate = store.observer(a)
  const command = m => { g.now+=2000; g.handle(s,m) }
  const go = () => command({op:'move',dx:1,dz:0,facing:-Math.PI/2})
  const path = () => file+'.learning/'+readdirSync(file+'.learning')[0]
  return {store,a,file,g,s,wolf,command,go,path}
}

test('Lernarena · freiwillig, einmalig, versionsgebunden und widerrufbar für alle Geräte',t=>{
  const {store,a,file,g,go,path} = setup(t)
  assert.equal(store.view(a,true).ask,false)
  const first = store.view(a,false)
  assert.equal(first.ask,true)
  assert.equal(store.view(a,false).ask,false)
  go()
  assert.equal(store.view(a,false).count,0)
  const yes = {...first,enabled:true,adult:true}
  for(const bad of [{adult:false},{enabled:1},{version:0},{revision:'wrong'}])
    assert.equal(store.choose(a,{...yes,...bad},false),false)
  assert.equal(store.choose(a,yes,true),false)
  assert.equal(store.choose(a,{...first,enabled:false},false),true)
  assert.equal(store.choose(a,yes,false),false)
  const accept = {...store.view(a,false),enabled:true,adult:true}
  assert.equal(store.choose(a,accept,false),true)
  go()
  store.flush()
  const restored = learningStore(file,g).view(a,false)
  assert.equal(restored.count,1)
  assert.equal(restored.ask,false)
  assert.equal(store.choose(a,{...restored,enabled:false},true),true)
  go()
  assert.equal(store.choose(a,accept,false),false)
  assert.deepEqual(JSON.parse(readFileSync(path())).rows,[])
  assert.equal(learningStore(file,g).view(a,false).enabled,false)
})

test('Lernarena · echte Aktionen vor Verbrauch, keine abgelehnten, automatischen oder fremden Beispiele',t=>{
  const {store,a,file,g,s,wolf,command,go,path} = setup(t)
  store.choose(a,{...store.view(a,false),enabled:true,adult:true},false)
  go()
  g.handle(s,{op:'move',dx:1,dz:0})
  s.p.a=-Math.PI/2
  command({op:'cast',spell:'ice',id:'invalid'})
  s.p.bag.emberSalt = 1
  command({op:'cast',spell:'fire',id:wolf.id})
  assert.equal(s.p.bag.emberSalt||0,0)
  command({op:'cast',spell:'fire',id:wolf.id})
  command({op:'act',key:1,special:0,id:wolf.id})
  command({op:'cast',spell:'heal',id:s.p.id})
  assert.equal(store.view(a,false).count,4)
  assert.equal(s.demonstrate(s,1,s.p),undefined)
  s.p.automated = true
  go()
  s.p.automated = false
  s.opponent={until:g.now+5000}
  go()
  delete s.opponent
  const saved = JSON.stringify(g.db)
  assert.ok(!saved.includes('demonstrate') && !saved.includes('learnMoveAt'))
  store.flush()
  const raw = readFileSync(path(),'utf8')
  for(const value of [s.p.name,a.id,wolf.id,s.p.id]) assert.ok(!raw.includes(value))
  const data = JSON.parse(raw)
  for(const row of data.rows) assert.deepEqual(Object.keys(row).sort(),['action','day','mask','move','x'])
  const rows = demonstrations({format:'lernarena-1',consent:true,rows:data.rows})
  assert.deepEqual(rows.map(r=>r.action),[null,2,5,4])
  assert.equal(rows[0].move,1)
  data.rows[0].day-=14
  writeFileSync(path(),JSON.stringify(data))
  assert.equal(learningStore(file,g).view(a,false).count,3)
  store.forget(a,false)
  assert.equal(store.view(a,false).count,0)
  store.forget(a,true)
  assert.equal(readdirSync(file+'.learning').length,0)
})

test('Lernarena · verständliche Auswahl in vier Sprachen',()=>{
  for(const lang of ['de','en','fr','es']) {
    const off = learningPanel({ask:true},lang)
    assert.match(off,/ open>/)
    assert.match(off,/data-id="accept"/)
    assert.match(off,/data-id="decline"/)
    assert.match(learningPanel({enabled:true,count:11},lang),/data-id="withdraw"/)
    assert.doesNotMatch(learningPanel({paused:true},lang),/data-id="accept"/)
    assert.match(learningPrivacy(lang),/512.*14/)
  }
})

test('Lernarena · private Übergabe beschränkt Menge, prüft aktuelle Wahl und entfernt Zeit und Kontobezug',t=>{
  const {store,a,file,g,go} = setup(t)
  const read = () => JSON.parse(execFileSync(process.execPath,['tools/lernarena/samples.mjs',file]))
  writeFileSync(file,JSON.stringify({accounts:g.db.accounts}))
  store.choose(a,{...store.view(a,false),enabled:true,adult:true},false)
  for(let i=0;i<515;i++) go()
  store.flush()
  const data = read()
  assert.equal(demonstrations(data).length,512)
  assert.deepEqual(Object.keys(data.rows[0]).sort(),['action','mask','move','x'])
  store.choose(a,{...store.view(a,false),enabled:false},false)
  assert.equal(read().rows.length,0)
})
