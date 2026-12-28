import test from 'node:test'
import assert from 'node:assert/strict'
import { Game } from '../server/game.js'
import { areas, observation, rememberHerb } from '../server/herbSearch.js'
import { destination, visibleHerb } from '../server/agentHerbs.js'
import { searchRadius, herbHint, uses } from '../client/herbLore.js'
import { herbBook, atlasPanel } from '../client/herbBook.js'
import { herbs } from '../client/arcana.js'
import { localObjects, dist } from '../client/world.js'
import { t } from '../client/i18n.js'
import { opportunities } from '../client/skillMenu.js'
import { activityPose } from '../client/activityPose.js'

function setup() {
  const g = new Game({spawns:[]},{adventures:true,martial:true})
  const p = g.create('ada','Ada'), log=[]
  const s = g.login('ada',m=>log.push(m))
  Object.assign(p,{x:-195,z:322,onboarding:{dismissed:true}})
  p.skills.herb = 52
  const roses = localObjects(p,120).filter(o=>o.plant==='rose').sort((a,b)=>dist(p,a)-dist(p,b))
  const search = (item='rose') => g.handle(s,{op:'skill',skill:'forage',item})
  const act = node => { g.handle(s,{op:'act',key:0,id:node.id}); g.now+=810 }
  return {g,p,s,roses,log,search,act}
}

test('Salzrose mit Rang 52 entdecken, prüfen und pflücken, privat speichern und erneut laden',()=>{
  const {g,p,s,roses,log,search,act} = setup()
  const plant = roses[0]
  assert.ok(opportunities(g.snapshot(s)).some(o=>o.op==='herbal'))
  p.bag.rose=42
  search()
  assert.equal(p.sp,95)
  assert.ok(activityPose(s.activity,g.now+2450))
  g.tick(.05,g.now+2999)
  assert.equal(s.herbClue,undefined)
  g.tick(.05,g.now+1)
  assert.equal(s.herbClue.species,'rose')
  assert.equal(s.herbClue.area,undefined)
  assert.match(herbHint(s.herbClue),/Salzrose/)
  assert.equal(p.botany.counts.rose,undefined)
  g.gatherRoll=()=>0
  act(plant)
  assert.equal(p.botany.counts.rose,undefined)
  act(plant)
  assert.equal(p.botany.counts.rose,1)
  assert.equal(p.bag.rose,52)
  assert.ok(p.deeds.plants.rose)
  assert.equal(g.snapshot(s).me.botany,undefined)
  g.handle(s,{op:'herbBook'})
  const result = log.at(-1).herbBook
  assert.equal(result.areas[0].size,48)
  assert.equal(result.areas[0].count,undefined)
  assert.equal(result.counts.rose,1)
  const copy = new Game(structuredClone(g.db),{adventures:true})
  const back = copy.login('ada',()=>{})
  assert.equal(back.p.botany.counts.rose,1)
  copy.handle(back,{op:'skill',skill:'forage',item:'rose'})
  assert.equal(back.search,undefined)
  copy.create('second','Lea')
  const other = copy.login('second',m=>log.push(m))
  copy.handle(other,{op:'herbBook',owner:p.id})
  assert.deepEqual(log.at(-1).herbBook.areas,[])
})

test('Grenzen der Suchstufen, allgemeine Suche und grobe statt exakter Hinweise',()=>{
  const {p,g} = setup()
  for (const [i,r] of [20,35,50,75,100,120].entries()) {
    for (const level of [20*i, Math.min(100,20*i+19)]) {
      p.skills.herb=level
      const h=observation(g,p,'rose')
      assert.equal(searchRadius(level),r)
      assert.equal(h.octant!=null,level>=20)
      assert.equal(h.species!=null,level>=40)
      assert.equal(h.band!=null,level>=60)
      assert.equal(h.area!=null,level>=80)
      assert.equal(!!h.rich,level===100)
      assert.equal(h.x,undefined)
      assert.equal(h.until,g.now+15000)
      if(h.area) assert.equal(h.area.size,20)
      assert.ok(observation(g,p,'all'))
    }
  }
})

test('Abbruch, Kosten, erneute Suche und Übungsschutz auch nach Wechsel der Art',()=>{
  const {p,s,g,search}=setup()
  for(const item of ['constructor','__proto__',null,{},'wolf']){
    search(item)
    g.now+=150
    assert.equal(s.search,undefined)
  }
  p.sp=4
  search()
  assert.equal(s.search,undefined)
  p.sp=100
  g.now+=150
  search()
  p.x+=2
  g.tick(.05,g.now+500)
  assert.equal(s.search,undefined)
  assert.equal(p.botany,undefined)
  search()
  assert.equal(s.search,undefined)
  g.now=p.searchReady
  search('all')
  g.tick(.05,g.now+3000)
  const practice=p.practice.herb
  assert.ok(practice>0)
  g.now=p.searchReady
  search()
  g.tick(.05,g.now+3000)
  assert.equal(p.practice.herb,practice)
  assert.equal(g.snapshot(s).herbClue.id,'rose')
  g.now+=15001
  assert.equal(g.snapshot(s).herbClue,undefined)
})

test('Konkurrenz während der Suche, Fehlversuche und ein leerer Bestand',()=>{
  const {g,p,s,roses,search,act}=setup()
  search()
  g.gatherRoll=()=>0.99
  for (const node of roses) g.spent[node.id]=g.now+60000
  g.tick(.05,g.now+3001)
  assert.equal(s.herbClue,undefined)
  delete g.spent[roses[0].id]
  act(roses[0]);act(roses[0])
  assert.equal(p.botany,undefined)
  assert.equal(observation(g,p,'rose'),undefined)
  g.now+=360001
  assert.ok(observation(g,p,'rose'))
})

test('Kartografie bündelt Funde nach Rang, vergisst Gebiete und behält belegte Arten',()=>{
  const {g,p,roses,s}=setup()
  for(let i=0;i<3;i++)rememberHerb(g,p,roses[0])
  for (const level of [0,24,25,49,50,74,75,99,100]){
    p.skills.map=level
    const a=areas(p,g.now)[0]
    assert.equal(a.size,level<25?48:12)
    assert.equal(a.count,level>=50?3:undefined)
    assert.equal(!!a.rich,level>=75)
    assert.equal(areas(p,g.now+60*86400000).length,level===100?1:0)
  }
  const book={known:['lily'],counts:p.botany.counts,areas:areas(p,g.now)}
  const html=herbBook(g.snapshot(s),book,()=> '')
  assert.match(html,/Früher entdeckt/)
  assert.match(html,/data-atlas="rose"/)
  assert.match(atlasPanel(p,book,'rose'),/data-atlas="rose" aria-pressed="true"/)
  for(const id in herbs){
    assert.ok(uses(id).length)
    assert.ok(html.includes('data-forage="'+id+'"'))
  }
  for(const lang of ['en','fr','es'])for(const word of ['Kräuterbuch','Salzrose','Kräuter aufspüren','Kräutervorkommen','Kräuterspuren'])
    assert.notEqual(t(word,lang),word)
})

test('KI erkennt nur sichtbare Pflanzen und nutzt ausschließlich eigene Erinnerungen',()=>{
  const {g,p,roses,s}=setup()
  const allowed=()=>true
  const node=visibleHerb(g,p,'rose',allowed)
  assert.ok(node && dist(p,node)<=8)
  rememberHerb(g,p,roses[0])
  p.x=0;p.z=0
  assert.equal(visibleHerb(g,p,'rose',allowed),undefined)
  assert.deepEqual(destination(p,'rose',g.now,allowed).x,areas(p,g.now)[0].x)
  assert.equal(destination({...p,botany:null},'rose',g.now,allowed).biome,'beach')
})
