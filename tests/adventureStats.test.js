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

test('First selection, D1 and D7 survive separate world reloads, even across a 23-hour Berlin day',()=>{
  let {p,s,g,log,stats}=setup()
  function reboot(time){
    const db=JSON.parse(JSON.stringify(g.db))
    p={...p}
    s={p}
    g={now:Date.parse(time),db,online:new Map([[p.id,s]])}
    stats=traffic('',()=>g.now)
    log=adventureStats(g,stats)
  }
  log.start(p)
  reboot('2026-03-28T22:30Z')
  log.entry(s,false)
  reboot('2026-03-28T23:10Z')
  log.entry(s,false,true)
  assert.equal(stats.report().days['2026-03-29'].playtime_human_return1,undefined)
  log.entry(s,false)
  reboot('2026-03-29T21:59Z')
  log.entry(s,false)
  reboot('2026-04-03T22:01Z')
  log.entry(s,false)
  reboot('2026-04-04T10:00Z')
  log.entry(s,false)
  const {days}=stats.report()
  assert.equal(days['2026-03-28'].playtime_human_started,1)
  assert.equal(days['2026-03-29'].playtime_human_return1,1)
  assert.equal(days['2026-04-04'].playtime_human_return7,1)
  assert.ok(!g.db.returnWindows[p.id])
  assert.doesNotMatch(JSON.stringify(days),/PrivateID|Invisible/)
})
test('Legacy figures, expired windows, DNT and GPC cannot acquire a fabricated return',()=>{
  const {p,s,g,log,stats}=setup()
  log.entry(s,false)
  assert.equal(g.db.returnTotals,undefined)
  log.start(p)
  log.entry(s,false)
  log.entry(s,true,true)
  assert.ok(!g.db.returnWindows[p.id])
  g.now+=86400000
  log.entry(s,false)
  assert.equal(stats.report().days[stats.report().today].playtime_human_return1,undefined)
  const q={id:'Other'}
  log.start(q)
  log.entry({p:q},false)
  g.now+=8*86400000
  log.sample()
  assert.ok(!g.db.returnWindows[q.id])
  g.now+=60*86400000
  log.sample()
  assert.deepEqual(g.db.returnTotals,{})
})
test('Upgrade day adds historic daily sums exactly once, even when requested repeatedly',()=>{
  const {p,s,g,log,stats}=setup()
  stats.count('playtime_human_started',3)
  log.start(p)
  log.entry(s,false)
  for(let i=0;i<3;i++) assert.equal(stats.report().days[stats.report().today].playtime_human_started,4)
  g.now+=7*86400000
  log.entry(s,false)
  assert.equal(stats.report().days[stats.report().today].playtime_human_return7,1)
})
