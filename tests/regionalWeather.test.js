import test from 'node:test'
import assert from 'node:assert/strict'
import { events } from '../client/events.js'
import { eventWeather, eventRule } from '../client/climate.js'
import { Game } from '../server/game.js'
import { directPet } from '../server/decisions.js'
import { RegionalWeather, awareness, inWeather, phase, sightFactor } from '../server/regionalWeather.js'
import { initialClimate, regionAt, weatherKinds } from '../client/climate.js'

const wood={x:2,z:-38}, north={x:2,z:-300}
const start={command:'start',scope:'wood',duration:120,angle:90,rain:0,snow:0,fog:2,wind:0}
const configure={command:'configure',scope:'wood',enabled:true,minutes:3,link:0,profile:{active:40,strong:7,weights:[0,0,100,0]}}
function fixture() {
  const g={db:{},rules:{weather:'auto'},now:1700000000000,events:{data:{}}}
  g.climate=new RegionalWeather(g)
  return g
}
test('regional hours include strong peaks, even after changing percentages',()=>{
  const config=initialClimate()
  for (const [region,v] of [...Object.entries(config.regions),['wood',configure.profile]]) {
    config.regions[region]=v
    let active=0, strong=0
    const n=72000
    for(let i=0;i<n;i++) {
      const w=phase(config,region,1700000000000+i*5000)
      if(!w) continue
      active++
      if(weatherKinds.some(k=>w[k]===2)) strong++
      if(v===configure.profile) assert.ok(w.fog)
      assert.ok(!w.rain || !w.snow)
    }
    assert.ok(Math.abs(100*active/n-v.active)<.1,region+' active '+100*active/n)
    assert.ok(Math.abs(100*strong/n-v.strong)<.35,region+' strong '+100*strong/n)
  }
})
test('administrator settings persist, expire by absolute time and reject invalid requests',()=>{
  const g=fixture(), c=g.climate
  assert.ok(c.change(configure))
  assert.ok(c.change(start))
  for (const m of [{...configure,profile:{...configure.profile,strong:41}},{...configure,link:101},
    {...start,rain:1,snow:1},{...start,scope:'local'},{...start,duration:-1},{...start,angle:360},
    {...start,scope:'constructor'},{...start,fog:3}]) assert.equal(c.change(m),false)
  const copy=new RegionalWeather({...g,db:JSON.parse(JSON.stringify(g.db))})
  assert.deepEqual(copy.config.regions.wood,configure.profile)
  assert.equal(copy.report().actions.wood,120)
  assert.equal(copy.at(wood).range,16)
  assert.equal(c.at({...wood,room:{}}),null)
  g.now+=120001
  assert.notEqual(c.at(wood)?.source,'admin')
  assert.ok(c.change({command:'reset',scope:'wood'}))
  assert.deepEqual(c.config.regions.wood,initialClimate().regions.wood)
})
test('local weather takes priority, stop clears the correct area and world rain respects snow line',()=>{
  const g=fixture(),c=g.climate
  c.change({...start,scope:'world',rain:2,fog:0})
  assert.equal(c.at(north).snow,2)
  assert.equal(c.at(wood).rain,2)
  c.change({...start,scope:'local'},wood)
  assert.equal(c.at(wood).fog,2)
  assert.equal(c.at({x:62,z:-38}).rain,2)
  c.change({command:'stop',scope:'local'},north)
  assert.equal(c.at(wood).source,'pause')
  c.change({command:'stop',scope:'world'})
  assert.equal(c.at(north).source,'pause')
  c.change({command:'resume',scope:'world'})
  assert.deepEqual(c.report().actions,{})
})
test('event link can be turned off and on, region and manual priority are respected',()=>{
  const g=fixture(),c=g.climate
  const e=g.events.data.active={id:'w1',kind:'ghosts',...wood}
  c.change(configure)
  c.couple(e)
  assert.equal(c.data.event,undefined)
  c.change({...configure,link:100})
  c.couple(e)
  assert.equal(c.at(wood).source,'event')
  assert.notEqual(c.at(north)?.source,'event')
  c.change(start)
  assert.equal(c.at(wood).source,'admin')
  c.change(configure)
  assert.equal(c.data.event,undefined)
})
test('fog is symmetric, wind depends on actual motion and applies only once',()=>{
  const g=fixture(),c=g.climate, m={x:20,z:-38}
  c.change(start)
  assert.equal(inWeather(g,m,wood),false)
  assert.equal(inWeather(g,wood,{...m,x:17}),true)
  c.change({...start,fog:1})
  assert.ok(Math.abs(awareness(g,m,wood,13)-13*32/48)<.001)
  c.change({...start,fog:0,wind:2})
  assert.equal(awareness(g,m,wood,13),13)
  for(const x of [-1,0,1]){
    c.movement.set(wood,{at:g.now,x,z:x?0:1})
    assert.equal(awareness(g,m,wood,13),13*(1-.18*x))
  }
  c.change({...start,scope:'local'},{x:65,z:-38})
  assert.equal(sightFactor(g,m,wood),sightFactor(g,wood,m))
  assert.ok(sightFactor(g,m,wood)<1 && sightFactor(g,m,wood)>1/3)
})
test('regional game snapshot and AI companion mode transitions',()=>{
  const g=new Game({spawns:[]},{regionalWeather:true,martial:true})
  g.create('Tester','Tester')
  const s=g.login('Tester',()=>{}), p=s.p
  Object.assign(p,{...wood,automated:true,weapon:'magic',pets:['wolf'],onboarding:{dismissed:true}})
  g.climate.change(start)
  assert.equal(g.snapshot(s).climate.range,16)
  const r={s}
  for(const [phase,mode] of [['fight','assist'],[undefined,'assist'],['withdraw','defend'],['tame','peaceful']]){
    directPet(g,r,{profile:'hunter'},phase)
    assert.equal(p.petProgress[0].mode,mode)
  }
  p.automated=false
  directPet(g,r,{},'fight')
  assert.equal(p.petProgress[0].mode,'peaceful')
})
test('live tuning changes perception immediately and invalid wind settings are atomic',()=>{
  const g=fixture(), c=g.climate
  c.change({...start,wind:2})
  assert.equal(c.at(wood).range,16)
  assert.ok(c.change({...configure,visibility:50,windLight:4,windStrong:25}))
  assert.equal(c.at(wood).range,32)
  assert.equal(c.change({...configure,visibility:25,windLight:25,windStrong:5}),false)
  assert.equal(c.config.visibility,50)
  c.movement.set(wood,{at:g.now,x:-1,z:0})
  assert.equal(awareness(g,{x:10,z:-38},wood,12),10)
})

test('steppe meshes are reused, capped and hidden when the front passes',async()=>{
  const {Scene}=await import('../client/vendor/three.module.min.js')
  const {weatherScenery}=await import('../client/weatherScenery.js')
  const p={x:228,z:-113},scene=new Scene(),draw=weatherScenery(scene)
  const w={angle:90,region:regionAt(p.x,p.z),wind:2,intensity:1}
  draw(p,w,0,false)
  draw(p,w,2,false)
  const [v,g,r]=scene.children
  assert.ok(v.visible && g.visible && r.visible)
  assert.ok(v.geometry.index.count>1000 && r.geometry.index.count>5000)
  assert.equal(g.count,82)
  assert.ok(r.count<=3)
  draw(p,w,3,true)
  assert.equal(scene.children.length,3)
  assert.ok(r.count<=1 && g.count===32)
  draw(p,{...w,wind:0,fog:2},4,true)
  assert.equal(scene.getObjectByName('weather-ground-mist').count,9)
  draw(p,null,5,true)
  assert.ok(scene.children.every(m=>!m.visible))
})
test('a reduced legacy rain setting preserves regional fog, snow, wind and duration',()=>{
  for (const precipitation of [0,10,20,35,50]) {
    const {regions,minutes}=initialClimate({precipitation,weatherInterval:6})
    assert.equal(minutes,6)
    assert.ok(regions.bog.weights[2]>regions.wood.weights[2])
    assert.ok(regions.steppe.weights[3]>regions.wood.weights[3])
    assert.equal(regions.frost.weights[0],0)
    assert.equal(!!regions.frost.weights[1],!!precipitation)
    for (const {weights,active} of Object.values(regions)) {
      assert.equal(weights.reduce((a,b)=>a+b),100)
      if (precipitation<20) assert.ok((weights[0]+weights[1])*active/100<=precipitation)
    }
  }
})

const eventPatch = rules => ({command:'events',scope:'world',rules})
function trigger(g,kind,site=wood) {
  const e=g.events.data.active={id:kind+'-test',kind,...site}
  g.climate.couple(e)
  return g.climate.at(site)
}
test('every event has both weather intensities, even when the global chance is zero',()=>{
  assert.deepEqual(Object.keys(eventWeather).sort(),Object.keys(events).sort())
  for(const kind of Object.keys(events)) for(const strength of [1,2]) {
    const g=fixture(), c=g.climate
    c.config.link=0
    assert.ok(c.change(eventPatch({[kind]:{chance:100,strength}})))
    const w=trigger(g,kind), key=eventWeather[kind]
    assert.equal(w.source,'event',kind)
    if(key==='sun') {
      assert.equal(w.range,48)
      assert.equal(c.at({...wood,x:82})?.source==='event',strength===2)
    } else assert.equal(w[key],strength,kind)
    assert.equal(c.at({...wood,x:110})?.source==='event',false)
  }
})
test('overrides survive restarts, partial updates, global changes and clearing a single field',()=>{
  const g=fixture(), c=g.climate
  delete c.config.eventRules // 1.3.135 save
  assert.deepEqual(eventRule(c.config,'ghosts'),{chance:30,strength:1})
  assert.ok(c.change(eventPatch({ghosts:{chance:70,strength:2},frost:{chance:90,strength:1}})))
  assert.ok(c.change(eventPatch({frost:{chance:0,strength:2}})))
  assert.ok(c.change({...configure,link:100}))
  g.climate=new RegionalWeather({...g,db:JSON.parse(JSON.stringify(g.db))})
  const d=g.climate
  assert.deepEqual(eventRule(d.config,'ghosts'),{chance:70,strength:2})
  assert.notEqual(trigger(g,'frost')?.source,'event')
  assert.ok(d.change(eventPatch({ghosts:{chance:null,strength:2}})))
  assert.equal(trigger(g,'ghosts').fog,2)
  assert.ok(d.change(eventPatch({ghosts:{chance:null,strength:1}})))
  assert.ok(!Object.hasOwn(d.config.eventRules,'ghosts'))
  assert.equal(d.at(wood).fog,2) // no reroll while active
  d.change(eventPatch({ghosts:{chance:0,strength:1}}))
  assert.notEqual(d.at(wood)?.source,'event')
})
test('event patches reject unknown events and invalid values atomically',()=>{
  const c=fixture().climate
  for (const bad of [null, [],{constructor:{chance:0,strength:1}},
      ...[{},null,{chance:-1,strength:1},{chance:101,strength:2},{chance:'30',strength:1},
        {chance:1.5,strength:1},{chance:30,strength:3},{chance:30,strength:0}]
        .map(row=>({frost:{chance:50,strength:2},ghosts:row}))]){
    assert.equal(c.change(eventPatch(bad)),false)
    assert.deepEqual(c.config.eventRules,{})
  }
})
test('northern rain becomes snow, automatic weather and local pauses still take priority',()=>{
  const g=fixture(), c=g.climate
  c.change(eventPatch({pirates:{chance:100,strength:2}}))
  assert.equal(trigger(g,'pirates',north).snow,2)
  c.change(configure)
  assert.equal(c.at(north).snow,2)
  c.change({command:'stop',scope:'local'},north)
  assert.equal(c.at(north).source,'pause')
  c.change({...configure,enabled:false})
  assert.equal(c.data.event,undefined)
  trigger(g,'pirates')
  assert.equal(c.data.event,undefined)
})
