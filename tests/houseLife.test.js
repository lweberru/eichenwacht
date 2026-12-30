import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Game} from '../server/game.js'
import {gear} from '../client/gear.js'
import {displaySlot} from '../client/gallery.js'
import {sleep} from '../server/survival.js'

function setup(){
  const g=new Game({spawns:[]},{adventures:true,martial:true})
  const sessions=['Ada','Bela','Cara','Dora','Emil'].map(key=>{
    const p=g.create(key,key)
    Object.assign(p,{x:0,z:-25,onboarding:{dismissed:true}})
    return g.login(key,()=>{})
  })
  const [a,...others]=sessions, p=a.p
  p.contacts={friends:others.map(s=>s.p.id)}
  for(const s of others) s.p.contacts={friends:[p.id]}
  const h={id:'hut',type:'house',x:0,z:-25,r:4,wear:0,owner:p.id,size:0,center:2600,items:{stove:1,bed:1},guests:[],sleepers:[],bag:{},visited:g.now}
  g.db.homes.push(h)
  const act=(action,item,s=a)=>g.handle(s,{op:'houseLife',house:h.id,action,item})
  return {g,h,p,a,others,act}
}
test('Only owned exhibits and earned trophies appear. Withdrawing the last piece removes it from the room.',()=>{
  const {g,h,p,a,others,act}=setup()
  const key=Object.keys(gear).find(k=>displaySlot(k)==='weapon')
  act('display','fang')
  act('display',key)
  assert.ok(!h.gallery)
  p.deeds={bosses:{dragon:1}}
  h.bag[key]=1
  act('display',key,others[0])
  assert.ok(!h.gallery)
  act('display',key)
  act('display','fang')
  assert.deepEqual(h.gallery,{weapon:key,trophy:'fang'})
  g.handle(a,{op:'enter',item:h.id})
  assert.equal(p.room.gallery.weapon,key)
  const n=p.bag[key]||0
  g.now+=2000
  g.handle(a,{op:'stash',house:h.id,item:key,out:true})
  assert.equal(p.room.gallery.weapon,undefined)
  assert.equal(p.bag[key],n+1)
  assert.equal(p.room.gallery.trophy,'fang')
})
test('Three personal invitations, no storage or sleep, revocation and expiry without disturbing key holders',()=>{
  const {g,h,others:[b,c,d,e],act}=setup()
  for(const s of [b,c,d,e]) act('invite',s.p.name)
  assert.equal(h.visits.length,3)
  assert.ok(!g.housing.access(e.p,h))
  assert.equal(g.housing.describe(b.p,h).bag,undefined)
  g.handle(b,{op:'enter',item:h.id})
  assert.equal(b.p.room.id,h.id)
  assert.ok(!sleep(g,b))
  act('cancel',b.p.id)
  assert.ok(!b.p.room)
  g.handle(c,{op:'enter',item:h.id})
  h.guests.push(d.p.id)
  g.now+=1800001
  g.housing.tick()
  assert.ok(!c.p.room && !h.visits)
  assert.ok(g.housing.access(d.p,h))
})
test('Garden yields only once after twenty minutes. Only an actually stabled animal appears.',()=>{
  const {g,p,a,act}=setup()
  const n=p.bag.herb||0
  act('garden')
  act('garden')
  assert.equal(p.bag.herb||0,n)
  g.now+=1200000
  act('garden')
  assert.equal(p.bag.herb,n+1)
  p.stabled=true
  p.pets=['wolf']
  act('stable')
  assert.ok(g.snapshot(a).entities.some(e=>e.part==='stable'))
  delete p.stabled
  assert.ok(!g.snapshot(a).entities.some(e=>e.part==='stable'))
})

test('Heimmenü · getrennte Bereiche, an Bord zum Boot, im Haus ohne Bootsbaustelle',async()=>{
  const {homeSection,homeTabs}=await import('../client/residence.js')
  assert.equal(homeSection({}),'house')
  assert.equal(homeSection({boat:'b'}),'boats')
  assert.equal(homeSection({boat:'b'},'animals'),'animals')
  assert.equal(homeSection({room:{}},'boats'),'house')
  assert.doesNotMatch(homeTabs({room:{}},'house'),/data-item="boats"/)
  const {matchVoiceCommand}=await import('../client/voiceCommands.js')
  for (const [phrase,section] of [['heim öffnen','house'],['boote öffnen','boats'],['tiere öffnen','animals']]){
    assert.equal(matchVoiceCommand(phrase,'magic','de')?.section,section)
    assert.match(homeTabs({},section),new RegExp('data-item="'+section+'" class="on"'))
  }
})
