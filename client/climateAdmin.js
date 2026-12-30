import { events } from './events.js'
import { eventWeather, eventRule, climates, weatherKinds, weatherSight, climateLabel, windArrow } from './climate.js'
import { t } from './i18n.js'

const regions=Object.keys(climates)
const labels=['Regen','Schnee','Nebel','Wind']
const sources={auto:'Automatik',event:'Weltereignis',admin:'Manuell',pause:'Pause',legacy:'Dauerwetter'}
const option=(key,name,current)=>'<option value="'+key+'"'+(key===current?' selected':'')+'>'+t(name)+'</option>'
const select=(key,label,options)=>'<label><span>'+t(label)+'</span><select name="'+key+'">'+options+'</select></label>'
const number=(key,label,value,max=100,min=0)=>'<label><span>'+t(label)+'</span><input required name="'+key+'" type="number" min="'+min+'" max="'+max+'" value="'+value+'"></label>'
const time=seconds=>Math.floor(seconds/60)+'∶'+String(seconds%60).padStart(2,'0')
export function describeWeather(w) {
  if (!w) return t('Sonnig')
  const parts=weatherKinds.filter(k=>w[k]).map(k=>t(climateLabel[k][w[k]]))
  return parts.length ? parts.join(' · ')+(w.wind?' '+windArrow(w.angle):'') : t('Sonnig')
}
function overview(c) {
  return regions.map(k=>{
    const w=c.status[k]
    return '<button type="button" data-do="regionSky" data-id="'+k+'"><strong>'+t(climates[k][0])+
      '</strong><span>'+describeWeather(w)+'</span><small>'+t(sources[w?.source||'auto'])+
      (w?.seconds?' · '+time(w.seconds):'')+' · '+(w?weatherSight(w,k,c.config.visibility):48)+' m</small></button>'
  }).join('')
}
function settings(c,k) {
  const v=c.config.regions[k]
  return '<div class="sky-pair">'+number('active','Wetterzeit (%)',v.active)+number('strong','Davon stark (% der Gesamtzeit)',v.strong)+'</div>'+
    '<output id="sky-estimate"></output><h4>'+t('Verteilung nach Gewicht')+'</h4><div class="sky-pair">'+
    weatherKinds.map((key,i)=>number('w'+i,labels[i],v.weights[i])).join('')+'</div>'
}
function eventPanel(config) {
  const rows=Object.entries(events).map(([id,event])=>{
    const kind=eventWeather[id]
    const levels=kind==='sun' ? ['','Aufklaren · 65 m','Aufklaren · 100 m'] : climateLabel[kind]
    const {strength}=eventRule(config,id)
    const chance=config.eventRules?.[id]?.chance ?? ''
    return `<div class="sky-event" data-kind="${id}" role="group" aria-labelledby="sky-title-${id}">
      <strong id="sky-title-${id}">${t(event.title)}</strong>
      <label><span>${t('Chance (%)')}</span>
        <input type="number" inputmode="numeric" name="chance-${id}" min="0" max="100" value="${chance}" placeholder="${config.link}"></label>
      ${select('strength-'+id,'Wetterstärke',option(1,levels[1],strength)+option(2,levels[2],strength))}
    </div>`
  }).join('')
  return `<details id="event-weather"><summary>${t('Wetter je Weltereignis')} · ${Object.keys(events).length}</summary>
    <form id="sky-events">
      <div class="sky-event-save"><strong>${t('Weltstandard')} · <span data-link>${config.link}</span> %</strong>
        <button type="submit" class="primary" disabled>${t('Wetterregeln speichern')}</button></div>
      <small>${t('Leer übernimmt den Weltstandard. 0 % schaltet das Ereigniswetter aus. Die Stärke gilt ab dem nächsten Start.')}</small>
      <small>${t('Wetterpausen und regionale Sperren haben Vorrang. Im Norden wird Regen zu Schnee.')}</small>
      <small data-disabled ${config.enabled?'hidden':''}>${t('Automatisches Wetter ist ausgeschaltet.')}</small>
      ${rows}
    </form></details>`
}

export function climateAdmin(c,region='wood',scope=region) {
  if (!c) return ''
  const {config}=c
  const regionOptions=(value)=>regions.map(k=>option(k,climates[k][0],value)).join('')
  const button=(cmd,label)=>'<button type="button" data-do="'+cmd+'">'+t(label)+'</button>'
  return '<div class="climate-admin"><div class="sky-grid">'+overview(c)+'</div>'+
    eventPanel(config)+
    '<form id="sky-live"><h3>'+t('Wetter direkt steuern')+'</h3>'+
    select('scope','Gebiet',option('local','Um mich herum · 55 m',scope)+regionOptions(scope)+option('world','Ganze Welt',scope))+
    '<div class="sky-pair">'+weatherKinds.map((k,i)=>select(k,labels[i],['Aus','Leicht','Stark'].map((l,n)=>option(n,l,k==='wind'?1:0)).join(''))).join('')+
    select('angle','Wind weht nach',['Süd','Südost','Ost','Nordost','Nord','Nordwest','West','Südwest'].map((l,i)=>option(i*45,l,90)).join(''))+
    number('duration','Dauer (Sekunden)',120,3600,10)+'</div><output id="sky-preview"></output>'+
    '<div class="sky-pair"><button class="primary" type="submit">'+t('Jetzt auslösen')+'</button>'+button('stopSky','Wetter stoppen')+'</div>'+
    '<small>'+t('Lokale Eingriffe haben Vorrang. Stopp pausiert das Wetter für ein Intervall.')+'</small>'+
    '<div id="sky-actions"></div>'+button('resumeSky','Alle Eingriffe beenden')+'</form>'+
    '<form id="sky-auto"><h3>'+t('Automatik für die Welt')+'</h3>'+
    '<label><input name="enabled" type="checkbox" '+(config.enabled?'checked':'')+'> '+t('Automatisches Wetter')+'</label>'+
    '<div class="sky-pair">'+number('link','Weltstandard für Weltereignisse (%)',config.link)+number('minutes','Dauer (Minuten)',config.minutes,10,1)+'</div>'+
    '<details><summary>'+t('Wahrnehmung')+'</summary><div class="sky-pair">'+
    number('windLight','Leichter Wind (± %)',config.windLight,50)+number('windStrong','Starker Wind (± %)',config.windStrong,50)+'</div>'+
    number('visibility','Sichtabzug durch Wetter (%)',config.visibility)+'<small>'+t('100 % nutzt die vollen Sichtabzüge. Bei 0 % bleibt die Sichtweite unverändert.')+'</small></details>'+
    '<h3>'+t('Regionales Klima')+'</h3>'+select('region','Gebiet',regionOptions(region))+
    '<div id="sky-settings" data-region="'+region+'">'+settings(c,region)+'</div><div class="sky-pair"><button type="submit" class="primary">'+t('Speichern')+'</button>'+
    button('resetSky','Region zurücksetzen')+'</div></form></div>'
}
export function skyUpdate(root,c) {
  root.querySelector('.sky-grid').innerHTML=overview(c)
  const panel=root.querySelector('#sky-events')
  panel.querySelector('[data-link]').textContent=c.config.link
  panel.querySelector('[data-disabled]').hidden=c.config.enabled
  for (const row of panel.querySelectorAll('.sky-event')) {
    const id=row.dataset.kind, rule=c.config.eventRules?.[id]
    const input=panel.elements['chance-'+id], select=panel.elements['strength-'+id]
    input.placeholder=c.config.link
    if (!row.hasAttribute('data-edited')) {
      const current=String(rule?.chance ?? '')
      if (input.value!==current) input.value=current
      select.value=rule?.strength ?? 1
    }
  }
  root.querySelector('#sky-actions').textContent=Object.entries(c.actions).map(([k,v])=>
    t(climates[k]?.[0] || (k==='world'?'Ganze Welt':'Um mich herum · 55 m'))+' · '+time(v)).join(' / ')
}
export function skyPreview(root,c,region) {
  const q=id=>root.querySelector('#'+id)
  const auto=q('sky-auto'), live=q('sky-live')
  if (!auto || !live) return
  if (region) {
    auto.elements.region.value=live.elements.scope.value=region
    q('sky-settings').dataset.region=region
    q('sky-settings').innerHTML=settings(c,region)
  }
  const f=auto.elements
  f.strong.max=f.active.value
  f.windLight.max=f.windStrong.value
  const weights=weatherKinds.map((_,i)=>+f['w'+i].value)
  const total=weights.reduce((a,b)=>a+b,0)
  f.w0.setCustomValidity(!total && +f.active.value?t('Mindestens ein Gewicht wählen.'):'')
  const mins=f.enabled.checked?+f.active.value*.6:0
  q('sky-estimate').textContent=t('Pro Stunde')+' · '+mins.toFixed(1)+' min · '+t('Stark')+' '+
    (f.enabled.checked?+f.strong.value*.6:0).toFixed(1)+' min'
  const w=skyCommand(live,'start')
  live.elements.snow.setCustomValidity(w.snow && w.rain?t('Regen oder Schnee wählen.'):'')
  q('sky-preview').textContent=describeWeather(w)+' · '+t('Sicht bei Tag')+' '+weatherSight(w,w.scope,c.config.visibility)+' m'
  skyUpdate(root,c)
}
export function skyCommand(form,command) {
  const v=Object.fromEntries(new FormData(form))
  const m={op:'admin',action:'climate',command,scope:v.scope||v.region}
  if (command==='events') {
    m.scope='world'
    m.rules={}
    for (const row of form.querySelectorAll('[data-edited][data-kind]')) {
      const id=row.dataset.kind, chance=v['chance-'+id]
      m.rules[id]={chance:chance===''?null:+chance,strength:+v['strength-'+id]}
    }
  }
  if(command==='resume') m.scope='world'
  if(command==='start') for(const k of [...weatherKinds,'angle','duration']) m[k]=+v[k]
  if(command==='configure') Object.assign(m,{enabled:!!v.enabled,windLight:+v.windLight,windStrong:+v.windStrong,visibility:+v.visibility,link:+v.link,minutes:+v.minutes,
    profile:{active:+v.active,strong:+v.strong,weights:weatherKinds.map((_,i)=>+v['w'+i])}})
  return m
}
