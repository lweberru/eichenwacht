// Preserve the current chapter, gallery selection and camera mode on a language change.
const links = document.querySelectorAll('a.site-language')
function updateTarget() {
  for (const link of links) {
    const url = new URL(location.href)
    url.searchParams.set('lang', link.hreflang)
    link.href = url.href
  }
}
updateTarget()
window.addEventListener('hashchange', updateTarget)
for (const link of links) link.addEventListener('click', updateTarget)

const lang = document.documentElement.lang
if (new URLSearchParams(location.search).get('lang') === lang) {
  try {
    localStorage.setItem('ew_lang', lang)
  } catch {
    // The preference cookie set by the server also works without local storage.
  }
}
