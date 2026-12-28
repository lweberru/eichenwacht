import {skills} from '../client/world.js'
import {combatTime} from '../client/survival.js'

const calendar=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Berlin'})
const date=now=>Date.parse(calendar.format(now))/86400000
const supply=new Set(['wood','ore','fish','herb','cooking','alchemy','fletcher','smith','tinker','craft','tailoring','inscription'])
const keys=Object.keys(skills)

// Only aggregate counters reach the existing 60-day store. Restarting the
// process also forgets the cohort, so never interpret returns as a rate.
export function adventureStats(g,stats){
  const first=new WeakMap(), samples=new WeakMap()
  const group=p=>g.arena||g.trialKit||g.db.testProfiles?.[p.id]?'test':p.automated?'ai':'human'
  function count(p,key){
    if(g.online.has(p.id) && !g.online.get(p.id).noStats) stats.count('playtime_'+group(p)+'_'+key)
  }
  function entry(s,disabled){
    const p=s.p
    s.noStats=!!disabled
    samples.delete(s)
    if(disabled || group(p)!=='human') return first.delete(p)
    const cohort=first.get(p)
    if(!cohort) return
    const today=date(g.now)
    if(cohort.day===undefined){
      cohort.day=today
      count(p,'started')
    } else {
      const elapsed=today-cohort.day
      if((elapsed===1 || elapsed===7) && cohort.last!==elapsed){
        count(p,'return'+elapsed)
        cohort.last=elapsed
      }
      if(elapsed>=7) first.delete(p)
    }
  }
  function sample(){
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
  return {start:p=>first.set(p,{}),entry,sample,step:(p,key)=>{
    if(!p.onboarding?.course && p.onboarding?.delivery && ['watchman','basic','combat','skip','done','dismiss'].includes(key)) count(p,key)
  }}
}
