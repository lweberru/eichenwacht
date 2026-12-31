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

test('Nebelschwaden lassen den Vordergrund frei, ziehen mit dem Wind und teilen sich eine Geometrie', async () => {
  const {Scene,Matrix4}=await import('../client/vendor/three.module.min.js')
  const {weatherScenery}=await import('../client/weatherScenery.js')
  const {atmosphere}=await import('../client/horizon.js')
  const scene=new Scene(), draw=weatherScenery(scene), sky=atmosphere(scene)
  const w={angle:90,fog:2,intensity:1,wind:1,range:16}
  const camera={perspective:true,range:48,distance:8,x:0,y:3,z:0,far:90}
  sky(camera,'wind',0,false,0,w)
  assert.ok(scene.fog.near-camera.distance>8)
  assert.ok(scene.fog.far-camera.distance>16)
  draw(wood,w,0,false)
  const mist=scene.getObjectByName('weather-ground-mist')
  const a=new Matrix4(),b=new Matrix4()
  assert.equal(mist.count,22)
  mist.getMatrixAt(0,a)
  draw(wood,w,1,false)
  mist.getMatrixAt(0,b)
  assert.ok(b.elements[12]>a.elements[12])
  assert.equal(b.elements[14],a.elements[14])
  draw(wood,{...w,fog:1},2,true)
  assert.equal(mist.count,6)
  assert.equal(scene.children.length,2)
  draw(wood,null,3,false)
  assert.ok(!mist.visible)
})

test('Blitz am Baum ist für Anwesende derselbe und lässt sich löschen oder nach 9 s ausregnen', async () => {
  const {strikeTime}=await import('../client/climate.js')
  const {objects}=await import('../client/world.js')
  const {stormSequence}=await import('../client/weatherScenery.js')
  const g=new Game({spawns:[]},{regionalWeather:true,martial:true})
  const join=name=>{
    g.create(name,name)
    const s=g.login(name,()=>{})
    Object.assign(s.p,wood,{a:Math.PI})
    return s
  }
  const s=join('Alva'),q=join('Bero')
  const pulse=turn=>{
    g.now=strikeTime(turn)+50
    g.elements.tick()
    g.elements.lightning()
    g.elements.lightning()
    return g.snapshot(s)
  }
  g.now=strikeTime(64)-1000
  g.climate.change({...start,rain:2,fog:0,scope:'world',duration:300})
  const snap=pulse(64)
  assert.equal(snap.blazes.length,1)
  assert.deepEqual(g.snapshot(q).blazes,snap.blazes)
  const [fire]=snap.blazes
  assert.equal(fire.strike,64)
  const hit=stormSequence()(snap,s.p,null,800,600,g.now)
  assert.equal(hit.x,fire.x)
  assert.equal(hit.z,fire.z)
  const tree=objects[Number(fire.id.slice(1))]
  assert.equal(tree.type,'tree')
  assert.equal(g.spent[fire.id],fire.until)
  g.now+=9000
  g.elements.tick()
  assert.equal(g.snapshot(s).blazes.length,0)
  assert.ok(!g.snapshot(s).spent.includes(fire.id))
  assert.equal(pulse(65).blazes.length,0)
  const next=pulse(68).blazes[0]
  g.elements.extinguish(s.p,objects[Number(next.id.slice(1))])
  assert.equal(g.snapshot(q).blazes.length,0)
  assert.equal(g.spent[next.id],undefined)
  g.climate.change({...start,rain:1,fog:0,scope:'world'})
  assert.equal(pulse(72).blazes.length,0)
  g.climate.change({...start,rain:2,fog:0,scope:'world'})
  s.away=q.away=true
  assert.equal(pulse(76).blazes.length,0)
})

test('Gewitter · fester Einschlag trotz Bewegung, ein Donner, kein Blitz bei reduzierter Bewegung oder Schnee', async t => {
  const {stormSequence,weatherScenery}=await import('../client/weatherScenery.js')
  const {strikeTime}=await import('../client/climate.js')
  const {Scene}=await import('../client/vendor/three.module.min.js')
  const {skyEffects}=await import('../client/sound.js')
  const canvas={getContext:()=>({clearRect(){},fillRect(){}})}
  for(const [key,value] of Object.entries({document:{querySelector:()=>canvas},innerWidth:800,innerHeight:600})){
    globalThis[key]=value
    t.after(()=>delete globalThis[key])
  }
  const sounds=[],sky=skyEffects({effect:id=>sounds.push(id)}),strike=stormSequence()
  const scene=new Scene(),draw=weatherScenery(scene)
  const state={me:{...wood},weather:'storm',climate:{rain:2,intensity:1,angle:0},blazes:[]}
  const frame={world:()=>({x:state.me.x+12,z:state.me.z})}
  const at=(turn,age,reduced=false)=>{
    state.now=strikeTime(turn)+age
    const hit=strike(state,state.me,frame,800,600,state.now,reduced)
    draw(state.me,state.climate,1,true,[],0,hit)
    sky(state,hit)
    return hit
  }
  const h=at(65,30)
  const bolt=scene.getObjectByName('weather-lightning')
  assert.ok(bolt.visible && bolt.geometry.index.count>500)
  const point=bolt.position.clone()
  state.me.x+=3
  at(65,150)
  assert.ok(point.equals(bolt.position))
  at(65,h.delay-1)
  assert.equal(sounds.length,0)
  at(65,h.delay+400)
  at(65,h.delay+500)
  assert.ok(!bolt.visible)
  assert.deepEqual(sounds,['thunder'])
  at(66,40,true)
  assert.ok(!bolt.visible)
  at(66,2100,true)
  assert.equal(sounds.length,2)
  state.climate={snow:2,angle:0,intensity:1}
  assert.equal(at(67,50),undefined)
  at(67,2000)
  assert.equal(sounds.length,2)
})
