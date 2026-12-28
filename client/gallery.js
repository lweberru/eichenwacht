import { gear } from './gear.js'
import { keepsakes, progress } from './keepsakes.js'

export function displaySlot(item){
  if(typeof item!=='string') return
  if(Object.hasOwn(gear,item)) return gear[item].damage?'weapon':'armor'
  if(item==='masterManual'||/^manual[NF]\d+$/.test(item)||item.startsWith('scroll_')) return 'book'
}
export function trophies(p){
  return Object.keys(keepsakes).filter(k=>{
    const {count,goal}=progress(p,p.deeds||{},k)
    return keepsakes[k][0]==='souvenir' && count>=goal
  })
}
