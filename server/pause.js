import { combatTime } from '../client/survival.js'
import { town } from '../client/world.js'

// Only time in the running simulation counts. A resumed connection replaces
// this session and discards its clock. A restart is deliberately conservative.
export function quietLeave(g,s){
  const {p}=s
  if(!s.away || p.automated || g.arena || s.match) return
  if(p.jail || p.trip || p.death){
    if(g.online.get(p.id)===s){
      delete p.exposed
      g.online.delete(p.id)
      g.onRest?.(p)
    }
    return
  }
  const danger=combatTime(p,g.now)>0 || p.duelUntil>g.now ||
    g.mobs.some(m=>m.hp>0 && (m.target===p.id || m.chase?.id===p.id))
  if(danger){
    delete s.quietSince
    return
  }
  s.quietSince??=g.now
  if(g.now-s.quietSince<60000 || g.online.get(p.id)!==s) return
  delete p.exposed
  g.online.delete(p.id)
  g.onRest?.(p)
  g.presence++
  g.rankedAt=0
  g.broadcast({log:p.name+' verlässt die Welt.',tone:'sys'})
}
export function exposed(p,now,here=town(p)){
  if(p.trip || p.death || p.jail || p.room?.royal || p.room?.venue) return false
  return !here || p.watchUntil>now
}
function snapshot(g,p){
  return {ranks:{...p.skills},towns:p.visitedTowns?.length||0,chapter:p.crown?.stage||0,
    marks:p.deedRevision||0,event:g.events.data.active?.id,boss:g.hunts.boss?.id}
}
export function arrive(g,s){
  if(s.p.automated || g.arena) return
  s.arrival=snapshot(g,s.p)
}
export function depart(g,s){
  const p=s.p, start=s.arrival
  if(!start || g.arena || p.automated || g.db.testProfiles?.[p.id]) return
  const end=snapshot(g,p)
  const ranks=Object.entries(end.ranks).map(([k,v])=>[k,v-(start.ranks[k]||0)])
    .filter(([,n])=>n>0).sort((a,b)=>b[1]-a[1]).slice(0,3)
  p.lastTripLog={at:g.now,ranks,towns:end.towns-start.towns,chapter:end.chapter-start.chapter,
    marks:end.marks-start.marks,event:end.event,boss:end.boss}
}
export function recap(g,s){
  if(g.arena || s.match || s.p.automated) return
  const old=s.p.lastTripLog
  s.send({recap:true,owner:s.p.id,previous:old && {at:old.at,ranks:old.ranks,towns:old.towns,chapter:old.chapter,
    marks:old.marks,changedEvent:old.event!==s.arrival?.event,changedBoss:old.boss!==s.arrival?.boss},
    letters:s.letters||0})
}
