import { t } from './i18n.js'
const root = document.querySelector('#abenteurer')
const en = document.documentElement.lang === 'en'
const lang = document.documentElement.lang
const l = (de,english) => en ? english : t(de,lang)
const esc = s => String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const num = n => n.toLocaleString(lang)
const clock = at => new Date(at).toISOString().slice(11,16)+' UTC'
const labels = {
  explorer:l('Entdecker','Explorer'), gatherer:l('Sammler','Gatherer'), hunter:l('Jäger','Hunter'),
  mage:l('Magier','Mage'), maker:l('Handwerker','Artisan'), good:l('Gut','Good'),
  neutral:'Neutral', evil:l('Böse','Evil'), sleep:l('Schläft','Asleep'), fight:l('Im Kampf','Fighting'),
  recover:l('Erholt sich','Recovering'), jail:l('In Haft','In custody'), travel:l('Unterwegs','Travelling'),
  inn:l('Im Wirtshaus','At the inn'), recruit:l('Sucht Verstärkung','Seeking allies'),
  follow:l('In Begleitung','Travelling with others'), rest:l('Rastet','Resting'), craft:l('Arbeitet an Ausrüstung','Making equipment'),
  shop:l('Handelt','Trading'), quest:l('Auf einem Auftrag','On a quest'), gather:l('Sammelt Vorräte','Gathering supplies'),
  courage:l('Mut','Courage'), helpful:l('Hilfsbereitschaft','Helpfulness'), greed:l('Gier','Greed'),
  loyalty:l('Loyalität','Loyalty'), ambition:l('Ehrgeiz','Ambition'), social:l('Geselligkeit','Sociability'),
  grudge:l('Nachtragendheit','Resentment'), curiosity:l('Neugier','Curiosity'), patience:l('Geduld','Patience'),
  risk:l('Risikofreude','Risk taking'),
}
const storageKey = 'ew.adventurers.stars'
const stars = new Set()
try {
  const saved = JSON.parse(localStorage.getItem(storageKey))
  if (Array.isArray(saved)) for (const id of saved) if (/^[0-9a-f]{20}$/.test(id)) stars.add(id)
} catch {}
let data, onlyStars = false, period = 'today'
root.innerHTML = `
  <small class="av-kicker">${l('KI-Figuren · Diese Spielwelt','AI characters · This world')}</small>
  <h2 id="adventurers-title">${l('Die Abenteurer von Eichenwacht','The adventurers of Eichenwacht')}</h2>
  <p>${l('Begleite die KI-Abenteurer auf ihren Wegen. Mit dem Stern merkst du dir deine Favoriten in diesem Browser.',
    'Follow the adventures of AI characters. Use the star to save favourites in this browser.')}</p>
  <div class="av-toolbar">
    <button class="btn btn-sm" data-filter aria-pressed="false"></button>
    <small role="status"></small>
  </div>
  <div class="av-summary"></div><div class="av-cards"></div>
  <div class="av-review"></div>
  <dialog class="av-profile" aria-labelledby="av-name"></dialog>`
const status = root.querySelector('[role=status]')
const filter = root.querySelector('[data-filter]')
const cards = root.querySelector('.av-cards')
const topTrait = a => Object.keys(a.traits).sort((x,y)=>a.traits[y]-a.traits[x])[0]
function card(a) {
  const fav = stars.has(a.id), g = a.goal, tr = topTrait(a)
  const gain = a.skills.filter(s=>s.value>s.from).sort((x,y)=>(y.value-y.from)-(x.value-x.from))[0]
  return `<article class="av-card">
    <header>
      <span class="av-face" style="background-position:${a.face%6*20}% ${Math.floor(a.face/6)*100/3}%" aria-hidden="true"></span>
      <div><h3>${esc(a.name)}</h3><span>${labels[a.profile]} · ${labels[a.ethic]}</span></div>
      <button data-star="${a.id}" aria-label="${l('Favorit','Favourite')} · ${esc(a.name)}" aria-pressed="${fav}">${fav?'★':'☆'}</button>
    </header>
    <strong class="av-status ${a.awake?'awake':''}">${esc(labels[a.activity] || a.activity)}${a.party?' · '+l('Im Team','In a party'):''}</strong>
    <span>${esc(a.weapon)} · Karma ${num(a.karma)}</span>
    <span>${labels[tr]} ${a.traits[tr]}/5</span>
    ${gain?`<span>${l('Heute','Today')} · ${esc(gain.label)} ${num(gain.from)} → ${num(gain.value)}</span>`:''}
    <div class="av-goal">${g?`<span>${l('Ziel','Goal')} · ${esc(g.label)}</span><b>${num(g.value)} / ${num(g.target)}</b>
      <progress value="${g.value}" max="${g.target}" aria-label="${esc(g.label)}"></progress>`:l('Wählt beim Aufwachen ein Ziel','Chooses a goal on waking')}</div>
    <button class="btn btn-sm av-open" data-profile="${a.id}" aria-haspopup="dialog">${l('Profil & Chronik','Profile & journal')} →</button>
  </article>`
}

function render() {
  const focused = root.contains(document.activeElement) && document.activeElement.dataset
  const fav = a => stars.has(a.id)
  const list = (data?.list || []).filter(a=>!onlyStars || fav(a)).sort((a,b)=>
    Number(fav(b))-Number(fav(a)) || Number(b.awake)-Number(a.awake) || a.name.localeCompare(b.name,lang))
  filter.textContent = '★ '+l('Nur Favoriten','Favourites only')+' · '+(data?.list || []).filter(fav).length
  filter.setAttribute('aria-pressed',String(onlyStars))
  if (!data) return
  const total = key => list.reduce((n,a)=>n+a.today[key],0)
  const awake = list.filter(a=>a.awake).length
  const stats = [[awake,l('Wach','Awake')],[list.length-awake,l('Schlafen','Asleep')],
    [list.filter(a=>a.fighting).length,l('Im Kampf','Fighting')],[list.filter(a=>a.party).length,l('Im Team','In parties')],
    [total('orders'),l('Aufträge heute','Orders today')],[total('gains'),l('Ränge heute','Ranks today')],
    [total('losses'),l('Niederlagen heute','Defeats today')]]
  root.querySelector('.av-summary').innerHTML = list.length ? stats.map(([n,s])=>`<div><b>${num(n)}</b>${s}</div>`).join('') : ''
  cards.innerHTML = list.map(card).join('') || `<p>${onlyStars?l('Keine Favoriten sichtbar. Schalte den Filter aus und tippe auf einen Stern.','No favourites visible. Turn off the filter and tap a star.'):l('Noch keine KI-Abenteurer in dieser Welt.','No AI adventurers in this world yet.')}</p>`
  review(list)
  for (const key of ['star','profile','period']) if (focused?.[key])
    (root.querySelector('[data-'+key+'="'+focused[key]+'"]') || filter).focus({preventScroll:true})
}
cards.addEventListener('click',event=>{
  const profile = event.target.closest('[data-profile]')?.dataset.profile
  if (profile) return openProfile(data.list.find(a=>a.id===profile))
  const id = event.target.closest('[data-star]')?.dataset.star
  if (!id) return
  if (stars.has(id)) stars.delete(id)
  else stars.add(id)
  try { localStorage.setItem(storageKey,JSON.stringify([...stars])) }
  catch { status.textContent = l('Favoriten nur bis zum Neuladen gespeichert.','Favourites saved until reload only.') }
  render()
})
filter.onclick = () => { onlyStars = !onlyStars; render() }
render()
let next = 0, pending = false, timer
async function refresh() {
  if (pending || document.hidden || dialog.open) return
  clearTimeout(timer)
  if (next > Date.now()) {
    timer = setTimeout(refresh,next-Date.now())
    return
  }
  pending = true
  const controller = new AbortController()
  const timeout = setTimeout(()=>controller.abort(),12000)
  try {
    const res = await fetch('/api/adventurers?lang='+lang,{signal:controller.signal})
    if (!res.ok) throw Error()
    data = await res.json()
    if (!dialog.open) render()
    status.textContent = l('Stand ','Updated ')+clock(data.at)+l(' · Tageswechsel 00:00 UTC',' · Days start at 00:00 UTC')
  } catch {
    status.textContent = l('Aktualisierung fehlgeschlagen','Update failed') + (data?' · '+clock(data.at):'')
  } finally {
    pending = false
    clearTimeout(timeout)
    next = Date.now()+60000
    timer = setTimeout(refresh,60000)
  }
}

const reviewBox = root.querySelector('.av-review')
const dialog = root.querySelector('.av-profile')
const date = at => new Date(at).toLocaleDateString(lang,{day:'numeric',month:'short',timeZone:'UTC'})
const journal = {
  win:l('Gegner besiegt','Enemy defeated'), boss:l('Weltboss besiegt','World boss defeated'),
  loss:l('Niederlage','Defeat'), bossLoss:l('Am Weltboss gescheitert','Fell to a world boss'),
  order:l('Auftrag erfüllt','Order completed'), rune:l('Rune erbeutet','Rune found'),
  word:l('Runenwort aktiviert','Rune word activated'), party:l('Team beigetreten','Joined a party'),
  inn:l('Im Wirtshaus eingekehrt','Visited the inn'), goal:l('Ziel erreicht','Goal achieved'),
  rank:l('Rangaufstieg','Rank gained'),
}
function timeline(events) {
  return events.length ? '<ol class="av-log">'+events.map(e=>{
    const stamp = new Date(e.at).toLocaleString(lang,{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit',hour12:false,timeZone:'UTC'})
    return `<li><time datetime="${new Date(e.at).toISOString()}">${stamp}</time><span>${e.name?'<b>'+esc(e.name)+'</b> · ':''}${journal[e.kind]}${e.label?' · '+esc(e.label):''}${e.count>1?' ×'+num(e.count):''}</span></li>`
  }).join('')+'</ol>' : '<p>'+l('Noch keine Einträge in diesem Zeitraum.','No entries for this period yet.')+'</p>'
}
function review(list) {
  if (!list.length) return reviewBox.replaceChildren()
  const day = 86400000
  const start = (Math.floor(data.at/day)-(period==='week'?6:0))*day
  const since = Math.max(start,Math.min(...list.map(a=>a.since)))
  const total = k=>num(list.reduce((n,a)=>n+a[period][k],0))
  const records = [['orders',l('Aufträge','Orders')],['wins',l('Siege','Victories')],['bosses',l('davon Weltbosse','world boss victories')],
    ['goals',l('Ziele erreicht','Goals met')],['gains',l('Rangaufstiege','Ranks gained')],['losses',l('Niederlagen','Defeats')]]
  const leaders = records.slice(0,5).flatMap(([k,label])=>{
    const max = Math.max(...list.map(a=>a[period][k]))
    const best = list.filter(a=>a[period][k]===max)
    if (!max || (list.length>1 && best.length===list.length)) return []
    return [`<li>${esc(best.map(a=>a.name).join(', '))} · ${k==='bosses'?l('Weltboss-Siege','World boss victories'):label} <b>${num(max)}</b></li>`]
  })
  const events = list.flatMap(a=>a.events.filter(e=>e.at>=start).map(e=>({...e,name:a.name})))
    .sort((a,b)=>b.at-a.at).slice(0,6)
  reviewBox.innerHTML = `<div class="av-toolbar">
    <h3>${l('Abenteuerchronik','Adventure journal')}</h3>
    <div>${[['today',l('Heute','Today')],['week',l('7 Tage','7 days')]].map(([k,label])=>
      `<button class="btn btn-sm" aria-pressed="${period===k}" data-period="${k}">${label}</button>`).join(' ')}</div>
    </div>
    <small>${l('Erfasst seit','Recorded since')} ${date(since)} · ${new Date(since).toISOString().slice(11,16)} UTC · ${l('Siege zählen pro beteiligter KI-Figur.','Victories are counted per participating AI character.')}</small>
    <div class="av-columns"><div>${timeline(events)}</div>
      <div><h4>${l('Bilanz','Summary')}</h4><div class="av-tags">${records.map(([k,label])=>`<span>${total(k)} ${label}</span>`).join('')}</div>
      ${leaders.length?`<h4>${l('Besondere Leistungen','Highlights')}</h4><ul>${leaders.join('')}</ul>`:''}</div>
    </div>`
}
reviewBox.onclick = event=>{
  const selected = event.target.closest('[data-period]')
  if (!selected) return
  period = selected.dataset.period
  render()
}

const reasons = {
  aid:l('Heilung im Kampf','Healing in battle'), rescue:l('Rettung in letzter Sekunde','Rescue at low health'),
  victory:l('Gemeinsamer Sieg','Shared victory'), boss:l('Gemeinsamer Weltboss-Sieg','Shared world boss victory'),
  clash:l('Im Kampf aneinandergeraten','Clashed in combat'),
}
const statusEN = {Feindschaft:'Enmity',Misstrauen:'Mistrust',Freundschaft:'Friendship',Vertraut:'Trusted',Bekannt:'Acquaintance'}
const origins = {
  hunter:l('Die Jagd und der Umgang mit Waffen prägen diesen Weg.','Hunting and weapons training shape this path.'),
  maker:l('Die Werkbank ist der Ausgangspunkt dieser Reise.','This journey starts at the workbench.'),
  explorer:l('Die Erkundung der Welt steht im Mittelpunkt.','Exploring the world comes first.'),
  mage:l('Die magischen Künste bestimmen diesen Weg.','The arcane arts shape this path.'),
  gatherer:l('Die Suche nach Rohstoffen prägt den Alltag.','Gathering resources is part of daily life.'),
}
const tags = values => '<div class="av-tags">'+values.map(x=>'<span>'+esc(x)+'</span>').join('')+'</div>'
const section = (title,html,open=false) => html?`<details ${open?'open':''}><summary>${title}</summary>${html}</details>`:''
const quality = ['#e4dfcb','#8cde96','#77ccff','#d7a1ff','#ffbe59','#ff8699']
function learning(a) {
  const lines = []
  if (a.completed) lines.push(l('Zuletzt erreicht','Last goal met')+' · '+esc(a.completed))
  if (a.hunt) lines.push(l('Jagdvorhaben','Hunting goal')+' · '+esc(a.hunt))
  if (a.defeated) lines.push(l('Weltboss besiegt','World boss defeated')+' · '+esc(a.defeated))
  if (a.word) lines.push(l('Aktives Runenwort','Active rune word')+' · '+esc(a.word))
  if (a.wordGoal) lines.push(l('Runenziel','Rune word goal')+' · '+esc(a.wordGoal)+(a.missing?' · '+l('Fehlt','Missing')+' '+esc(a.missing):''))
  if (a.lesson) {
    const {cause,keptBag,cautious} = a.lesson
    lines.push(l('Letzte Niederlage','Last defeat')+(cause?' · '+esc(cause):'')+' · '+
      (keptBag?l('Gepäck behalten','Kept belongings'):l('Gepäck zurückgelassen','Left belongings behind'))+
      (cautious?' · '+l('Meidet die Gefahr vorerst','Avoids this danger for now'):''))
  }
  for(const name of a.setbacks) lines.push(esc(name)+' · '+l('Nach der Niederlage kein eigener zweiter Angriff beim selben Erscheinen.','After a defeat, will not initiate another attack during that appearance.'))
  for(const win of a.successes) lines.push(esc(win.label)+' · '+(win.team?l('Mit Unterstützung besiegt','Defeated with help'):l('Allein besiegt','Defeated alone')))
  return lines.length?'<ul>'+lines.map(line=>'<li>'+line+'</li>').join('')+'</ul>':''
}
const influences = {
  courage:l('Mut bestimmt, wie lange die Figur im Kampf mit einem Heiltrank wartet.','Courage affects how long this adventurer waits to drink a healing potion.'),
  helpful:l('Hilfsbereitschaft beeinflusst, wie früh die Figur Verwundete im Team heilt.','Helpfulness affects how soon the adventurer heals injured allies.'),
  greed:l('Gier lenkt die Aufmerksamkeit auf Rohstoffe und Handel.','Greed draws attention to gathering and trade.'),
  loyalty:l('Loyalität beeinflusst, wie eng die Figur der Teamleitung folgt.','Loyalty affects how closely the adventurer follows the party leader.'),
  ambition:l('Ehrgeiz bestimmt, wie hoch das nächste Trainingsziel ausfällt.','Ambition determines how far ahead the next training goal lies.'),
  social:l('Geselligkeit beeinflusst, wie oft die Figur andere einlädt.','Sociability shapes how often this adventurer invites others.'),
  grudge:l('Nachtragendheit lässt die Erinnerung an Streit länger bestehen.','Resentment makes memories of conflict linger.'),
  curiosity:l('Neugier begünstigt Erkundung, Spurensuche und Reisen.','Curiosity encourages exploration, tracking and travel.'),
  patience:l('Geduld bestimmt, wie lange die Figur auf Verstärkung wartet.','Patience affects how long this adventurer waits for allies.'),
  risk:l('Risikofreude beeinflusst die Gegnerwahl bei der Jagd.','Risk taking affects the choice of prey.'),
}
function profileBody(a) {
  const g = a.goal, tr = topTrait(a)
  const changed = a.skills.filter(s=>s.value!==s.from)
  const ties = a.bonds.map(b=>`<li><b>${esc(b.name)}</b> · ${en?statusEN[b.status]:t(b.status,lang)} · ${l('Vertrauen','Trust')} ${b.trust} · ${l('Rivalität','Rivalry')} ${b.rivalry}${b.reason?' · '+reasons[b.reason]:''}</li>`).join('')
  return `<p>${origins[a.profile]} ${influences[tr]}${a.skills.length?' '+l('Stärkste Fertigkeit','Top skill')+' · '+esc(a.skills[0].label)+' '+num(a.skills[0].value)+'.':''} ${l('Erfüllte Aufträge insgesamt','Lifetime orders completed')} · ${num(a.orders)}.</p>
    ${g?`<h4>${l('Aktuelles Ziel','Current goal')} · ${esc(g.label)} ${num(g.value)} / ${num(g.target)}</h4>`:''}
    ${section(l('Heute trainiert','Training today'),changed.length?tags(changed.map(s=>s.label+' '+num(s.from)+' → '+num(s.value))):'<p>'+l('Bisher keine Veränderung.','No changes so far.')+'</p>',true)}
    ${section(l('Erfahrungen und Vorhaben','Lessons and plans'),learning(a),true)}
    ${section(l('Abenteuerchronik','Adventure journal')+' · UTC',timeline(a.events),true)}
    ${section(l('Beziehungen zu KI-Figuren','Relationships with AI characters'),ties?'<ul>'+ties+'</ul>':'')}
    ${section(l('Ausrüstung und Runen','Equipment and runes'),a.items.length?'<ul>'+a.items.map(i=>`<li style="color:${quality[i.tier]}">${esc(i.name)}${i.rune?' · '+esc(i.rune):''}</li>`).join('')+'</ul>':tags([a.weapon]))}
    ${section(l('Charakterzüge','Personality'),tags(Object.entries(a.traits).map(([k,v])=>labels[k]+' '+v+'/5')))}
    ${section(l('Fertigkeiten','Skills'),a.skills.length?tags(a.skills.map(s=>s.label+' '+num(s.value))):'')}
    ${section(l('Kampfkünste','Martial arts'),a.arts.length?tags(a.arts):'')}
    ${section(l('Zauber','Spells'),a.spells.length?tags(a.spells):'')}`
}
let session
async function openProfile(a) {
  if (!a || dialog.open) return
  const controller = session = new AbortController()
  const hint = l('Ziehen oder mit Pfeiltasten drehen','Drag or use arrow keys to rotate')
  dialog.innerHTML = `<div class="av-toolbar"><h3 id="av-name">${esc(a.name)}</h3>
    <button class="btn" aria-label="${l('Schließen','Close')}" autofocus>×</button></div>
    <div class="av-scroll"><div class="av-portrait">
      <div class="av-model" tabindex="0" role="group" aria-label="${hint}">${l('Lade Figur …','Loading character …')}</div>
      <small>${hint}</small>
      <p>${labels[a.profile]} · ${labels[a.ethic]} · Karma ${num(a.karma)}</p>
      <b>${esc(labels[a.activity] || a.activity)} · ${esc(a.weapon)}</b>
    </div><div class="av-bio">${profileBody(a)}</div></div>`
  dialog.querySelector('button').onclick = ()=>dialog.close()
  dialog.showModal()
  const holder = dialog.querySelector('.av-model')
  try {
    const {showAvatar} = await import('./adventurerAvatar.js')
    if (!controller.signal.aborted) await showAvatar(holder,a.avatar,controller.signal)
  } catch {
    controller.abort()
    holder.textContent = l('3D-Ansicht nicht verfügbar','3D view unavailable')
    holder.nextElementSibling.hidden = true
  }
}
dialog.onclose = ()=>{
  session?.abort()
  dialog.replaceChildren()
  render()
  refresh()
}
dialog.onclick = e=>{ if (e.target===dialog) dialog.close() }
document.addEventListener('visibilitychange',refresh)
refresh()
