import { displaySlot,trophies } from '../client/gallery.js'
import { combatTime } from '../client/survival.js'
import { grant } from './rewards.js'
import { dist } from '../client/world.js'

export function visiting(p,h,now){
  return !!h?.visits?.some(v=>v.id===p.id && v.until>now) &&
    !!p.contacts?.friends?.includes(h.owner) && !p.contacts?.blocked?.includes(h.owner)
}

export function pruneVisits(housing,h){
  if(!h.visits) return
  const g=housing.g
  h.visits=h.visits.filter(v=>{
    const q=g.teams.characters.get(v.id)
    if(!q) return false
    if(visiting(q,h,g.now)) return true
    if(q.room?.id===h.id && !h.guests.includes(q.id) && !(q.guild && h.stone?.id===q.guild))
      housing.leave(q,h)
    return false
  })
  if(!h.visits.length) delete h.visits
}

export function houseLife(g,s,m){
  const p=s.p,h=g.home(p,m.house)
  if(!g.adventures||s.match||g.arena||!h||h.id!==m.house||h.owner!==p.id||p.trip||p.jail||p.death||
    h.wear===4||g.db.testProfiles?.[p.id]||combatTime(p,g.now)||
    (p.room?p.room.id!==h.id:dist(p,h)>h.r+2.35)) return
  const {item,action}=m
  if(action==='display'){
    const trophy=trophies(p).includes(item)
    const slot=trophy?'trophy':displaySlot(item)
    if(!slot || (!trophy && !(h.bag[item]>0))) return
    h.gallery??={}
    if(h.gallery[slot]===item) delete h.gallery[slot]
    else h.gallery[slot]=item
    g.housing.refresh(h)
  } else if(action==='garden' && !p.room){
    if(h.garden){
      if(g.now<h.garden) return
      delete h.garden
      grant(g,p,{rose:1,herb:1},'Hausgarten')
    } else {
      h.decor=1
      h.garden=g.now+20*60000
    }
  } else if(action==='stable' && !p.room && p.stabled && p.pets?.length) {
    const on=!h.stable
    for(const a of g.homesOf(p)) delete a.stable
    if(on) h.stable=true
  } else if(action==='invite'||action==='cancel'){
    pruneVisits(g.housing,h)
    if(action==='cancel'){
      for(const v of h.visits||[]) if(v.id===item) v.until=0
      return pruneVisits(g.housing,h)
    }
    const q=typeof item==='string' && [...g.teams.characters.values()].find(o=>o.name.toLowerCase()===item.trim().toLowerCase())
    if(!q||!p.contacts?.friends?.includes(q.id)||!q.contacts?.friends?.includes(p.id)||g.housing.access(q,h))
      return g.note(p,'Wähle einen Kontakt ohne Hausschlüssel.','bad')
    if(h.visits?.length>=3) return g.note(p,'Alle drei Besuchsplätze sind vergeben.','bad')
    ;(h.visits??=[]).push({id:q.id,until:g.now+30*60000})
    g.note(q,p.name+' · Einladung zum Hausbesuch · H · 30 min','gold')
  }
}

export function showStable(g,p,entities,near){
  if(p.room || p.instance) return
  for(const h of g.db.homes){
    if(!h.stable || h.wear===4 || !near(h) || dist(h,p)>24) continue
    const owner=g.teams.characters.get(h.owner)
    const pet=owner?.stabled && owner.pets?.[0]
    if(pet) entities.push({id:'stable/'+h.id,type:'encounter',part:'stable',animal:pet,
      x:h.x-h.r*0.68,z:h.z+h.r*0.86,a:1.9,index:0})
  }
}
