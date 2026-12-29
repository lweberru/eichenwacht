// The first nine letters stay available on the road. T is never a fallback
// theft command while it is a combat binding, even before learning the art.
export const coreKeys = 'QRFCGHTYZ'
export const combatKeys = [...coreKeys + 'BNUPOIKJMLÜÖÄ+ß<']
const plan = {
  magic: [
    'ward','heal','fire','ice','firewall','spring','bolt','meteor','blizzard',
    'burst','chain','vortex','meteors','aegis','invisible','lifeflow','hail','frostfield','chorus',
    'trap','drain','disguise','portal','recall','light',
  ],
  melee: [
    2,4,1,7,16,8,3,23,25,
    9,6,10,22,18,21,5,12,19,24,
    11,20,13,14,15,17,
  ],
  ranged: [
    2,9,1,8,16,18,3,12,24,
    14,6,13,23,19,5,4,10,20,25,
    11,7,15,17,21,22,
  ],
}
export const recommendations = Object.fromEntries(Object.entries(plan).map(([school, ids]) => [
  school, Object.fromEntries(ids.map((id,i) => [
    school === 'magic' ? id : (school === 'melee' ? 'N' : 'F') + String(id).padStart(2,'0'), combatKeys[i],
  ])),
]))

// These point to the existing, context-checked Skills menu, not new actions.
export const fieldKeys = {
  U: ['herbal','Kräuter aufspüren'],
  N: ['camp','Feuer machen'],
  P: ['hide','Verbergen & schleichen'],
  Ü: ['map','Vermessen'],
  Ö: ['music','Musizieren'],
  Ä: ['fish','Angeln'],
  '+': ['meditation','Meditieren'],
  'ß': ['bandage','Verbinden'],
  '<': ['track','Spuren suchen'],
}

const modes = new Map()
const profileKey = p => 'eichenwacht.adventure.' + p.id
export function adventuring(p) {
  if (!p) return false
  if (!modes.has(p.id)) {
    let saved = false
    try { saved = localStorage.getItem(profileKey(p)) === '1' } catch {}
    modes.set(p.id,saved)
  }
  return modes.get(p.id)
}
export function setAdventure(p,on) {
  modes.set(p.id,on)
  try { localStorage.setItem(profileKey(p),on ? '1' : '0') } catch {}
}
export const onRoad = key => coreKeys.includes(key) || !combatKeys.includes(key)
export function profileToggle(e,page) {
  return e.key === 'Tab' && !page && !e.shiftKey && !e.metaKey && !e.ctrlKey && !e.altKey &&
    !e.isComposing && !e.repeat
}
