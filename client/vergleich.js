const en = document.documentElement.lang === 'en'
const find = (selector) => document.querySelector(selector)
const slider = find('input')
const select = find('#scene')
const options = Array.from(select.options)

function split(n) {
  slider.value = n
  slider.setAttribute(
    'aria-valuetext',
    en ? n + '% day, ' + (100 - n) + '% night' : n + ' Prozent Tag, ' + (100 - n) + ' Prozent Nacht'
  )
  find('figure').style.setProperty('--split', n + '%')
  find('#sun').hidden = n < 30
  find('#moon').hidden = n > 70
  find('.bar').hidden = n === 0 || n === 100
  for (const button of document.querySelectorAll('.switch button'))
    button.setAttribute('aria-pressed', String(+button.value === (n === 0 || n === 100 ? n : 50)))
}

let revision = 0
async function show() {
  const request = ++revision
  const option = options[select.selectedIndex]
  const key = option.value
  const inn = option.parentElement === select.lastElementChild
  const title = option.text + (inn ? (en ? ' · Inn' : ' · Gaststätte') : '')
  const images = ['tag', 'nacht'].map((period) => {
    const img = new Image()
    img.src = '/vergleich/' + period + '-' + key + '.jpg'
    return img
  })
  find('#status').textContent = en ? 'Loading…' : 'Lädt …'
  try {
    await Promise.all(images.map((img) => img.decode()))
    if (revision !== request) return
    for (const [i, id] of ['#day', '#night'].entries()) {
      find(id).src = images[i].src
      find(id).alt = title + ' · ' + find(i ? '#moon' : '#sun').textContent
    }
    find('#title').textContent = title
    find('#open').href =
      (inn ? '/hirsch.html' : '/ortschaften.html') + '?lang=' + document.documentElement.lang + '#' + key
    find('#status').textContent = ''
    history.replaceState(null, '', '#' + key)
  } catch {
    if (revision === request)
      find('#status').textContent = en
        ? 'Could not load this scene. Try a different one.'
        : 'Diese Szene konnte nicht geladen werden. Wähle eine andere aus.'
  }
}
function cycle(step) {
  select.selectedIndex = (select.selectedIndex + step + options.length) % options.length
  show()
}
function restore() {
  select.selectedIndex = Math.max(
    0,
    options.findIndex((o) => o.value === location.hash.slice(1))
  )
  show()
}
slider.oninput = () => split(+slider.value)
for (const button of document.querySelectorAll('.switch button')) button.onclick = () => split(+button.value)
find('#prev').onclick = () => cycle(-1)
find('#next').onclick = () => cycle(1)
select.onchange = show
window.onhashchange = restore
split(+slider.value)
restore()
