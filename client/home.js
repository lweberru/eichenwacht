import { t } from './i18n.js'
import { potency } from './masteries.js'
const label = de => t(de,document.documentElement.lang)
const directoryKey = document.querySelector('meta[name="game-directory"]')?.content
const playPath = directoryKey ? '/spielen?via=' + encodeURIComponent(directoryKey) : '/spielen'
if (directoryKey) {
  for (const link of document.querySelectorAll('a[href="/spielen"]')) link.href = playPath
}
const locale = document.documentElement.lang
const en = document.documentElement.lang === 'en'

// A local example at full magic rank. Never touches a character's actual plan.
const share = document.getElementById('frost-share')
if (share) {
  const result = document.getElementById('split-result')
  const formatBonus = new Intl.NumberFormat(locale, { style: 'percent', maximumFractionDigits: 1, signDisplay: 'always' })
  const values = result.querySelectorAll('b')
  function showSplit() {
    const frost = share.valueAsNumber
    for (const [i, points] of [frost, 100 - frost].entries()) {
      values[i].textContent = points + (locale === 'de' ? ' Pkt.' : ' pts') + ' · ' + formatBonus.format(potency(points) - 1)
    }
    share.setAttribute('aria-valuetext', Array.from(result.children, item => item.textContent).join(', '))
  }
  share.addEventListener('input', showSplit)
  showSplit()
  share.hidden = false
}
const officialDescription = document.querySelector('.server-card.official .server-desc')?.textContent.trim()
const listEl = document.getElementById('server-list')
const summaryEl = document.getElementById('directory-summary')
const heroLiveEl = document.getElementById('hero-live')
const refreshBtn = document.getElementById('refresh-servers')
const previewVideo = document.getElementById('preview-video')

if (previewVideo) {
  // Start muted. The native controls let visitors opt into the trailer soundtrack.
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
    previewVideo.removeAttribute('autoplay')
    previewVideo.pause()
  }
}

const esc = (s) =>
  String(s)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')

const playerLabel = (n) => locale === 'fr' ? n + (n===1?' joueur en ligne':' joueurs en ligne')
  : locale === 'es' ? n + (n===1?' jugador en línea':' jugadores en línea') : en ? `${n} ${n === 1 ? 'player' : 'players'} online` : `${n} Spieler online`
const serverLabel = (n) => locale === 'fr' ? n + (n===1?' serveur en ligne':' serveurs en ligne')
  : locale === 'es' ? n + (n===1?' servidor en línea':' servidores en línea') : en ? `${n} ${n === 1 ? 'server' : 'servers'} online` : `${n} Server online`

// Only known defaults are localized. Preserve custom descriptions and server names.
function directoryText(value) {
  if (value?.startsWith('Offizielle viersprachige Spielwelt')) return officialDescription || value
  if (!en) return value==='Deutschland (EU)' ? ({fr:'Allemagne (UE)',es:'Alemania (UE)'})[locale] || value : value
  switch (value) {
    case 'Deutschland (EU)': return 'Germany (EU)'
    case 'Deutsch': return 'German'
    case 'Englisch': return 'English'
    case 'Deutsch & Englisch': return 'English & German'
    case 'Freie Spielwelt von Eichenwacht.': return 'Free Eichenwacht world.'
    case 'Community-Spielwelt von Eichenwacht.': return 'Eichenwacht community world.'
    case 'Offizielle deutsch- und englischsprachige Spielwelt mit allen Provinzen, Dungeons, KI-Abenteurern, Sprachausgabe und Freihand-Spracheingabe.':
      return officialDescription || value
    default: return value
  }
}

function safeHref(url) {
  if (typeof url !== 'string') return '/spielen'
  if (url.startsWith('/')) return url
  try {
    const parsed = new URL(url)
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') return parsed.href
  } catch {
    /* Fall back safely. */
  }
  return '/spielen'
}

function renderServer(s) {
  const href = s.local ? playPath : safeHref(s.playUrl || '/spielen')
  const external = !s.local && /^https?:\/\//.test(href)
  const rel = external ? ' target="_blank" rel="noopener noreferrer"' : ''
  const roleBadge = s.official
    ? `<span class="badge badge-gold">${en ? 'Official server' : label('Offizieller Server')}</span>`
    : `<span class="badge">${en ? 'Community server' : label('Community-Server')}</span>`
  const pvpText = en
    ? (s.pvp ? 'PvP outside towns' : 'Peaceful (no PvP)')
    : (s.pvp ? label('PvP außerhalb von Orten') : label('Friedlich (kein PvP)'))
  const capText = s.capacity ? ` / ${s.capacity}` : ''
  return `<article class="server-card${s.official ? ' official' : ''}">
    <div>
      <div class="server-title">
        <span class="badge badge-ok"><span class="dot" aria-hidden="true"></span>Online</span>
        <h3>${esc(s.name)}</h3>
        ${roleBadge}
      </div>
      <p class="server-desc">${esc(directoryText(s.description || ''))}</p>
      <div class="server-meta">
        <span>${({fr:'Région',es:'Región'})[locale] || 'Region'}: ${esc(directoryText(s.region || 'EU'))}</span>
        <span>${en ? 'Languages' : label('Sprachen')}: ${esc(directoryText(s.language || 'Deutsch'))}</span>
        <span>${esc(pvpText)}</span>
        <span>Version ${esc(s.version || '')}</span>
      </div>
    </div>
    <div class="server-action">
      <span class="online-count">${esc(playerLabel(Number(s.online) || 0))}${esc(capText)}</span>
      <a class="btn btn-primary btn-sm" href="${esc(href)}"${rel}>${en ? 'Play now' : label('Jetzt spielen')} →</a>
    </div>
  </article>`
}

const fallback = listEl?.innerHTML
let loading = false
async function refresh() {
  if (loading || !listEl) return
  loading = true
  if (refreshBtn) refreshBtn.disabled = true
  try {
    const res = await fetch('/api/servers', { cache: 'no-store', signal: AbortSignal.timeout(10000) })
    if (!res.ok) throw new Error('HTTP ' + res.status)
    const data = await res.json()
    const servers = Array.isArray(data.servers) ? data.servers : []
    listEl.innerHTML = servers.map(renderServer).join('')
    const totalServers = Number(data.totalServers) || servers.length
    const totalOnline = Number(data.totalOnline) || 0
    if (summaryEl) {
      summaryEl.textContent = `${serverLabel(totalServers)} · ${playerLabel(totalOnline)}`
    }
    const local = servers.find((s) => s.local)
    if (heroLiveEl) heroLiveEl.textContent = local
      ? `${local.name} · ${playerLabel(Number(local.online) || 0)}`
      : serverLabel(totalServers)
  } catch {
    const unavailable = en ? 'Server status unavailable' : label('Serverstatus derzeit nicht verfügbar')
    if (summaryEl) summaryEl.textContent = unavailable
    if (heroLiveEl) heroLiveEl.textContent = unavailable
    listEl.innerHTML = fallback
  } finally {
    loading = false
    if (refreshBtn) refreshBtn.disabled = false
  }
}

refreshBtn?.addEventListener('click', refresh)
refresh()
setInterval(() => {
  if (!document.hidden) refresh()
}, 30_000)

if (document.querySelector('#hoerraum')) import('./listening.js')

// Keep Three.js and the weapon assets off the critical path of the homepage.
const runes = document.querySelector('#rune-lab')
if (runes) {
  const load = () => import('./runeLab.js').then(m=>m.runeLab(runes,en))
  const observer = new IntersectionObserver(entries=>{
    if (!entries.some(e=>e.isIntersecting)) return
    observer.disconnect()
    load()
  }, {rootMargin:'240px'})
  observer.observe(runes)
}

// The server supplies a destination only during an approved trial.
const exchange = document.querySelector('a[data-exchange][href]')
if (exchange) {
  function countExchange(event) {
    if (event.isTrusted && !event.defaultPrevented && (event.type === 'click' || event.button === 1))
      navigator.sendBeacon?.('/api/home-exchange')
  }
  exchange.addEventListener('click', countExchange)
  exchange.addEventListener('auxclick', countExchange)
}

// A click is distinct from a login or a successful entry into the world.
document.addEventListener('click', event => {
  const link = event.target.closest?.('a[href]')
  if (link && link.origin === location.origin && link.pathname === '/spielen' && !event.defaultPrevented)
    navigator.sendBeacon?.('/api/home-play')
})

// Same public projection as the in-game league. No account data or private records.
const leagueSection=document.getElementById('league')
if(leagueSection){
  const words={
    de:['Arena der Krone · Rangliste','Saison','Kämpfe','Persönlich','Aufstellungen','Noch keine Ergebnisse','Letzte Kämpfe'],
    en:['Crown Arena · Rankings','Season','Matches','Individual','Lineups','No results yet','Recent matches'],
    fr:['Arène de la Couronne · Classement','Saison','Combats','Individuel','Compositions','Pas encore de résultats','Derniers combats'],
    es:['Arena de la Corona · Clasificación','Temporada','Combates','Individual','Alineaciones','Sin resultados','Últimos combates'],
  }[locale]
  let n=1,teams=false,request=0
  async function showLeague(){
    const seq=++request
    try{
      const response=await fetch('/api/league?n='+n+'&teams='+Number(teams))
      if(!response.ok) return
      const d=await response.json()
      if(seq!==request) return
      const member=q=>esc(q.name)+(q.admin?' · Admin':q.automated?' · '+(locale==='de'?'KI':locale==='en'?'AI':'IA'):'')+(q.dragonLoan?' ♛':'')
      const tab=(v,name,on)=>'<button data-court="'+v+'" aria-pressed="'+on+'">'+name+'</button>'
      leagueSection.innerHTML='<h2>♛ '+words[0]+'</h2><p>'+words[1]+' '+d.number+' · '+d.played+' '+words[2]+'</p>'+
        [1,2,4].map(v=>tab(v,v+' vs '+v,n===v)).join('')+(n===1?'':tab('toggle',words[teams?4:3]+' ⇄',true))+
        (d.rows.length?'<ol>'+d.rows.map(q=>'<li>'+(q.members?.map(member).join(' + ')||esc(q.name))+' <strong>'+q.score+'</strong> · '+q.wins+'/'+q.games+'</li>').join('')+'</ol>':'<p>'+words[5]+'</p>')+
        (d.recent.length?'<h3>'+words[6]+'</h3>'+d.recent.slice(0,3).map(h=>'<p>'+h.names.map((name,i)=>(h.winner===i?'♛ ':'')+esc(name)).join(h.winner===-1?' = ':' ⚔ ')+' · '+h.seconds+' s</p>').join(''):'')
      leagueSection.hidden=false
    }catch{}
  }
  leagueSection.onclick=e=>{
    const v=e.target.dataset.court
    if(!v) return
    if(v==='toggle') teams=!teams
    else {n=Number(v);teams=n>1}
    showLeague()
  }
  showLeague()
}
