import test from 'node:test'
import assert from 'node:assert/strict'
import { Game } from '../server/game.js'
import { events, eventGold, drawEvent } from '../client/events.js'
import { tasks } from '../server/eventMissions.js'
import { dist, safe } from '../client/world.js'
import { runeItems } from '../client/runeLore.js'

const move=(p,{x,z})=>Object.assign(p,{x,z})
function setup(kind,elite=false) {
  const g=new Game({spawns:[]},{adventures:true,martial:true})
  const p=g.create('traveller','Ada')
  p.onboarding={dismissed:true}
  const notices=[]
  const s=g.login('traveller',m=>{if(m.worldMessage) notices.push(m.worldMessage.phase)})
  assert.equal(g.events.start(kind,undefined,elite),undefined)
  const e=g.events.data.active
  function deploy() {
    g.now=e.arrival||g.now
    g.events.tick()
  }
  if(e.grade===5) assert.equal(e.arrival-g.now,180000)
  deploy()
  function use(o) {
    g.now+=1100
    move(p,o)
    g.handle(s,{op:'act',key:0,id:o.id})
  }
  function kill(m) {
    move(p,m)
    g.hit(p,m,m.max*5)
  }
  return {g,e,p,s,use,kill,notices,deploy}
}

for(const [kind,info] of Object.entries(events)) {
  test('Weltereignis · '+info.title+(info.mission?'':' · Elite'),()=>{
    const {g,e,p,kill,use,notices,deploy}=setup(kind,!info.mission)
    assert.ok(e.members.length>0)
    if(kind==='stars') {
      use(g.db.loot.find(o=>o.eventId===e.id))
      assert.equal(g.db.loot.filter(o=>o.eventId===e.id).length,6)
    }
    for(let i=0;i<20 && g.events.data.active;i++) {
      if(e.arrival) deploy()
      for(const m of [...e.members]) {
        if(!g.events.data.active || e.arrival) break
        assert.ok(Number.isFinite(m.max) && m.strike>0)
        if(m.hp<=0 || kind==='robbers' && m.role==='boss' && !e.progress) continue
        assert.ok(!safe(m))
        assert.ok(Number.isFinite(g.events.post(m).x))
        kill(m)
      }
      if(!g.events.data.active || e.arrival) continue
      if(kind==='stars') for(const o of g.db.loot.filter(o=>o.eventId===e.id)) use(o)
      const n=tasks(e,p).find(n=>n.usable)
      if(n) {
        use(n)
        if(n.kind==='stone') {g.now+=4001;g.events.tick()}
      }
    }
    assert.equal(notices.filter(x=>x==='victory').length,1)
    assert.ok(p.bag.gold>=eventGold(e))
    assert.ok(!g.mobs.some(m=>m.eventId===e.id))
    assert.equal(p.deeds.events,1)
    if(e.grade>=3) assert.ok(Object.values(runeItems).some(o=>o.tier>=e.grade-3 && p.bag[o.id]>0))
    if(e.grade===5) assert.ok(p.deeds.extremeEvents[kind])
    assert.equal(g.events.snapshot(p),null)
  })
}
test('Steine · kein Fernzugriff, Bewegung unterbricht, Wiederholung zählt einmal',()=>{
  const {g,e,p,s,use}=setup('rift')
  const n=e.nodes[0]
  g.handle(s,{op:'act',key:0,id:n.id})
  assert.ok(!n.ritual)
  use(n)
  assert.ok(n.ritual)
  p.x+=1
  g.now+=4100
  g.events.tick()
  assert.equal(e.progress,0)
  use(n)
  g.now+=4100
  g.events.tick()
  use(n)
  assert.equal(e.progress,1)
})
test('Das Rudel erreicht die Tiere, unbewacht verliert der Hof',()=>{
  const {g,e,notices}=setup('wolves')
  for(let i=0;i<1400 && g.events.data.active;i++) g.tick(0.05,g.now+50)
  assert.ok(notices.includes('defeat'))
  assert.ok(e.nodes.filter(n=>!n.hp).length>2)
})
test('Hinterhalt · die Orkbande reagiert gemeinsam, verfolgt und kehrt zurück',()=>{
  const {g,e,p}=setup('orcs')
  const m=e.members[1]
  move(p,m)
  g.hit(p,m,1)
  assert.ok(e.members.some(a=>a!==m && a.warned===p.id))
  for(let i=0;i<4;i++) g.tick(0.05,g.now+50)
  assert.ok(e.members.filter(a=>a.target===p.id).length>1)
  p.x+=80
  for(let i=0;i<60;i++) g.tick(0.05,g.now+50)
  assert.ok(e.members.every(a=>!a.target && dist(a,g.events.post(a))<2))
})
test('Auswahl vermeidet die vier letzten Typen und umfasst alle Grade',()=>{
  const recent=['orcs','wolves','pirates','triad']
  const choices=Array.from({length:100},(_,i)=>drawEvent(recent,()=>i/100))
  assert.ok(choices.every(k=>!recent.includes(k)))
  assert.equal(new Set(choices.map(k=>events[k].grade)).size,5)
})

import { t } from '../server/language.js'
import { eventWords } from '../client/eventWords.js'
import { train } from '../client/progression.js'
import { species } from '../client/depths.js'

test('Titel, Anleitungen, Monster und Hilfen in allen vier Sprachen',()=>{
  for(const row of eventWords) for(const [i,lang] of ['de','en','fr','es'].entries())
    assert.equal(t(row[0],lang),row[i])
})
test('Eisiger Marsch · schwere Front, normale Flanken und ein begrenzter Sprint',()=>{
  const {g,e,p}=setup('frost')
  const golem=e.members.find(m=>m.type==='golem')
  const bat=e.members.find(m=>m.type==='bat')
  assert.equal(golem.max,Math.round(species.golem.hp*3.4*1.28*1.30))
  assert.equal(bat.max,Math.round(Math.max(150,species.bat.hp*3.4)*1.30))
  const point=e.route.find(n=>dist(n,golem)>9 && dist(n,golem)<10)
  assert.ok(point)
  move(p,point)
  g.hit(p,golem,1)
  g.tick(0.05,g.now+50)
  assert.equal(golem.surgeUntil,g.now+1600)
  assert.equal(golem.surgeReady,g.now+6500)
  assert.ok(e.members.filter(m=>m.warned===p.id).length>0)
  move(p,{x:0,z:0})
  g.tick(0.05,g.now+50)
  assert.ok(e.members.every(m=>!m.target))
})
test('Ziele und Übung bleiben nach dem Neustart erhalten, Abbruch zahlt nichts',()=>{
  const {g,e,p,use}=setup('winter')
  use(e.nodes[0])
  train(p,'magic','fish')
  assert.ok(e.practice[p.id].magic>0)
  assert.equal(e.practice[p.id].fish,undefined)
  const copy=new Game(JSON.parse(JSON.stringify(g.db)),{adventures:true,martial:true})
  const restored=copy.events.data.active
  assert.ok(restored.nodes[0].done)
  assert.deepEqual(restored.practice,e.practice)
  assert.equal(restored.progress,1)
  assert.equal(restored.expires,e.expires)
  const q=copy.teams.characters.get(p.id),gold=q.bag.gold
  copy.events.finish('stopped')
  assert.equal(q.bag.gold,gold)
  assert.ok(!copy.mobs.some(m=>m.eventId===e.id))
})
test('Verstärkung bei sechs Beteiligten, keine Verstärkung durch Zuschauer',()=>{
  const {g,e,p}=setup('triad')
  const count=e.members.length
  move(p,e)
  for(let i=0;i<5;i++){
    const q=g.create('member'+i,'Merle '+i)
    q.onboarding={dismissed:true}
    g.login('member'+i,()=>{})
    move(q,e)
  }
  g.now+=3100
  g.events.tick()
  assert.equal(e.members.length,count)
  for(const q of g.players) g.events.credit(q)
  g.now+=3100
  g.events.tick()
  assert.equal(e.members.length,count+1)
  assert.equal(g.events.snapshot(p).count,0)
})
test('Verlorene Lager beenden die Landung, kein späterer Sieg durch alte Interaktionen',()=>{
  const {g,e,notices,use}=setup('pirates')
  const gun=e.nodes.find(n=>n.kind==='cannon')
  for(const n of e.nodes) if(n.kind==='stock') n.hp=0
  g.now+=600
  g.events.tick()
  use(gun)
  assert.ok(notices.includes('defeat'))
  assert.ok(!gun.done)
  assert.equal(g.events.data.active,undefined)
})

test('Tor kann auch zwischen zwei Wellen mit genau zwei Holz repariert werden',()=>{
  const {p,e,kill,use}=setup('walls')
  const gate=e.nodes[0]
  gate.hp=60
  for(const m of [...e.members]) kill(m)
  assert.ok(e.arrival)
  p.bag.wood=2
  use(gate)
  assert.equal(gate.hp,74)
  assert.equal(p.bag.wood,0)
  use(gate)
  assert.equal(gate.hp,74)
})
test('Verwaltung · extremer Sternenregen erst nach Vorlauf mit Wächtern',()=>{
  const g=new Game({spawns:[]})
  assert.ok(g.events.start('stars',6))
  assert.equal(g.events.start('stars',5,true),undefined)
  const e=g.events.data.active
  assert.equal(e.arrival-g.now,180000)
  assert.equal(g.events.targets(e).length,0)
  g.now=e.arrival
  g.events.tick()
  assert.equal(g.events.targets(e).length,2)
  assert.equal(g.db.loot.filter(b=>b.eventId===e.id).length,6)
})

import { encounterProp } from '../client/encounterProps.js'
test('Alle neuen Ereignisobjekte lassen sich mit endlicher Geometrie mehrmals aufbauen',()=>{
  for(const kind of ['ship','ram','cannon','gate','bulwark','stock','web','nest','bones','rift','altar','mist','stone']) {
    const part='raid-'+kind
    const a=encounterProp(part), b=encounterProp(part)
    assert.notEqual(a,b)
    let meshes=0
    a.traverse(o=>{
      if(!o.isMesh) return
      meshes++
      assert.ok(o.geometry.attributes.position.array.every(Number.isFinite),kind)
    })
    assert.ok(meshes>0 && meshes<=3,kind)
    assert.equal(a.children[0].geometry,b.children[0].geometry)
  }
})

test('Belagerung · große Stadttore, freie Anmarschwege und Platz für die Reserve',async()=>{
  const {districts}=await import('../client/townPlans.js')
  const {siegeFront}=await import('../server/eventSites.js')
  const {nearby,clear}=await import('../client/world.js')
  const {g}=setup('walls')
  const fronts=districts[0].gateways.map(gate=>siegeFront(g,gate)).filter(Boolean)
  assert.ok(fronts.length>=2)
  for(const e of fronts){
    assert.ok(e.gate.width>=7 && dist(e,e.gate)<6)
    assert.equal(e.paths.length,10)
    const obstacles=nearby(e,[],53)
    for(const [i,p] of e.paths.entries()){
      const q=e.posts[i]
      assert.ok(dist(p,e)>=30 && dist(p,e)<48)
      assert.ok((p.x-e.x)*(e.x-e.gate.x)+(p.z-e.z)*(e.z-e.gate.z)>0)
      for(let j=0;j<=200;j++){
        const point={x:q.x+(p.x-q.x)*j/200,z:q.z+(p.z-q.z)*j/200}
        assert.ok(!safe(point) && clear(point,obstacles,.45))
      }
    }
  }
})

test('Belagerung · Schildträger stürmen an, der Rammbock folgt und das Tor nimmt nur in Reichweite Schaden',()=>{
  const {g,e,kill,deploy,p}=setup('walls')
  for(let wave=1;wave<=4;wave++){
    assert.equal(e.wave,wave)
    assert.ok(e.members.every(m=>dist(m,e)>30))
    const gate=e.nodes[0], hp=gate.hp
    const m=e.members[0]
    assert.ok(g.events.blocks({...e.paths[0],r:3}))
    move(p,{x:0,z:0})
    for(let i=0;i<80;i++) g.tick(.05,g.now+50)
    assert.equal(gate.hp,hp)
    assert.ok(dist(m,e.paths[0])>15)
    for(let i=0;i<135;i++) g.tick(.05,g.now+50)
    assert.ok(gate.hp<hp && dist(m,e)<2.1)
    if(wave===3) assert.ok(dist(e.members.find(m=>m.role==='ram'),e)>2.1)
    for(const foe of [...e.members])kill(foe)
    if(wave<4)deploy()
  }
})
