import test from 'node:test'
import assert from 'node:assert/strict'
import { Game } from '../server/game.js'
import { deleteOwned } from '../server/deletion.js'
import { experience } from '../server/agentBonds.js'
import { deliverLetters } from '../server/agentFriends.js'
import { contactPanel } from '../client/contactPanel.js'
import { t } from '../client/i18n.js'

function setup(){
  const g=new Game(undefined,{adventures:true,martial:true})
  const make=(key,name)=>{
    const p=g.create(key,name), inbox=[]
    const s=g.login(key,m=>{inbox.push(m);return true})
    g.handleOnboarding(s,{action:'dismiss'})
    return {p,s,inbox,op(action='read',other,item){
      g.handle(s,{op:'contacts',action,id:other?.p.id,item})
      return inbox.at(-1)
    }}
  }
  return {g,a:make('a','Elsa'),b:make('b','Keno'),c:make('c','Mattis')}
}
test('Kontakte · Nähe, Tarnung, wechselseitige Zustimmung, Rücknahme, Löschung und Diskretion',()=>{
  const {g,a,b,c}=setup()
  b.p.x=41
  assert.ok(a.op('request',b).notice)
  b.p.x=2
  b.p.hidden=g.now+1000
  assert.ok(a.op('request',b).notice)
  delete b.p.hidden
  assert.ok(a.op('request',b).people.some(v=>v.list==='sent'))
  assert.ok(b.op().people.some(v=>v.list==='pending'))
  assert.equal(c.op().people.filter(v=>v.list!=='near').length,0)
  a.op('accept',b)
  assert.equal(a.p.contacts.friends,undefined)
  b.op('accept',a)
  assert.deepEqual(a.p.contacts.friends,[b.p.id])
  assert.deepEqual(b.p.contacts.friends,[a.p.id])
  assert.equal(g.snapshot(a.s).me.contacts,undefined)
  const copy=new Game(structuredClone(g.db),{adventures:true})
  assert.deepEqual(copy.db.players.b.contacts.friends,[a.p.id])
  const acc={id:'owner',name:'Probe',chars:['a']}
  copy.db.accounts={owner:acc}
  copy.db.returnWindows={[a.p.id]:{day:'2026-12-28'},[b.p.id]:{}}
  deleteOwned(copy,acc,{op:'deleteCharacter',id:a.p.id,confirmation:a.p.name},()=>{})
  assert.deepEqual(copy.db.returnWindows,{[b.p.id]:{}})
  assert.equal(copy.db.players.b.contacts.friends?.length||0,0)
  a.op('remove',b)
  assert.deepEqual(b.p.contacts.friends,[])
  b.op('request',a)
  b.op('remove',a)
  assert.equal(a.op().people.some(v=>v.list==='pending'),false)
})
test('Blockieren · direkte Kontaktwege und ausstehende Einladungen in beiden Richtungen',()=>{
  const {g,a,b}=setup()
  g.handle(a.s,{op:'team',action:'invite',id:b.p.id})
  assert.ok(b.s.invite)
  b.op('block',a)
  assert.equal(b.s.invite,undefined)
  assert.equal(g.teams.canInvite(a.s,b.s),false)
  assert.ok(g.trading.canTrade(a.p,b.p))
  assert.ok(a.op('request',b).notice)
  assert.ok(b.op('request',a).notice)
  g.whisper(a.s,b.p.name,'Hallo')
  assert.ok(!b.inbox.some(v=>v.whisper))
  b.op('unblock',a)
  assert.equal(g.teams.canInvite(a.s,b.s),true)
})
test('Bekannte Gesichter · nur eigene Begegnungen, Briefwunsch, Distanz und tatsächlicher Vorrat',()=>{
  const {g,a,b,c}=setup()
  b.p.automated=true
  const profile=g.agents.profiles.b={traits:{loyalty:4,helpful:4,greed:2,grudge:3}}
  g.agents.active.set(b.p.id,{profile,s:b.s})
  assert.deepEqual(a.op().bonds,[])
  experience(g,b.p,a.p,'rescue')
  experience(g,b.p,a.p,'boss')
  assert.equal(c.op().bonds.length,0)
  b.p.bag.potion=4
  a.p.bag.potion=0
  const row=a.op().bonds[0]
  assert.equal(row.status,'Freundschaft')
  assert.equal(row.gift,'potion')
  assert.match(contactPanel(a.op()),/Geschenk annehmen/)
  assert.equal(a.op('letter',b).bonds[0].letter,true)
  a.op('cancelLetter',b)
  assert.equal(profile.bonds[0].letter,undefined)
  a.op('letter',b)
  deliverLetters(g,a.p)
  assert.equal(a.op().bonds[0].canWrite,false)
  b.p.x=10
  a.op('gift',b,'potion')
  assert.equal(b.p.bag.potion,4)
  b.p.x=1
  a.op('gift',b,'gold')
  a.op('gift',b,'potion')
  a.op('gift',b,'potion')
  assert.equal(a.p.bag.potion,1)
  assert.equal(b.p.bag.potion,3)
  experience(g,b.p,c.p,'clash')
  assert.ok(c.op().bonds[0].rivalry>0)
  for(const lang of ['en','fr','es'])assert.notEqual(t('Begegnungen mit KI-Figuren',lang),'Begegnungen mit KI-Figuren')
})
