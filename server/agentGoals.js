import { catalog, rank, skillValue } from '../client/progression.js'

const paths = {
  explorer: ['map','track','swim','ride'],
  hunter: ['archery','blade','crossbow','tame'],
  maker: ['smith','fletcher','craft','alchemy','tailoring','tinker','cooking'],
  mage: ['magic','herb','meditation','music'],
  gatherer: ['wood','ore','fish','herb','tame'],
}

export function progress(p,goal) {
  if (goal.skill==='quest') return p.ordersDone || 0
  if (goal.skill==='ride') return p.steeds.length
  if (goal.skill==='tame') return p.pets.length
  return skillValue(p,goal.skill)
}

function nextGoal(a,p,previous) {
  const options = paths[a.profile].filter(k => k!==previous &&
    (k==='ride' ? !p.steeds.length : k==='tame' ? !p.pets.length : rank(p,k)<100))
  options.sort((x,y)=>a.weights[y]-a.weights[x] || rank(p,x)-rank(p,y))
  const skill = options[0] || 'quest'
  const start = progress(p,{skill})
  const target = ['ride','tame'].includes(skill) ? 1 :
    skill==='quest' ? start + 3 : Math.min(100, Math.floor(start) + 1 + a.traits.ambition)
  return {skill, start, target, best:start, stalls:0}
}

const title = k => ({quest:'Aufträge',ride:'Reittier',tame:'Begleiter'})[k] || catalog[k][0]
export function goalSummary(a,p) {
  if (!a.goal) return
  const {skill,target,stalls} = a.goal
  return title(skill) + ' · ' + progress(p,a.goal) + ' / ' + target +
    (stalls>=4?' · Prüft Alternativen':'') +
    (a.completed ? ' · Erreicht · ' + title(a.completed.skill) + ' ' + a.completed.target : '')
}

// A failed attempt is not progress. Time spent asleep or following a team
// never counts towards abandoning a goal.
export function planGoal(a,p,attempt = false) {
  const old = a.goal
  if (!old) a.goal = nextGoal(a,p)
  else {
    const score = progress(p,old)
    if (score >= old.target) {
      a.completed = {skill:old.skill,target:old.target}
      a.goal = nextGoal(a,p,old.skill)
    } else if (score > old.best) {
      old.best = score
      old.stalls = 0
    } else if (attempt && ++old.stalls >= 8) a.goal = nextGoal(a,p,old.skill)
  }
  return a.goal.skill
}

// One recent success per species, bounded like the existing defeat log.
// A group victory never teaches the agent it can take the same risk alone.
export function rememberWin(g,p,m,weight,partySize) {
  if (!p.automated || g.arena || weight < 0.2 || !m.type) return
  const a = g.agents.active.get(p.id)?.profile
  if (!a) return
  if (m.elite === 'boss' && a.bossLosses) delete a.bossLosses[m.type]
  const win = {type:m.type, team:partySize>1, at:g.now}
  a.wins = [win,...(a.wins || []).filter(w=>w.type!==m.type)].slice(0,6)
}

export function needsBackup(g,r,m) {
  const a = r.profile
  if (r.escorted) return false
  const loss = a.lessons?.find(o => o.type === m.type && g.now - o.until < 3600000)
  if (!loss) return false
  const win = a.wins?.find(w=>w.type===m.type && w.at>loss.until)
  return !win || win.team
}
