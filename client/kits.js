import { gear, usable, requirements, equipped } from './gear.js'
import { weapons } from './skillCatalog.js'
import { artLayout } from './martialRack.js'

// Only references to stacks. Freeze even automatically populated favourites,
// so learning a new skill never silently edits a saved layout.
export function captureKit(p,name,revision) {
  const magic=artLayout(p,'magic')
  const kit={
    name,revision, weapon:p.weapon,equipment:{...p.equipment},
    quick:{...p.quick},spellRack:Object.values(magic).flat(),
    spellGroups:Object.fromEntries(Object.entries(magic).flatMap(([group,ids])=>ids.map(id=>[id,group]))),
  }
  if(p.arts){
    kit.artRacks={melee:artLayout(p,'melee'),ranged:artLayout(p,'ranged')}
    kit.artQuick={melee:{...p.artQuick?.melee??p.quick},ranged:{...p.artQuick?.ranged??p.quick}}
  }
  return kit
}
export function kitIssues(p,kit) {
  const issues=[]
  for(const [place,id] of Object.entries(kit.equipment)) {
    const v=gear[id]
    if(!v || v.place!==place || !(p.bag[id]>0)) issues.push((v?.name || 'Ausrüstung')+' · Fehlt im Rucksack')
    else if(!usable(p,v)) issues.push(v.name+' · '+requirements(v,p))
  }
  const w=weapons[kit.weapon]
  if(!issues.length && (!w || (w.item && !equipped({...p,equipment:kit.equipment},kit.weapon))))
    issues.push('Passende Waffe fehlt.')
  for(const group of ['magic','melee','ranged']){
    const ids=group==='magic'?kit.spellRack:Object.values(kit.artRacks?.[group]||{}).flat()
    const known=group==='magic'?p.book:p.arts
    if(ids.some(id=>!known?.includes(id))) { issues.push('Fähigkeit nicht mehr erlernt.'); break }
  }
  return issues
}
export function applyKit(p,kit) {
  const {name,revision,...settings}=kit
  Object.assign(p,structuredClone(settings))
  delete p.spellOrder
}
