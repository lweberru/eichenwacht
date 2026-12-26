import { spells } from './world.js'
import { activeSchool, learnedIn, schoolIds, schoolOf } from './martialRack.js'

// Keep movement, quick slots, menus and browser/OS modifiers available.
// Read the key label (not its US position) for QWERTZ and QWERTY keyboards.
const keys = [
  ...'FGNPQRUXYZÄÖÜß+',
  ...[...'BCEFGHIJKLMNOPQRTUVYZÄÖÜ'].map(key => '⇧' + key),
]
let voice = false
export function reserveSpeechKey(value) {
  voice = !!value
}

const cache = new Map()
function bindings(p, school) {
  const name = 'eichenwacht.abilityKeys.' + p.id + '.' + school
  if (cache.has(name)) return cache.get(name)
  let saved
  try { saved = JSON.parse(localStorage.getItem(name)) } catch {}
  const values = new Map()
  for (const id of schoolIds[school]) {
    const key = saved?.[id] ?? spells[id]?.shortcut
    if (keys.includes(key) && !values.has(key)) values.set(key,id)
  }
  const labels = new Map([...values].map(([key,id]) => [id,key]))
  const layout = { name, values, labels }
  cache.set(name,layout)
  return layout
}

export function abilityKey(p,id) {
  const school = schoolOf(id)
  const key = school && bindings(p,school).labels.get(id)
  return voice && key === 'X' ? '' : key || ''
}

export function freeKeys(p,id) {
  const { values } = bindings(p,schoolOf(id))
  return keys.filter(key => !(voice && key === 'X') && (!values.has(key) || values.get(key) === id))
}

export function bindAbility(p,id,key) {
  const school = schoolOf(id)
  if (!school || !learnedIn(p,school)?.includes(id) || (key !== '' && !freeKeys(p,id).includes(key))) return false
  const { values, labels, name } = bindings(p,school)
  values.delete(labels.get(id))
  labels.set(id,key)
  if (key) values.set(key,id)
  // Explicit empty values keep cleared factory bindings clear after reload.
  const data = Object.fromEntries(schoolIds[school].map(k => [k,'']))
  for (const [key,owner] of values) data[owner] = key
  try { localStorage.setItem(name,JSON.stringify(data)) } catch { return false }
  return true
}

export function pressedAbility(p,event) {
  if (!p || event.repeat || event.altKey || event.ctrlKey || event.metaKey || event.isComposing) return
  const school = p.weapon === 'magic' ? 'magic' : activeSchool(p)
  if (!school) return
  const key = event.key === 'ß' ? 'ß' : event.key.toUpperCase()
  if (key === 'X' && voice) return
  const { values } = bindings(p,school)
  const id = (event.shiftKey && values.get('⇧'+key)) || values.get(key)
  if (id && learnedIn(p,school)?.includes(id)) return id
}
