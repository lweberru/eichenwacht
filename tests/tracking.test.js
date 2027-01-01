import { flightClearance } from '../server/roofFlight.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import { Game } from '../server/game.js'
import { readPrints, rememberStep, restHerd, trailStart } from '../server/herds.js'
import { trackable, wildCompanions } from '../client/mounts.js'
import { biome } from '../client/land.js'
import { objects, dist, clear, nearby } from '../client/world.js'
import { adminContent } from '../client/admin.js'
import { bosses } from '../client/finds.js'
import { opportunities } from '../client/skillMenu.js'
import { odds } from '../client/taming.js'
import * as T from '../client/vendor/three.module.min.js'
import { footprints } from '../client/footprints.js'

test('Freilebende Reittiere und Sternhirsch haben eigene Lebenswerte, auch nach erneutem Laden', () => {
  const db = new Game().db
  const loaded = new Game(structuredClone(db))
  for (const [type, hp] of Object.entries({ pinto: 100, dun: 115, frostmare: 130, moonhorn: 145, embermane: 155, starstag: 110 })) {
    const m = loaded.mobs.find(o => o.type === type)
    assert.equal(m.max, hp, type)
    assert.equal(m.hp, hp, type)
    assert.equal(trackable[type].dmg, 0)
  }
})

test('Existing herds keep edited and deleted points. New arrivals avoid campers and survive restart cooldowns', () => {
  const db = new Game().db
  db.herdVersion = 1
  db.spawns = db.spawns.filter(p=> !['moonhorn','embermane','starstag','mistfox','dun'].includes(p.type))
  const edit = db.spawns.find(p=>p.type==='pinto')
  edit.version = 2
  const g = new Game(db)
  const fixed = g.mobs.find(o=>o.point===edit.id)
  assert.equal(dist(edit,fixed),0)
  assert.ok(!fixed.herd)
  assert.ok(!g.mobs.some(o=>o.type==='dun'))
  for (const [type,v] of Object.entries(trackable)) {
    if(type==='dun') continue
    const herd = g.mobs.filter(o=>o.type===type)
    assert.equal(herd.length,v.spots)
    for (const m of herd.filter(o=>o.herd)) {
      assert.equal(biome(m.x,m.z),v.habitat)
      assert.ok(trailStart(m,v.track),type)
      assert.ok(clear(m,nearby(m)))
      assert.ok(dist(m,db.spawns.find(o=>o.id===m.point))>=38)
    }
  }
  const m = g.mobs.find(o=>o.type==='moonhorn')
  const camper = g.create('camper','Raya')
  g.login('camper',()=>{})
  Object.assign(camper,{x:m.x,z:m.z})
  m.hp=0
  m.returnAt=g.now+60000
  restHerd(g,m)
  const loaded = new Game(structuredClone(g.db)).mobs.find(o=>o.id===m.id)
  assert.equal(loaded.hp,0)
  assert.equal(loaded.returnAt,m.returnAt)
  const old = m.pathPrints
  g.tick(.05,m.returnAt)
  assert.ok(m.hp>0 && dist(camper,m)>=52)
  assert.notEqual(m.pathPrints,old)
  assert.equal(g.db.herdRest[m.point],undefined)
})

test('Choosing an animal checks skill and distance, hides live coordinates and gives private, expiring prints', () => {
  const g = new Game()
  const p = g.create('one','Mara')
  const s = g.login('one',()=>{})
  g.create('two','Faro')
  const other = g.login('two',()=>{})
  const m = g.mobs.find(o=>o.type==='embermane')
  g.mobs=[m]
  const search = () => {
    g.now+=3000
    g.handle(s,{op:'skill',skill:'track',item:m.type})
  }
  assert.ok(opportunities(g.snapshot(s)).some(o=>o.op==='tracking'))
  p.skills.track=100
  Object.assign(p,{x:0,z:0})
  if (dist(m,p)<205) p.z=m.z>0?-320:320
  search()
  assert.equal(g.trail(s),undefined)
  Object.assign(p,{x:m.x-19,z:m.z})
  m.pathPrints=Array.from({length:25},(_,i)=>({x:m.x-24+i,z:m.z}))
  p.skills.track=54
  search()
  assert.equal(g.trail(s),undefined)
  p.skills.track=100
  search()
  const trail = g.snapshot(s).trail
  assert.ok(trail.prints.length>10)
  assert.equal(trail.x,undefined)
  assert.equal(trail.id,undefined)
  assert.equal(g.trail(other),undefined)
  assert.ok(trail.prints.every(([x,z])=>dist(m,{x:x/10,z:z/10})>=4.9))
  const novice = readPrints({p,trail:{skill:0}},m)
  assert.ok(novice.prints.length<trail.prints.length)
  const scene = new T.Scene(), draw = footprints(scene)
  draw(p,novice,0)
  const mesh = scene.children.find(o=>o.visible)
  const faint = mesh.material.opacity
  draw(p,trail,0)
  assert.ok(mesh.material.opacity>faint)
  assert.equal(mesh.count,2*trail.prints.length)
  draw(p,{...trail,paw:true},0)
  assert.equal(mesh.count,4*trail.prints.length)
  assert.ok(mesh.instanceMatrix.array.every(Number.isFinite))
  g.now=trail.until
  assert.equal(g.trail(s),undefined)
  search()
  m.hp=0
  assert.equal(g.trail(s),undefined)
  draw(p,undefined,0)
  assert.ok(scene.children.every(o=>!o.visible))
  for(let i=0;i<100;i++){ m.z+=1.3; rememberStep(m) }
  assert.equal(m.pathPrints.length,44)
})

test('Rare companions can be tamed with the right food and persist in the roster', () => {
  const g=new Game(), p=g.create('one','Nana'), s=g.login('one',()=>{})
  g.tameRoll=()=>0
  for(const [type,v] of Object.entries(wildCompanions)){
    const m=g.mobs.find(o=>o.type===type)
    Object.assign(p,{x:m.x,z:m.z})
    p.skills.tame=v.need-1
    assert.equal(odds(p,type),0)
    p.skills.tame++
    p.bag[v.food]=1
    g.now+=4000
    g.handle(s,{op:'act',key:7,id:m.id})
    g.tick(.05,g.snapshot(s).taming.until)
    g.handle(s,{op:'adopt',item:g.snapshot(s).animal.token})
    assert.equal(p.pets[0],type)
    assert.equal(g.db.herdRest[m.point],m.returnAt)
  }
  assert.deepEqual(new Game(structuredClone(g.db)).db.players.one.pets,p.pets)
})

test('All eight manual bosses use the normal lifecycle while automatic events are paused', () => {
  const g=new Game()
  g.events.data.enabled=false
  const view=()=>adminContent('events',{worldBoss:g.hunts.snapshot(),rules:g.rules},
    {esc:x=>x,button:(name,op,id)=>[name,op,id].join('/')})
  for(const [id,title] of Object.entries(bosses)){
    assert.ok(view().includes('startBoss/'+id))
    assert.equal(g.hunts.startBoss(id),undefined)
    assert.equal(g.hunts.boss.title,title)
    assert.equal(g.hunts.boss.until,g.now+45*60000)
    assert.ok(g.hunts.data.bossAt>g.hunts.boss.until)
    assert.ok(view().includes(title) && !view().includes('startBoss'))
    assert.ok(g.hunts.startBoss(id))
    g.now=g.hunts.boss.until
    g.hunts.tick()
    assert.ok(!g.hunts.boss)
  }
  assert.ok(new Game({spawns:[]}).hunts.startBoss('dragon'))
})

import { sprintCost } from '../client/progression.js'
import { travelSpeed } from '../client/world.js'

test('Fantasy mounts lead in speed and stamina with the hardest trails and taming rolls', () => {
  const mounts = ['frostmare','moonhorn','embermane']
  for (const ride of [50,100]) {
    const riders = mounts.map(mount => ({mount, skills:{ride,tame:100}, sp:100}))
    const [regular,moon,fire] = riders.map(sprintCost)
    assert.equal(moon,regular*.75)
    assert.equal(fire,regular*.9)
    for (const sprint of [false,true]) {
      const [a,b,c] = riders.map(p=>travelSpeed(p,false,sprint,1000))
      assert.ok(a < b && b < c)
    }
    const [a,b,c] = mounts.map(k=>odds(riders[0],k))
    assert.ok(a > b && b > c)
    assert.deepEqual([b,c],[48,40])
  }
  assert.ok(trackable.embermane.track > trackable.moonhorn.track && trackable.moonhorn.track > trackable.frostmare.track)
})

import { landingSite, flightStep, maxFlight } from '../client/flight.js'
import { species } from '../client/depths.js'

test('Belohnungsdrache bleibt aus der Wildnis, hebt verzögert ab und kämpft nur am Boden',()=>{
  const g=new Game({spawns:[]})
  g.create('Testflug','Testflug')
  const s=g.login('Testflug',()=>{}), p=s.p
  const send=(op,props={})=>g.handle(s,{op,...props})
  const tick=n=>{for(let i=0;i<n;i++)g.tick(.05,g.now+50)}
  const press=direction=>send('flight',{direction})
  const hold=(dir,n)=>{for(let i=0;i<n;i++){press(dir);tick(5)}}
  Object.assign(p,{x:1,z:-38})
  assert.ok(landingSite(p,[]))
  assert.equal(trackable.skywing,undefined)
  assert.equal(species.skywing,undefined)
  assert.equal(odds(p,'skywing'),0)
  send('ride',{item:'skywing'})
  tick(27)
  assert.ok(!p.mount)
  p.steeds.push('skywing')
  send('ride',{item:'skywing'})
  tick(27)
  assert.equal(p.mount,'skywing')
  p.lastHit=g.now
  press(1)
  assert.ok(!p.flight)
  p.lastHit=0
  press(1)
  tick(20)
  assert.equal(p.flight.height,0)
  press(-1)
  assert.ok(!p.flight)
  press(1)
  tick(30)
  p.lastHit=g.now
  tick(1)
  assert.ok(!p.flight)
  p.lastHit=0
  press(1)
  tick(56)
  assert.ok(p.flight.height>=4)
  assert.equal(g.snapshot(s).entities.find(q=>q.id===p.id).flight.height,p.flight.height)
  hold(1,17)
  assert.equal(p.flight.height,maxFlight)
  const hp=p.hp, mp=p.mp, next=s.next
  g.hurt(p,50)
  send('act',{key:1})
  send('cast',{spell:'heal'})
  send('ride')
  send('leap')
  send('art',{art:'N01'})
  assert.deepEqual([p.hp,p.mp,s.next,p.mount],[hp,mp,next,'skywing'])
  const start=p.x
  send('move',{dx:1,dz:0,auto:true})
  tick(6)
  assert.ok(p.x-start>4.9)
  assert.equal(s.autoUntil,0)
  send('move',{dx:-1,dz:0})
  tick(6)
  send('move',{dx:0,dz:0})
  hold(-1,17)
  assert.ok(!p.flight)
  assert.equal(p.mount,'skywing')
  tick(9)
  press(1)
  tick(50)
  assert.ok(p.flight.height>0)
  const dry={x:p.x,z:p.z}
  p.x=999
  g.leave(s)
  assert.equal(p.x,dry.x)
  assert.ok(!p.flight)
})

test('Flug beachtet Kartenrand, Häuser und freien Landeplatz',()=>{
  const p={x:1,z:-38}, homes=[{type:'house',size:0,x:3,z:-38,r:3.75}]
  assert.equal(flightStep(p,2,0),true)
  assert.ok(flightClearance(p,homes).floor < 7.5)
  assert.equal(landingSite(p,homes),false)
  assert.equal(flightStep(p,9000,0),false)
})

import { river, wet } from '../client/land.js'

test('Über Wasser bleibt der Himmelsdrache in der Luft, Kurzbefehle wirken und PvP ist gesperrt',()=>{
  const g=new Game({spawns:[]})
  g.create('Flug','Flug')
  g.create('Boden','Boden')
  const s=g.login('Flug',()=>{}), p=s.p, q=g.login('Boden',()=>{}).p
  const start={x:1,z:-38}
  Object.assign(p,{...start,mount:'skywing',steeds:['skywing']})
  const press=direction=>g.handle(s,{op:'flight',direction})
  const tick=n=>{for(let i=0;i<n;i++)g.tick(.05,g.now+50)}
  press(1)
  tick(60)
  assert.equal(p.flight.height,4)
  press(1)
  press(0)
  tick(1)
  assert.ok(p.flight.height>4)
  p.x=river(80)
  p.z=80
  Object.assign(q,{x:p.x,z:p.z})
  assert.ok(wet(p))
  assert.equal(g.canPvP(p,q),false)
  assert.equal(g.canPvP(q,p),false)
  for(let i=0;i<5;i++){press(-1);tick(5)}
  assert.ok(p.flight.height>=2)
  assert.equal(p.flight.blocked,'land')
  assert.equal(g.snapshot(s).me.flight.obstacle,'water')
  const reloaded=new Game(JSON.parse(JSON.stringify(g.db)))
  const saved=reloaded.login('Flug',()=>{}).p
  assert.ok(!saved.flight)
  assert.equal(saved.x,start.x)
  assert.equal(saved.z,start.z)
})

test('Rare companions are the two hardest companions to tame',()=>{
  const p={skills:{tame:100}}
  assert.deepEqual(['mistfox','starstag'].map(t=>odds(p,t)),[51,44])
  for(const [type,def] of Object.entries(species))
    if(def.companion && !wildCompanions[type]) assert.ok(odds(p,type)>51,type)
})

test('Low flight climbs over a roof without losing speed, descends and stops only at the map edge',()=>{
  const g=new Game({spawns:[]})
  g.create('Testflug','Testflug')
  const s=g.login('Testflug',()=>{}), p=s.p
  Object.assign(p,{x:1,z:-38,mount:'skywing',steeds:['skywing']})
  g.handle(s,{op:'flight',direction:1})
  const tick=()=>g.tick(.05,g.now+50)
  for(let i=0;i<60;i++) tick()
  g.db.homes.push({type:'house',size:1,x:10,z:-38,r:3.75,guests:[],owner:'Other'})
  const move=()=>{g.handle(s,{op:'move',dx:1,dz:0});tick()}
  for(let i=1;i<=110;i++){
    move()
    if(i===3) assert.ok(p.flight.height>4 && p.flight.height<10)
    assert.ok(Math.abs(p.x-(1+i*.85))<.001)
    if(i===10) {
      assert.ok(p.flight.height>=10)
      assert.equal(g.snapshot(s).me.flight.obstacle,'roof')
    }
    if(i===45) assert.equal(p.flight.height,4)
  }
  Object.assign(p,{x:395,z:0})
  move()
  assert.equal(p.x,395)
  assert.equal(g.snapshot(s).me.flight.blocked,'edge')
})

test('Leaves do not trigger climbing and a low roof does not change a higher cruise altitude',()=>{
  const g=new Game({spawns:[]})
  g.create('Testflug','Testflug')
  const s=g.login('Testflug',()=>{}),p=s.p
  Object.assign(p,{x:1,z:-38,mount:'skywing',steeds:['skywing']})
  Object.assign(s,{dx:1,dz:0,movingAt:g.now})
  p.flight={height:9,cruise:9,ready:g.now,launched:true,x:1,z:-38}
  g.db.homes.push({type:'house',cover:7,x:3,z:-38,r:1},{type:'tree',s:2,x:3,z:-36.4,r:.45})
  for(let i=1;i<=5;i++) {
    g.tick(.05,g.now+50)
    assert.equal(p.flight.height,9)
    assert.equal(p.flight.obstacle,undefined)
    assert.ok(Math.abs(p.x-(1+i*.85))<.001)
  }
})

test('Weidenbrück workshop follows its actual sloping roof independently of ground cover',()=>{
  const shop = objects.find(o=>o.x===-500 && o.z===-20 && o.kind==='wood')
  assert.equal(shop.cover,11)
  const ridge = flightClearance(shop,[])
  const eaves = flightClearance({x:shop.x+3,z:shop.z},[])
  assert.equal(ridge.under,'roof')
  assert.ok(Math.abs(ridge.floor-7.05)<.01)
  assert.ok(eaves.floor>4 && eaves.floor<5)
  assert.equal(flightClearance({x:shop.x+3,z:shop.z},[],1,0).floor,eaves.floor)
})

test('All player house sizes have distinct profiles and a future roof never blocks the current landing',()=>{
  const home={type:'house',x:10,z:-38,r:3.75,guests:[],owner:'Other'}
  const heights=[0,1,2].map(size=>flightClearance(home,[{...home,size}]).floor)
  assert.ok(heights[0]<7 && heights[1]>12 && heights[2]>9 && heights[2]<11)
  const g=new Game({spawns:[]})
  g.create('Testflug','Testflug')
  const s=g.login('Testflug',()=>{}), p=s.p
  Object.assign(p,{x:1,z:-38,mount:'skywing',steeds:['skywing']})
  Object.assign(s,{dx:1,dz:0,movingAt:g.now})
  p.flight={height:4,cruise:4,ready:g.now,launched:true,x:1,z:-38}
  g.db.homes.push({...home,size:1})
  g.handle(s,{op:'flight',direction:-1})
  g.tick(.05,g.now+50)
  assert.equal(p.flight.obstacle,'roof')
  assert.equal(p.flight.blocked,undefined)
  assert.equal(flightClearance(p,g.db.homes).below,0)
  Object.assign(p,{x:home.x,z:home.z})
  s.dx=0
  g.tick(.05,g.now+50)
  assert.equal(p.flight.blocked,'land')
  assert.equal(p.flight.obstacle,'roof')
})

test('Jump takes off, forward pitch climbs and descends, hovering and manual controls take precedence',()=>{
  const g=new Game({spawns:[]})
  g.create('Flug','Flug')
  const s=g.login('Flug',()=>{}),p=s.p
  Object.assign(p,{x:1,z:-38,sp:2,mount:'skywing',steeds:['skywing']})
  const tick=n=>{for(let i=0;i<n;i++)g.tick(.05,g.now+50)}
  const move=(dx,pitch)=>g.handle(s,{op:'move',dx,dz:0,pitch})
  g.handle(s,{op:'leap'})
  assert.equal(p.sp,2)
  assert.equal(p.flight.height,0)
  tick(60)
  assert.equal(p.flight.height,4)
  move(0,80)
  tick(5)
  assert.equal(p.flight.height,4)
  move(.05,-21)
  tick(5)
  assert.ok(Math.abs(p.flight.height-5.5)<.01)
  move(.05,6)
  tick(4)
  assert.ok(Math.abs(p.flight.height-5.5)<.01)
  move(.05,80)
  g.handle(s,{op:'flight',direction:1})
  tick(3)
  assert.ok(p.flight.height>6)
  g.handle(s,{op:'flight',direction:0})
  tick(5)
  assert.ok(p.flight.height<5)
  move(.05,Infinity)
  const hover=p.flight.height
  tick(3)
  assert.equal(p.flight.height,hover)
  move(.05,40)
  tick(17)
  assert.equal(p.flight,undefined)
  assert.equal(p.mount,'skywing')
})

test('Looking down cannot land on water, and stale input cannot continue to steer a hover',()=>{
  const g=new Game({spawns:[]})
  g.create('Flug','Flug')
  const s=g.login('Flug',()=>{}),p=s.p
  Object.assign(p,{x:river(80),z:80,mount:'skywing',steeds:['skywing'],
    flight:{height:4,cruise:4,launched:true,x:1,z:-38,ready:g.now}})
  g.handle(s,{op:'move',dx:.01,dz:0,pitch:80})
  for(let i=0;i<18;i++)g.tick(.05,g.now+50)
  assert.equal(p.flight.height,2)
  assert.equal(p.flight.blocked,'land')
  s.movingAt=g.now-2000
  Object.assign(p,{x:1,z:-38})
  g.tick(.05,g.now+50)
  assert.equal(p.flight.vertical,0)
  assert.ok(p.flight)
})

import { awardDragons, updateEligibility } from '../server/dragonLoans.js'
import { rankingPage } from '../server/survival.js'
import { hasSteed } from '../client/mounts.js'
import { rankedLink } from '../client/heroLinks.js'

function dragonWorld() {
  const g = new Game({spawns:[]})
  const [admin,bot,a,b,blocked] = ['Admina','Bot','Ada','Bela','Caro'].map(name=>g.create(name,name))
  g.db.accounts = {one:{chars:['Admina'],admin:true},two:{chars:['Ada']},three:{chars:['Bela']},
    four:{chars:['Caro'],blocked:true}}
  g.now = Date.parse('2027-01-02T22:59:59Z')
  bot.automated = true
  admin.steeds.push('skywing')
  for (const p of [bot,admin,blocked]) p.skills.wood = 99
  a.skills.wood = 38
  b.skills.wood = 24
  const ratings = {}
  for (const [n,p,r] of [[1,admin,2300],[1,bot,2100],[4,blocked,2400],[1,a,1500],[2,b,1500.2],[4,a,1450]])
    ratings[n+':'+p.id] = {ids:[p.id],games:2,r,wins:1,kind:p.automated?'ai':'human'}
  ratings['T2:'+a.id+'|'+admin.id] = {ids:[a.id,admin.id],games:1,r:2650,wins:1,kind:'human'}
  g.db.league = {number:1,start:g.now,ratings,history:[],archives:[]}
  return {g,admin,bot,a,b,blocked,ratings}
}

test('Beide Leihdrachen zählen nur für berechtigte Figuren, auch offline. Ranglisten zeigen Rollen ohne Kontodaten',()=>{
  const {g,admin,bot,a,b,blocked} = dragonWorld()
  assert.ok(awardDragons(g))
  assert.equal(g.db.dragonDay,'2027-01-02')
  assert.equal(a.dragonLoan,'world')
  assert.equal(b.dragonLoan,'arena')
  for (const p of [bot,admin,blocked]) assert.equal(p.dragonLoan,undefined)
  assert.ok(hasSteed(admin,'skywing'))
  const rows = rankingPage(g,a,{}).ranking
  assert.match(rankedLink(rows.find(q=>q.id===admin.id)), /<em>Admin/)
  assert.match(rankedLink(rows.find(q=>q.id===bot.id)), /<em>KI/)
  assert.match(rankedLink(rows.find(q=>q.id===a.id)), /Leihdrache/)
  const league = g.duels.league
  assert.ok(league.board(2,true).rows[0].members[1].admin)
  assert.equal(league.board(2).rows[0].members[0].dragonLoan,'arena')
  assert.ok(!JSON.stringify(league.board(1)).includes(admin.id))
  assert.equal(league.board(1,false,'all',0,a).rows[0].members[0].id,admin.id)
})

test('Mitternacht wechselt die Leihgabe einmal, auch nach Neustart und Zeitumstellung. Ein Doppelsieg dupliziert nichts',()=>{
  const {g,a,b} = dragonWorld()
  awardDragons(g)
  b.skills.wood=95
  const h=new Game(structuredClone(g.db))
  const {Ada,Bela,Admina}=h.db.players
  h.now=g.now
  assert.equal(awardDragons(h),false)
  assert.equal(Ada.dragonLoan,'world')
  h.now+=1000
  assert.ok(awardDragons(h))
  assert.equal(Bela.dragonLoan,'both')
  assert.deepEqual(Bela.steeds,[])
  assert.equal(hasSteed(Ada,'skywing'),false)
  assert.deepEqual(Admina.steeds,['skywing'])
  Bela.steeds.push('skywing')
  Bela.mount='skywing'
  h.db.league.ratings={}
  Ada.skills.wood=99
  h.now=Date.parse('2027-07-02T22:00:00Z')
  assert.ok(awardDragons(h))
  assert.equal(h.db.dragonDay,'2027-07-03')
  assert.equal(Ada.dragonLoan,'world')
  assert.equal(Bela.dragonLoan,undefined)
  assert.equal(Bela.mount,'skywing')
  assert.ok(hasSteed(Bela,'skywing'))
})

test('Eine Leihgabe allein reicht für Aufsteigen und Abheben. Bei Ablauf sichere Rückkehr und kein neuer Start',()=>{
  const {g,a,b} = dragonWorld()
  awardDragons(g)
  const s = g.login('Ada',()=>{})
  Object.assign(a,{x:1,z:-38})
  g.handle(s,{op:'ride'})
  for(let i=0;i<27;i++)g.tick(.05,g.now+50)
  assert.equal(a.mount,'skywing')
  g.handle(s,{op:'leap'})
  for(let i=0;i<60;i++)g.tick(.05,g.now+50)
  assert.ok(a.flight.height>0)
  a.x+=20
  b.skills.wood=95
  awardDragons(g)
  assert.deepEqual([a.x,a.z,a.mount,a.flight,a.favorite],[1,-38,null,undefined,undefined])
  g.handle(s,{op:'ride',item:'skywing'})
  assert.ok(!s.saddle)
  g.db.accounts.three.admin=true
  updateEligibility(g,g.db.accounts.three)
  assert.equal(b.dragonLoan,undefined)
})
