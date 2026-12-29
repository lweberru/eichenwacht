import { t, addPhrases } from './i18n.js'
import { spells } from './world.js'
import { arts } from './martial.js'
import { art } from './itemArt.js'
import { pages } from './bindings.js'
import { schools, learnedIn } from './martialRack.js'
import { activeKeys, keyMap, defaultAction, swapKeys, useRecommended, previousMap, undoRecommended } from './abilityKeys.js'
import { coreKeys, fieldKeys, onRoad, adventuring, setAdventure } from './keyProfiles.js'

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
  ['Zwei Fähigkeiten anklicken oder aufeinander ziehen. Einzelne Tasten änderst du im Buch.',
   'Click two abilities or drag one onto another. Edit individual keys in the book.',
   'Clique sur deux capacités ou fais-les glisser pour les échanger. Modifie les touches dans le livre.',
   'Pulsa dos habilidades o arrastra una sobre otra. Cambia las teclas individuales en el libro.'],
  ['Tab wechselt im Spiel das Profil. Die goldenen Tasten bleiben gleich.',
   'Tab switches profiles in play. Gold keys stay the same.',
   'Tab change de profil en jeu. Les touches dorées restent identiques.',
   'Tab cambia de perfil durante el juego. Las teclas doradas se mantienen.'],
  ['Im Kampfprofil kannst du Tasten tauschen.','Swap keys in the combat profile.',
   'Échange les touches dans le profil de combat.','Intercambia teclas en el perfil de combate.'],
  ['Tauschen mit …','Swap with …','Échanger avec …','Intercambiar con …'],
]
for (const [i,lang] of ['en','fr','es'].entries())
  addPhrases(Object.fromEntries(words.map(row=>[row[0],row[i+1]])),lang)

const actions = { ...pages, E:'Interagieren', V:'Reittier', X:'Push-to-Talk', T:'Diebstahl', L:'Fackel' }
const entries = {...spells,...arts}
const rows = ['QWERTZUIOPÜ+', 'ASDFGHJKLÖÄ', '<YXCVBNMß']
export function openKeyDesk(p, refresh) {
  const box = document.createElement('dialog')
  box.id = 'key-desk'
  box.setAttribute('translate','no')
  box.setAttribute('aria-label', t('Tastenbelegung'))
  let school = activeKeys(p) || 'magic', selected, dragging, confirm
  function render(focus, message) {
    const road = adventuring(p)
    const keys = new Map(Object.entries(keyMap(p,school)).filter(([,key])=>key).map(([id,k])=>[k,id]))
    const known = learnedIn(p,school) || []
    const tile = k => {
      const field = road && !onRoad(k)
      const id = !field && keys.get(k)
      const entry = entries[id]
      const name = entry?.name || (field && fieldKeys[k]?.[1]) || (k==='B' ? schools[school] : actions[k] || actions[defaultAction(k)]) || ''
      const locked = entry && !known.includes(id)
      const hint = t(name) + (locked ? ' · ' + t('Noch zu lernen') : '')
      const editable = entry && !road
      return '<button data-pad="'+k+'" title="'+hint+'" class="'+
        (coreKeys.includes(k)?'common ':'')+(locked?'future ':'')+(!entry && !field?'fixed':'')+
        '" aria-pressed="'+(selected===k)+'" '+(editable?'draggable="true"':'disabled')+'><kbd>'+k+'</kbd>'+
        (entry ? art(id) : '')+'<span>'+t(name)+'</span></button>'
    }
    const option = (cmd,name,on) => '<button data-choose="'+cmd+'" aria-pressed="'+on+'">'+t(name)+'</button>'
    const reset = previousMap(p,school) ? '<button data-choose="undo">'+t('Vorherige Belegung')+'</button>' : ''
    box.innerHTML = '<header><strong>'+t('Tastenbelegung')+'</strong><button data-choose="close" aria-label="'+t('Schließen')+'">×</button></header>'+
      '<nav>'+option('combat','Kampf',!road)+option('road','Abenteuer',road)+'<i></i>'+
      Object.keys(schools).map(s=>option(s,schools[s],s===school)).join('')+'</nav><p>'+
      t('Tab wechselt im Spiel das Profil. Die goldenen Tasten bleiben gleich.')+'</p>'+
      '<section>'+rows.map(row=>'<div>'+[...row].map(tile).join('')+'</div>').join('')+'</section>'+
      '<p class="key-guide"><b>◆ '+t('Beide Profile')+'</b> · ◇ '+t('Noch zu lernen')+'</p>'+
      '<p role="status">'+(message || (selected ? t(entries[keys.get(selected)].name)+' · '+t('Tauschen mit …') :
        t(road?'Im Kampfprofil kannst du Tasten tauschen.':'Zwei Fähigkeiten anklicken oder aufeinander ziehen. Einzelne Tasten änderst du im Buch.')))+'</p>'+
      (road?'':'<footer>'+(confirm ? t('Für dieses Buch ersetzen?') +
        '<button data-choose="cancel">'+t('Abbrechen')+'</button><button data-choose="yes">'+t('Bestätigen')+'</button>' :
        reset+'<button data-choose="reset">'+t('Empfehlung übernehmen')+'</button>')+'</footer>')
    if (focus) box.querySelector(focus)?.focus({preventScroll:true})
  }
  function swap(a,b) {
    selected = null
    const ok = a===b || swapKeys(p,school,a,b)
    render('[data-pad="'+b+'"]',ok ? '' : t('Taste konnte nicht dauerhaft gespeichert werden.'))
  }
  const pad = e => e.target.closest('[data-pad]:enabled')?.dataset.pad
  box.ondragstart = e => {
    dragging = pad(e)
    if (!dragging || confirm) return e.preventDefault()
    e.dataTransfer.setData('text/plain',dragging)
  }
  box.ondragover = e => { if (dragging && pad(e)) e.preventDefault() }
  box.ondrop = e => {
    e.preventDefault()
    if (dragging && pad(e)) swap(dragging,pad(e))
    dragging = null
  }
  box.ondragend = () => { dragging = null }
  box.onclick = e => {
    const cmd = e.target.closest('button')?.dataset.choose
    if (cmd === 'close') return box.close()
    if (cmd) {
      selected = null
      let ok = true
      if (cmd === 'road' || cmd === 'combat') setAdventure(p,cmd==='road')
      if (Object.hasOwn(schools,cmd)) school=cmd
      if (cmd === 'yes' && confirm) ok = (confirm==='undo'?undoRecommended:useRecommended)(p,school)
      confirm = ['reset','undo'].includes(cmd) ? cmd : null
      return render('[data-choose="'+(confirm?'cancel':cmd)+'"]',ok?'':t('Taste konnte nicht dauerhaft gespeichert werden.'))
    }
    const k = pad(e)
    if (!k || confirm) return
    if (selected) return swap(selected,k)
    selected = k
    render('[data-pad="'+k+'"]')
  }
  box.onkeydown = e => {
    e.stopPropagation()
    if (e.key === 'Escape') { e.preventDefault(); box.close() }
  }
  box.onclose = () => { box.remove(); refresh() }
  document.body.append(box)
  render()
  box.showModal()
}
