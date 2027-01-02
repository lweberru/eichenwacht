import { t, addPhrases } from './i18n.js'
import { art } from './itemArt.js'
import { commandInfo, entries, binding, assign } from './bindings.js'
import { schools, schoolIds, schoolOf, learnedIn, favoriteLimit, artLayout, editFavorites, chapterOf } from './martialRack.js'
import { activeKeys, allowed, deskBinding, commandKey, setDeskKey, useRecommended, previousMap, undoRecommended } from './abilityKeys.js'
import { adventuring, setAdventure } from './keyProfiles.js'
import { slotKey } from './keyboard.js'

const words = [
  ['Tastenbelegung','Key bindings','Touches','Teclas'],
  ['Tastenprofil wechseln','Switch key profile','Changer de profil','Cambiar perfil'],
  ['Abenteuer','Adventure','Aventure','Aventura'],
  ['Hier nicht verfügbar.','Unavailable here.','Indisponible ici.','Aquí no está disponible.'],
  ['Beide Profile','Both profiles','Les deux profils','Ambos perfiles'],
  ['Noch zu lernen','Not learned yet','À apprendre','Por aprender'],
  ['Empfehlung übernehmen','Use recommended keys','Appliquer les conseils','Usar teclas recomendadas'],
  ['Vorherige Belegung','Previous layout','Touches précédentes','Teclas anteriores'],
  ['Für dieses Buch ersetzen?','Replace bindings for this book?','Remplacer les touches de ce livre ?','¿Reemplazar las teclas de este libro?'],
  ['Taste leeren','Clear key','Libérer la touche','Liberar tecla'],
  ['Weitere Tasten','More keys','Autres touches','Más teclas'],
  ['Aktion suchen','Find an action','Chercher une action','Buscar acción'],
  ['Aktion und Ziel antippen oder ziehen. Zwei Tasten tauschen ihre Belegung.','Tap an action and destination or drag. Two keys swap assignments.','Touche une action puis une cible ou fais glisser. Deux touches permutent.','Toca una acción y su destino o arrastra. Dos teclas intercambian sus acciones.'],
  ['Nur gelernte Fähigkeiten dieses Buchs.','Learned abilities from this book only.','Uniquement les capacités apprises de ce livre.','Solo habilidades aprendidas de este libro.'],
  ['Untere Leiste','Quick bar','Barre rapide','Barra rápida'],
  ['Fest belegt','Reserved','Réservée','Reservada'],
  ['Keine Treffer','No matches','Aucun résultat','Sin resultados'],
  ['Favorit entfernen','Remove favorite','Retirer le favori','Quitar favorito'],
  ['Buch','Book','Livre','Libro'],
  ['Bewegung','Movement','Déplacement','Movimiento'],
  ['Freie Taste','Free key','Touche libre','Tecla libre'],
  ['Ziel wählen','Choose destination','Choisir la cible','Elegir destino'],
  ['Waffe wechseln','Switch weapon','Changer d’arme','Cambiar arma'],
  ['Beide Profile zurücksetzen?','Reset both profiles?','Réinitialiser les deux profils ?','¿Restablecer ambos perfiles?'],
]
for (const [i,lang] of ['en','fr','es'].entries())
  addPhrases(Object.fromEntries(words.map(row=>[row[0],row[i+1]])),lang)


const rows = ['QWERTZUIOPÜ+', 'ASDFGHJKLÖÄ', '<YXCVBNMß']
const groups = {
  Fenster:['home','#f5c379'], Buch:['skills','#bcafff'], Aktionen:['actions','#65dbc5'],
  Kampf:['bad','#ff937e'], Gepäck:['bag','#a6dc87'], Ausrüstung:['armory','#84c9ff'],
  Handwerk:['craft','#efa775'], Material:['flower','#dbacc9'],
}
const arrows = { W:'↑',A:'←',S:'↓',D:'→' }
const esc = s => String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';')
const option = (cmd,name,on=false,disabled=false) => '<button data-choose="'+cmd+'" aria-pressed="'+on+'" '+(disabled?'disabled':'')+'>'+t(name)+'</button>'
const defaultTip = 'Aktion und Ziel antippen oder ziehen. Zwei Tasten tauschen ihre Belegung.'

export function openKeyDesk(p, refresh, send, icon) {
  const box = document.createElement('dialog')
  box.id = 'key-desk'
  box.setAttribute('translate','no')
  box.setAttribute('aria-label', t('Tastenbelegung'))
  let school = activeKeys(p) || 'magic', category = 'Fenster', query = '', shifted = false
  let selected, dragging, confirm, signature, fighting, touch
  const get = selector => box.querySelector(selector)
  const favorites = () => Object.values(artLayout(p,school)).flat()
  const snapshot = () => JSON.stringify([p.quick,p.artRacks,p.spellRack,p.spellGroups,p.book,p.arts,p.weapon])
  const isLocked = id => schoolOf(id) && !learnedIn(p,school)?.includes(id)
  function tile(kind,pos,id,label) {
    const v = commandInfo(id)
    const group = schoolOf(id) ? 'Buch' : v?.group
    const bookStyle = schoolOf(id) && {combat:groups.Kampf,support:['safe','#85e3ad'],utility:['magic','#86cfff']}[chapterOf(id)]
    const [glyph,color] = bookStyle || groups[group] || ['actions','#98a9af']
    const fixed = kind==='key' && !allowed(pos)
    const name = fixed ? (arrows[pos] ? t('Bewegung') : pos.endsWith('X') ? 'Push-to-Talk' : t('Fest belegt'))
      : v ? t(v.title) : kind==='key' ? t('Freie Taste') : ''
    const hint = (label ? label+' · ' : '') + name + (isLocked(id) ? ' · '+t('Noch zu lernen') : '')
    const symbol = arrows[pos] || (v?.image ? art(v.image) : v ? icon(v.page==='chronicle'?'quests':v.page || glyph) : fixed ? '◆' : '+')
    return '<button data-place="'+kind+'" data-pos="'+esc(pos)+'" data-cmd="'+esc(id || '')+
      '" aria-pressed="'+(selected?.kind===kind && selected.pos===pos)+'" title="'+esc(hint)+'" aria-label="'+esc(hint || t('Favoriten'))+
      '" style="--ink:'+color+'" '+(fixed?'disabled':id?'draggable="true"':'')+'>'+
      (label ? '<kbd>'+esc(label)+'</kbd>' : '')+'<i>'+symbol+'</i>'+
      (group ? '<b>'+icon(glyph)+'</b>' : '') +
      (kind==='key'||kind==='list' ? '<span>'+(isLocked(id)?'◇ ':'')+esc(name)+'</span>' : '')+'</button>'
  }
  function list() {
    const matches = []
    const search = query.trim().toLowerCase()
    for (const group of search ? Object.keys(groups) : [category]) {
      const ids = group==='Buch' ? schoolIds[school] : entries(group).map(v=>v.key)
        .filter(k=>!['skill.firemaking','skill.hide','skill.music','skill.track','skill.map','skill.meditation'].includes(k))
      if (group==='Ausrüstung') for (const k of Object.keys(p.bag || {}))
        if (k.includes('~') && commandInfo(k)) ids.push(k)
      for (const id of ids) {
        const name = t(commandInfo(id).title)
        if (!search || name.toLowerCase().includes(search)) matches.push(tile('list',id,id,commandKey(p,id,school)))
      }
    }
    get('.kd-list').innerHTML = matches.join('') || '<p>'+t('Keine Treffer')+'</p>'
  }
  function render(message='') {
    const road = adventuring(p), savedScroll = get('.kd-list')?.scrollTop || 0
    const fav = favorites()
    const keyboard = rows.map(row=>'<div>'+[...row].map(k=>{
      const key = shifted && !arrows[k] ? '⇧'+k : k
      return tile('key',key,deskBinding(p,school,key),key)
    }).join('')+'</div>').join('')
    const titles = Object.keys(groups).map(g=>'<button data-group="'+g+'" aria-pressed="'+(!query && category===g)+
      '" style="--ink:'+groups[g][1]+'">'+icon(groups[g][0])+t(g)+'</button>').join('')
    const active = selected?.id && commandInfo(selected.id)
    const tip = message || (selected ? (selected.kind==='key'?selected.pos+' · ':'')+
      (active ? t(active.title)+' · ' : '')+t('Ziel wählen') : t(defaultTip))
    box.innerHTML = '<header><strong>'+t('Tastenbelegung')+'</strong><button data-choose="close" aria-label="'+t('Schließen')+'">×</button></header>'+
      '<nav>'+option('combat','Kampf',!road)+option('road','Abenteuer',road)+'<i>Tab</i>'+
      Object.keys(schools).map(s=>option(s,schools[s],s===school)).join('')+'</nav>'+
      '<div class="kd-grid"><section><div class="kd-board">'+keyboard+'</div>'+
      '<nav>'+option('shift','⇧ Shift',shifted)+option('remove',selected?.kind==='fav'?'Favorit entfernen':'Taste leeren',false,
        !selected?.id || !['key','fav'].includes(selected.kind))+
      (selected?option('cancel','Abbrechen'):'')+'</nav><p role="status">'+esc(tip)+'</p>'+
      '<strong>'+t('Favoriten')+' · '+fav.length+'/'+favoriteLimit+'</strong><div class="kd-fav">'+
      Array.from({length:favoriteLimit},(_,i)=>tile('fav',String(i),fav[i])).join('')+'</div>'+
      '<strong>'+t('Untere Leiste')+'</strong><div class="kd-bar">'+
      Array.from({length:8},(_,i)=>tile('slot',String(i+1),binding(p,i+1),slotKey(i+1))).join('')+'</div></section>'+
      '<aside><input type="search" aria-label="'+t('Aktion suchen')+'" placeholder="'+t('Aktion suchen')+' …"><div class="kd-groups">'+titles+'</div>'+
      '<div class="kd-list"></div></aside></div><footer>'+
      (confirm ? t('Beide Profile zurücksetzen?')+option('cancel','Abbrechen')+option('yes','Bestätigen') :
        (previousMap(p,school)?option('undo','Vorherige Belegung'):'')+option('reset','Empfehlung übernehmen'))+'</footer>'
    get('input').value = query
    list()
    get('.kd-list').scrollTop = savedScroll
    signature = snapshot()
    if (box.open) {
      const current = selected && [...box.querySelectorAll('[data-place]')].find(el=>
        el.dataset.place===selected.kind && el.dataset.pos===selected.pos)
      const focus = current || get('[data-choose=close]')
      focus.focus({preventScroll:true})
    }
  }
  function finish(ok,issue='Taste konnte nicht dauerhaft gespeichert werden.') {
    selected = null
    render(ok?'':t(issue))
  }
  function favorite(action,id,to) {
    const msg = {op:'favorites',group:school,action,art:id,to}
    const ok = !fighting && editFavorites({...p,artRacks:{...p.artRacks}},msg) === true
    if (ok) send(msg)
    finish(ok,fighting?'Im Kampf nicht möglich.':'Nur gelernte Fähigkeiten dieses Buchs.')
  }
  function place(src,dest) {
    if (dest.kind==='key') return finish(setDeskKey(p,school,dest.pos,src.id,src.kind==='key'?src.pos:undefined))
    if (dest.kind==='list' && src.kind==='key') return finish(setDeskKey(p,school,src.pos,dest.id))
    if (!src.id) return finish(false,'Hier nicht verfügbar.')
    if (dest.kind==='slot') {
      const slot = Number(dest.pos)
      const ok = assign({...p,quick:{...p.quick}},slot,src.id)
      if (ok) send({op:'bind',slot,item:src.id})
      return finish(ok,isLocked(src.id)?'Noch zu lernen':'Waffe wechseln')
    }
    if (dest.kind==='fav') return favorite('add',src.id,dest.id || undefined)
  }
  function clear() {
    if (selected?.kind==='key') finish(setDeskKey(p,school,selected.pos,''))
    else if (selected?.kind==='fav' && selected.id) favorite('remove',selected.id)
  }
  function target(el) {
    const d = el?.closest('[data-place]:enabled')?.dataset
    return d && {kind:d.place,pos:d.pos,id:d.cmd}
  }
  box.oninput = e => {
    query = e.target.value
    for (const b of box.querySelectorAll('[data-group]')) b.setAttribute('aria-pressed',!query && b.dataset.group===category)
    list()
    get('.kd-list').scrollTop = 0
  }
  box.onclick = e => {
    const b = e.target.closest('button')
    if (!b || b.disabled) return
    const {choose:cmd,group} = b.dataset
    if (cmd==='close') return box.close()
    if (confirm && !['cancel','yes'].includes(cmd)) return
    if (group) {
      category = group
      query = ''
      render()
      get('.kd-list').scrollTop = 0
      return
    }
    if (cmd==='remove') return clear()
    if (cmd) {
      if (cmd==='road'||cmd==='combat') setAdventure(p,cmd==='road')
      if (Object.hasOwn(schools,cmd)) school=cmd
      if (cmd==='shift') shifted=!shifted
      const ok = cmd!=='yes' || (confirm==='undo'?undoRecommended:useRecommended)(p,school)
      confirm = ['reset','undo'].includes(cmd) ? cmd : null
      if (cmd==='shift') return render()
      return finish(ok)
    }
    const hit = target(b)
    if (!hit) return
    if (selected?.kind===hit.kind && selected.pos===hit.pos) selected=null
    else if (selected && (hit.kind!=='list' || selected.kind==='key')) return place(selected,hit)
    else selected=hit
    render()
  }
  function hover(el) {
    get('.kd-over')?.classList.remove('kd-over')
    el?.closest('[data-place]:enabled:not([data-place=list])')?.classList.add('kd-over')
  }
  function drop(el) {
    const dest = target(el), src = dragging
    dragging = touch = null
    hover()
    if (src && dest && dest.kind!=='list') place(src,dest)
  }
  box.ondragstart = e => {
    const hit = target(e.target)
    if (confirm || !hit?.id) return e.preventDefault()
    dragging = hit
    e.dataTransfer.setData('text/plain',hit.id)
  }
  box.ondragover = e => { if (dragging) { e.preventDefault(); hover(e.target) } }
  box.ondrop = e => { e.preventDefault(); drop(e.target) }
  box.ondragend = () => drop()
  box.onpointerdown = e => {
    const hit = target(e.target)
    if (e.pointerType==='touch' && !confirm && hit?.id) touch={hit,x:e.clientX,y:e.clientY,id:e.pointerId}
  }
  box.onpointermove = e => {
    if (touch?.id!==e.pointerId || Math.hypot(e.clientX-touch.x,e.clientY-touch.y)<9) return
    dragging=touch.hit
    hover(document.elementFromPoint(e.clientX,e.clientY))
  }
  box.onpointerup = e => {
    if (touch && dragging) { e.preventDefault(); drop(document.elementFromPoint(e.clientX,e.clientY)) }
    touch=null
  }
  box.onpointercancel = () => { touch=null }
  box.onkeydown = e => {
    e.stopPropagation()
    if (e.key==='Escape') { e.preventDefault(); box.close() }
    if (!confirm && ['Backspace','Delete'].includes(e.key) && !e.target.matches('input')) { e.preventDefault(); clear() }
  }
  box.onclose = () => { box.remove(); refresh() }
  document.body.append(box)
  render()
  box.showModal()
  return { update(s) {
    p=s.me
    fighting=s.combat
    if (!dragging && signature!==snapshot()) render()
  } }
}
