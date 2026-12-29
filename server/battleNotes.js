import { contributionMs } from './contributions.js'
import { depthAt } from '../client/depths.js'

const windowMs=12000
// Short-lived and session-local. Neither names nor coordinates go into the
// timeline. Keep exact totals in one-second bins even for multi-hit spells.
export function record(g,p,kind,value=1){
  if(g.arena || !p || p.automated || p.death || !(value>0)) return
  const s=g.online?.get(p.id)
  if(!s || s.match || s.p!==p) return
  const bins=s.fightNotes??=[]
  const now=g.now
  while(bins.length && bins[0].at<=now-windowMs) bins.shift()
  if(!bins.length || now-bins.at(-1).at>=1000) bins.push({at:now})
  const row=bins.at(-1)
  row[kind]=(row[kind]||0)+value
}
const restrictions=new Set(['rootUntil','stunnedUntil','slow'])
const effects=['ward','aegis','brace','guardianUntil','hopeUntil','rootUntil','stunnedUntil','slow']
export function observeProtection(g,s){
  if(g.arena || s.match || s.p.death || s.p.automated) return
  const prior=s.observed??={}
  for(const key of effects){
    const until=s.p[key]
    if(until>g.now){
      if(!prior[key] && restrictions.has(key)) record(g,s.p,'held')
      prior[key]=until
    }else if(prior[key]){
      if(prior[key]<=g.now && !restrictions.has(key)) record(g,s.p,'expired')
      delete prior[key]
    }
  }
}
export function endFight(g,s){
  if(!s || s.p.automated) return
  const rows=(s.fightNotes||[]).filter(row=>row.at>g.now-windowMs)
  delete s.fightNotes
  delete s.observed
  delete s.defeatReview
  if(!rows.length) return
  const total=key=>Math.round(rows.reduce((sum,row)=>sum+(row[key]||0),0))
  const hint=total('held')?'held':total('expired')?'expired':total('magic')>total('taken')/2?'magic':
    total('healed')?'retreat':'heal'
  s.defeatReview={hint,rows:rows.map(({at,...rest})=>({...rest,seconds:Math.ceil((g.now-at)/1000)}))}
}

// Attach defensive statistics only to an existing contribution row. This
// must never open or extend eligibility for loot.
export function extra(g,m,p,kind,n){
  if(!m || !(n>0)) return
  const row=g.teams?.contributions?.fights?.get(m)?.get(p.id)
  if(row && row.last>g.now-contributionMs(g,m)) row[kind]=(row[kind]||0)+n
}
export function summarize(g,m,from,recipients,rows){
  if(!Number.isFinite(m.x)) return
  const floor=depthAt(m)
  if(g.arena || !(floor || m.elite==='boss')) return
  const key={}
  for(const {p,items} of recipients){
    const session=g.online.get(p.id), row=rows?.get(p.id)
    if(!row || !session || p.automated) continue
    session.lastEncounter={key,team:p.team,from,at:g.now,stats:{
      dealt:Math.round(row.dealt),taken:Math.round(row.taken),healed:Math.round(row.healed),
      defended:Math.round(row.defended||0),interrupted:row.interrupted||0,items:{...items,...(row.dust && {runeDust:row.dust})},
    }}
  }
}
export function readBattle(g,s,m){
  const report=s.lastEncounter, team=s.p.team
  if(!report || g.now-report.at>1800000 || g.arena || s.match)
    return s.send({battleBook:true,owner:s.p.id})
  const grouped=!!team && report.team===team
  if(typeof m.share==='boolean' && grouped && report.at===m.at) report.shared=m.share
  const mates=grouped?g.teams.members(s.p):[]
  const rows=[{name:s.p.name,...report.stats}]
  for(const p of mates){
    if(p===s.p) continue
    const t=g.online.get(p.id), other=t?.lastEncounter
    if(!t?.away && !t?.match && other?.shared && other.team===team && other.key===report.key)
      rows.push({name:p.name,...other.stats})
  }
  s.send({battleBook:true,owner:s.p.id,at:report.at,from:report.from,rows,grouped,shared:!!report.shared})
}
