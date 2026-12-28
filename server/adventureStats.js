import {skills} from '../client/world.js'
import {combatTime} from '../client/survival.js'

const calendar=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Berlin'})
const dayNumber=day=>Date.parse(day)/86400000
const supply=new Set(['wood','ore','fish','herb','cooking','alchemy','fletcher','smith','tinker','craft','tailoring','inscription'])
const keys=Object.keys(skills)

// Keep the short-lived eligibility markers and their daily totals in the
// same atomic world save. Only anonymous totals enter the statistics report.
export function adventureStats(g,stats){
  const samples=new WeakMap(), db=g.db
  stats.includeReturns(()=>db.returnTotals)
  let checked
  function prune(){
    const today=calendar.format(g.now)
    if(today===checked) return
    checked=today
    const n=dayNumber(today)
    for(const [id,window] of Object.entries(db.returnWindows||{})){
      if(window.day && n-dayNumber(window.day)>7) delete db.returnWindows[id]
    }
    for(const key of Object.keys(db.returnTotals||{})){
      if(n-dayNumber(key)>=60) delete db.returnTotals[key]
    }
  }
  prune()
  const group=p=>g.arena||g.trialKit||g.db.testProfiles?.[p.id]?'test':p.automated?'ai':'human'
  function count(p,key){
    if(g.online.has(p.id) && !g.online.get(p.id).noStats) stats.count('playtime_'+group(p)+'_'+key)
  }
  function start(p){
    // No date until the first actual selection, even across a restart.
    if(group(p)==='human') (db.returnWindows??={})[p.id]={}
  }
  function entry(s,disabled,continued=false){
    const p=s.p
    s.noStats=!!disabled
    samples.delete(s)
    prune()
    const window=db.returnWindows?.[p.id]
    if(!window) return
    if(disabled || group(p)!=='human'){
      delete db.returnWindows[p.id]
      return
    }
    // An automatic update handoff or a device takeover continues a session.
    if(continued) return
    const today=calendar.format(g.now)
    const elapsed=window.day ? dayNumber(today)-dayNumber(window.day) : 0
    let metric
    if(!window.day){
      window.day=today
      metric='started'
    } else if(elapsed===1 && !window.nextDay){
      window.nextDay=true
      metric='return1'
    } else if(elapsed===7){
      delete db.returnWindows[p.id]
      metric='return7'
    } else return
    const row=(db.returnTotals??={})[today]??={}
    row[metric]=(row[metric]||0)+1
  }
  function sample(){
    prune()
    for(const s of g.online.values()){
      const p=s.p
      if(s.away||s.match||s.noStats||p.death||p.trip||p.jail){samples.delete(s); continue}
      const prev=samples.get(s)
      const now={group:group(p),ranks:{...p.skills},points:{...p.practice},attack:p.lastAttack}
      samples.set(s,now)
      if(!prev || prev.group!==now.group) continue
      if(!p.betaLevel && now.group==='human'){
        const best=Math.max(0,...Object.values(now.ranks))
        const before=Math.max(0,...Object.values(prev.ranks))
        for(const n of [75,90,100]) if(before<n && best>=n){
          count(p,'rank'+n)
          stats.count('playtime_human_seconds'+n,Math.round((p.activeMs||0)/1000))
        }
      }
      let gathering=!!s.supplyJob
      for(const k of keys){
        const n=p.skills[k]||0, before=prev.ranks[k]||0
        if(n>before || (n===before && (p.practice?.[k]||0)>(prev.points[k]||0))){
          count(p,'use_'+k)
          if(supply.has(k)) gathering=true
        }
      }
      const mode=(p.lastAttack && prev.attack!==p.lastAttack) || (combatTime(p,g.now)>0 && (s.dx||s.dz)) ? 'fight'
        : gathering ? 'supply' : s.dx||s.dz||s.goal?'travel'
        : s.menuAt>g.now-30000?'menu':null
      if(!mode) continue
      count(p,mode)
      if(!p.automated && p.team && g.teams.members(p).some(q=>q.automated && g.online.has(q.id))) count(p,'team')
    }
  }
  return {start,entry,sample,step:(p,key)=>{
    if(!p.onboarding?.course && p.onboarding?.delivery && ['watchman','basic','combat','skip','done','dismiss'].includes(key)) count(p,key)
  }}
}
