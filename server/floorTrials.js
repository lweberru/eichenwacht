import { depthAt, floors, sight } from '../client/depths.js'
import { dist, safe } from '../client/world.js'
import { activated } from '../client/labyrinth.js'
import { trials, rescue } from '../client/floorTrials.js'
import { samePlane } from './instances.js'

export function trialStatus(g,s){
  if (!g.adventures || g.arena || s.match || s.p.death || s.p.automated) return
  const p=s.p, d=depthAt(p)
  if (!d) return
  const final=floors.find(f=>f.theme===d.theme && f.vault)
  if (!final || !p.deeds?.vaults?.[final.x]) return
  return {active:s.masterFloor===d.x,change:safe(p) && !p.room && !p.trip && !p.jail}
}
export function changeTrial(g,s,m){
  if(typeof m.enable!=='boolean'||!trialStatus(g,s)?.change || depthAt(s.p).x!==m.floor) return
  if(m.enable) s.masterFloor=m.floor
  else delete s.masterFloor
}
export function armTrial(g,p,d,point){
  const s=g.online.get(p.id)
  if (!s || (d.x===500 && !(s.run && (s.dx || s.dz) && p.sp>1)) || (d.x===1100 && activated(p,d.x,0))) return false
  const delay=2050, damage=9+d.grade*5
  const base={...point,delay,until:g.now+delay,damage,instance:p.instance||null,trial:d.x,ice:d.ice,r:2.4}
  const zones=g.hazards.zones
  const second=extra=>({...base,delay:delay+1300,until:base.until+1300,...extra})
  const split=Math.ceil(damage/2)
  const line=a=>({origin:point,shape:'line',x:point.x-3*Math.sin(a),z:point.z-3*Math.cos(a),a,length:6,width:1.75})
  const angle=Math.atan2(p.x-point.x,p.z-point.z)
  switch(d.x){
    case 700: {
      const along=sight(point,{x:point.x,z:point.z-3})
      Object.assign(base,line(along?0:Math.PI/2))
      break
    }
    case 900:
      Object.assign(base,{shape:'cone',a:angle,r:4.6,arc:1.75})
      break
    case 1100:
      base.damage=split
      zones.push(second({r:3.45,damage:split}))
      break
    case 1500:
      Object.assign(base,{r:4.4,core:1.15})
      break
    case 1700:
      Object.assign(base,line(angle))
      break
    case 1900:
      Object.assign(base,line(0),{damage:split})
      zones.push(second({...line(Math.PI/2),damage:split}))
      break
    case 2100:
      base.damage=split
      zones.push(second({x:p.x,z:p.z,r:3.45,shade:p.color||0,echoWeapon:p.weapon,damage:split}))
      break
  }
  zones.push(base)
  g.note(p,trials[d.x][0],'gold')
  return true
}

export function guarded(g,p,z){
  if (z.core && dist(p,z)<=z.core) return true
  if (z.trial===1300 && p.litUntil>g.now && !(p.lightSpellUntil>=p.litUntil)) return true
  if (z.trial===1700 && p.litUntil>g.now) {
    for(const m of g.mobs)
      if(m.hp>0 && m.type==='colossus' && samePlane(m,p) && dist(p,m)<16 && sight(p,m))
        m.exposedUntil=Math.max(m.exposedUntil||0,g.now+3000)
    return true
  }
  return false
}

export function rescueWave(g,m,q,z){
  if (!g.adventures || !depthAt(m)) return
  if (m.type==='colossus') {
    z.rescue=true
    z.core=0.85
    g.note(q,rescue[0],'gold')
  } else if (m.type==='astralLord') {
    z.shade=q.color||0
    z.echoWeapon=q.weapon
    g.note(q,trials[2100][0],'gold')
  }
}
