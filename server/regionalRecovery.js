import { randomUUID } from 'node:crypto'
import { species } from '../client/depths.js'
import { clearShot } from '../client/cover.js'
import { pursue, retaliating } from './pursuit.js'
import { dist, town } from '../client/world.js'
import { venues, settlements as regions } from '../client/provinces.js'
import { festivalGold, festivalMinutes, recoveryPlans } from '../client/impacts.js'
import { combatTime } from '../client/survival.js'
import { grant } from './rewards.js'

const minute=60000
const present = (g,s) => !s.away && !s.match && !s.p.death && !s.p.jail && !s.p.room &&
  !s.p.trip && !s.p.instance && !s.p.boat && !g.db.testProfiles?.[s.p.id]

export function beginRecovery(g,data,e){
  if (!g.adventures || g.arena || !recoveryPlans[e.kind]) return
  const site = regions.reduce((a,b)=> dist(e,a)<dist(e,b)?a:b)
  const list = data.recovery ??= []
  // A new event never cancels a promised festival or an escort in progress.
  if (list.some(r=>r.city===site.name && r.until>g.now)) return
  list.push({id:e.id,city:site.name,kind:e.kind,stage:e.grade===5||e.paths||e.lanes||e.kind==='orcs'?'warning':'raid',until:e.expires,
    warningMs:e.grade===5?180000:e.paths||e.lanes?60000:e.kind==='orcs'?45000:0,at:g.now,done:0,helped:[],camp:{x:e.x,z:e.z}})
}

function celebrate(g,r) {
  r.stage='fest'
  r.until=g.now+festivalMinutes*minute
  removeCart(g,r)
  for(const p of Object.values(g.db.players))
    if (r.helped.includes(p.id)) grant(g,p,{gold:festivalGold},r.city+' · '+recoveryPlans[r.kind][0])
  r.helped=[]
  g.broadcast({festival:r.city,good:recoveryPlans[r.kind][1]})
}

export function settleRecovery(g,data,e,phase){
  const r=data.recovery?.find(o=>o.id===e.id)
  if(!r) return
  if(phase==='stopped'){
    data.recovery=data.recovery.filter(o=>o!==r)
    return
  }
  const win=phase==='victory'
  r.at=Math.min(e.expires,g.now)
  r.until=r.at+6*minute
  r.stage=win?'repair':'build'
  if(win) r.done=Math.min(4,r.done+2)
  delete r.camp
  if (r.until<=g.now) return
  if (r.done>=4) return celebrate(g,r)
  // Reuse a checked stretch of the very same road. No new collision or hostile spawn.
  if(e.route && e.kind!=='stars'){
    const site=regions.find(o=>o.name===r.city)
    const path=e.route.slice()
    if(dist(site,path[0])<dist(site,path.at(-1))) path.reverse()
    r.cart={path,index:0,steps:{}}
  }
}

function removeAttackers(g,r) {
  if (!r.cart?.attackers) return
  for (const m of r.cart.attackers) g.teams.contributions.reset(m)
  g.mobs = g.mobs.filter(m => m.ambush !== r.id)
  delete r.cart.attackers
}

function removeCart(g,r) {
  removeAttackers(g,r)
  for (const s of g.online.values()) if (s.escort === r.id) delete s.escort
  delete r.cart
}

// Use the checked road samples. Substeps smooth the cart without adding route points to packets.
function position(c) {
  const {path,index:i} = c, t = c.fraction || 0
  const p = path[i], q = path[i+1] || p
  const ahead = path[Math.min(i+5,path.length-1)]
  const behind = path[Math.max(0,i-2)]
  const aheadNext = path[Math.min(i+6,path.length-1)]
  const behindNext = path[Math.max(0,i-1)]
  const a = Math.atan2((ahead.x-behind.x)*(1-t)+(aheadNext.x-behindNext.x)*t,
    (ahead.z-behind.z)*(1-t)+(aheadNext.z-behindNext.z)*t)
  return {x:p.x+(q.x-p.x)*t,z:p.z+(q.z-p.z)*t,a}
}
function driver(here) {
  const {x,z,a}=here
  return {x:x+Math.sin(a)*1.72,z:z+Math.cos(a)*1.72,a}
}

export function escortCart(g,s,m) {
  if (m.join === false && s.escort === m.id) {
    delete s.escort
    return g.note(s.p,'Geleitschutz beendet.')
  }
  if (m.join !== true || g.arena || !present(g,s) || g.guiding(s.p)) return
  const r = g.events.data.recovery?.find(o => o.id === m.id && o.until > g.now)
  if (!r?.cart || dist(s.p,position(r.cart)) > 6) return g.note(s.p,'Gehe zum Versorgungswagen.','bad')
  if (s.escort === r.id) return
  s.escort = r.id
  g.note(s.p,'Geleitschutz übernommen. Bleibe im Umkreis von 6 m.','gold')
}

function notify(g,r,text) {
  for (const s of g.online.values()) if (s.escort === r.id) g.note(s.p,text,'gold')
}

function ambush(g,r) {
  const c = r.cart
  c.attacked = true
  c.warningUntil = g.now+3500
  const types = r.kind === 'ghosts' ? ['skeleton','skeleton'] : ['orc','orc']
  c.attackers = types.map((type,i) => {
    const base = c.path[c.index + 17 + 5*i]
    const hp = species[type].hp
    return { ...base, base:{...base}, id:randomUUID(), ambush:r.id, type, hp, max:hp,
      track:[], a:Math.atan2(c.path[c.index].x-base.x,c.path[c.index].z-base.z), attackAt:0 }
  })
  g.mobs.push(...c.attackers)
  notify(g,r,'Hinterhalt! Geh vor den Wagen und verteidige den Fuhrmann.')
}

// Passers-by are not conscripted. Stepping forward as escort or striking draws attention.
export function intercept(g,m,p) {
  if (retaliating(m,p,g.now)) return true
  if (g.online.get(p.id)?.escort !== m.ambush) return false
  if (m.target === p.id) return dist(m,p) < 8
  const c = g.events.data.recovery?.find(o => o.id === m.ambush)?.cart
  return c && dist(m,p) < 4 && dist(m,p) <= dist(m,driver(position(c)))
}

export function attackDriver(g,m,dt) {
  const r = g.events.data.recovery?.find(o => o.id === m.ambush)
  const c = r?.cart
  if (!c || c.warningUntil > g.now || !c.hp) return
  const target = driver(position(c))
  if (dist(m,target) > 1.55 || !clearShot(g,m,target)) {
    pursue(g,m,target,null,dt*species[m.type].speed*(m.slow > g.now ? 0.45 : 1))
    return
  }
  if (m.attackAt > g.now || m.windupUntil > g.now) return
  m.a = Math.atan2(target.x-m.x,target.z-m.z)
  m.attackAt = g.now+1600
  const damage = Math.min(c.hp,species[m.type].dmg)
  c.hp -= damage
  g.event(m,'swing',{...target,id:'supply/guide/'+r.id},damage)
}

function roll(g,r) {
  const c = r.cart
  c.hp ??= 100
  // No catch-up after a stall or a restart.
  const dt = Math.min(200,Math.max(0,g.now-(c.lastAt ?? g.now)))
  c.lastAt = g.now
  if (c.attackers) {
    if (!c.hp) {
      notify(g,r,'Der Fuhrmann ist gefallen. Ihr könnt noch Material spenden.')
      g.experience?.wagon(c.path[c.index], false)
      r.failed = true
      removeCart(g,r)
      return
    }
    if (c.attackers.some(m => m.hp > 0)) return
    removeAttackers(g,r)
    notify(g,r,'Der Weg ist frei. Kehre zum Wagen zurück.')
  }
  const here = position(c), company = []
  for (const s of g.online.values())
    if (s.escort === r.id && present(g,s) && !g.guiding(s.p) && dist(s.p,here)<=6) company.push(s.p)
  if (!company.length || !dt) return
  if (!c.attacked && c.index >= Math.floor(c.path.length*0.4) && c.index+22 < c.path.length)
    return ambush(g,r)
  const advance = Math.min(dt/200,c.path.length-1-c.index-(c.fraction||0))
  c.fraction = (c.fraction||0) + advance
  for (const p of company) c.steps[p.id]=(c.steps[p.id]||0)+advance
  if (c.fraction < 1-1e-8) return
  c.fraction = Math.max(0,c.fraction-1)
  c.index++
  if(c.index!==c.path.length-1) return
  for(const [id,n] of Object.entries(c.steps))
    if(n>=c.path.length/4 && !r.helped.includes(id)) r.helped.push(id)
  if (c.attacked) g.experience?.wagon(c.path[Math.floor(c.path.length*0.4)], true)
  removeCart(g,r)
  r.done+=2
  if(r.done>=4) celebrate(g,r)
}

export function tickRecovery(g,data){
  if(!data.recovery?.length) return
  for(const r of data.recovery){
    if(r.until<=g.now) {
      if (r.cart) removeCart(g,r)
      continue
    }
    if(r.cart) roll(g,r)
    if(data.active?.id===r.id){
      const dt=g.now-r.at
      r.stage=dt<r.warningMs?'warning':dt<120000?'raid':r.done<2?'shortage':'supplied'
    }
  }
  if(data.recovery.some(r=>r.until<=g.now)) data.recovery=data.recovery.filter(r=>r.until>g.now)
}
export function supplyRegion(g,s,m,pay){
  const p=s.p
  if(!present(g,s)||combatTime(p,g.now)||g.arena||g.guiding(p)) return
  const r=g.events.data.recovery?.find(o=>o.id===m.id && o.until>g.now)
  if(!r || r.stage==='fest' || town(p)?.name!==r.city || r.done>=4 || r.helped.includes(p.id)) return
  const [,,key,n]=recoveryPlans[r.kind]
  if(!pay(p,{[key]:n})) return g.note(p,'Zu wenig Material.','bad')
  r.helped.push(p.id)
  r.done+=2
  if(r.stage==='shortage') r.stage='supplied'
  if(r.stage==='build') r.stage='repair'
  if(r.done>=4 && g.events.data.active?.id!==r.id) celebrate(g,r)
  g.note(p,r.city+' · '+r.done+'/4','gold')
}

export function recoveryView(g,p,entities,near){
  const list=g.events.data.recovery
  if(!list?.length || g.guiding(p)) return
  return list.filter(r=>r.until>g.now).map(r=>{
    const {id,city,stage,until,kind,done}=r
    const c=r.cart, here=c && position(c)
    const escorting=c && g.online.get(p.id)?.escort===id
    const usable=!!here && !escorting && !g.db.testProfiles?.[p.id]
    if(here && near(here)){
      entities.push({...here,type:'encounter',part:'supplyCart',id:'supply/'+id,index:0,owner:city,name:'Versorgungswagen',usable})
      entities.push({...driver(here),type:'encounter',part:'guide',id:'supply/guide/'+id,index:0,
        owner:city,name:'Fuhrmann',hp:c.hp ?? 100,usable})
    }
    if(stage==='fest'){
      const cityPoint=regions.find(o=>o.name===city)
      if(!p.room && dist(p,cityPoint)<95){
        const inn=venues.find(o=>o.kind==='inn' && town(o)?.name===city)
        if(inn && near(inn)){
          const dx=cityPoint.x-inn.x,dz=cityPoint.z-inn.z
          const a=Math.atan2(dx,dz), reach=(inn.r||3)+0.8
          entities.push({x:inn.x+Math.sin(a)*reach,z:inn.z+Math.cos(a)*reach,a,type:'encounter',
            part:'garland',id:'supply/fest/'+id,index:0,owner:city,name:'Stadtfest'})
        }
      }
    }
    if(kind==='orcs' && r.camp && near(r.camp))
      entities.push({...r.camp,type:'encounter',part:'camp',lit:true,id:'supply/camp/'+id,index:0,owner:city,name:'Orklager'})
    return {id,city,kind,stage,until,done,cart:here,escorting:escorting||undefined,
      ambush:c?.attackers?.some(m=>m.hp>0)||undefined, driverHp:c?.hp, failed:r.failed,
      escorted:c ? Math.min(100,Math.floor((c.steps[p.id]||0)*400/c.path.length)) : undefined,
      helped:r.helped.includes(p.id)||undefined}
  })
}
