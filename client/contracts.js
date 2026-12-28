import {gear} from './gear.js'
import {catalog} from './martialEconomy.js'
import {skills} from './world.js'
import {rank} from './progression.js'

export const materials=['ore','wood','fish','herb','resin','shard','dew']
export function requests(state,draft,t){
  const {names,recipes}=catalog(state.artActions)
  const p=state.me
  const label=k=>t(names[k])+(gear[k]?' · '+['I','II','III','IV','V'][gear[k].tier]:'')
  const options=(xs,value,title)=>xs.map(k=>'<option value="'+k+'"'+(value===k?' selected':'')+'>'+title(k)+'</option>').join('')
  const choose=(key,xs,title)=>'<select data-draft="'+key+'">'+options(xs,draft[key],title)+'</select>'
  const need=k=>t(skills[recipes[k].skill])+' '+(recipes[k].level||0)
  const qty=gear[draft.item]?1:draft.qty
  const cost=gear[draft.item]?recipes[draft.item].cost:{}
  const orders=state.contracts
  const balance=Object.entries(cost).map(([k,n])=>n+' × '+t(names[k])).join(', ')
  let html='<h3>Gesuche</h3><p>Hinterlege den Gesamtlohn und bei Handwerk auch alle Zutaten. Bei Ablauf oder Rücknahme bekommst du beides zurück.</p>'+
    '<div class="options">'+choose('item',[...materials,...Object.keys(recipes).filter(k=>gear[k])],label)+
    (gear[draft.item]?'<small>'+need(draft.item)+'</small>':choose('qty',[1,5,10],n=>n+' ×'))+'</div>'+
    '<div class="options"><label>Gold <input data-draft="gold" type="number" min="1" max="999" value="'+draft.gold+'"></label>'+
    choose('hours',[1,6,24],n=>n+' h')+'</div>'+
    '<p>'+qty+' × '+label(draft.item)+(balance?'<br>'+balance:'')+'</p>'+
    '<button data-contract="post"'+(orders.filter(o=>o.owner===p.id).length>=3?' disabled':'')+'>Gesuch aufgeben</button>'
  if(!orders.length) html+='<p>Noch keine Gesuche.</p>'
  for(const o of orders){
    const mine=o.owner===p.id, r=gear[o.item]&&recipes[o.item]
    const ready=r?rank(p,r.skill)>=(r.level||0):p.bag[o.item]>=o.qty
    html+='<article class="chapter"><strong>'+o.qty+' × '+label(o.item)+' · '+o.deposit.gold+' Gold</strong>'+
      '<p>'+o.name+' · '+Math.max(1,Math.ceil((o.until-state.now)/60000))+' min'+(r?' · '+need(o.item):'')+'</p>'+
      '<button data-contract="'+(mine?'cancel':'fill')+'" data-id="'+o.id+'"'+(mine||ready?'':' disabled')+'>'+
      (mine?'Zurücknehmen':r?'Anfertigen und liefern':'Ware liefern')+'</button></article>'
  }
  return html
}
