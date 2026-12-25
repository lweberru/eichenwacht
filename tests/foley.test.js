import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { floors } from '../client/depths.js'
import { orientation } from '../client/camera.js'
import { bindDoors } from '../client/cells.js'
import { river } from '../client/land.js'
import { gestureOffset, gestureDuration } from '../client/techniqueIndex.js'
import { contact, arrowRelease, techniques } from '../client/combat.js'
import { bankIndex, cues, effectBanks, floorSound, position } from '../client/foley.js'
import { foleyIndex } from '../client/foleyIndex.js'
import { acoustics, priority } from '../client/acoustics.js'

const ready = () => new Promise(resolve=>setImmediate(resolve))
const pilot = { sampleRate:1000, duration:36, length:36000, numberOfChannels:1,
  getChannelData: () => new Float32Array(200).fill(.8,50) }

test('Underfoot sound follows roads, bridges, rooms, frozen water and the five surface types',()=>{
  const check = (x,z,expected)=>assert.equal(floorSound({x,z}),expected)
  check(0,0,'stone')
  check(32,19,'grass')
  check(-64,-376,'snow')
  check(river(3),3,'wood')
  check(river(10),10,'water')
  const p = {x:river(10),z:10}
  assert.equal(floorSound(p,[{...p,r:2}]),'snow')
  assert.equal(floorSound({room:{kind:'inn'}}),'wood')
  assert.equal(floorSound({room:{royal:true}}),'stone')
  assert.equal(floorSound(floors.find(d=>d.ice)),'snow')
})

test('Camera rotation flips stereo. A gate muffles only the team on the locked side.',()=>{
  const door = floors[0].cells[0]
  const at = n=>({x:door.x+door.dx*n,z:door.z+door.dz*n})
  const p=at(-2),q=at(2)
  const closed=position(p,q,orientation().horizontal)
  assert.ok(closed.blocked)
  bindDoors(p,new Set([door.id]))
  const open=position(p,q,orientation().horizontal)
  assert.equal(open.blocked,false)
  assert.ok(closed.gain < open.gain*.5)
  assert.ok(position(at(-2),q).blocked)
  assert.ok(open.pan*position(p,q,orientation(180).horizontal).pan<0)
  assert.ok(position(p,at(1)).gain>open.gain)
  assert.equal(position(p,at(20)).gain,0)
})

test('Align impact to pose, arrow to release, skip target noise on misses and cancelled shots',()=>{
  const log = []
  const play = (...args)=>log.push(args)
  const blade = {slot:0,weapon:'blade',ms:1140}
  cues('swing',blade,{value:27},play)
  assert.equal(log[0][1]+.21,contact(blade)/1000)
  assert.equal(log.at(-1)[0],'hit')
  log.length=0
  cues('swing',blade,{value:0},play)
  assert.equal(log[0][3],.20)
  assert.ok(!log.some(([key])=>key==='hit'))
  log.length=0
  const arrow={slot:-1,ms:1000,weapon:'archery'}
  cues('arrow',arrow,{flight:870},play)
  assert.equal(log[0][1]+.15,arrowRelease(1000)/1000)
  cues('impact',null,{value:0},play)
  assert.equal(log.length,1)
  cues('impact',null,{value:17},play)
  assert.equal(log[1][0],'hit')
  log.length=0
  cues('ice',null,{flight:410},play)
  assert.deepEqual(log.map(s=>s[0]),['charge','ice'])
})

test('Five distinct slots per sound, complete local files and no adjacent repeats',async()=>{
  const ctx={currentTime:0,decodeAudioData:async()=>pilot}
  const requests=[]
  const banks=effectBanks(ctx,{fetch:async url=>{
    requests.push(url)
    return {ok:true,arrayBuffer:()=>readFileSync(url)}
  }})
  for (const key of Object.keys(foleyIndex)) {
    assert.ok(readFileSync(new URL('../client/foley/'+key+'.mp3',import.meta.url)).length>100000)
    if (!banks.take(key)) await ready()
    const previous=banks.take(key)
    assert.ok(previous)
    let offset=previous.offset
    for (let i=0;i<30;i++) {
      const current=banks.take(key)
      assert.notEqual(current.offset,offset)
      offset=current.offset
    }
  }
  assert.equal(requests.length,3)
  assert.equal(banks.bytes(),3*36000*4)
  assert.throws(()=>bankIndex('field',{...pilot,duration:1}))
  assert.throws(()=>bankIndex('dragon',{...pilot,getChannelData:()=>new Float32Array(250)}))
  banks.dispose()
  assert.equal(banks.bytes(),0)
})

test('A failed bank never replays stale events or retries each frame',async()=>{
  const ctx={currentTime:0,decodeAudioData:async()=>pilot}
  let count=0
  const banks=effectBanks(ctx,{fetch:async()=>({ok:++count>1,arrayBuffer:()=>null})})
  banks.load('combat')
  await ready()
  for(let n=0;n<200;n++) assert.equal(banks.take('blade'),undefined)
  assert.equal(count,1)
  ctx.currentTime=31
  assert.equal(banks.take('blade'),undefined)
  await ready()
  assert.ok(banks.take('blade'))
})

test('Shared room, limited emitters and priority for warnings, self, team, then neighbours',()=>{
  const p={id:'me',room:{kind:'inn'},x:0,z:0}, party={members:[{id:'archer'}]}
  const scores = [{fx:'windup-cast'},{to:'me',value:1},{id:'me'},{id:'archer'},{id:'foe'},{ambient:true}]
    .map(m=>priority(p,party,m,3))
  assert.deepEqual(scores,[6,5,4,3,2,0])
  let halls=0,stopped=0
  const gain=()=>({gain:{setTargetAtTime(){}},connect(){},disconnect(){}})
  const ctx={currentTime:0,sampleRate:8000,createConvolver() {halls++;return gain()},
    createBuffer:(n,size)=>({getChannelData:()=>new Float32Array(size)})}
  const mix=acoustics(ctx,{},gain(),gain)
  for(let i=0;i<50;i++) mix.follow({...p,room:{...p.room}},{party})
  assert.equal(halls,1)
  const track=({track})=>track({stop(){stopped++}})
  for(let i=0;i<30;i++) mix.emit({x:13,z:0},{id:'other'},track)
  assert.equal(mix.stats().voices,10)
  for(let i=0;i<4;i++) mix.emit({x:2,z:0},{id:'foe'},track)
  mix.emit(p,{ambient:true},assert.fail)
  mix.emit(p,{id:'me'},track)
  mix.emit(p,{fx:'windup-cast'},track)
  assert.equal(mix.stats().peak,14)
  assert.equal(stopped,2)
  mix.follow(null)
  assert.equal(stopped,16)
  assert.equal(mix.stats().voices,0)
})

test('Muted footsteps do not preload the field bank. Combat and creature sounds still load.', async () => {
  const requests = []
  const mix = acoustics({ currentTime: 0 }, { fetch: async url => {
    requests.push(url.pathname.split('/').pop())
    return {ok:false}
  }}, null, () => {})
  const player = {x: 32, z: 19}
  const state = {entities: [{type:'dragon'}]}
  mix.follow(player, state, undefined, false)
  assert.deepEqual(requests, ['combat-v1.mp3','techniques-v1.mp3','dragon-v1.mp3'])
  mix.follow(player, state, undefined, true)
  assert.equal(requests.at(-1),'field-v1.mp3')
  mix.dispose()
  await ready()
})

test('All 24 special attacks have separate gestures at weapon contact or arrow release', async () => {
  const requests = []
  const bank = effectBanks({currentTime:0,decodeAudioData:async()=>pilot},{fetch: async url=>{
    requests.push(url)
    return {ok:true,arrayBuffer:()=>readFileSync(url)}
  }})
  await Promise.all([bank.load('techniques'), bank.load('techniques')])
  assert.equal(requests.length,1)
  assert.throws(()=>bankIndex('techniques',{...pilot,duration:28}))
  const offsets = []
  for (const [weapon, moves] of Object.entries(techniques)) {
    const fx = weapon === 'magic' ? 'spark' : ['archery','crossbow'].includes(weapon) ? 'arrow' : 'swing'
    for (const [slot, { ms }] of moves.entries()) {
      const key = weapon + slot
      assert.ok(Object.hasOwn(gestureOffset,key))
      offsets.push(bank.take(key).offset)
      const motion = {weapon,slot,ms}
      const log = []
      assert.ok(cues(fx,motion,{value:0},(...args)=>log.push(args)))
      assert.equal(log.filter(([k])=>k===key).length,1)
      const start = log.find(([k])=>k===key)[1]
      assert.ok(Math.abs(start+.44+(fx === 'arrow' ? .29 : 0)-contact(motion)/1000)<.00001)
      assert.ok(!log.some(([k])=>k==='hit'))
      assert.equal(cues(fx,motion,{value:0},()=>false),false)
    }
  }
  assert.equal(offsets.length,24)
  offsets.sort((a,b)=>a-b)
  for(let i=1;i<offsets.length;i++) assert.ok(offsets[i]-offsets[i-1]>gestureDuration)
  bank.dispose()
})
