import { recoveryPlans } from './impacts.js'
import { depthAt } from './depths.js'
import { direction } from './quests.js'
import { names, town } from './world.js'
import { regions } from './reputation.js'
import { t } from './i18n.js'

const phase = {
  warning:'Warnung',raid:'Gefahr auf der Straße',shortage:'Knappheit',supplied:'Vorräte gesichert',
  build:'Wiederaufbau',repair:'Reparaturen',fest:'Stadtfest'
}
export function localKey(state){
  return state.impacts?.map(r=>[r.id,r.stage,r.done,r.helped,Math.ceil((r.until-state.now)/60000),r.cart && [Math.round(r.cart.x/5),Math.round(r.cart.z/5)]])
}
export function recoveryPanel(state){
  const p=state.me
  const bearing=(point,coords)=>p.room||depthAt(p)?t('An der Oberfläche'):t(direction(p,point,coords))
  if(state.guided || state.duel || !state.impacts?.length) return ''
  return state.impacts.map(r=>{
    const [title,good,material,n]=recoveryPlans[r.kind]
    const city=regions.find(o=>o.name===r.city)
    const here=!p.room&&!p.boat&&!p.trip&&town(p)?.name===r.city
    const minutes=Math.max(1,Math.ceil((r.until-state.now)/60000))
    if (r.stage==='fest') return '<aside class="town-bonus"><strong>'+t('Stadtfest')+' · '+t(r.city)+
      ' · '+minutes+' min</strong><br><b>'+t(names[good])+' · '+t('Bis zu 10 % günstiger beim Einkauf')+
      '</b><small>✓ '+t('Ortsziel erreicht. Keine Abgabe mehr nötig.')+' · '+t(title)+
      (here?'':'<br>'+bearing(city,false))+'</small></aside>'
    if (r.done>=4) return '<aside class="town-bonus"><strong>✓ '+t(r.city)+' · '+t(title)+
      '</strong><small>'+t('Ortsziel erreicht. Das Fest beginnt nach dem Ereignis.')+'</small></aside>'
    const affected=['shortage','build'].includes(r.stage)
    const canGive=here && !state.combat && (p.bag[material]||0)>=n
    const price=affected?'+10 %':'±0 %'
    return '<article class="chapter"><small>'+t(title)+' · '+t(phase[r.stage])+'</small>'+
      '<h3>'+t(r.city)+' · '+t('Ortsziel')+' '+r.done+'/4</h3>'+
      '<p>'+t(names[good])+' · '+(affected?t('bis zu')+' ':'')+price+' · '+minutes+' min</p>'+
      '<small>'+t('Sieg, Lieferung und Eskorte zählen je zwei Punkte. Bei vier Punkten beginnt nach dem Ereignis ein Fest.')+'</small>'+
      (r.cart?'<p>'+t('Versorgungswagen')+' · '+bearing(r.cart)+'</p><small>'+t('Bleibe zum Begleiten im Umkreis von 6 m. Für die Belohnung zählt ein Viertel des Weges.')+'</small>':'')+
      (r.helped?'<p>'+t('Lieferung angekommen')+'</p>':
        '<p>'+t('Lieferung ins Ortsgebiet')+' · '+bearing(city,false)+'</p>'+
        '<button data-supply="'+r.id+'"'+(canGive?'':' disabled')+'>'+t('Spenden')+' · '+n+' × '+t(names[material])+'</button>')+
      '</article>'
  }).join('')
}
