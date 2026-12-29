import test from 'node:test'
import assert from 'node:assert/strict'
import { Game } from '../server/game.js'
import { gear,prepare } from '../client/gear.js'
import { comparison } from '../client/comparison.js'
import { kitPanel } from '../client/kitPanel.js'
import { rememberKeys, restoreKeys, bindAbility, abilityKey, reserveSpeechKey } from '../client/abilityKeys.js'

function setup(){
  const rules={adventures:true,martial:true,runecraft:true}
  const g=new Game(undefined,rules), p=g.create('test','Klara')
  const inbox=[],s=g.login('test',m=>{inbox.push(m);return true})
  g.handleOnboarding(s,{action:'dismiss'})
  const op=(action,slot=0,name='Wald 1',revision=p.kitRevision||0)=>{
    g.handle(s,{op:'kits',action,slot,name,revision,equipment:{armor:'armor5'},weapon:'magic'})
    return inbox.at(-1)
  }
  p.bag.axe=1
  p.bag.armor=1
  prepare(p,gear.axe,true)
  prepare(p,gear.armor)
  return {g,p,s,op,rules}
}
test('Vorlagen · drei Plätze, serverseitige Kopie, Favoriten, Schnellplätze und Neustart',()=>{
  const {p,g,op,rules}=setup()
  p.quick={2:'torch'}
  p.spellRack=[p.book[0]]
  const bag=structuredClone(p.bag)
  for(const name of ['','<script>','x'.repeat(25)]) assert.ok(op('save',0,name).error)
  op('save',-1)
  op('save',3)
  assert.equal(p.savedKits,undefined)
  assert.equal(op('save').done,'save')
  p.quick[2]='bread'
  p.weapon='magic'
  p.spellRack=[]
  delete p.equipment.armor
  op('save',1,'Feuer')
  op('save',2,'Frost')
  assert.ok(op('save',0,'Alt',1).error)
  assert.equal(op('apply').done,'apply')
  assert.equal(p.weapon,'axe')
  assert.equal(p.equipment.armor,'armor')
  assert.equal(p.quick[2],'torch')
  assert.equal(p.artQuick,undefined)
  assert.equal(p.savedKits[0].artQuick,undefined)
  assert.deepEqual(p.spellRack,[p.book[0]])
  assert.deepEqual(p.bag,bag)
  assert.equal(op('apply',1).done,'apply')
  assert.equal(p.weapon,'magic')
  assert.equal(p.equipment.armor,undefined)
  assert.deepEqual(p.spellRack,[])
  const next=new Game(structuredClone(g.db),rules)
  const session=next.login('test',()=>true)
  assert.deepEqual(session.p.savedKits,p.savedKits)
  assert.equal(next.snapshot(session).me.savedKits,undefined)
})
test('Vorlagen · alte Schnellplätze richten sich beim Umstieg nach der Waffe der Vorlage',()=>{
  const {p,g,op,rules}=setup()
  op('save')
  p.savedKits[0].artQuick={melee:{4:'sword'},ranged:{4:'bow'}}
  p.savedKits[0].quick={4:'wand'}
  p.weapon='magic'
  const next=new Game(structuredClone(g.db),rules)
  const s=next.login('test',()=>{})
  next.handle(s,{op:'kits',action:'apply',slot:0,revision:p.kitRevision})
  assert.equal(s.p.weapon,'axe')
  assert.deepEqual(s.p.quick,{4:'sword'})
  assert.equal(s.p.savedKits[0].artQuick,undefined)
})

test('Vorlagen · keine Teilwechsel bei fehlenden Teilen, Rangverlust, Kampf oder Testprofil',()=>{
  const {p,g,op,s}=setup()
  p.bag.armor3=1
  p.skills.axe=p.skills.armoring=100
  assert.ok(prepare(p,gear.armor3))
  op('save')
  p.equipment={}
  p.weapon='magic'
  p.bag.axe=0
  assert.match(op('apply').error,/Fehlt im Rucksack/)
  assert.match(kitPanel(p,op('read'),{}),/data-preset="apply"[^>]+disabled/)
  p.bag.axe=1
  p.skills.axe=p.skills.armoring=0
  assert.ok(op('apply').error)
  p.skills.axe=p.skills.armoring=100
  p.watchUntil=g.now+5000
  p.engagedUntil=g.now+5000
  assert.ok(op('apply').error)
  p.engagedUntil=p.watchUntil=0
  s.art={end:g.now+500}
  assert.ok(op('apply').error)
  delete s.art
  g.db.testProfiles={[p.id]:{}}
  assert.ok(op('apply').error)
  assert.ok(op('save').error)
  assert.equal(p.kitRevision,1)
  assert.equal(p.weapon,'magic')
  assert.deepEqual(p.equipment,{})
})
test('Vergleich · Zeit, Reichweite, vollständiges Set, gesperrte Teile und unveränderte Werte',()=>{
  const {p,g}=setup()
  p.bag.sword=1
  p.skills.axe=p.skills.armoring=100
  for(const id of gear.armor3.set.ids){
    p.bag[id]=1
    assert.ok(prepare(p,gear[id]))
  }
  const eq={...p.equipment}
  const html=comparison(p,gear.sword,g.now)
  assert.match(html,/Angriffszeit.*2,9 m.*2,8 m/)
  assert.match(html,/Schätzung/)
  assert.match(comparison(p,gear.armor,g.now),/Setbonus entfällt/)
  assert.match(comparison(p,gear.bow4,g.now),/Gesperrt/)
  assert.deepEqual(p.equipment,eq)
})
test('Vorlagen · lokale Tastenkürzel nur für dieselbe Figur und Version, Spracheingabe bleibt reserviert',()=>{
  const data=new Map()
  const descriptor=Object.getOwnPropertyDescriptor(globalThis,'localStorage')
  Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{setItem:(k,v)=>data.set(k,v),getItem:k=>data.get(k)||null}})
  try{
    const p={id:'keyboard',book:['heal'],weapon:'magic'}
    data.set('eichenwacht.abilityKeys.keyboard.magic','{}')
    assert.ok(bindAbility(p,'heal','X','burst'))
    assert.ok(rememberKeys(p,0,1))
    assert.ok(bindAbility(p,'heal',''))
    assert.equal(restoreKeys(p,0,2),false)
    assert.equal(restoreKeys({...p,id:'other'},0,1),false)
    reserveSpeechKey(true)
    assert.ok(restoreKeys(p,0,1))
    assert.equal(abilityKey(p,'heal'),'')
    reserveSpeechKey(false)
    assert.equal(abilityKey(p,'heal'),'X')
  }finally{
    reserveSpeechKey(false)
    if(descriptor) Object.defineProperty(globalThis,'localStorage',descriptor)
    else delete globalThis.localStorage
  }
})
