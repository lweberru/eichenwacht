import test from 'node:test'
import assert from 'node:assert/strict'
import { Game } from '../server/game.js'
import { record, observeProtection, extra } from '../server/battleNotes.js'
import { battlePanel, lastSeconds } from '../client/battleReview.js'

function setup(){
  const g=new Game(undefined,{adventures:true,martial:true})
  const make=(key,name)=>{
    const p=g.create(key,name), inbox=[]
    const s=g.login(key,m=>{inbox.push(m);return true})
    g.handleOnboarding(s,{action:'dismiss'})
    return {p,s,inbox,read(share,at=s.lastEncounter?.at){
      g.handle(s,{op:'battleBook',share,at})
      return inbox.at(-1)
    }}
  }
  return {g,a:make('a','Elsa'),b:make('b','Keno')}
}
test('Niederlage · jüngste Treffer, tatsächlicher Lebensverlust und zeitlich begrenzter Rückblick',()=>{
  const {g,a:{p,s}}=setup()
  for(let i=0;i<30;i++){
    record(g,p,'dealt',1)
    g.now+=1000
  }
  assert.equal(s.fightNotes.length,12)
  g.now+=13000
  p.ward=g.now+150
  p.rootUntil=g.now+900
  observeProtection(g,s)
  g.now+=300
  observeProtection(g,s)
  p.hp=47
  g.support(p,p,3,true)
  p.hp+=3
  g.receive(p,150,{type:'wolf',hp:50},[],160,true)
  const data=g.snapshot(s).me.defeatReview
  assert.ok(p.death)
  assert.equal(data.hint,'held')
  assert.equal(data.rows.length,1)
  assert.equal(data.rows[0].taken,50)
  assert.equal(data.rows[0].magic,50)
  assert.equal(data.rows[0].healed,3)
  assert.equal(data.rows[0].defended,10)
  assert.equal(data.rows[0].expired,1)
  assert.match(lastSeconds(data),/Bewegung gehemmt/)
  assert.equal(p.defeatReview,undefined)
  assert.equal(s.fightNotes,undefined)
})
test('Teambericht · Beiträge und Beute nur pro Begegnung und mit ausdrücklicher Freigabe',()=>{
  const {g,a,b}=setup()
  g.teams.handle(a.s,{action:'invite',id:b.p.id})
  g.teams.handle(b.s,{action:'accept',id:b.s.invite.id})
  const m={x:0,z:0,type:'bear',elite:'boss',max:100}
  extra(g,m,b.p,'interrupted',1)
  assert.equal(g.teams.contributions.fights.has(m),false)
  for(const {p} of [a,b]) g.teams.contributions.hit(m,p,50)
  extra(g,m,b.p,'defended',10)
  extra(g,m,b.p,'interrupted',1)
  g.lootRoll=()=>.999999
  g.teams.reward(m,{gold:20},'boss')
  assert.equal(a.read().rows.length,1)
  b.read(true,g.now-1)
  assert.equal(a.read().rows.length,1)
  b.read(true)
  const report=a.read()
  assert.equal(report.rows.length,2)
  assert.equal(report.rows[1].interrupted,1)
  assert.equal(report.rows[1].defended,10)
  assert.equal(report.rows[1].dealt,50)
  assert.equal(report.rows[1].items.gold,10)
  assert.match(battlePanel(report),/Keno/)
  b.read(false)
  assert.equal(a.read().rows.length,1)
  b.read(true)
  g.teams.handle(b.s,{action:'leave'})
  assert.equal(a.read().rows.length,1)
  g.now+=1800001
  assert.equal(a.read().rows,undefined)
})
