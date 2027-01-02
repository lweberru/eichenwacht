import { spells } from './world.js'
import { activeSchool, learnedIn, schoolIds, schoolOf } from './martialRack.js'
import { recommendations, adventuring, onRoad, fieldKeys } from './keyProfiles.js'
import { commandInfo } from './bindings.js'
import { pageKeys } from './actions.js'

// Use the printed label on QWERTZ and QWERTY. Movement, combat, chat,
// quick slots and browser/OS modifiers are deliberately outside this list.
const letters = [...'BCEFGHIJKLMNOPQRTUVXYZÄÖÜ']
const keys = [...letters, 'ß', '+', '<', ...letters.map(key => '⇧' + key)]
const actions = { E: 'interact', L: 'torch', T: 'steal', V: 'ride', X: 'will' }
let voice = false
export function reserveSpeechKey(value) {
  voice = !!value
}
export const allowed = key => keys.includes(key) && !(voice && key.endsWith('X'))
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
  const extra = {}, road = {}
  for (const key of keys) {
    const cmd = saved?.$extra?.[key], id = saved?.$road?.[key]
    if (cmd === '' || (commandInfo(cmd) && !schoolOf(cmd))) extra[key] = cmd
    if (id === '' || (commandInfo(id) && (!schoolOf(id) || schoolOf(id) === school))) road[key] = id
  }
  const layout = { name, values, labels, extra, road }
  cache.set(name,layout)
  return layout
}

export function activeKeys(p) {
  return p?.weapon === 'magic' ? 'magic' : activeSchool(p)
}
function normal(key) {
  return actions[key] || (defaultAction(key) ? 'page.'+defaultAction(key) : '')
}
const ownerAt = (layout,key) => layout.values.get(key) || (layout.extra[key] ?? defaultAction(key))

// Legacy profiles share the nine core keys. The first deliberate desk edit
// freezes the other profile, including its empty keys, in the same write.
function effective(p,school,road) {
  const layout = bindings(p,school)
  const mode = road ? 'journey' : 'combat'
  if (layout[mode]) return layout[mode]
  const map = {}
  for (const k of keys) {
    map[k] = road && Object.hasOwn(layout.road,k) ? layout.road[k]
      : road && !onRoad(k) ? (fieldKeys[k] ? 'outdoor.'+k : normal(k))
      : layout.values.get(k) || (layout.extra[k] ?? normal(k))
  }
  const reverse = new Map(keys.filter(k=>map[k]).map(k=>[map[k],k]))
  return layout[mode] = {map,reverse}
}
export function deskBinding(p,school,key,road = adventuring(p)) {
  return allowed(key) ? (school ? effective(p,school,road).map[key] : normal(key)) : ''
}
export function commandKey(p,id,school = activeKeys(p),road = adventuring(p)) {
  const key = school ? effective(p,school,road).reverse.get(id) : keys.find(k=>normal(k)===id)
  return allowed(key) ? key : ''
}
export function defaultHint(p,key) {
  return allowed(key) && normal(key) ? commandKey(p,normal(key)) : key
}
export function setDeskKey(p,school,key,id,from) {
  if (!Object.hasOwn(schoolIds,school) || !allowed(key) || (from && !allowed(from))) return false
  if (id !== '' && (!commandInfo(id) || (schoolOf(id) && schoolOf(id)!==school))) return false
  const road = adventuring(p)
  const map = {...effective(p,school,road).map}
  if (from && map[from] !== id) return false
  if (from) map[from] = map[key]
  else if (id) for (const k of keys) if (map[k] === id) map[k] = ''
  map[key] = id
  const data = keyMap(p,school)
  data.$road = road ? map : effective(p,school,true).map
  if (!road) {
    for (const cmd of schoolIds[school]) data[cmd] = ''
    data.$extra = {}
    for (const [k,cmd] of Object.entries(map)) {
      if (cmd && schoolOf(cmd)) data[cmd] = k
      else if (cmd !== normal(k)) data.$extra[k] = cmd
    }
  }
  return saveMap(p,school,data)
}
export function reservedCombatKey(p,key) {
  return !!schoolOf(deskBinding(p,activeKeys(p),key))
}
export function abilityKey(p,id,full = false) {
  const school = schoolOf(id)
  return school ? commandKey(p,id,school,!full && adventuring(p)) : ''
}

export function keyChoices(p,id) {
  const layout = bindings(p,schoolOf(id))
  if (layout.choices?.voice === voice && layout.choices.id === id) return layout.choices
  const free = [], taken = []
  for (const key of keys) {
    if (!allowed(key)) continue
    const owner = ownerAt(layout,key)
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
  const owner = ownerAt(layout,key)
  if (owner && owner !== id && owner !== replace) return false
  // Write before updating either cache. A storage error must leave both
  // shortcuts usable. Save explicit blanks to keep removed defaults cleared.
  const data = keyMap(p,school)
  const previous = layout.values.get(key)
  if (previous) data[previous] = ''
  if (data.$extra) delete data.$extra[key]
  data[id] = key
  return saveMap(p,school,data)
}

export function assignedAbility(p,key,shift = false) {
  const school = activeKeys(p)
  if (!school) return
  const id = (shift && deskBinding(p,school,'⇧'+key)) || deskBinding(p,school,key)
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
  const {labels,extra,road} = bindings(p,school)
  const data = Object.fromEntries(schoolIds[school].map(id => [id,labels.get(id) || '']))
  if (Object.keys(extra).length) data.$extra = {...extra}
  if (Object.keys(road).length) data.$road = {...road}
  return data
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
  if (!current.$road && !current.$extra && schoolIds[school].every(k => current[k] === (recommendations[school][k]||''))) return true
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
  for(const school of Object.keys(schoolIds)) data[school]=keyMap(p,school)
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
      for (const k of ['$road','$extra']) values[k]=saved.data[school][k]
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
