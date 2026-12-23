// Preserve the current chapter, gallery selection and camera mode on a language change.
const switcher = document.querySelector('.site-language')
function updateTarget() {
  const url = new URL(location.href)
  url.searchParams.set('lang', switcher.hreflang)
  switcher.href = url.href
}
updateTarget()
window.addEventListener('hashchange', updateTarget)
switcher.addEventListener('click', updateTarget)

const lang = document.documentElement.lang
if (new URLSearchParams(location.search).get('lang') === lang) {
  try {
    localStorage.setItem('ew_lang', lang)
  } catch {
    // The preference cookie set by the server also works without local storage.
  }
}
