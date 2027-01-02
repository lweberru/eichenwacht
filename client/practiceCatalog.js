import { schoolIds } from './martialRack.js'
import { arts } from './martial.js'
import { weapons } from './progression.js'
import { frostLance } from './pvpMagic.js'
import { spells, SPEED } from './world.js'
import { species } from './depths.js'
import { paths, pathForAction, trainedArt, actionPower, trapRadius } from './masteries.js'
import { defaults, tuned, zone } from './spellBalance.js'
import { castTime, techniques, impactTime, timing } from './combat.js'

export const tabs = { magic: 'Magier', melee: 'Krieger', ranged: 'Jäger', weapons: 'Waffen' }
const walks = [
  { title: 'Gehen', speed: SPEED },
  { title: 'Sprinten', speed: SPEED * 1.56 },
  { title: 'Ork', speed: species.orc.speed, type: 'orc' },
  { title: 'Wolf', speed: 4, type: 'wolf' },
]
export const catalog = []
for (const [tab, weapon] of Object.entries({ magic: 'magic', melee: 'blade', ranged: 'archery' })) {
  for (const id of schoolIds[tab]) {
    const path = pathForAction(id)
    catalog.push({
      tab,
      id,
      weapon,
      path,
      group: path ? paths[path][0] : 'Allgemein',
      name: (tab === 'magic' ? spells : arts)[id].name,
      query: (tab === 'magic' ? 'zauber=' : 'kunst=') + id,
    })
  }
}
for (const [weapon, w] of Object.entries(weapons)) {
  for (const [i, skill] of [null, ...techniques[weapon]].entries()) {
    catalog.push({
      tab: 'weapons',
      weapon,
      group: w.name,
      slot: i - 1,
      skill,
      name: skill?.name || 'Standardangriff',
      query: 'waffe=' + weapon + '&angriff=' + i,
    })
  }
}
walks.forEach((gait, i) =>
  catalog.push({
    tab: 'weapons',
    weapon: 'blade',
    group: 'Bewegung',
    name: gait.title,
    gait,
    query: 'bewegung=' + i,
  }),
)

export function fromLink(params) {
  const match = key => catalog.find(item => item.query === key)
  return (
    match('kunst=' + params.get('kunst')) ||
    match('zauber=' + params.get('zauber')) ||
    (params.has('bewegung') && (match('bewegung=' + params.get('bewegung')) || match('bewegung=0'))) ||
    (params.has('waffe') && match('waffe=' + params.get('waffe') + '&angriff=' + (params.get('angriff') || 0))) ||
    match('zauber=fire')
  )
}

// A fixed, fully trained demonstrator. Only the selected path changes. Timings
// come from the game defaults, never from an individual world's live overrides.
export function preview(item, points) {
  const { id, weapon, path, tab, slot, skill } = item
  const p = {
    id: 'hero',
    type: 'player',
    x: 0,
    z: 0,
    weapon,
    stats: { str: 50, dex: 50, int: 100, agi: 50 },
    skills: { [weapon]: 100 },
    bag: {},
    mastery: { plan: path ? { [path]: points } : {} },
    pathGlow: path && points >= 25 ? { paths: [path], stage: Math.floor(points / 25) } : undefined,
  }
  const spell = tab === 'magic' && tuned(p, id)
  const field = spell && zone(p, id)
  const art = id && !spell ? trainedArt(p, id, arts[id]) : undefined
  const trap = id === 'F04' || id === 'trap' || id === 'F17' || (id === 'F22' && points >= 10)
  const radius = art?.field
    ? art.radius * trapRadius(path === 'trapper' ? points : 0) + (id === 'F17' && points >= 50 ? 0.3 : 0)
    : art?.radius
  const melee = weapons[weapon].group === 'melee'
  const ally = art?.target === 'ally' || ['heal', 'ward', 'lifeflow', 'spring', 'chorus', 'aegis'].includes(id)
  const enemy =
    !item.gait &&
    !ally &&
    (spell ? !!(spell.power || field || id === 'bloodmark') : !art || art.target !== 'self' || id === 'F04')
  const distance =
    enemy || ally
      ? id === 'F04'
        ? 0
        : ['N03', 'N15'].includes(id)
          ? 5
          : melee
            ? 1.7
            : skill?.effect === 'freeze'
              ? 2.8
              : field
                ? 6
                : ally
                  ? 3.4
                  : 4.8
      : 0
  const release = spell ? castTime(p, id) : art ? art.windup + (art.travel || 0) : 0
  const fx = spell ? id : melee ? 'swing' : weapon === 'magic' ? 'spark' : 'arrow'
  const motion = spell
    ? { weapon: 'spell', spell: id, slot: spell.power || field || id === 'bloodmark' ? 0 : 1, ms: 690 }
    : art
      ? { weapon, slot: -1, art: id, ms: melee ? art.recovery : 0 }
      : { weapon, slot, ms: timing(weapon, slot) }
  const projectile =
    !art || (art.target === 'enemy' && id !== 'F05') || art.target === 'area' || ['F18', 'F21'].includes(id)
  const flight = projectile ? impactTime(fx, motion) : 0
  const impact = release + (trap ? 1800 : flight)
  const last = release + ((art?.hits || 1) - 1) * (art?.interval || 0)
  const stun = id === 'ice' && points >= frostLance.points ? frostLance.monsterMs : id === 'F04' && points >= 25 ? 4000 : id === 'N10' ? 3000 : id === 'N22' ? 2000 : 0
  const frost =
    field?.slow ||
    (id === 'ice'
      ? 4500 + (points >= 10 ? 100 : 0)
      : id === 'blizzard'
        ? 6000
        : skill?.effect === 'freeze'
          ? 3000
          : 0)
  const base = spell && defaults(id)
  let duration = art?.duration || (base?.duration || 0) * 1000
  if (id === 'ward' || id === 'gust' || id === 'bloodmark') duration *= actionPower(p, id)
  if (id === 'gust' && points >= 50) duration += 250
  if (id === 'bloodmark' && points >= 25) duration += 1000
  // A trap is triggered by our actor. Long utility buffs only show their opening.
  if (id === 'F19') duration = 15000 * actionPower(p, id)
  if (id === 'N02' && points >= 10) duration += 300
  if (id === 'F05') duration = duration * actionPower(p, id) + (points >= 25 ? 1000 : 0)
  const sustained =
    ['spring', 'ward', 'lifeflow', 'aegis', 'portal', 'veil'].includes(id) || field || (art && id !== 'F19')
  const shown = trap ? 1800 + (id === 'trap' ? 690 : id === 'F04' ? 4000 : duration) : sustained ? duration : 0
  const ms = last + Math.max(motion.ms, art?.recovery || 0, flight + 1050, flight + Math.max(stun, frost), shown)
  return {
    ...item,
    p,
    spell,
    field,
    art,
    projectile,
    trap,
    radius,
    ally,
    enemy,
    distance,
    fx,
    motion,
    release,
    flight,
    impact,
    last,
    duration,
    stun,
    frost,
    ms,
    cooldown: base?.cooldown ?? art?.cooldown ?? skill?.seconds,
  }
}
