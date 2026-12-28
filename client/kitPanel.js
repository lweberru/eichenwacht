import { kitIssues } from './kits.js'
import { gear } from './gear.js'
import { weapons } from './skillCatalog.js'

export function kitPanel(p,book,state){
  const back='<button data-go="armory">Charakter &amp; Ausrüstung</button>'
  if(state.duel||state.testing) return back+'<p>Vorlagen im Testprofil oder Duell gesperrt.</p>'
  if(!book) return back+' …'
  const locked=state.combat>0
  const notice=locked?'Im Kampf gesperrt':book.error||book.notice||''
  const cards=[0,1,2].map(slot=>{
    const kit=book.kits[slot]
    const issues=kit?kitIssues(p,kit):[]
    const gearList=kit?Object.values(kit.equipment).map(id=>gear[id]?.name).filter(Boolean).join(' · '):''
    const disabled=locked?' disabled':''
    return '<section><label>'+ (slot+1)+' <input data-kit-name="'+slot+'" maxlength="24" autocomplete="off" placeholder="Name" value="'+(kit?.name||'')+'"></label>'+
      (kit?'<p><b>'+weapons[kit.weapon].name+'</b> · '+(gearList||'—')+'</p>':'')+
      issues.map(issue=>'<div class="loss">'+issue+'</div>').join('')+
      '<div><button data-preset="save" data-preset-slot="'+slot+'"'+disabled+'>'+(kit?'Überschreiben':'Speichern')+'</button> '+
      (kit?'<button data-preset="apply" data-preset-slot="'+slot+'"'+(issues.length?' disabled':disabled)+'>Anlegen</button>':'')+'</div></section>'
  })
  return back+'<div class="kit-book"><p>Speichert die aktuelle Ausrüstung, Favoriten und Schnellplätze. Tastenkürzel gelten auf diesem Gerät.</p>'+
    '<strong role="status">'+notice+'</strong>'+cards.join('')+'</div>'
}
