import { monsterAffinities } from './affinity.js'

const terms = {
  de: ['Schwach', 'Resistent', 'Feuer', 'Eis', 'Erde', 'Luft'],
  en: ['Weak', 'Resists', 'Fire', 'Ice', 'Earth', 'Air'],
  fr: ['Faible', 'Résiste', 'Feu', 'Glace', 'Terre', 'Air'],
  es: ['Débil', 'Resiste', 'Fuego', 'Hielo', 'Tierra', 'Aire'],
}
const index = { fire: 2, ice: 3, earth: 4, air: 5 }

export function affinityLabel(type, lang) {
  const values = monsterAffinities[type]
  if (!values?.weak || !values?.resist) return
  const words = terms[lang] || terms.de
  const text = (list) => list.map((e) => words[index[e]]).join(' / ')
  return [words[0] + ' · ' + text(values.weak), words[1] + ' · ' + text(values.resist)]
}

// Reuse each row while health and screen positions change every frame.
export function updateAffinity(el, type, lang) {
  if (el._species === type && (!type || el._locale === lang)) return
  el._species = type
  el._locale = lang
  el._affinity?.remove()
  el._affinity = undefined
  const parts = affinityLabel(type, lang)
  if (!parts) return
  const row = document.createElement('small')
  row.className = 'affinity'
  row.translate = false
  for (const part of parts) {
    const item = document.createElement('b')
    item.textContent = part
    row.append(item)
  }
  el.append(row)
  el._affinity = row
}
