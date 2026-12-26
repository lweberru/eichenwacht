import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { population, infoFeed } from '../server/infoFeed.js'
import { traffic } from '../server/traffic.js'

test('Spielerkonten nur einmal zählen, ohne Statistik und geschlossene Verbindungen', () => {
  const account = {}, now = Date.now()
  const c = {acc: account, sock:{readyState:1}, inWorld:()=>true,inputAt:now}
  const other = { ...c, acc:{} }
  assert.deepEqual(population([c,c,{...other,inWorld:()=>false},{...c,acc:{},dashboard:true},
    {...c,acc:{},sock:{readyState:3}},{...c,acc:{},inputAt:now-310000}],{a:1,b:2,c:3},now),
    {registered:3,signedIn:3,inWorld:2,active5m:1})
})

test('Informationsdienst erhält nur Kennzahlen, Freigaben sind widerrufbar und zeitlich begrenzt', t => {
  const dir=fs.mkdtempSync(join(tmpdir(),'ew-info-'))
  t.after(()=>fs.rmSync(dir,{recursive:true,force:true}))
  const output=join(dir,'info'), file=join(dir,'world')
  const owner={id:'privateID',name:'privateName',admin:true}
  const game={db:{accounts:{privateID:owner}},rules:{pvp:true},events:{data:{enabled:true},
    snapshot:()=>({kind:'orcs',expires:Date.now()+10000,points:[{x:777777}]})}}
  const stats=traffic(file+'.traffic')
  let now=Date.now()
  const args={file,output,stats,game,clock:()=>now,directory:{list:()=>({servers:[{local:true,tokenHash:'secret'}]})}}
  const feed=infoFeed(args)
  const players={registered:3,signedIn:2,inWorld:1,active5m:1}
  feed.sample(players)
  const read=()=>JSON.parse(fs.readFileSync(output))
  assert.throws(()=>feed.change({},'issue','Dot'))
  const {code}=feed.change(owner,'issue','Dot')
  const r=read()
  assert.equal(r.days[r.today].peakSignedIn,2)
  assert.equal(r.world.event.title,'Orkbande')
  assert.ok(r.grants[0].hash)
  for(const text of ['privateID','privateName','secret','points',code])assert.ok(!JSON.stringify(r).includes(text))
  now+=601000
  const restored=infoFeed(args)
  restored.sample(players)
  assert.equal(read().grants[0].hash,undefined)
  restored.change(owner,'revoke','Dot')
  assert.deepEqual(read().grants,[])
  restored.change(owner,'issue','Dot')
  const player={id:'player',admin:false}
  game.db.accounts.player=player
  const personal=restored.personal(player,'issue')
  assert.equal(personal.readers,undefined)
  assert.equal(read().grants[1].role,'mcp_player')
  assert.throws(()=>restored.change(player,'issue','Dot'))
  assert.deepEqual(restored.list(),['Dot'])
  player.blocked=true
  owner.admin=false
  restored.sample(players)
  assert.deepEqual(read().grants,[])
})
