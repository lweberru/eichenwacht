import { festivalGold, festivalMinutes, recoveryPlans } from './impacts.js'
import { events } from './events.js'
import { depthAt } from './depths.js'
import { direction } from './quests.js'
import { names, town, dist } from './world.js'
import { regions } from './reputation.js'
import { t } from './i18n.js'

const phase = {
  warning:'Warnung',raid:'Gefahr auf der Straße',shortage:'Knappheit',supplied:'Vorräte gesichert',
  build:'Wiederaufbau',repair:'Reparaturen'
}
export function localKey(state){
  return state.impacts?.map(r=>[r.id,r.stage,r.done,r.helped,r.escorting,r.ambush,r.driverHp,r.failed,Math.floor((r.escorted||0)/10),r.cart && dist(state.me,r.cart)<=6,Math.ceil((r.until-state.now)/60000),r.cart && [Math.round(r.cart.x/5),Math.round(r.cart.z/5)]])
}
export function recoveryPanel(state){
  const p=state.me
  const bearing=(point,coords=false)=>p.room||depthAt(p)?t('An der Oberfläche'):t(direction(p,point,coords))
  if(state.guided || state.duel || !state.impacts?.length) return ''
  return state.impacts.map(r=>{
    const [title,good,material,n]=recoveryPlans[r.kind]
    const info=events[r.kind]
    const source=title===info.title?t(title):t(title)+' · '+t(info.title)
    const city=regions.find(o=>o.name===r.city)
    const here=!p.room&&!p.boat&&!p.trip&&town(p)?.name===r.city
    const minutes=Math.max(1,Math.ceil((r.until-state.now)/60000))
    const discount=t(names[good])+' · '+t('Bis zu 10 % günstiger beim Einkauf')
    if (r.stage==='fest') return '<aside class="town-bonus"><strong>'+t('Stadtfest')+' · '+t(r.city)+
      ' · '+minutes+' min</strong><br><b>'+discount+
      '</b><small>✓ '+t('Ortsziel erreicht. Keine Abgabe mehr nötig.')+' · '+source+
      (here?'':'<br>'+bearing(city))+'</small></aside>'

    const active=!['build','repair'].includes(r.stage)
    const reward='<div class="festival-reward"><b>'+t('Bei Festbeginn')+' · '+festivalGold+' '+t('Gold')+' '+
      t('für Lieferanten und Eskorten')+'</b><br>'+t('Für alle im Ort')+' · '+festivalMinutes+' min · '+discount+'</div>'
    const delivered=r.helped ? '<p class="aid-done">✓ '+(active ?
      t('Du hast bereits geliefert.')+' '+n+' × '+t(names[material]) : t('Dein Beitrag zählt bereits.'))+'</p>' : ''
    if (r.done>=4) return '<aside class="town-bonus"><strong>✓ '+t(r.city)+' · '+source+
      '</strong><small>'+t('Ortsziel erreicht. Das Fest beginnt nach dem Ereignis.')+'</small>'+delivered+reward+'</aside>'

    const have=p.bag[material]||0
    const reason=state.testing?t('Im Testprofil gesperrt') : !here?t('Gehe ins Ortsgebiet')+' · '+t(r.city)+' · '+bearing(city)
      : state.combat?t('Warte bis zum Kampfende.') : have<n?t('Im Rucksack')+' · '+have+'/'+n+' × '+t(names[material]):''
    const supply=r.helped?'':'<div><button data-supply="'+r.id+'"'+(reason?' disabled':'')+'>'+
      t('Spenden')+' · '+n+' × '+t(names[material])+' · +2</button>'+(reason?'<p>'+reason+'</p>':'')+'</div>'
    let action=''
    if (active) {
      const e=state.worldEvent
      const points=e?.id===r.id ? e?.points : null
      const point=points?.find(o=>o.fire) || (points?.length ? points.reduce((a,b)=>dist(p,b)<dist(p,a)?b:a) : null)
      action='<p><b>'+t('Weltereignis')+' · '+t(info.title)+' · +2 '+t('bei Sieg')+'</b>'+
        (point?' · <span id="recovery-target" data-event="'+r.id+'">'+bearing(point)+'</span>':'')+
        '<br>'+t(info.goal)+'</p>'
    } else if (r.cart) {
      action='<p><b>'+t('Versorgungswagen')+' · +2 · '+bearing(r.cart)+'</b><br>'+
        (r.ambush ? '<b>'+t('Hinterhalt! Geh vor den Wagen und verteidige den Fuhrmann.')+'</b><br>' : '')+
        t('Fuhrmann')+' · ♥ '+(r.driverHp ?? 100)+'/100<br>'+
        t('Bleibe zum Begleiten im Umkreis von 6 m. Für die Belohnung zählt ein Viertel des Weges.')+
        (r.escorting ? '<br>'+t('Geleitschutz')+' · '+Math.floor((r.escorted||0)/10)*10+' %' : '')+
        '</p><button data-escort="'+r.id+'" data-join="'+!r.escorting+'"'+
        (!r.escorting && (state.testing || p.room || depthAt(p) || dist(p,r.cart)>6) ? ' disabled' : '')+'>'+
        t(r.escorting?'Geleitschutz beenden':'Geleitschutz übernehmen')+'</button>'
    } else if (r.failed) action='<p>'+t('Der Fuhrmann ist gefallen. Ihr könnt noch Material spenden.')+'</p>'
    const other=r.helped?'<p>'+t('Eine andere Figur kann noch liefern.')+' '+n+' × '+t(names[material])+' · +2</p>':''
    const price=['shortage','build'].includes(r.stage)?'<p>'+t(names[good])+' · '+t('bis zu')+' +10 %</p>':''
    return '<article class="chapter town-help"><small>'+(active?t(title):source)+' · '+t(phase[r.stage])+'</small>'+
      '<h3>'+t(r.city)+' · '+t('Ortsziel')+' '+r.done+'/4</h3>'+
      '<div>'+t(active?'Zeit für das Weltereignis':'Zeit für den Wiederaufbau')+' · '+minutes+' min</div>'+
      delivered+'<strong>'+t('So helft ihr gemeinsam')+'</strong>'+supply+action+other+price+
      '<p>'+t('Bei 4 Punkten beginnt nach dem Ereignis das Stadtfest.')+'</p>'+reward+'</article>'
  }).join('')
}
