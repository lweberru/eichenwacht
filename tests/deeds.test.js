import test from 'node:test'
import assert from 'node:assert/strict'
import { Game } from '../server/game.js'
import { grant } from '../server/rewards.js'
import { deleteOwned } from '../server/deletion.js'
import { gatherHerb } from '../server/gathering.js'
import { craftBatch } from '../server/provisions.js'
import { trackPerformance, found } from '../server/deeds.js'
import { collections, deedsPanel } from '../client/deeds.js'
import { innPrograms } from '../client/innPrograms.js'
import { words } from '../client/runeLore.js'
import { t } from '../client/i18n.js'

const rules = {adventures:true}
test('Abenteuerbuch · alte Nachweise ohne erfundene Daten, Gegenstände und Tiere sind kein Erfolgsnachweis', () => {
  const p = {visitedTowns:['Lichtfurt','Lichtfurt','???'],localFame:{Lichtfurt:300},seals:{500:1},
    knownWords:[words[0].id],pets:['wolf'],bag:{cloak4:1},innTales:[99,0]}
  const rows = collections(p,{},true)
  const done = key => rows.find(r=>r.key===key).rows.filter(r=>r.done)
  assert.deepEqual(rows.slice(0,4).map(r=>r.rows.length),[10,10,9,4])
  for (const k of ['towns','fame','floors','words','stories']) {
    assert.equal(done(k).length,1)
    assert.equal(done(k)[0].stamp,undefined)
  }
  for (const k of ['tamed','legendary','bosses','vaults']) assert.equal(done(k).length,0)
  for(const lang of ['en','fr','es']) for(const {title,rows} of collections(p,{},true,lang)) {
    assert.ok(rows.every(v=>!!v.label),title)
    assert.notEqual(t(title,lang),title)
  }
  assert.doesNotMatch(deedsPanel(p,{},true),/undefined|Invalid Date/)
})
test('Abenteuerbuch · Teilnehmer, Titel, Schutz der persönlichen Daten und Neuanmeldung', () => {
  const g = new Game(undefined,rules), inbox = []
  const p = g.create('a','Klara'), q = g.create('b','Herbert')
  const s = g.login('a',m=>{inbox.push(m);return true})
  g.login('b',()=>true)
  const title = id => g.handle(s,{op:'deeds',title:id,owner:q.id,deeds:{champions:99}})
  title('champions')
  assert.equal(p.distinction,undefined)
  g.lootRoll=()=>0.999999
  for(let i=0;i<12;i++){
    const m = {type:'bear',x:p.x,z:p.z,elite:i===0?'boss':'champion',max:100}
    g.teams.contributions.hit(m,p,50)
    g.teams.contributions.hit(m,q,1)
    g.teams.reward(m,{},m.elite)
  }
  assert.equal(p.deeds.champions,10)
  assert.equal(p.deeds.bosses.bear,g.now)
  assert.equal(q.deeds,undefined)
  p.honor='Story'
  title('champions')
  assert.equal(p.distinction,'champions')
  assert.equal(inbox.at(-1).owner,p.id)
  assert.equal(inbox.at(-1).deeds.champions,10)
  assert.equal(g.snapshot(s).me.deeds,undefined)
  for(const k of ['__proto__',null,{},'healing']) title(k)
  assert.equal(p.distinction,'champions')
  const copy = new Game(structuredClone(g.db),rules)
  const player = copy.login('a',()=>true).p
  assert.deepEqual(player.deeds,p.deeds)
  assert.equal(player.distinction,'champions')
  title('')
  assert.equal(p.distinction,undefined)
  assert.equal(p.honor,'Story')
})
test('Abenteuerbuch · echte Funde, erfolgreiche Arbeit, Hilfe und gesperrtes Testprofil', () => {
  const g = new Game(undefined,rules)
  const p = g.create('a','Ada'), q = g.create('b','Kuno')
  const s = g.login('a',()=>true)
  g.gatherRoll = ()=>0
  for (let i=0;i<2;i++) gatherHerb(g,s,{id:'leaf',type:'herb',plant:'herb',x:p.x,z:p.z})
  assert.equal(p.deeds.plants.herb,g.now)
  craftBatch(g,p,'torch',null,()=>false)
  assert.equal(p.deeds.recipes,undefined)
  craftBatch(g,p,'torch',null,()=>true)
  assert.equal(p.deeds.recipes.torch,g.now)
  const now=g.now
  grant(g,p,{cloak4:1,cloak3:1},'Kiste')
  g.now+=1000
  grant(g,p,{cloak4:1},'Kiste')
  assert.deepEqual(p.deeds.legendary,{cloak4:now})
  p.team=q.team='t'
  g.support(p,p,500,true)
  g.support(p,q,0,true)
  assert.equal(p.deeds.healing,undefined)
  g.support(p,q,100,true)
  assert.equal(p.deeds.healing,100)
  g.db.testProfiles={[p.id]:{}}
  grant(g,p,{ring4:1},'Test')
  assert.equal(p.deeds.legendary.ring4,undefined)
})
test('Abenteuerbuch · zehn Sekunden pro Gastlied am Stück, Abwesenheit unterbricht',()=>{
  const g = new Game(undefined,rules)
  const p = g.create('a','Ada')
  p.room={kind:'inn',station:0}
  const s={p}, guest=innPrograms[1][2]
  g.db.innShows=[{index:1,guest:guest.id,start:g.now}]
  for(let i=0;i<=19;i++){
    s.away = i===9
    trackPerformance(g,s)
    g.now+=1000
  }
  assert.equal(p.deeds,undefined)
  trackPerformance(g,s)
  assert.deepEqual(p.deeds.songs,{[guest.id]:g.now})
})
test('Abenteuerbuch · mit der Figur oder dem Konto entfernt',()=>{
  for(const whole of [false,true]) {
    const g = new Game(undefined,rules)
    const p = g.create('a','Ada')
    const owner = {id:'own',name:'Probe',chars:['a']}
    g.db.accounts={own:owner}
    found(g,p,'songs','01')
    p.keepsakes={souvenir:'lute'}
    const req = whole ? {op:'deleteAccount',confirmation:owner.name} :
      {op:'deleteCharacter',id:p.id,confirmation:p.name}
    deleteOwned(g,owner,req,()=>{})
    assert.equal(g.db.players.a,undefined)
    assert.equal(JSON.stringify(g.db).includes('"deeds"'),false)
    assert.equal(JSON.stringify(g.db).includes('"keepsakes"'),false)
  }
})

import { keepsakeModel } from '../client/keepsakeModels.js'
import { equipmentView } from '../client/gear.js'
test('Erinnerungsstücke · Nachweise, getrennte Plätze, kein Inventargewinn und Neustart',()=>{
  const g=new Game(undefined,rules), p=g.create('a','Klara'), s=g.login('a',()=>true)
  const wear=keepsake=>g.handle(s,{op:'deeds',keepsake,deeds:{heists:1}})
  for(const key of ['dusk','__proto__',null,{}]) wear(key)
  assert.equal(p.keepsakes,undefined)
  const before=structuredClone(p.bag)
  p.deeds={heists:1,tamed:{wolf:1,bear:2},songs:{a:1,b:2,c:3,d:4},bosses:{bear:1}}
  for(const k of ['dusk','tack','lute','fang']) wear(k)
  assert.deepEqual(p.keepsakes,{mantle:'dusk',harness:'tack',souvenir:'fang'})
  assert.equal(equipmentView(p).souvenir,'fang')
  assert.deepEqual(p.bag,before)
  const next=new Game(structuredClone(g.db),rules)
  assert.deepEqual(next.login('a',()=>true).p.keepsakes,p.keepsakes)
  wear('fang')
  assert.equal(p.keepsakes.souvenir,undefined)
  for(const k of ['tack','lute','lamp','crest','crown','fang']){
    const geo=keepsakeModel(k).geometry
    assert.equal(keepsakeModel(k).geometry,geo)
    assert.ok(geo.attributes.position.array.every(Number.isFinite))
  }
})

import { evidence } from '../tools/deed-history.mjs'
import { importDeeds } from '../server/deedHistory.js'
import { earnedTitle } from '../client/distinctions.js'
import { progress } from '../client/keepsakes.js'
import { questHistory, journal } from '../client/journal.js'
import { storyKey } from '../client/tales.js'
import { innJournal } from '../client/visits.js'
import { journeys } from '../client/journeys.js'
import { floors } from '../client/depths.js'

test('Nachtrag · Sicherungen vereinigen, neue Daten erhalten, Solobelege und alte Angelkurve',()=>{
  const a={id:'a',name:'Ana',skills:{fish:2},practice:{fish:5},idle:{fish:2},
    makers:{'helm2~glyph_power_1':'Ana',wand2:'Fremd'},earnedStock:{moss:1,herb:3,stormSalt:1},
    pets:['fox'],petProgress:[{type:'fox'}],voyage:{ending:1,gift:'wand4'},
    instance:'solo:a',seals:{900:3}}
  const save={players:{first:a},spent:{'o8251@solo:a':1},labyrinthVersion:2,
    atlases:{a:{500:'AQ==',700:'AA=='}}}
  const h=evidence([save,save],new Set(['a']))
  assert.equal(h.entries.a.fish,48)
  const p={id:'a',deeds:{recipes:{helm2:123},fish:3},deedRevision:4}
  const db={players:{other:p,second:{id:'b',name:'Ana'}}}
  assert.equal(importDeeds(db,h),1)
  assert.equal(p.deedRevision,5)
  assert.equal(db.players.second.deeds,undefined)
  assert.equal(p.deeds.fish,50)
  assert.ok(earnedTitle(p.deeds,'fish') && earnedTitle(p.deeds,'solo'))
  assert.deepEqual(p.deeds.recipes,{helm2:123,stormSalt:true})
  assert.deepEqual(p.deeds.plants,{moss:true})
  assert.deepEqual(p.deeds.legendary,{wand4:true})
  assert.deepEqual(p.deeds.floors,{500:true})
  assert.equal(progress(p,p.deeds,'crown').count,1)
  const fox=collections(p,p.deeds,true).find(r=>r.key==='tamed').rows.filter(r=>r.done)
  assert.equal(fox.length,1)
  assert.equal(fox[0].stamp,undefined)
  found({adventures:true,db,now:900},p,'tamed','fox')
  assert.equal(p.deeds.tamed.fox,true)
  const again=structuredClone(db)
  assert.equal(importDeeds(again,h),0)
  assert.deepEqual(again,db)
})

test('Nachtrag · keine geratenen Erfolge für Handel, Gruppen, Beta, Tests, gelöschte Figuren oder KI',()=>{
  const a={id:'a',bag:{sword4:1},pets:['wolf'],seals:{900:3},instance:'team:abc',
    skills:{fish:50},practice:{fish:3},idle:{fish:0},betaLevel:50}
  const old={labyrinthVersion:2,players:{a,b:{id:'b',automated:true,earnedStock:{wand4:2}},
    c:{id:'c',earnedStock:{wand4:1}}, d:{id:'d',earnedStock:{wand4:1}}},testProfiles:{c:{}},
    spent:{'o8251@team:abc':2}}
  const gm={players:{a:{...a,betaLevel:undefined,petProgress:[{type:'wolf'}]}},labyrinthVersion:2,
    audit:[{action:'gm.tier',target:'a'},{action:'gm.skill',target:'a',value:'Angeln 50'}]}
  const ids=new Set(['a','b','c'])
  for (const saves of [[old],[gm],[{...gm,labyrinthVersion:3,audit:[gm.audit[0]]}]])
    assert.equal(Object.keys(evidence(saves,ids).entries).length,0)
})

test('Auftragsbuch · abgeholte Geschichten im geschlossenen Verlauf, offene Belohnung weiter sichtbar',()=>{
  const me={x:0,z:0,innTales:[99,99],crown:{gift:'helm3'},rescues:{[floors[0].x]:'done'},
    journeys:{[journeys[0].id]:{step:journeys[0].chapters.length}}}
  const voyage={ending:1,title:'Ende'}
  assert.match(storyKey(voyage,'quests'),/Andenken wählen/)
  assert.doesNotMatch(questHistory({me,voyage}),/data-go="voyage"/)
  voyage.gift='wand4'
  assert.equal(storyKey(voyage,'quests'),'')
  const history=questHistory({me,voyage})
  assert.match(history,/Abgeschlossene Aufträge · 6/)
  assert.doesNotMatch(history,/ open/)
  assert.match(history,/data-go="voyage"/)
  assert.match(history,/data-go="chronicle"/)
  assert.equal(innJournal(me,()=>'',true),'')
  assert.doesNotMatch(journal({me,entities:[]},null,()=>'',false,()=>''),/Rettungsauftrag/)
})
