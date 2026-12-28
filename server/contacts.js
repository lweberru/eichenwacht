import { relationship } from './agentBonds.js'
import { sameRegion } from './region.js'
import { dist } from '../client/world.js'
import { combatTime } from '../client/survival.js'

// Distinct from a combat alliance. A contact never grants party access,
// reveals a hidden player's location or counts as an ally for targeting.
export const blocked=(p,q)=>!!(p?.contacts?.blocked?.includes(q?.id)||q?.contacts?.blocked?.includes(p?.id))
const has=(p,list,id)=>!!p.contacts?.[list]?.includes(id)
function add(p,list,id){
  const book=p.contacts??={}
  if(!has(p,list,id)) (book[list]??=[]).push(id)
}
function remove(p,list,id){
  if(has(p,list,id)) p.contacts[list]=p.contacts[list].filter(v=>v!==id)
}
function disconnect(p,q){
  for(const list of ['friends','sent','pending']){
    remove(p,list,q.id)
    remove(q,list,p.id)
  }
}
function nearby(g,s,t){
  return s!==t && g.teams.available(s) && g.teams.available(t) && sameRegion(s,t)
}
const day=86400000
function offer(g,s,q,a,b){
  const p=s.p
  if(b.status!=='Freundschaft'||a.traits.helpful+a.traits.loyalty<a.traits.greed+2 ||
    a.gaveAt>g.now-day || g.db.testProfiles?.[p.id] || s.supplyJob || g.trading.activeFor(p.id) ||
    dist(p,q)>4 || combatTime(p,g.now) || combatTime(q,g.now) || a.retrieval) return
  // One modest, genuinely surplus supply. Nothing is reserved or generated.
  return ['potion','torch','bread'].find(k=>q.bag[k]>=4 && !(p.bag[k]>0))
}
function relationships(g,s){
  const rows=new Map(), p=s.p
  for(const [key,a] of Object.entries(g.agents.profiles)){
    const q=g.db.players[key]
    if(!q||!q.automated||blocked(p,q)) continue
    const bond=relationship(a,p.id,g.now)
    if(!bond) continue
    const local=nearby(g,s,g.online.get(q.id))
    const source=a.bonds.find(v=>v.id===p.id)
    rows.set(q.id,{id:q.id,name:q.name,status:bond.status,last:bond.last,trust:bond.trust,
      rivalry:bond.rivalry,thanks:bond.thanks,letter:!!source.letter,
      canWrite:bond.value>0 && !(source.letterAt>g.now-day),
      gift:local?offer(g,s,q,a,bond):undefined,
      invite:!!local && g.teams.canInvite(s,g.online.get(q.id))})
  }
  return rows
}
function contacts(g,s){
  const p=s.p, rows=[]
  for(const list of ['pending','friends','sent','blocked']) for(const id of p.contacts?.[list]||[]){
    const q=g.teams.characters.get(id)
    if(!q || (list!=='blocked' && blocked(p,q))) continue
    rows.push({id,name:q.name,list,invite:list==='friends' && g.teams.canInvite(s,g.online.get(id))})
  }
  for(const t of g.online.values()){
    const q=t.p
    if(q.automated||blocked(p,q)||rows.some(o=>o.id===q.id)||!nearby(g,s,t)) continue
    rows.push({id:q.id,name:q.name,list:'near'})
  }
  const previous=g.teams.characters.get(s.lastWhisper)
  if(previous && previous!==p && !previous.automated && !blocked(p,previous) && !rows.some(row=>row.id===previous.id))
    rows.push({id:previous.id,name:previous.name,list:'whisper'})
  return rows
}
export function manageContacts(g,s,m){
  const {p}=s
  if(g.arena||s.match||p.automated) return
  const send=notice=>s.send({contactBook:true,owner:p.id,people:contacts(g,s),bonds:[...relationships(g,s).values()],notice})
  if(m.action==='read') return send()
  const q=g.teams.characters.get(m.id)
  const unavailable=()=>send('Dieser Kontakt ist nicht verfügbar.')
  if(!q||q===p||typeof m.id!=='string') return unavailable()
  const t=g.online.get(q.id)
  if(m.action==='unblock'){
    remove(p,'blocked',q.id)
    return send()
  }
  if(blocked(p,q)) return unavailable()
  if(q.automated){
    const row=relationships(g,s).get(q.id)
    if(!row) return unavailable()
    const key=Object.keys(g.agents.profiles).find(k=>g.db.players[k]===q)
    const a=g.agents.profiles[key], b=a.bonds.find(v=>v.id===p.id)
    if(m.action==='letter' && row.canWrite && !row.letter){
      b.letter={until:g.now+day,en:s.lang==='en',lang:s.lang}
      return send('Brief für die nächste Anmeldung angefragt.')
    }
    if(m.action==='cancelLetter'){
      delete b.letter
      return send()
    }
    if(m.action==='gift' && row.gift && row.gift===m.item){
      q.bag[row.gift]--
      p.bag[row.gift]=(p.bag[row.gift]||0)+1
      a.gaveAt=g.now
      return send('Geschenk angenommen.')
    }
    return unavailable()
  }
  if(m.action==='block'){
    if(!nearby(g,s,t) && !['pending','sent','friends'].some(k=>has(p,k,q.id)) && s.lastWhisper!==q.id) return unavailable()
    if(p.contacts?.blocked?.length>=100) return send('Kontaktliste voll.')
    disconnect(p,q)
    add(p,'blocked',q.id)
    if(s.invite?.owner===q.id) delete s.invite
    if(t?.invite?.owner===p.id) delete t.invite
    return send()
  }
  if(m.action==='remove'){
    disconnect(p,q)
    return send()
  }
  if(m.action==='request'){
    if(!nearby(g,s,t) || s.nextContact>g.now || ['pending','sent','friends'].some(k=>has(p,k,q.id))) return unavailable()
    if(p.contacts?.sent?.length>=16 || q.contacts?.pending?.length>=16) return send('Kontaktliste voll.')
    add(p,'sent',q.id)
    add(q,'pending',p.id)
    s.nextContact=g.now+5000
    g.note(q,'Neue Kontaktanfrage unter Team → Kontakte.')
    t.send({contactChanged:true})
    return send()
  }
  if(m.action==='accept' && has(p,'pending',q.id) && has(q,'sent',p.id)){
    if([p,q].some(v=>v.contacts?.friends?.length>=64)) return send('Kontaktliste voll.')
    disconnect(p,q)
    add(p,'friends',q.id)
    add(q,'friends',p.id)
    t?.send({contactChanged:true})
    return send()
  }
  return unavailable()
}
