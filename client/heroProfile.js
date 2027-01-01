import { t } from './i18n.js'
import { names, spells } from './world.js'
import { options } from './appearance.js'
import { weapons, catalog } from './skillCatalog.js'
import { gear, places, qualities } from './gear.js'
import { profilePaths, escProfile as esc } from './heroLinks.js'
import { profileModel } from './wardrobe.js'
import { art } from './itemArt.js'

const tiers = ['Basisprofil','Mit Spezialisierung','Mit Ausrüstung']
const groups = { everyone:'Alle Spieler', team:'Mein Team', guild:'Meine Gilde' }
function select(label, scope, value, id = '', floor = 0) {
  const values = scope === 'person' ? [null,0,1,2] : [0,1,2].filter(v => v >= floor)
  return '<label><span>'+esc(label)+'</span><select data-scope="'+scope+'" data-person="'+esc(id)+'">'+
    values.map(n => '<option value="'+(n ?? '')+'"'+(n===value?' selected':'')+'>'+
      t(n === null ? 'Gruppenregeln verwenden' : floor && n === floor ? 'Wie für alle' : tiers[n])+'</option>').join('')+
    '</select></label>'
}
function sharing(p, preview) {
  const s = p.settings
  if (!s) return '<section class="hero-share">'+select(t('Mein Profil für')+' '+p.name,'person',p.grant,p.id)+
    '<small>'+t('Nur für diese Figur. Ersetzt deine Gruppenregeln.')+'</small></section>'
  return '<section class="hero-share"><strong>'+t('Wer sieht mein Profil?')+'</strong><p>'+
    t('Basis zeigt Figur, Volk, Waffe und Karma. Die nächste Stufe zeigt auch die verteilten Punkte. Ausrüstung ergänzt die getragenen Stücke.')+'</p>'+
    Object.entries(groups).map(([key,title])=>{
      const floor = key === 'everyone' ? 0 : s.everyone
      return select(t(title),key,Math.max(floor,s[key]),'',floor)
    }).join('')+
    '<small>'+t('Die höchste Gruppenfreigabe gilt. Eine persönliche Ausnahme im Profil der anderen Figur hat Vorrang. Nur Admins sehen fremde Rucksäcke.')+'</small>'+
    (s.people.length ? '<details><summary>'+t('Persönliche Ausnahmen')+' · '+s.people.length+'</summary>'+
      s.people.map(row=>select(row.name,'person',row.level,row.id)).join('')+'</details>' : '')+
    select(t('Vorschau'),'preview',preview)+'</section>'
}
function equipment(ids) {
  return '<section class="hero-items"><strong>'+t('Getragene Ausrüstung')+'</strong>'+
    (ids.map(id=>{
      const v = gear[id], quality = qualities[v.tier]
      return '<div>'+art(id)+'<span><small>'+t(places[v.place])+' · '+t(quality.name)+
        '</small><b style="color:'+quality.color+'">'+esc(t(names[id] || v.name))+'</b></span></div>'
    }).join('') || '<p>'+t('Keine Ausrüstung angelegt')+'</p>')+'</section>'
}
function internals(data) {
  const list = (title, items) => '<details><summary>'+t(title)+' · '+items.length+'</summary>'+
    items.map(line=>'<div>'+esc(line)+'</div>').join('')+'</details>'
  return '<section class="hero-private"><strong>'+t('Nur für Admins')+'</strong>'+
    list('Rucksack',Object.entries(data.bag).filter(([,n])=>n>0).map(([id,n])=>n+' × '+t(names[id] || id)))+
    list('Fertigkeiten',Object.entries(data.skills).map(([id,n])=>t(catalog[id][0])+' · '+n))+
    list('Zauber',data.book.map(id=>t(spells[id]?.name || id)))+'</section>'
}

export function profileViewer(send, self, release) {
  const dialog = document.createElement('dialog')
  dialog.id = 'hero-profile'
  dialog.translate = false
  dialog.setAttribute('aria-label',t('Charakterprofil'))
  document.body.append(dialog)
  let revision = 0, target, card, preview, timer, expiry, angle = 0, saved = false
  const stop = () => { clearTimeout(timer); clearTimeout(expiry) }
  function close() {
    stop()
    revision++
    target = card = preview = undefined
    dialog.close()
    dialog.replaceChildren()
  }
  function request(change) {
    stop()
    saved = !!change
    send({ op:'heroProfile', id:target, serial:++revision, change })
    expiry = setTimeout(close, 10000)
  }
  function paint() {
    const access = card.settings ? preview : card.access
    profileModel(dialog.querySelector('.hero-model'), card, access === 2 ? card.model || {} : {}, angle)
  }
  function display() {
    const p = card, access = p.settings ? preview : p.access
    const scroll = dialog.scrollTop
    dialog.innerHTML = '<header><strong>'+t(p.settings?'Profil & Freigaben':'Charakterprofil')+'</strong><output role="status">'+
      (saved?t('Gespeichert'):'')+'</output><button type="button" data-dismiss aria-label="'+t('Schließen')+'">×</button></header>'+
      '<div class="hero-body"><section class="hero-figure"><small>'+t(tiers[access])+'</small><h2>'+esc(p.name)+(p.automated?' · '+t('KI'):'')+
      '</h2><div class="hero-model"></div><div class="hero-turn"><button data-spin="-1" aria-label="'+t('Nach links drehen')+
      '">↶</button><span>'+t(options.race[p.look.race])+' · '+t(weapons[p.weapon]?.name || 'Fäuste')+
      '<br>⚖ '+t('Karma')+' '+p.karma+'</span><button data-spin="1" aria-label="'+t('Nach rechts drehen')+'">↷</button></div></section>'+
      '<div class="hero-info">'+(p.settings?sharing(p,preview):'')+
      (access>=1?profilePaths(p.mastery):'')+(access===2?equipment(p.equipped):'')+
      (p.private && !p.settings?internals(p.private):'')+(!p.settings?sharing(p):'')+'</div></div>'
    paint()
    dialog.scrollTop = scroll
  }
  function receive(m) {
    if (!dialog.open || m.serial !== revision || m.owner !== self()) return
    stop()
    const p = m.heroProfile
    if (p.error || p.id !== target) {
      dialog.innerHTML = '<button data-dismiss>'+t(p.error==='invalid'?'Freigabe nicht gespeichert':'Profil nicht verfügbar')+' ×</button>'
      return
    }
    if (p.settings && (!card || card.settings.everyone !== p.settings.everyone)) preview = p.settings.everyone
    if (saved || JSON.stringify(p) !== JSON.stringify(card)) {
      card = p
      display()
    }
    // Re-evaluate current membership and grants while a foreign card stays open.
    if (!p.settings) timer = setTimeout(() => request(), 5000)
  }
  document.addEventListener('click', e => {
    const button = e.target.closest('[data-hero-profile]')
    if (!button || !self()) return
    e.stopPropagation()
    e.preventDefault()
    button.closest('.chat-invitation')?.close()
    release()
    card = undefined
    target = button.dataset.heroProfile
    angle = -.25
    dialog.innerHTML = '<button data-dismiss>'+t('Lädt …')+' ×</button>'
    dialog.showModal()
    request()
  }, true)
  dialog.oncancel = e => { e.preventDefault(); close() }
  dialog.onkeydown = e => e.stopPropagation()
  dialog.onclick = e => {
    e.stopPropagation()
    if (e.target === dialog || e.target.closest('[data-dismiss]')) return close()
    const spin = e.target.dataset.spin
    if (spin) { angle += Number(spin)*Math.PI/4; paint() }
  }
  dialog.onchange = e => {
    const { scope, person } = e.target.dataset
    if (!scope) return
    const value = e.target.value === '' ? null : Number(e.target.value)
    if (scope === 'preview') { preview = value; saved = false; display(); return }
    for (const select of dialog.querySelectorAll('select')) select.disabled = true
    request({ scope, value, id:person })
  }
  return { receive, close }
}
