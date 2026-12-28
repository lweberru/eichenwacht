import {test} from 'node:test'
import assert from 'node:assert/strict'
import {adventureStats} from '../server/adventureStats.js'
import {traffic} from '../server/traffic.js'
import {trafficPanel} from '../client/traffic.js'

function setup(){
  const p={name:'Invisible',id:'PrivateID',onboarding:{delivery:true},skills:{wood:74},practice:{},activeMs:72000000}
  const s={p}
  const g={now:Date.parse('2026-03-27T16:00Z'),db:{},online:new Map([[p.id,s]])}
  const stats=traffic('',()=>g.now)
  const log=adventureStats(g,stats)
  const row=()=>stats.report().days[stats.report().today]
  return {p,s,g,log,stats,row}
}
test('Only explicit tutorial actions and one return per day. No saved identity, automatic abort or analytics after opting out.',()=>{
  const {p,s,g,log,stats,row}=setup()
  log.start(p)
  log.entry(s,false)
  log.step(p,'basic')
  log.step(p,'untrusted')
  log.entry(s,false)
  assert.deepEqual(row(),{playtime_human_started:1,playtime_human_basic:1})
  for(const days of [1,6]){
    g.now+=days*86400000
    log.entry(s,false)
    log.entry(s,false)
    assert.deepEqual(row(),{['playtime_human_return'+(days===1?1:7)]:1})
  }
  log.entry(s,true)
  log.step(p,'dismiss')
  s.dx=1
  log.sample()
  log.sample()
  assert.doesNotMatch(JSON.stringify(stats.report()),/Invisible|PrivateID|dismiss|travel|untrusted/)
})
test('Five-second activity and skill counters keep people, agents and tests separate',()=>{
  const {s,p,g,row,log,stats}=setup()
  log.sample()
  p.skills.wood=75
  log.sample()
  assert.equal(row().playtime_human_use_wood,1)
  assert.equal(row().playtime_human_supply,1)
  assert.equal(row().playtime_human_seconds75,72000)
  s.dx=1
  p.automated=true
  log.sample()
  log.sample()
  assert.equal(row().playtime_ai_travel,1)
  g.trialKit=true
  log.sample()
  log.sample()
  assert.equal(row().playtime_test_travel,1)
  assert.equal(row().playtime_human_travel,undefined)
  assert.match(trafficPanel(stats.report(),1,true),/Gameplay/)
})
