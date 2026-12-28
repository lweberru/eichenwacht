import { captureKit, kitIssues, applyKit } from '../client/kits.js'
import { combatTime } from '../client/survival.js'
import { updateLoadout } from './gearTransfer.js'

export function manageKits(g,s,m,changed) {
  const {p}=s
  const {slot,action}=m
  const revision=p.kitRevision || 0
  const answer=(error,done)=>s.send({kits:p.savedKits||{},owner:p.id,revision:p.kitRevision||0,error,done,slot})
  if(g.arena || s.match || g.db.testProfiles?.[p.id]) return answer('Vorlagen im Testprofil oder Duell gesperrt.')
  if(action==='read') return answer()
  if(!Number.isInteger(slot)||slot<0||slot>2||!['apply','save'].includes(action)) return
  if(m.revision!==revision) return answer('Vorlagen wurden geändert. Bitte erneut wählen.')
  if(combatTime(p,g.now)>0 || p.duelUntil>g.now) return answer('Im Kampf gesperrt')
  if(s.pendingCast || s.art || s.taming || s.supplyJob || s.saddle || p.runeTrial || p.death || p.trip)
    return answer('Beende zuerst die laufende Aktion.')
  if(action==='save'){
    const name=typeof m.name==='string' && m.name.trim()
    if(!name || !/^[\p{L}\p{M}\p{N} ._-]{1,24}$/u.test(name)) return answer('Bitte einen Namen mit 1 bis 24 Buchstaben oder Zahlen wählen.')
    const kit=captureKit(p,name,revision+1)
    ;(p.savedKits??={})[slot]=kit
    p.kitRevision=revision+1
  }else{
    const kit=p.savedKits?.[slot]
    if(!kit) return answer('Vorlagen wurden geändert. Bitte erneut wählen.')
    const issues=kitIssues(p,kit)
    if(issues.length) return answer(issues.join(' · '))
    applyKit(p,kit)
    updateLoadout(p)
    changed()
  }
  return answer(undefined,action)
}
