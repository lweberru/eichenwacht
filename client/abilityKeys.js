import { spells } from './world.js'
import { activeSchool, learnedIn, schoolIds, schoolOf } from './martialRack.js'
import { recommendations, adventuring, onRoad } from './keyProfiles.js'
import { pageKeys } from './actions.js'

// Use the printed label on QWERTZ and QWERTY. Movement, combat, chat,
// quick slots and browser/OS modifiers are deliberately outside this list.
const letters = [...'BCEFGHIJKLMNOPQRTUVXYZÄÖÜ']
const keys = [...letters, 'ß', '+', '<', ...letters.map(key => '⇧' + key)]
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
    const key = saved ? (saved[id] ?? spells[id]?.shortcut) : recommendations[school][id]
    if (keys.includes(key) && !values.has(key)) values.set(key,id)
  }
  const labels = new Map([...values].map(([key,id]) => [id,key]))
  const layout = { name, values, labels }
  cache.set(name,layout)
  return layout
}

export function activeKeys(p) {
  return p?.weapon === 'magic' ? 'magic' : activeSchool(p)
}
export function reservedCombatKey(p,key) {
  const school = activeKeys(p)
  return school && bindings(p,school).values.has(key) && (!adventuring(p) || onRoad(key))
}
export function abilityKey(p,id,full = false) {
  const school = schoolOf(id)
  const key = school && bindings(p,school).labels.get(id)
  return key && allowed(key) && (full || !adventuring(p) || onRoad(key)) ? key : ''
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
  const school = activeKeys(p)
  if (!school || (voice && key === 'X') || (adventuring(p) && !onRoad(key))) return
  const { values } = bindings(p,school)
  const id = (shift && values.get('⇧'+key)) || values.get(key)
  if (id && learnedIn(p,school)?.includes(id)) return id
}

export function pressedAbility(p,event) {
  if (!p || event.repeat || event.altKey || event.ctrlKey || event.metaKey || event.isComposing) return
  const key = eventLetter(event)
  return assignedAbility(p,key,event.shiftKey)
}

// The printed DE label stays stable while running. The same six positions
// can also be reached on ANSI keyboards. Leave the classic attacks alone.
export function eventLetter(event) {
  const key = event.key
  if (key === 'ß' || key === 'ẞ') return 'ß'
  if (event.code === 'Minus' && key === '?') return 'ß'
  if (key === '>') return '<'
  if (key === '*' && event.code === 'BracketRight') return '+'
  const ansi = { BracketLeft:'Ü', BracketRight:'+', Semicolon:'Ö', Quote:'Ä', Equal:'<', Minus:'ß', IntlBackslash:'<' }
  if (key === '+' && event.code === 'Equal') return '<'
  return keys.includes(key.toUpperCase()) ? key.toUpperCase() : ansi[event.code] || key.toUpperCase()
}

export function keyMap(p,school) {
  const {labels} = bindings(p,school)
  return Object.fromEntries(schoolIds[school].map(id => [id,labels.get(id) || '']))
}
function saveMap(p,school,data) {
  const {name} = bindings(p,school)
  try { localStorage.setItem(name,JSON.stringify(data)) } catch { return false }
  cache.delete(name)
  return true
}
// A swap also works with a locked ability. It only plans the key for later,
// never unlocks the ability or alters a favourite, quick slot or weapon.
export function swapKeys(p,school,a,b) {
  if (a === b || !allowed(a) || !allowed(b)) return false
  const {values} = bindings(p,school)
  const first = values.get(a), second = values.get(b)
  if (!first || !second) return false
  return saveMap(p,school,{...keyMap(p,school), [first]:b, [second]:a})
}
export function useRecommended(p,school) {
  const {name} = bindings(p,school)
  const current = keyMap(p,school)
  if (schoolIds[school].every(k => current[k] === (recommendations[school][k]||''))) return true
  try { localStorage.setItem(name+'.previous',JSON.stringify(current)) } catch { return false }
  return saveMap(p,school,recommendations[school])
}
export function previousMap(p,school) {
  try {
    const data = JSON.parse(localStorage.getItem(bindings(p,school).name+'.previous'))
    const used = new Set()
    for (const id of schoolIds[school]) {
      const key = data[id]
      if (key && (!keys.includes(key) || used.has(key))) return
      if (typeof key !== 'string') return
      used.add(key)
    }
    return data
  } catch {}
}
export function undoRecommended(p,school) {
  const data = previousMap(p,school)
  return !!data && saveMap(p,school,data)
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
