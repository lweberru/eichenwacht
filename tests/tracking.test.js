import test from 'node:test'
import assert from 'node:assert/strict'
import { Game } from '../server/game.js'
import { readPrints, rememberStep, restHerd, trailStart } from '../server/herds.js'
import { trackable, wildCompanions } from '../client/mounts.js'
import { biome } from '../client/land.js'
import { dist, clear, nearby } from '../client/world.js'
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
