import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Game } from '../server/game.js'
import { floors } from '../client/depths.js'
import { trials } from '../client/floorTrials.js'
import { triggerBossPhase } from '../server/techniques.js'

function setup(d){
  const g=new Game({spawns:[]},{adventures:true})
  const p=g.create('Ada','Ada')
  p.onboarding={dismissed:true}
  const s=g.login('Ada',()=>{})
  const [x,z]=d.traps[0]
  Object.assign(p,{x:d.x+x,z,instance:'solo:'+p.id})
  s.dx=1
  s.run=true
  return {g,p,s}
}
for(const d of floors) test(d.hall+' · Vorschau, Gegenmittel, Rücksetzen',()=>{
  const {g,p,s}=setup(d)
  const h=g.hazards
  assert.equal(trials[d.x].length,4)
  if(d.x===500){ s.run=false; h.tick(); assert.equal(h.zones.length,0); s.run=true }
  if(d.x===1100){p.seals={[d.x]:1};h.tick();assert.equal(h.zones.length,0);p.seals={}}
  h.tick()
  assert.equal(h.zones.length,[1100,1900,2100].includes(d.x)?2:1)
  assert.ok(h.zones.every(z=>z.instance===p.instance && z.until>=g.now+1800))
  if([700,1700,1900].includes(d.x)) assert.equal(h.zones[0].shape,'line')
  if(d.x===900) assert.equal(h.zones[0].shape,'cone')
  if(d.x===2100) assert.ok(g.snapshot(s).entities.some(o=>o.part==='shade'))
  const from={x:p.x,z:p.z}
  if(d.x===1300||d.x===1700) p.litUntil=g.now+5000
  else if(d.x!==1500) Object.assign(p,{x:d.x,z:24})
  g.now+=4000
  h.tick()
  assert.equal(p.hp,100)
  assert.equal(h.zones.length,0)
  Object.assign(p,from)
  h.tick()
  assert.equal(h.zones.length,0)
  g.now+=3200
  h.tick()
  assert.ok(h.zones.length>0)
  if(d.x===1500) p.x+=1.4
  g.now+=4000
  h.tick()
  assert.ok(p.hp<100,'unguarded impact')
})
test('Personal master trial requires the final vault and the protected entrance of this dungeon',()=>{
  const d=floors.find(d=>d.x===500)
  const {g,p,s}=setup(d)
  const op=enable=>g.handle(s,{op:'masterFloor',floor:d.x,enable})
  Object.assign(p,{x:d.x,z:24})
  op(true)
  assert.ok(!s.masterFloor)
  p.deeds={vaults:{900:g.now}}
  op(true)
  assert.ok(g.snapshot(s).masterTrial.active)
  p.z=0
  op(false)
  assert.ok(s.masterFloor)
  p.z=24
  op(false)
  assert.ok(!s.masterFloor)
})
test('A green core protects allies in this ring. Other instances cannot intervene or draw a wave.',()=>{
  const d=floors.find(d=>d.x===1700)
  const {g,p}=setup(d)
  const ally=g.create('Bela','Bela')
  g.login('Bela',()=>{})
  Object.assign(p,{x:d.x,z:-19})
  Object.assign(ally,{x:p.x,z:p.z,instance:p.instance})
  const m={x:p.x,z:p.z,instance:p.instance,hp:45,max:100,type:'colossus',id:'colossus'}
  g.mobs.push(m)
  assert.ok(triggerBossPhase(g,m,p,20))
  const z=g.hazards.zones.find(o=>o.rescue)
  assert.ok(z)
  p.x+=1.4
  g.now=z.until
  g.hazards.tick()
  assert.equal(p.hp,100)
  ally.instance='other'
  g.hazards.zones=[{...z,until:g.now}]
  g.hazards.tick()
  assert.ok(p.hp<100)
})
for(const d of floors.filter(d=>d.x===900||d.x===1300)) test(d.hall+' · Phasenwechsel und zweiter Einschlag im Finale',()=>{
  const {g,p}=setup(d)
  const m={x:p.x,z:p.z,instance:p.instance,hp:20,max:100,type:'warden',id:'warden'}
  g.mobs.push(m)
  g.hazards.challenge(m,p)
  const [a,b]=g.hazards.zones
  if(d.x===900) assert.equal(a.shape,'cone')
  else assert.equal(a.trial,1300)
  assert.ok(b.until>a.until)
  assert.equal(b.shape,'circle')
  m.hp=0
  g.hazards.tick()
  assert.ok(g.hazards.zones.every(z=>!z.source))
})

test('Warning vertices follow the ramp in the Sanctum and reset when reused outdoors',async()=>{
  const T=await import('../client/vendor/three.module.min.js')
  const {ground}=await import('../client/relief.js')
  const {warnings}=await import('../client/hazards.js')
  const scene=new T.Scene(), draw=warnings(scene)
  for(const x of [2100,0]){
    const z=-12
    draw({now:900,me:{x,z},warnings:['circle','cone','line'].map(shape=>({x,z,shape,a:1.3,arc:1.7,r:4,length:5,width:2,delay:1800,until:1800}))})
    scene.updateMatrixWorld()
    let meshes=0
    scene.traverseVisible(o=>{
      if(!o.isMesh) return
      const pos=o.geometry.attributes.position
      for(let j=0;j<pos.count;j+=5){
        const p=new T.Vector3().fromBufferAttribute(pos,j).applyMatrix4(o.matrixWorld)
        if(x) assert.ok(p.y>ground(p.x,p.z)+0.03)
        else assert.ok(p.y-ground(x,z)<0.1)
      }
      meshes++
    })
    assert.ok(meshes>=10)
  }
})
