import { dist, town } from '../client/world.js'
import { venues, settlements as regions } from '../client/provinces.js'
import { festivalGold, festivalMinutes, recoveryPlans } from '../client/impacts.js'
import { combatTime } from '../client/survival.js'
import { grant } from './rewards.js'

const minute=60000
const present = (g,s) => !s.away && !s.match && !s.p.death && !s.p.jail && !s.p.room &&
  !s.p.trip && !s.p.boat && !g.db.testProfiles?.[s.p.id]

export function beginRecovery(g,data,e){
  if (!g.adventures || g.arena || !recoveryPlans[e.kind]) return
  const site = regions.reduce((a,b)=> dist(e,a)<dist(e,b)?a:b)
  const list = data.recovery ??= []
  // A new event never cancels a promised festival or an escort in progress.
  if (list.some(r=>r.city===site.name && r.until>g.now)) return
  list.push({id:e.id,city:site.name,kind:e.kind,stage:e.lanes||e.kind==='orcs'?'warning':'raid',until:e.expires,
    warningMs:e.lanes?60000:e.kind==='orcs'?45000:0,at:g.now,done:0,helped:[],camp:{x:e.x,z:e.z}})
}

function celebrate(g,r) {
  r.stage='fest'
  r.until=g.now+festivalMinutes*minute
  delete r.cart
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

function roll(g,r){
  const c=r.cart, here=c.path[c.index]
  const company=[]
  for(const s of g.online.values())
    if(present(g,s) && !g.guiding(s.p) && dist(s.p,here)<=6) company.push(s.p)
  if(!company.length) return
  c.index=Math.min(c.index+1,c.path.length-1)
  for(const p of company) c.steps[p.id]=(c.steps[p.id]||0)+1
  if(c.index!==c.path.length-1) return
  for(const [id,n] of Object.entries(c.steps))
    if(n>=c.path.length/4 && !r.helped.includes(id)) r.helped.push(id)
  delete r.cart
  r.done+=2
  if(r.done>=4) celebrate(g,r)
}

export function tickRecovery(g,data){
  if(!data.recovery?.length) return
  for(const r of data.recovery){
    if(r.until<=g.now) continue
    if(r.cart && (r.nextStep||0)<=g.now){
      r.nextStep=g.now+200
      roll(g,r)
    }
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
    const here=r.cart?.path[r.cart.index], next=r.cart?.path[r.cart.index+1]
    if(here && near(here)){
      const a=Math.atan2(next.x-here.x,next.z-here.z)
      entities.push({...here,a,type:'encounter',part:'supplyCart',id:'supply/'+id,index:0,owner:city,name:'Versorgungswagen'})
      entities.push({x:here.x+Math.sin(a)*1.72,z:here.z+Math.cos(a)*1.72,a,type:'encounter',part:'guide',id:'supply/guide/'+id,index:0,owner:city,name:'Geleitschutz'})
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
    return {id,city,kind,stage,until,done,cart:here,helped:r.helped.includes(p.id)||undefined}
  })
}
