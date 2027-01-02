import test from 'node:test'
import { execFileSync } from 'node:child_process'
import assert from 'node:assert/strict'
import { mkdtempSync, rmSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { Game } from '../server/game.js'
import { learningStore } from '../server/learning.js'
import { battleNet } from '../tools/lernarena/party.mjs'
import { fieldNet } from '../tools/lernarena/mana.mjs'
import { withField } from '../server/fieldObservation.js'
const { demonstrations } = fieldNet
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
  const rows = demonstrations({format:'lernarena-3',consent:true,rows:data.rows})
  assert.deepEqual(rows.map(r=>r.action),[null,5,2,6])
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
    const off = learningPanel({ask:true},lang,true)
    assert.match(off,/learning-question/)
    assert.match(off,/data-id="later"/)
    assert.equal(learningPanel({ask:false},lang,true),'')
    assert.equal(learningPanel({ask:true,paused:true},lang,true),'')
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

import { setup as battle } from '../tools/lernarena/party.mjs'
import { drinks, books, magicV3, modes, observeBattle, inputs, outputs, slot } from '../server/battleObservation.js'
import { spells } from '../client/world.js'
import { weapons } from '../client/progression.js'
import { arts } from '../client/martial.js'
import { techniques } from '../client/combat.js'

test('Lernarena · der Server bestätigt jedes Buch, alle Waffen und Teamziele vor der Aufnahme', t=>{
  assert.deepEqual(new Set(magicV3),new Set(Object.keys(spells)))
  assert.deepEqual(new Set([...books.melee,...books.ranged]),new Set(Object.keys(arts)))
  assert.deepEqual(new Set(modes),new Set(Object.keys(weapons)))
  const dir=mkdtempSync(join(tmpdir(),'ew-all-'))
  t.after(()=>rmSync(dir,{recursive:true,force:true}))
  const failures=[]
  for(const mode of modes) {
    assert.equal(techniques[mode].length,3)
    const end=mode==='magic'?43:mode==='blade'||mode==='archery'?29:4
    for(let i=1;i<=end;i++){
      const {g,sessions:[s,q],add}=battle(4,[mode,'magic'])
      const a={id:'private'}
      g.db.accounts={[a.id]:a}
      const file=join(dir,mode+i)
      const store=learningStore(file,g)
      store.choose(a,{...store.view(a,false),enabled:true,adult:true},false)
      s.demonstrate=store.observer(a)
      const m=add(60,i===7 && mode==='blade'?66:62)
      m.hp=m.max=1000
      // Keep the dummy target in the firing arc until the master shot is paid.
      // Moving targets and interrupted shots have separate tests.
      m.rootUntil=m.attackAt=g.now+60000
      q.p.hp=40
      if(i>=35){if(i<43)s.p.bag[drinks[i-35]]=1;s.p.mp-=10}
      if (mode==='blade' && i===8) s.p.sp=35
      const {mask,commands,x}=withField(observeBattle(g,s,[m]),g,s,m)
      assert.equal(x.length,140)
      assert.equal(x[91],1)
      assert.equal(mask.length,44)
      const cmd=commands[i]
      assert.ok(mask[i] && cmd,mode+i)
      g.handle(s,cmd)
      for(let j=0;s.art && !s.art.paid && j<100;j++)g.tick(.05,g.now+50)
      store.flush()
      const path=file+'.learning/'
      const {rows}=JSON.parse(readFileSync(path+readdirSync(path)[0]))
      if(rows.length!==1 || rows[0].action!==i) failures.push([mode,i,cmd])
      else {
        assert.deepEqual(rows[0].mask,mask,mode+i)
        fieldNet.demonstrations({format:'lernarena-3',consent:true,rows})
      }
    }
  }
  assert.deepEqual(failures,[])
})

test('Lernarena · v1 bleibt pausiert, Ablehnung bleibt bestehen, v3 braucht neue Zustimmung', t=>{
  const {store,a,file,g,path,go,s}=setup(t)
  store.view(a,false)
  const old=JSON.parse(readFileSync(path()))
  writeFileSync(path(),JSON.stringify({...old,version:1,enabled:true}))
  const next=learningStore(file,g)
  s.demonstrate=next.observer(a)
  go()
  assert.equal(next.view(a,true).count,0)
  const upgrade=next.view(a,false)
  assert.ok(upgrade.ask && upgrade.legacy && !upgrade.enabled)
  assert.equal(next.view(a,false).ask,false)
  assert.equal(next.choose(a,{...upgrade,enabled:true,adult:true},false),true)
  go()
  assert.equal(next.view(a,false).count,1)
  writeFileSync(path(),JSON.stringify({...old,version:1,enabled:null}))
  const undecided=learningStore(file,g)
  assert.equal(undecided.view(a,false).ask,true)
  assert.equal(learningStore(file,g).view(a,false).ask,false)
  writeFileSync(path(),JSON.stringify({...old,version:1,enabled:false}))
  assert.equal(learningStore(file,g).view(a,false).ask,false)
})

test('Lernarena · Zielwahl, Kosten, Status und unterbrochener Schuss',()=>{
  const {g,sessions:[tank,hunter,,mage],add}=battle(2)
  const m=add(60,62)
  const state=s=>observeBattle(g,s,[m])
  const p=mage.p
  assert.equal(state(mage).commands[30].id,tank.p.id)
  assert.equal(state(mage).commands[6].id,p.id)
  tank.p.ward=g.now+1000
  assert.notEqual(state(mage).commands[32]?.id,tank.p.id)
  p.bag.emberSalt=0
  assert.equal(state(mage).mask[5],false)
  p.artSupplies.emberSalt=2
  assert.equal(state(mage).mask[5],true)
  p.cooldowns={fire:g.now+200}
  assert.equal(state(mage).mask[5],false)
  p.cooldowns={}
  p.book=[]
  assert.equal(state(mage).mask[5],false)
  p.stunnedUntil=g.now+1000
  assert.deepEqual(state(mage).mask.flatMap((v,i)=>v?[i]:[]),[0,33])
  const i=slot(hunter.p,'F12')
  let fired=0
  hunter.demonstrate=(s,key)=>key==='F12'?()=>fired++:undefined
  g.handle(hunter,state(hunter).commands[i])
  assert.equal(hunter.art.id,'F12')
  g.handle(hunter,{op:'move',dx:1,dz:0,facing:0})
  assert.equal(hunter.art,undefined)
  assert.equal(fired,0)
  assert.equal(state(hunter).mask[i],false)
  g.now+=3000
  hunter.p.bag.arrow=0
  assert.equal(state(hunter).mask[2],false)
  assert.equal(state(hunter).mask[1],true)
  tank.p.skills.blade=0
  assert.equal(state(tank).mask[29],false)
  tank.p.arts=[]
  assert.equal(state(tank).mask[5],false)
})

import { scenario, encounter } from '../tools/lernarena/party.mjs'
import { elixirs } from '../client/arcana.js'

test('Lernarena · unterschiedliche Gegner, Charaktere, Teamrollen und wiederholbare Prüfungen',()=>{
  const cases=Array.from({length:96},(_,i)=>scenario(960000+i,true))
  assert.equal(new Set(cases.map(c=>c.family[0])).size,6)
  assert.equal(new Set(cases.map(c=>c.level)).size,6)
  assert.equal(cases.filter(c=>c.champion).length,48)
  assert.deepEqual(new Set(drinks.slice(1)),new Set(Object.keys(elixirs)))
  assert.ok(cases.some(c=>new Set(c.profiles.map(p=>p.rank)).size===4))
  const rows=[]
  const a=encounter(960003,true,null,r=>rows.push(r))
  assert.deepEqual(a,encounter(960003,true,null,()=>{}))
  assert.ok(rows.length && a.casts && !a.rejected)
  battleNet.demonstrations({format:'lernarena-2',consent:true,rows})
  const model=battleNet.controller(battleNet.imitate(battleNet.fresh(1),rows,1))
  assert.ok(rows.every(r=>r.mask[model(r).action]))
  assert.throws(()=>battleNet.demonstrations({format:'lernarena-1',consent:true,rows}))
})

import { assignment } from '../tools/lernarena/party.mjs'
test('Lernarena · Rückzug, Verstärkung und Tarnung werden am Ergebnis in der Welt erkannt',()=>{
  for (let i=0;i<3;i++){
    const result=assignment(i)
    assert.equal(result.success,true)
    assert.equal(result.sample.x[87+i],1)
    assert.equal(assignment(i,()=>({action:0})).success,false)
    const {g,sessions:[s],add}=battle(i,['magic'])
    const foe=add(60,64)
    s.p.lastHit=g.now
    const row=observeBattle(g,s,[foe])
    assert.equal(row.mask[slot(s.p,'portal')],false)
    assert.equal(row.mask[slot(s.p,'recall')],false)
    assert.deepEqual(row.x.slice(87,90),[0,0,0])
  }
})

import { formationMove } from '../tools/lernarena/party.mjs'
import { triage } from '../tools/lernarena/triage.mjs'
import { withMeditation, withoutMeditation, manaNet, meditate } from '../tools/lernarena/mana.mjs'
import { maxima } from '../client/progression.js'

test('Lernarena · Tank verfolgen und tatsächliche Rettung messen, ohne die Simulation zu ändern', () => {
  const at = { x: 0, z: 0 }
  const tank = { x: 10, z: 0, hp: 1 }
  assert.deepEqual(
    [0, 1, 2, 3].map((n) => formationMove(at, tank, (n * Math.PI) / 2, 0)),
    [2, 4, 3, 1],
  )
  assert.equal(formationMove(at, { ...tank, hp: 0 }, 0, 3), 3)
  assert.equal(formationMove(at, { ...tank, x: 7 }, 0, 3), 3)
  const { g, sessions } = battle(45)
  const p = sessions[0].p,
    q = sessions[3].p
  const m = triage(g, sessions)
  p.hp = 10
  m.tick()
  g.support(p, p, 10, true)
  g.support(q, p, 1, false)
  assert.equal(m.counts.helped, undefined)
  g.now += 900
  g.support(q, p, 10, true)
  g.support(q, p, 5, true)
  assert.equal(m.counts.prompt, 1)
  assert.equal(m.counts.delayMs, 900)
  assert.equal(m.counts.externalHP, 15)
  p.hp = 0
  m.tick()
  m.tick()
  assert.equal(m.counts.lost_tank, 1)
  const { triage: metrics, ...observed } = encounter(960055, true, null, null, { measure: true })
  assert.deepEqual(observed, encounter(960055, true))
})

test('Lernarena · Meditation gibt echtes Mana, kostet 2,4 Sekunden und bleibt vom v2-Format getrennt', () => {
  const {
    g,
    sessions: [s],
    add,
  } = battle(88, ['magic'])
  const foe = add(60, 64)
  const { p } = s
  p.skills.meditation = 75
  p.mp = maxima(p).mp
  const state = () => withMeditation(observeBattle(g, s, [foe]), g, s)
  assert.equal(state().mask[meditate], false)
  p.mp = 1
  p.silencedUntil = g.now + 1
  assert.equal(state().mask[meditate], false)
  g.now++
  const row = state()
  assert.equal(row.x.length, 134)
  assert.equal(row.x[90], 0.75)
  assert.deepEqual(row.x.slice(91), row.mask.slice(1).map(Number))
  const control = withoutMeditation((sample) => {
    assert.equal(sample.x, row.x)
    assert.equal(sample.mask[meditate], false)
    assert.deepEqual(sample.mask.slice(0, meditate), row.mask.slice(0, meditate))
  })
  control(row)
  assert.equal(row.mask[meditate], true)
  g.handle(s, row.commands[meditate])
  assert.equal(p.mp, 1 + Math.round(maxima(p).mp * 0.375))
  assert.equal(s.next, g.now + 2400)
  assert.equal(state().mask[meditate], false)
  g.now = s.next
  assert.equal(state().mask[meditate], false)
  g.now += 37600
  assert.equal(state().mask[meditate], true)
  const rows = []
  const result = encounter(960055, true, null, (r) => rows.push(r), {
    ranks: true,
    mana: true,
    rescue: true,
    lowMana: true,
  })
  assert.ok(result.recovered > 0 && !result.rejected)
  assert.equal(result.meditations, rows.filter((r) => r.action === meditate).length)
  assert.ok(rows.every((r) => r.mask[r.action] && r.mask.length === 44))
  assert.notEqual(manaNet.size, battleNet.size)
  assert.throws(() => battleNet.demonstrations({ format: 'lernarena-2', consent: true, rows }))
})

test('Lernarena · Team unabhängig von der Reichweite, Deckung und Meditation im privaten Export',t=>{
  const {store,a,file,g,s,wolf,go,path}=setup(t)
  writeFileSync(file,JSON.stringify({accounts:g.db.accounts}))
  const choice=store.view(a,false)
  assert.equal(choice.version,3)
  store.choose(a,{...choice,enabled:true,adult:true},false)
  go()
  s.p.team='party'
  g.teams.groups.party=[s.p.id]
  g.db.homes=[{x:-87,z:185,r:.55}]
  go()
  s.p.mp=1
  s.p.skills.meditation=50
  g.handle(s,{op:'skill',skill:'meditation'})
  g.handle(s,{op:'skill',skill:'meditation'})
  store.flush()
  const state=store.view(a,false)
  assert.deepEqual([state.count,state.team],[3,2])
  assert.match(learningPanel(state,'de'),/Solo 1 · Team 2/)
  const read=()=>JSON.parse(execFileSync(process.execPath,['tools/lernarena/samples.mjs',file]))
  const data=read()
  const rows=fieldNet.demonstrations(data)
  assert.deepEqual(rows.map(r=>r.x[91]),[0,1,1])
  assert.deepEqual(rows.map(r=>r.x[92]),[1,0,0])
  assert.equal(rows[1].mask[1],false)
  assert.equal(rows[2].x[90],.5)
  assert.equal(rows[2].action,43)
  assert.equal(rows[2].x[1],.01)
  assert.ok(!JSON.stringify(data).includes(wolf.id))
  const damaged=JSON.parse(readFileSync(path()))
  damaged.rows[0].action=100
  damaged.rows[1].mask[1]=true
  damaged.rows[2].x[90]=1.01
  writeFileSync(path(),JSON.stringify(damaged))
  assert.equal(read().rows.length,0)
})

import { lateral } from '../tools/lernarena/party.mjs'

test('Lernarena · dieselben Felddaten im Training und im Spiel, seitlich zur freien Schussbahn',()=>{
  const rows=[]
  const result=encounter(960055,true,null,r=>rows.push(r),{field:true,site:1,mana:true,rescue:true,ranks:true})
  assert.ok(result.casts && result.sideSteps && !result.rejected)
  assert.ok(rows.some(r=>r.x[92]===0))
  assert.ok(rows.every(r=>r.x[91]===1 && r.x.length===140 && r.mask.length===44))
  assert.equal(fieldNet.demonstrations({format:'lernarena-3',consent:true,rows}).length,rows.length)
  const x=Array(140).fill(0)
  x[93]=x[94]=x[96]=1
  assert.equal(lateral({x},'magic',0),3)
  x[93]=x[94]=x[96]=0
  assert.equal(lateral({x},'magic',1),1)
  for(let i=0;i<3;i++){
    const order=assignment(i,null,true,true)
    assert.ok(order.success && order.sample.x.length===140)
  }
})

import { generateKeyPairSync, sign } from 'node:crypto'
import { arenaReports, validReport } from '../server/arenaReports.js'

test('Lernarena · nur signierte, vollständige Versuchsreihen ohne private Felder erscheinen öffentlich',t=>{
  const dir=mkdtempSync(join(tmpdir(),'ew-report-'))
  t.after(()=>rmSync(dir,{recursive:true,force:true}))
  const file=join(dir,'world.json')
  const {publicKey,privateKey}=generateKeyPairSync('ed25519')
  const signature=r=>sign(null,Buffer.from(JSON.stringify(r)),privateKey).toString('base64')
  const initial=arenaReports(file)
  const data=JSON.parse(initial.read())
  assert.equal(data.length,8)
  const control=data.find(r=>r.series===6)
  assert.equal(control.rows.find(v=>v.name==='passive'&&v.group==='champion').deaths,71)
  const report={...data[0],series:97}
  assert.equal(initial.submit(report,signature(report)),403)
  writeFileSync(file+'.arena.pub',publicKey.export({format:'pem',type:'spki'}))
  const live=arenaReports(file)
  assert.equal(live.submit(report,signature(data[0])),403)
  assert.equal(live.submit(report,signature(report)),201)
  assert.equal(live.submit(report,signature(report)),200)
  const changed={...report,training:9000}
  assert.equal(live.submit(changed,signature(changed)),409)
  for(const bad of [{...report,rows:[]},{...report,raw:'never'},{...report,series:1.5},
    {...report,rows:report.rows.map(r=>({...r,account:'never'}))}]){
    assert.equal(validReport(bad),false)
    assert.equal(live.submit(bad,signature(bad)),400)
  }
  assert.deepEqual(JSON.parse(arenaReports(file).read())[0],report)
  assert.equal(JSON.parse(live.read()).length,data.length+1)
})

import { milestones } from '../client/arenaTrend.js'
import { sample, reward } from '../tools/lernarena/experience.mjs'
import { review } from '../tools/lernarena/review.mjs'

test('Lernarena · Kontrollversuche werden nicht als neue Netze verbunden',()=>{
  const data=JSON.parse(readFileSync('server/arenaHistory.json'))
  const course={solo:372,group:192,champion:169,intact:731,melee:232,ranged:93,magic:47,
    parent:7,focus:'solo',advance:false,practices:1536,warnings:5,reason:'uncertain'}
  const record={...data.find(r=>r.series===7),series:10,course}
  assert.equal(validReport(record),true)
  assert.equal(validReport({...record,course:{...course,chase:709}}),true)
  for(const override of [{chase:901},{melee:999},{parent:10},{name:'private'},{advance:true},{intact:765},{reason:'anything'}])
    assert.equal(validReport({...record,course:{...course,...override}}),false)
  assert.deepEqual(milestones([record,...data]).map(row=>row[0]),[0,1,2,3,4,7,10])
  assert.equal(milestones([record]).at(-1)[1],372)
})

test('Lernarena · unveränderte Spielsteuerung als eigenständige Gegenprobe, maskierte eigene Versuche',()=>{
  const options={baseline:true,ranks:true,site:2}
  const a=encounter(960055,true,null,null,options)
  assert.deepEqual(a,encounter(960055,true,null,null,options))
  assert.ok(a.casts>0 && a.ticks>0)
  assert.deepEqual(sample([-Infinity,3,-Infinity],()=>0),[1,0])
  assert.ok(reward({...a,won:true},true)>reward({...a,won:false},true))
})

test('Lernarena · keine Beförderung bei Gleichstand, Ausreißern, fehlenden oder widersprüchlichen Paaren',()=>{
  const rows={}
  for(const key of ['solo','group','champion','soloEarly','soloAdvanced','early','advanced','open','obstacle',
    'schoolmelee','schoolranged','schoolmagic','level10','level30','level50','level75','level90','level100',
    'foewolf','foebear','foeorc','foeskeleton','foedrowBlade','foegolem','foetroll']){
    const n=key==='solo'?1536:768
    for(const name of ['net','reference','teacher','original']) rows[name+'-'+key]={n,won:n-120,deaths:5,consumed:n,ticks:n*20,rejected:0}
  }
  for(const i of [0,1,2])rows['task-'+i]={correct:512,n:512}
  const check=()=>review({evaluate:rows,missing:[],families:6},{kl:.01,mismatch:0})
  assert.equal(check().advance,false)
  rows['net-solo'].won+=20
  assert.throws(check)
  rows['reference-solo'].betterWins=20
  assert.equal(check().advance,true)
  rows['net-early'].deaths=50
  assert.equal(check().advance,false)
  delete rows['original-solo']
  assert.throws(check)
})

import { snapshots } from '../tools/lernarena/shadow.mjs'
import { checkRaids } from '../tools/lernarena/review.mjs'
import { memory } from '../tools/lernarena/memory.mjs'

test('Lernarena · nur im Labor, Beobachtung verändert keine Kampfausgänge und Wechsel bleiben kampfgebunden',()=>{
  const models=snapshots()
  const data={version:7,format:'lernarena-3',weights:fieldNet.fresh(78)}
  models.stage(data)
  const pinned=models.pin()
  models.stage({...data,version:12,weights:fieldNet.fresh(90)})
  const newer=models.pin()
  assert.equal(pinned.version,7)
  assert.equal(newer.version,12)
  assert.throws(()=>models.stage({...data,version:13,weights:[NaN]}))
  const options={baseline:true,field:true,ranks:true,measure:true,site:1}
  const before=encounter(960055,true,null,null,options)
  let calls=0
  const after=encounter(960055,true,null,null,{...options,shadow(row){
    calls++
    assert.ok(newer.observe(row))
    assert.ok(pinned.observe(row))
  }})
  assert.ok(calls)
  assert.deepEqual(before,after)
  models.rollback()
  assert.equal(models.pin().version,7)
  assert.throws(()=>models.stage({...data,version:99}))
})

test('Lernarena · Bossverluste und Gedächtnis bleiben für die Gegenprobe getrennt',()=>{
  const runs=Array.from({length:4},(_,i)=>({rank:i<2?75:100,won:true,deaths:0,rejected:0}))
  const raids=Array.from({length:8},(_,boss)=>({boss,net:structuredClone(runs),previous:runs,original:runs}))
  assert.equal(checkRaids(raids).regression,false)
  raids[0].net[0].deaths++
  assert.equal(checkRaids(raids).regression,true)
  assert.throws(()=>checkRaids(raids.slice(0,7)))
  const w=[[[0],[0],[1]],[[0],[0],[0]],[0,0,0],[0,0,0],[[1]],[0]]
  const a=memory(w)
  const first=a([1])[0]
  assert.ok(a([1])[0]>first)
  assert.equal(memory(w)([1])[0],first)
})

import { controller } from '../server/combatModels.js'
test('Freigegebene CPU-Auswertung folgt der Lernarena einschließlich Aktionsmaske', () => {
  const weights = fieldNet.fresh(78)
  const live = controller(weights), lab = fieldNet.controller(weights)
  for (let j = 0; j < 80; j++) {
    const x = Array.from({ length: 140 }, (_, i) => Math.sin(j + 3 * i))
    const mask = Array.from({ length: 44 }, (_, i) => !i || (i * j) % 5 > 2)
    assert.deepEqual(live({ x, mask }), lab({ x, mask }))
  }
  assert.equal(live({ x: [], mask: [] }), null)
})

test('Eigener Server ohne Lernbeispiele fragt niemanden und erlaubt weiter den Widerruf',t=>{
  const {store,file,a,g} = setup(t)
  const off=learningStore(file,g,false)
  assert.equal(off.view(a,false),undefined)
  assert.equal(off.observer(a),undefined)
  const first=store.view(a,false)
  assert.ok(store.choose(a,{...first,enabled:true,adult:true},false))
  const paused=learningStore(file,g,false)
  const state=paused.view(a,false)
  assert.ok(state.paused && state.serverPaused && state.enabled && !state.ask)
  assert.match(learningPanel(state,'de'), /Der Server erfasst derzeit/)
  assert.equal(paused.observer(a),undefined)
  assert.ok(paused.choose(a,{...state,enabled:false},false))
  assert.equal(paused.view(a,false),undefined)
  assert.equal(learningStore(file,g).view(a,false).enabled,false)
})

test('Meisterschaftslabor trennt 177 Eingaben, Meditation und acht neue Zauber vom installierten Netz', t => {
  const d = mkdtempSync(join(tmpdir(), 'ew-mastery-'))
  t.after(() => rmSync(d, { recursive: true, force: true }))
  execFileSync(process.execPath, ['tools/lernarena/mastery.mjs', 'train', '0', '1', '12', d, '1'])
  const { totals, labels } = JSON.parse(readFileSync(join(d, 'train-0.json')))
  for (const n of [1, 2, 4]) assert.equal(totals['teacher-' + n].runs, 12)
  const data = readFileSync(join(d, 'batch-0'))
  const width = 177 + 52 + 2
  assert.equal(data.length, labels.reduce((s,n) => s+n,0) * width * 4)
  assert.ok(labels[43] > 0 && labels.slice(44).some(Boolean))
  const rows = new Float32Array(data.buffer, data.byteOffset, data.length/4)
  for (let i=0; i<rows.length; i+=width) {
    const action = rows[i+width-1]
    assert.ok(action >= 0 && action < 52)
    assert.equal(rows[i+177+action], 1)
    assert.deepEqual(rows.subarray(i+126,i+177), rows.subarray(i+178,i+229))
  }
})
