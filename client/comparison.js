import {armament, worn, usable, prepare, statText, bonusText, numberText} from './equipment.js'
import {weapons} from './skillCatalog.js'

// Preview only. Ranks, item ownership and equipped stacks stay untouched.
export function comparison(p,v,now){
  const old=worn(p,v.place)
  if(old===v) return ''
  const before={...p,equipment:{...p.equipment}}
  const mode=old?.slot || {melee:'blade',magic:'magic'}[v.place]
  if(v.damage && mode) before.weapon=mode
  const after={...before,equipment:{...before.equipment}}
  const preview=usable(p,v) && prepare(after,v,true)
  const a=armament(before,now), b=preview && armament(after,now)
  const current=old?.name || (v.damage && mode ? a.name : '—')
  const rows=['<b>'+current+' → '+v.name+'</b>']
  const delta=(key,x,y)=>x===y?'':'<span class="'+(y>x?'gain':'loss')+'">'+
    (y>x?'+':'')+numberText(y-x)+' '+key+'</span>'
  if(!preview) rows.push('Gesperrt · '+(old?statText(old):'—')+' → '+statText(v))
  if(v.damage){
    const time=(id,actual)=>numberText((actual?.delay||weapons[id].delay)/1000)+' s · '+numberText(weapons[id].range)+' m'
    rows.push((preview?'Angriffszeit':'Basiszeit')+' · '+(mode?time(mode,preview?a:null):'—')+' → '+time(v.slot,b))
    if(preview){
      const dps=k=>Math.round(k.damage*1000/k.delay)
      rows.push((mode?a.damage:'—')+' → '+b.damage+' Schaden · '+(mode?dps(a):'—')+' → '+dps(b)+' Schaden/s')
      rows.push('<small>Schätzung bei Dauertreffern ohne Abwehr und kritische Treffer.</small>')
    }
  }
  if(preview){
    const changes=[delta('Schutz',a.guard,b.guard),delta('% Mana-Erholung',a.extra.regen,b.extra.regen),
      delta('% Waffen',a.extra.attack,b.extra.attack),delta('% Zauber',a.extra.spell,b.extra.spell)]
    if(changes.some(Boolean)) rows.push(changes.filter(Boolean).join(' · '))
    else if(!v.damage) rows.push('Werte unverändert')
  }
  const sets=preview?b.extra.sets:a.extra.sets.filter(set=>set!==old?.set||set===v.set)
  for(const [from,to,loss] of [[a.extra.sets,sets,true],[sets,a.extra.sets,false]]){
    for(const set of from) if(!to.includes(set))
      rows.push('<span class="'+(loss?'loss':'gain')+'">'+(loss?'Setbonus entfällt':'Setbonus aktiv')+' · '+set.name+' '+bonusText(set.stat,set.value)+'</span>')
  }
  return '<div class="diff">'+rows.join('<br>')+'</div>'
}
