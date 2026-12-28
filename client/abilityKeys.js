import { spells } from './world.js'
import { activeSchool, learnedIn, schoolIds, schoolOf } from './martialRack.js'
import { pageKeys } from './actions.js'

// Use the printed label on QWERTZ and QWERTY. Movement, combat, chat,
// quick slots and browser/OS modifiers are deliberately outside this list.
const letters = [...'BCEFGHIJKLMNOPQRTUVXYZÄÖÜ']
const keys = [...letters, 'ß', '+', ...letters.map(key => '⇧' + key)]
const actions = { E: 'interact', L: 'torch', T: 'steal', V: 'ride' }
let voice = false
export function reserveSpeechKey(value) {
  voice = !!value
}
const allowed = key => keys.includes(key) && !(voice && key.endsWith('X'))
export const defaultAction = key => actions[key] || pageKeys[key.toLowerCase()]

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
  return key && allowed(key) ? key : ''
}

export function keyChoices(p,id) {
  const layout = bindings(p,schoolOf(id))
  if (layout.choices?.voice === voice && layout.choices.id === id) return layout.choices
  const free = [], taken = []
  for (const key of keys) {
    if (!allowed(key)) continue
    const owner = layout.values.get(key) || defaultAction(key)
    if (!owner) free.push(key)
    else if (owner !== id) taken.push({key,owner})
  }
  layout.choices = { id, voice, free, taken }
  return layout.choices
}

export function freeKeys(p,id) {
  return keyChoices(p,id).free
}

// A takeover requires explicit confirmation of the *same* owner displayed
// in the book. Default commands remain intact underneath the school overlay.
export function bindAbility(p,id,key,replace) {
  const school = schoolOf(id)
  if (!school || !learnedIn(p,school)?.includes(id) || (key !== '' && !allowed(key))) return false
  const layout = bindings(p,school)
  const owner = layout.values.get(key) || defaultAction(key)
  if (owner && owner !== id && owner !== replace) return false
  // Write before updating either cache. A storage error must leave both
  // shortcuts usable. Save explicit blanks to keep removed defaults cleared.
  const data = Object.fromEntries(schoolIds[school].map(k => [k,layout.labels.get(k) || '']))
  const previous = layout.values.get(key)
  if (previous) data[previous] = ''
  data[id] = key
  try { localStorage.setItem(layout.name,JSON.stringify(data)) } catch { return false }
  layout.values.delete(layout.labels.get(id))
  if (previous) layout.labels.delete(previous)
  layout.labels.set(id,key)
  if (key) layout.values.set(key,id)
  delete layout.choices
  return true
}

export function assignedAbility(p,key,shift = false) {
  const school = p?.weapon === 'magic' ? 'magic' : activeSchool(p)
  if (!school || (voice && key === 'X')) return
  const { values } = bindings(p,school)
  const id = (shift && values.get('⇧'+key)) || values.get(key)
  if (id && learnedIn(p,school)?.includes(id)) return id
}

export function pressedAbility(p,event) {
  if (!p || event.repeat || event.altKey || event.ctrlKey || event.metaKey || event.isComposing) return
  const key = event.key === 'ß' ? 'ß' : event.key.toUpperCase()
  return assignedAbility(p,key,event.shiftKey)
}

// Per-device keyboard overrides never travel with a character to another
// keyboard. A server-acknowledged slot revision links the two halves.
const kitKey = (p,slot) => 'eichenwacht.kitKeys.'+p.id+'.'+slot
export function rememberKeys(p,slot,revision) {
  const data={}
  for(const [school,ids] of Object.entries(schoolIds)){
    const {labels}=bindings(p,school)
    data[school]=Object.fromEntries(ids.map(id=>[id,labels.get(id)||'']))
  }
  try { localStorage.setItem(kitKey(p,slot),JSON.stringify({revision,data})); return true } catch { return false }
}
export function restoreKeys(p,slot,revision) {
  try {
    const saved=JSON.parse(localStorage.getItem(kitKey(p,slot)))
    if(saved?.revision!==revision) return false
    const changes=[]
    for(const [school,ids] of Object.entries(schoolIds)){
      const layout=bindings(p,school), values={}, used=new Set()
      for(const id of ids){
        const key=saved.data[school][id]??''
        if(key!=='' && (!keys.includes(key)||used.has(key))) return false
        used.add(key)
        values[id]=key
      }
      changes.push([layout.name,JSON.stringify(values),localStorage.getItem(layout.name)])
    }
    const written=[]
    try {
      for(const row of changes){ localStorage.setItem(row[0],row[1]);written.push(row) }
    } catch {
      for(const [name,,old] of written) old===null?localStorage.removeItem(name):localStorage.setItem(name,old)
      return false
    }
    for(const [name] of changes) cache.delete(name)
    return true
  } catch { return false }
}
