import { collectTrackedQuests } from './questTracker.js'
import { skills } from './world.js'
import { language } from './i18n.js'
import { events } from './events.js'

const esc = value => String(value ?? '').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')

export function returnPanel(state,book){
  if (!book) return '<p>…</p>'
  const old=book.previous, active=collectTrackedQuests(state,3).items
  let html=''
  if (old) {
    html+='<h3>Letzter Besuch</h3><small>'+new Date(old.at).toLocaleString(language())+'</small>'
    for(const [key,gain] of old.ranks)
      html+='<p>'+esc(skills[key])+' +'+gain.toLocaleString(language(),{maximumFractionDigits:2})+'</p>'
    for(const [key,label] of [['towns','Neue Orte'],['chapter','Kapitel'],['marks','Fortschritte im Abenteuerbuch']])
      if(old[key]>0) html+='<p><span>'+label+'</span> · '+old[key]+'</p>'
  }
  if(book.letters) html+='<p><span>Briefe von Bekannten</span> · '+book.letters+'</p>'
  if(active.length) html+='<h3>Offene Ziele</h3>'+active.map(q=>
    '<p translate="no"><b>'+esc(q.title)+'</b><br>'+esc(q.detail)+'<br>'+esc(q.nav)+'</p>').join('')
  if (old?.changedEvent || old?.changedBoss) html+='<p>Die Lage in der Welt hat sich seit deinem letzten Besuch verändert.</p>'
  if (state.worldEvent) html+='<p><b>Weltereignis</b> · '+esc(events[state.worldEvent.kind]?.title)+'</p>'
  if (state.boss) html+='<p><b>Weltboss</b> · '+esc(state.boss.title)+'</p>'
  return (html || '<p>Noch kein Rückblick vorhanden.</p>')+'<button data-go="quests">Auftragsbuch</button>'
}
