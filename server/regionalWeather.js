import { eventWeather, eventRule, climateLabel, climates, initialClimate, regionAt, skyKey, weatherKinds, weatherSight } from '../client/climate.js'
import { ridgeAt, coast } from '../client/land.js'
import { depthAt } from '../client/depths.js'

const regions = Object.keys(climates)
const inside = p => p.room || depthAt(p)
const blank = {rain:0,snow:0,fog:0,wind:0}
const minute = 60000
const integer = (n,limit=100) => Number.isInteger(n) && n>=0 && n<=limit
const clamp = x => Math.max(0,Math.min(1,x))
const distance = (a,b) => Math.hypot(a.x-b.x,a.z-b.z)
// Validate the full patch before applying any row. Omitted rows may have
// been edited in another admin session. A null probability follows the world.
function updateEvents(config,patch) {
  if (!patch || typeof patch!=='object' || Array.isArray(patch)) return false
  const rules={...config.eventRules}
  for (const [kind,row] of Object.entries(patch)) {
    if (!Object.hasOwn(eventWeather,kind) || !row ||
      (row.chance!==null && !integer(row.chance)) || ![1,2].includes(row.strength)) return false
    if (row.chance===null && row.strength===1) delete rules[kind]
    else rules[kind]={chance:row.chance,strength:row.strength}
  }
  config.eventRules=rules
  return true
}
function hash(key) {
  let n=2166136261
  for (let i=0;i<key.length;i++) n=Math.imul(n^key.charCodeAt(i),16777619)
  n=Math.imul(n^(n>>>16),0x7feb352d)
  n=Math.imul(n^(n>>>15),0x846ca68b)
  return ((n^(n>>>16))>>>0)/4294967296
}

export function validProfile(v) {
  return v && integer(v.active) && integer(v.strong,v.active) &&
    Array.isArray(v.weights) && v.weights.length===4 && v.weights.every(w=>integer(w)) &&
    (!v.active || v.weights.some(Boolean))
}

// A moving front. Short deterministic time offsets let nearby sites share a
// phase without storing particle positions or rerolling at every restart.
export function phase(config,region,time) {
  const {active,strong,weights}=config.regions[region]
  if (!config.enabled || !active) return null
  const length = config.minutes * minute
  const period = length * 100 / active
  const clock = time + hash(region)*period
  const index = Math.floor(clock/period), age = clock-index*period
  if (age >= length) return null
  const key = region+'/'+index
  const hour = ((time-age)/minute)%24
  const mix = [...weights]
  if ((hour<6 || hour>20) && mix[2]) mix[2]*=1.6
  let pick = hash(key+'kind') * mix.reduce((x,y)=>x+y)
  const kind = weatherKinds[mix.findIndex(w=>(pick-=w)<0)]
  const average = length * strong / active
  const stride = average ? Math.max(1,Math.min(Math.floor(length/average),Math.round(45000/average))) : 1
  const width = Math.min(length,average*stride)
  const offset = (length-width)*.5
  const peak = width>0 && index%stride===0 && age>=offset && age<offset+width
  const w = {...blank,[kind]:peak?2:1,angle:Math.floor(hash(key+'wind')*360),until:time+length-age,
    source:'auto', intensity:clamp(Math.min(age,length-age)/12000)}
  if (kind!=='wind' && weights[3] && (peak || hash(key+'gust')<.25)) w.wind=1
  return w
}

export class RegionalWeather {
  constructor(game) {
    this.g=game
    this.data=game.db.regionalSky ??= {config:initialClimate(game.rules),overrides:{}}
    this.movement=new WeakMap()
    this.cells=new Map()
    this.frames=new Map()
  }
  get config() { return this.data.config }
  invalidate() { this.frames.clear() }
  // Admin messages never supply positions, clocks or entity references.
  change(m,player) {
    const {scope,command}=m, now=this.g.now
    const config=this.config
    const region=regions.includes(scope)
    if (command==='events') {
      if (scope!=='world' || !updateEvents(config,m.rules)) return false
    } else if (command==='configure') {
      const {windLight=config.windLight,windStrong=config.windStrong,visibility=config.visibility}=m
      if (!integer(windStrong,50) || !integer(windLight,windStrong) || !integer(visibility)) return false
      if (!region || !validProfile(m.profile) || !integer(m.link) ||
        typeof m.enabled!=='boolean' || !integer(m.minutes,10) || m.minutes<1) return false
      const {active,strong,weights}=m.profile
      config.regions[scope]={active,strong,weights:[...weights]}
      // Saving the new controls also releases a legacy permanent override.
      if (this.g.rules.weather!=='auto') {
        this.g.rules.weather='auto'
        this.g.db.settings={...this.g.rules}
      }
      Object.assign(config,{windLight,windStrong,visibility,link:m.link,minutes:m.minutes,enabled:m.enabled})
    } else if (command==='reset' && region) {
      config.regions[scope]=initialClimate().regions[scope]
    } else if (command==='resume' && scope==='world') {
      this.data.overrides={}
      delete this.data.event
      this.g.rules.weather='auto'
      this.g.db.settings={...this.g.rules}
    } else if (command==='stop' && (region || scope==='world' || scope==='local')) {
      // Clear a forced scene immediately. Hold current natural weather off
      // for one interval so "stop" never re-exposes the same shower.
      const previous=this.data.overrides[scope]
      if (scope==='local' && !previous && (!player || inside(player))) return false
      const centre=previous || player
      if (scope==='world') {
        this.data.overrides={}
        this.g.rules.weather='auto'
        this.g.db.settings={...this.g.rules}
      }
      if (scope==='world' || this.data.event?.region===scope) delete this.data.event
      this.data.overrides[scope]={...blank,angle:0,source:'pause',until:now+config.minutes*minute,
        ...(scope==='local'?{x:centre.x,z:centre.z}:{})}
    } else if (command==='start' && (region || scope==='world' || scope==='local')) {
      if (!integer(m.duration,3600) || m.duration<10 || !integer(m.angle,359) ||
          !weatherKinds.every(k=>integer(m[k],2)) || (m.rain && m.snow) ||
          (scope==='local' && (!player || inside(player)))) return false
      const {rain,snow,wind,fog,angle}=m
      this.data.overrides[scope]={rain,snow,wind,fog,angle,source:'admin',until:now+m.duration*1000,
        ...(scope==='local'?{x:player.x,z:player.z}:{})}
    } else return false
    // Never reroll an active event. Disabling its effective chance ends its weather.
    const active=this.g.events?.data.active
    if (this.data.event && (!config.enabled || !eventRule(config,active?.kind).chance))
      delete this.data.event
    this.invalidate()
    return true
  }
  couple(e) {
    const now=this.g.now
    const {chance,strength}=eventRule(this.config,e.kind)
    let kind=eventWeather[e.kind]
    delete this.data.event
    this.invalidate()
    if (!kind || !this.config.enabled || hash(e.id)>=chance/100 ||
      !Number.isFinite(e.x) || !Number.isFinite(e.z)) return
    const region=regionAt(e.x,e.z), v=this.config.regions[region]
    if (kind==='rain' && region==='frost') kind='snow'
    if (!v.active || (kind!=='sun' && !v.weights[weatherKinds.indexOf(kind)] && !(['frost','winter'].includes(e.kind) && v.weights[0]))) return
    if (this.data.nextEvent?.[region]>now) return
    const start=e.arrival || now
    const until=start+Math.min(90000,this.config.minutes*minute)
    // Clear skies have no particle intensity. A stronger clearing opens a wider gap.
    const radius=kind==='sun' && strength===2 ? 100 : 65
    this.data.event={...blank,...(kind==='sun'?{}:{[kind]:strength}),radius,angle:135,x:e.x,z:e.z,region,
      id:e.id,source:'event',start:start-12000,until}
    ;(this.data.nextEvent??={})[region]=until+4*minute
  }
  base(region,now,x,z,high=false,overview=false) {
    const {overrides,event}=this.data
    const local=overrides.local
    if (!overview && local?.until>now && distance(local,{x,z})<=55) return local
    if (overrides[region]?.until>now) return overrides[region]
    if (overrides.world?.until>now) {
      const w=overrides.world
      return region==='frost' && w.rain ? {...w,snow:w.rain,rain:0} : w
    }
    const forced=this.g.rules.weather
    if (forced!=='auto') {
      const wet=forced==='storm'?2:forced==='rain'?1:0
      return {...blank,angle:90,source:'legacy',wind:forced==='wind'||wet===2?1:0,
        [region==='frost'?'snow':'rain']:wet}
    }
    if (event?.until>now && event.start<=now && this.g.events?.data.active?.id===event.id &&
        (overview ? region===event.region : distance(event,{x,z})<=(event.radius??65)))
      return {...event,intensity:clamp(Math.min(now-event.start,event.until-now)/12000)}
    const shift=Math.round((x*.7+z*.3)*90)
    const w=phase(this.config,region,now-shift)
    if (w) {
      w.until+=shift
      if (high && this.config.regions[region].weights[3]) w.wind=Math.max(w.wind,1)
    }
    return w
  }
  at(p) {
    if (!p || inside(p) || this.g.arena) return null
    const now=this.g.now, tick=Math.floor(now/500)
    if (tick!==this.tick) { this.tick=tick; this.invalidate() }
    const x=Math.floor(p.x/4)*4+2, z=Math.floor(p.z/4)*4+2
    const key=x*4096+z
    if(this.frames.has(key)) return this.frames.get(key)
    let cell=this.cells.get(key)
    if (!cell) {
      const region=regionAt(x,z)
      cell={region,high:!!ridgeAt({x,z},10) || (region==='frost' && coast(x,z)<18)}
      this.cells.set(key,cell)
    }
    const {region,high}=cell
    const w=this.base(region,now,x,z,high)
    let result=null
    if (w) {
      const {rain,snow,wind,fog,angle,source}=w
      const intensity=Math.round(100*(w.intensity??1))/100
      const range=Math.round(48-(48-weatherSight(w,region,this.config.visibility))*intensity)
      result={region,rain,snow,wind,fog,angle,source,intensity,range}
    }
    this.frames.set(key,result)
    return result
  }
  report() {
    const now=this.g.now
    const status={}
    for (const k of regions) {
      const w=this.base(k,now,0,0,false,true)
      status[k]=w ? { ...w,seconds:w.until?Math.ceil((w.until-now)/1000):0 } : null
    }
    const actions={}
    for (const [k,v] of Object.entries(this.data.overrides))
      if (v.until>now) actions[k]=Math.ceil((v.until-now)/1000)
    return {config:this.config,status,actions}
  }
}

export function weatherText(g,p,names) {
  const w=g.climate?.at(p)
  if (!w) return names[g.climate?'sun':g.weather]
  return weatherKinds.filter(k=>w[k]).map(k=>climateLabel[k][w[k]]).join(' · ') || names.sun
}

export function alongWind(g,p,w=g.climate?.at(p)) {
  const motion=g.climate?.movement.get(p)
  if (!w?.wind || motion?.at!==g.now) return 0
  const angle=w.angle*Math.PI/180
  return motion.x*Math.sin(angle)+motion.z*Math.cos(angle)
}
export function weatherAt(g,p) {
  return g.climate ? skyKey(g.climate.at(p)||blank) : g.weather
}

// Integrate optical depth along the path. Midpoint samples make this symmetric
// across a boundary, and cached 4 m cells keep the cost bounded.
export function sightFactor(g,a,b,d=distance(a,b)) {
  if (!g.climate || g.arena || !d || inside(a) || inside(b)) return 1
  const n=Math.min(8,Math.ceil(d/6))
  let cost=0
  for (let i=0;i<n;i++) {
    const t=(i+.5)/n
    const w=g.climate.at({x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t})
    cost+=w?48/w.range:1
  }
  return n/cost
}
export function inWeather(g,a,b) {
  if (!g.climate || g.arena || inside(a) || inside(b)) return true
  const d=distance(a,b)
  return d<16 || (d<48 && d<48*sightFactor(g,a,b,d))
}
export function awareness(g,m,p,range) {
  if (!g.climate || inside(p)) return range
  const w=g.climate.at(p)
  const modifier=w?.wind ? 1-alongWind(g,p,w)*(w.wind===1?g.climate.config.windLight:g.climate.config.windStrong)/100*w.intensity : 1
  const factor=sightFactor(g,m,p)
  return factor*Math.min(48,range*modifier)
}
