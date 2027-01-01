import { profileLink } from './heroLinks.js'
import { names } from './world.js'
const escape=value=>String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const groups={pending:'Kontaktanfragen',friends:'Meine Kontakte',sent:'Gesendet',near:'In der Nähe',whisper:'Letzte private Nachricht',blocked:'Blockiert'}
function button(row,action,label){
  return '<button data-contact="'+action+'" data-person="'+escape(row.id)+'"'+
    (action==='gift'?' data-gift="'+row.gift+'"':'')+'>'+label+'</button>'
}
function person(row){
  const list=row.list
  const actions=[]
  if(list==='blocked') actions.push(button(row,'unblock','Freigeben'))
  else{
    if(list==='pending') actions.push(button(row,'accept','Annehmen'))
    if(list==='near') actions.push(button(row,'request','Kontakt anfragen'))
    if(row.invite) actions.push(button(row,'invite','Ins Team einladen'))
    if(list!=='near' && list!=='whisper') actions.push(button(row,'remove',list==='pending'?'Ablehnen':list==='sent'?'Zurückziehen':'Entfernen'))
    actions.push(button(row,'block','Blockieren'))
  }
  return '<section><b translate="no">'+profileLink(row.id,row.name)+'</b><div>'+actions.join(' ')+'</div></section>'
}
function acquaintance(row){
  const out=[]
  if(row.invite) out.push(button(row,'invite','Ins Team einladen'))
  if(row.letter) out.push(button(row,'cancelLetter','Brief abbestellen'))
  else if(row.canWrite) out.push(button(row,'letter','Um Brief bitten'))
  if(row.gift) out.push(button(row,'gift','Geschenk annehmen · '+names[row.gift]))
  return '<section><b translate="no">'+profileLink(row.id,row.name)+'</b> · <strong>'+row.status+'</strong>'+
    '<p>'+row.last+'<br>Vertrauen '+row.trust+' · Dankbarkeit '+row.thanks+' · Rivalität '+row.rivalry+'</p>'+
    '<div>'+out.join(' ')+'</div></section>'
}
export function contactPanel(data){
  const head='<button data-go="team">Team</button> <button data-contact="read">Aktualisieren</button>'
  if(!data) return head+' …'
  const groupsHtml=Object.entries(groups).map(([list,title])=>{
    const rows=data.people.filter(v=>v.list===list)
    return rows.length?'<h3>'+title+'</h3>'+rows.map(person).join(''):''
  }).join('')
  return head+'<div class="kit-book">'+(data.notice?'<strong role="status">'+data.notice+'</strong>':'')+
    '<p>Kontakte brauchen beidseitige Zustimmung. Blockieren beendet den Kontakt und sperrt private Nachrichten und direkte Einladungen.</p>'+
    (groupsHtml||'<p>Keine Kontakte in der Nähe.</p>')+
    '<h3>Begegnungen mit KI-Figuren</h3>'+
    (data.bonds.map(acquaintance).join('')||'<p>Gemeinsame Siege, Heilung und Zweikämpfe hinterlassen Spuren.</p>')+'</div>'
}
