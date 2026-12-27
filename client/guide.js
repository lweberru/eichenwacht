const reference = document.querySelector('#nachschlagen')
const input = reference.querySelector('input')
const count = reference.querySelector('output')
const lang = document.documentElement.lang
const normalize = (s) => s.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replaceAll('ß', 'ss')
const groups = Array.from(reference.querySelectorAll('details'), (group) => ({
  group,
  items: Array.from(group.querySelectorAll('li'), (item) => [item, normalize(item.textContent)]),
}))
let searching = false
function filter() {
  const query = normalize(input.value.trim())
  const words = query.split(/\s+/)
  let hits = 0
  for (const entry of groups) {
    const { group, items } = entry
    if (!searching) entry.open = group.open
    let matches = 0
    for (const [item, text] of items) {
      item.hidden = !words.every((word) => text.includes(word))
      if (!item.hidden) matches++
    }
    hits += matches
    group.hidden = matches === 0
    group.open = query ? matches > 0 : entry.open
  }
  searching = !!query
  count.textContent = searching ? hits + (lang === 'de' ? ' Treffer' : ({ en:' result', fr:' résultat', es:' resultado' })[lang] + (hits === 1 ? '' : 's')) : ''
}
input.parentElement.hidden = false
input.addEventListener('input', filter)
filter()
