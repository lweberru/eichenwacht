const key = 'eichenwacht:update'
const marker = 'ew-update'
const encode = (bytes) => btoa(String.fromCharCode(...bytes))

export function watchRelease() {
  const local = document.querySelector('meta[name="eichenwacht-build"]').content
  const url = new URL(location.href)
  const requested = url.searchParams.get(marker)
  let loading = false,
    checking = false,
    pending,
    active,
    resume
  if (requested === local) {
    url.searchParams.delete(marker)
    history.replaceState(history.state, '', url)
  }
  try {
    const saved = JSON.parse(sessionStorage.getItem(key))
    sessionStorage.removeItem(key)
    if (saved && requested === local && saved.build === local && saved.until > Date.now())
      resume = saved.token
  } catch {
    /* Browsers without session storage can still load the update. */
  }

  function changed(build) {
    if (loading) return true
    if (!build || build === local || !/^[a-f0-9]{64}$/.test(build)) return false
    loading = true
    const box = document.getElementById('load')
    box.style.display = 'flex'
    const message = document.createElement('p')
    box.replaceChildren(message)
    // A caching proxy returning the old page must not cause a reload loop.
    if (requested === build) {
      message.textContent = 'Aktualisierung noch nicht verfügbar. Bitte lade die Seite erneut.'
      return true
    }
    message.textContent = 'Eichenwacht wird aktualisiert …'
    if (active)
      try {
        sessionStorage.setItem(key, JSON.stringify({ build, token: active, until: Date.now() + 90000 }))
      } catch {
        /* Fall back to the regular login form after reload. */
      }
    url.searchParams.set(marker, build)
    location.replace(url)
    return true
  }
  async function check() {
    if (loading || checking || document.hidden) return
    checking = true
    try {
      const response = await fetch('/version.json', {
        cache: 'no-store',
        signal: AbortSignal.timeout(8000),
      })
      if (response.ok) changed((await response.json()).build)
    } catch {
      /* A transient outage is not an update. */
    } finally {
      checking = false
    }
  }
  document.addEventListener('visibilitychange', check)
  window.addEventListener('pageshow', (e) => {
    if (e.persisted) check()
  })
  setInterval(check, 60000)
  return {
    changed,
    // Only the digest is sent when choosing a character. The matching
    // random secret stays in memory until a confirmed release change.
    proof() {
      const bytes = nacl.randomBytes(32)
      pending = encode(bytes)
      return encode(nacl.hash(bytes))
    },
    observe(m) {
      if (m.logout || m.roster) active = undefined
      if (m.logout || m.accountError) pending = undefined
      if (m.state && pending) {
        active = pending
        pending = undefined
      }
    },
    take() {
      const token = resume
      resume = undefined
      return token
    },
  }
}
