const listEl = document.getElementById('server-list')
const summaryEl = document.getElementById('directory-summary')
const heroLiveEl = document.getElementById('hero-live')
const refreshBtn = document.getElementById('refresh-servers')
const previewVideo = document.getElementById('preview-video')

if (previewVideo) {
  // Homepage stays strictly silent; game music and voice start only on /spielen.
  previewVideo.muted = true
  previewVideo.defaultMuted = true
  previewVideo.addEventListener('volumechange', () => {
    if (!previewVideo.muted) previewVideo.muted = true
  })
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

const playerLabel = (n) => (n === 1 ? '1 Spieler online' : `${n} Spieler online`)
const serverLabel = (n) => (n === 1 ? '1 Server online' : `${n} Server online`)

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
  const href = safeHref(s.playUrl || '/spielen')
  const external = !s.local && /^https?:\/\//.test(href)
  const rel = external ? ' target="_blank" rel="noopener noreferrer"' : ''
  const roleBadge = s.official
    ? '<span class="badge badge-gold">Offizieller Server</span>'
    : '<span class="badge">Community-Server</span>'
  const pvpText = s.pvp ? 'PvP außerhalb von Orten' : 'Friedlich (kein PvP)'
  const capText = s.capacity ? ` / ${s.capacity}` : ''
  return `<article class="server-card${s.official ? ' official' : ''}">
    <div>
      <div class="server-title">
        <span class="badge badge-ok"><span class="dot" aria-hidden="true"></span>Online</span>
        <h3>${esc(s.name)}</h3>
        ${roleBadge}
      </div>
      <p class="server-desc">${esc(s.description || '')}</p>
      <div class="server-meta">
        <span>Region: ${esc(s.region || 'EU')}</span>
        <span>Sprache: ${esc(s.language || 'Deutsch')}</span>
        <span>${esc(pvpText)}</span>
        <span>Version ${esc(s.version || '')}</span>
      </div>
    </div>
    <div class="server-action">
      <span class="online-count">${esc(playerLabel(Number(s.online) || 0))}${esc(capText)}</span>
      <a class="btn btn-primary btn-sm" href="${esc(href)}"${rel}>Jetzt spielen →</a>
    </div>
  </article>`
}

let loading = false
async function refresh() {
  if (loading || !listEl) return
  loading = true
  if (refreshBtn) refreshBtn.disabled = true
  try {
    const res = await fetch('/api/servers', { cache: 'no-store' })
    if (!res.ok) throw new Error('HTTP ' + res.status)
    const data = await res.json()
    const servers = Array.isArray(data.servers) ? data.servers : []
    if (servers.length) {
      listEl.innerHTML = servers.map(renderServer).join('')
    }
    const totalServers = Number(data.totalServers) || servers.length
    const totalOnline = Number(data.totalOnline) || 0
    if (summaryEl) {
      summaryEl.textContent = `${serverLabel(totalServers)} · ${playerLabel(totalOnline)}`
    }
    const local = servers.find((s) => s.local) || servers[0]
    if (heroLiveEl && local) {
      heroLiveEl.textContent = `${local.name} · ${playerLabel(Number(local.online) || 0)}`
    }
  } catch {
    if (summaryEl && !summaryEl.textContent.trim()) {
      summaryEl.textContent = 'Serverstatus wird geladen …'
    }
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
