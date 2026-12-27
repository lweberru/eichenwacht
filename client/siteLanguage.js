// Preserve the current chapter, gallery selection and camera mode on a language change.
const switcher = document.querySelector('.site-language')
function updateTarget() {
  const url = new URL(location.href)
  url.searchParams.set('lang', switcher.hreflang)
  switcher.href = url.href
}
updateTarget()
window.addEventListener('hashchange', updateTarget)
switcher.addEventListener('click', () => {
  updateTarget()
  // Following an external link with ?lang= must not persist a preference.
  const lang = switcher.hreflang
  try {
    document.cookie = 'ew_lang=' + lang + '; Path=/; Max-Age=31536000; SameSite=Lax'
    localStorage.setItem('ew_lang', lang)
  } catch {
    // The link still selects the language for the requested page.
  }
})
