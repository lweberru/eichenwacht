import { names } from './world.js'
import { gear } from './gear.js'
import { runeNames } from './runeLore.js'

const hints={
  held:'Prüfe bei einer Fessel zuerst, ob Willenskraft bereit ist.',
  expired:'Dein Schutz endete im Kampf. Erneuere ihn vor dem nächsten schweren Treffer.',
  magic:'Überwiegend Magieschaden. Prüfe deine Magieresistenz.',
  retreat:'Achte auf deine Rückzugsroute, während du dich heilst.',
  heal:'Halte einen Heiltrank bereit und ziehe dich frühzeitig zurück.',
}
const labels={taken:'Erlitten',dealt:'Verursacht',healed:'Heilung erhalten',defended:'Abgewehrt',
  expired:'Schutz endete',held:'Bewegung gehemmt',magic:'davon Magie'}
const escape=text=>String(text).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
export function lastSeconds(review){
  if(!review) return ''
  const rows=review.rows.map(row=>{
    const values=Object.entries(labels).filter(([k])=>row[k]>0).map(([k,label])=>
      label+(['expired','held'].includes(k)?'':' '+Math.round(row[k])))
    return '<p>'+(row.seconds?'−':'')+row.seconds+' s · '+values.join(' · ')+'</p>'
  })
  return '<details class="last-seconds"><summary>Letzte 12 Sekunden</summary><p>'+hints[review.hint]+'</p>'+rows.join('')+'</details>'
}
export function battlePanel(data){
  const head='<button data-go="team">Team</button> <button data-report="read">Aktualisieren</button>'
  if(!data) return head+' …'
  const help='<p>Letzter Sieg über einen Weltboss oder einen Gegner im Verlies. Bis zu 30 Minuten in dieser Sitzung. Teilen gilt nur für diesen Sieg und zeigt dem beteiligten Team auch deine Beute.</p>'
  if(!data.rows) return head+help+'<p>Noch kein Kampfbericht.</p>'
  const share=data.grouped?'<button data-report="'+(data.shared?'hide':'share')+'">'+
    (data.shared?'Freigabe beenden':'Mit dem Team teilen')+'</button>':''
  const rows=data.rows.map(row=>{
    const loot=Object.entries(row.items).map(([k,n])=>n+' × '+escape(k==='runeDust'?'Runenstaub':gear[k]?.name||runeNames[k]||names[k]||k)).join(' · ')
    return '<section><strong translate="no">'+escape(row.name)+'</strong><p>Verursacht '+row.dealt+
      ' · Erlitten '+row.taken+' · Abgewehrt '+row.defended+'<br>Wirksame Teamheilung '+row.healed+
      ' · Unterbrochen '+row.interrupted+'</p><div>Beute · '+(loot||'—')+'</div></section>'
  })
  return head+help+'<h3>'+escape(data.from)+'</h3>'+share+'<div class="kit-book">'+rows.join('')+'</div>'
}
