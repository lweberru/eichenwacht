// v2. Stable order, independent of translations and inventory order.
// Only x/mask leave this module's consumers for training. Commands are ephemeral.
import { newMagic, paths, mastery, sacrifice } from '../client/masteries.js'
import { tuned } from '../client/spellBalance.js'
import { leagueLock } from '../client/arenaRooms.js'
import { dist, spells } from '../client/world.js'
import { maxima, rank, weapons } from '../client/progression.js'
import {
  attackCost,
  techniqueRange,
  techniques,
  remaining,
  thresholds,
  wears,
  weaponKey,
  thresholdWear,
} from '../client/combat.js'
import { arts, availableSupply } from '../client/martial.js'
import { activeEnchants, spellMana } from '../client/enchanting.js'
import { artCost, equipped } from '../client/gear.js'
import { zonesOfMagic } from '../client/elements.js'
import { species } from '../client/depths.js'
import { swimming } from '../client/land.js'
import { inDarkness } from '../client/exploration.js'
import { possibleArt } from './martial.js'
import { groupTargets, supportProblem } from './combat.js'
import { teamTarget } from './warrior.js'
import { teamRole } from './teamRoles.js'

export const modes = ['blade', 'axe', 'mace', 'fencing', 'wrestle', 'archery', 'crossbow', 'magic']
const school = (letter) => Array.from({ length: 25 }, (_, i) => letter + String(i + 1).padStart(2, '0'))
export const books = {
  magic:
    'fire heal ice ward bolt spring recall lifeflow light portal firewall frostfield vortex trap hail meteors invisible disguise chorus aegis burst drain chain blizzard meteor'.split(
      ' ',
    ),
  ranged: school('F'),
  melee: school('N'),
}
export const extraBook=Object.keys(newMagic)
export const magicV3=[...books.magic,...extraBook]
export const support = ['heal', 'lifeflow', 'ward']
export const drinks = ['potion', 'mana', 'energy', 'swiftness', 'ironhide', 'might', 'renewal', 'insight']
export const inputs = 132,
  outputs = 43
const ratio = (p) => p.hp / maxima(p).hp
export function allies(g, p) {
  if (!p.team) return []
  return (g.teams.groups[p.team] || [])
    .map((id) => g.online.get(id)?.p)
    .filter((q) => q && q.team === p.team && teamTarget(g, p, q, 34))
    .sort((a, b) => ratio(a) - ratio(b) || dist(p, a) - dist(p, b))
}

export function slot(p, key, target) {
  if (typeof key !== 'string') return key
  if (key === 'will') return 33
  if (key === 'leap') return 34
  if (drinks.includes(key)) return 35 + drinks.indexOf(key)
  if (support.includes(key) && target !== p) return 30 + support.indexOf(key)
  const i = books[weapons[p.weapon].group].indexOf(key)
  return i < 0 ? -1 : i + 5
}

// Shared admission checks. Duel opponents are players and have no monster features.
export function battleOptions(g, s, foe, party, point, extended=false) {
  const { p } = s,
    now = g.now,
    mode = p.weapon,
    group = weapons[mode].group
  const magic = group === 'magic',
    book = extended && magic ? magicV3 : books[group],
    level = rank(p, mode)
  const ready = (key) => !remaining(p, key, now)
  const open = !(
    s.next > now ||
    s.art ||
    p.stunnedUntil > now ||
    p.death ||
    p.hp <= 0 ||
    p.jail ||
    p.trip ||
    p.room ||
    s.away
  )
  const voice = !(p.silencedUntil > now),
    attack = !(p.fortressUntil > now)
  const water = !p.boat && swimming(p, g.elements.ice)
  const full = maxima(p),
    ench = activeEnchants(p),
    d = dist(p, foe)
  const commands = Array(extended ? 51 : outputs).fill(null)
  const canHit = open && attack && g.hunts.canHit(p, foe) && g.enemy(p, foe.id, 34, undefined, foe) === foe
  const nearby = party.filter((q) => q !== p && !supportProblem(g, p, q))
  const patient = nearby[0]
  if (open && attack && !water && !(p.boat && group === 'melee')) {
    for (let i = -1; i < 3; i++) {
      const t = techniques[mode][i]
      const range = techniqueRange(mode, t)
      if (d > range || (magic ? p.mp : p.sp) < attackCost(p, mode, t)) continue
      if (
        !canHit &&
        !(
          t?.area?.shape === 'circle' &&
          g.hunts.canHit(p, foe) &&
          g.enemy(p, foe.id, range, undefined, foe, true) === foe
        )
      )
        continue
      if (
        t &&
        (!voice ||
          level < thresholds[i] ||
          !ready('maneuver' + i) ||
          (magic && !availableSupply(p, 'herb')) ||
          (group === 'ranged' && !availableSupply(p, 'arrow')) ||
          (wears(mode) && p.wear?.[weaponKey(p)] >= thresholdWear))
      )
        continue
      commands[i + 2] = { op: 'act', key: 1, id: foe.id, ...(t ? { special: i } : {}) }
    }
  }
  const learned = [],
    stock = []
  for (const [i, key] of book.entries()) {
    const rule = magic ? tuned(p,key,g.rules?.spellBalance) : artCost(p, arts[key])
    const known = (magic ? p.book : p.arts)?.includes(key) === true
    learned.push(Number(known))
    const budget = p.leagueFighter ? 5 : Math.min(
      5,
      ...Object.entries(rule.cost)
        .filter(([, n]) => n > 0)
        .map(([k, n]) => Math.floor(availableSupply(p, k) / n)),
    )
    stock.push(known ? budget / 5 : 0)
    if (!known || !open || !voice || !budget || leagueLock(p, key)) continue
    if (!magic) {
      if (!g.martial) continue
      const target =
        rule.target === 'enemy'
          ? foe
          : rule.target === 'ally'
            ? party.find((q) => teamTarget(g, p, q, rule.range))
            : p
      let ground = rule.target === 'ground' ? point || { x: foe.x, z: foe.z } : undefined
      // Place trained spikes between the hunter and the pursuer before validation.
      if (!point && key === 'F22' && d >= 7 && d <= 17 && mastery(p, 'trapper') >= 10 && weapons[foe.weapon]?.group === 'melee')
        ground = { x: p.x + (foe.x - p.x) * 0.1, z: p.z + (foe.z - p.z) * 0.1 }
      if (target && possibleArt(g, s, key, target, ground))
        commands[i + 5] = {
          op: 'art',
          art: key,
          ...(target === p ? {} : { id: target.id }),
          ...(ground ? { point: ground } : {}),
        }
      continue
    }
    if (!ready(key) || level < rule.level || p.mp < spellMana(rule, ench)) continue
    if (water && !['heal', 'lifeflow', 'spring', 'chorus', 'ward', 'light'].includes(key)) continue
    if(sacrifice(p,key) && p.hp<(0.15+sacrifice(p,key))*full.hp)continue
    const hostile = key==='bloodmark'||rule.power || Object.hasOwn(zonesOfMagic, key)
    if (hostile && (!attack || !canHit || d > rule.range)) continue
    if (Object.hasOwn(zonesOfMagic, key) && !g.fields.prepare(p, key, rule.range, undefined, foe)) continue
    if ((key === 'chorus' || key === 'aegis') && !groupTargets(g, p, key).length) continue
    if (key === 'recall' && p.lastHit && now - p.lastHit < 10000) continue
    if (key === 'portal' && (!p.team || g.arena)) continue
    const command = { op: 'cast', spell: key }
    if (support.includes(key)) {
      const q = nearby.find(
        (q) =>
          (key !== 'ward' || !(q.ward > now)) &&
          (!g.arena || key !== 'lifeflow' || !(q.lifeflow?.until > now)),
      )
      if (q) commands[30 + support.indexOf(key)] = { ...command, id: q.id }
      if (key === 'ward' && p.ward > now) continue
      command.id = p.id
    }
    if (hostile) command.id = foe.id
    commands[i<25?i+5:i+18] = command
  }
  if (g.martial && ready('will') && p.hp > 0) commands[33] = { op: 'will' }
  if (
    !s.art &&
    !s.saddle &&
    !p.room &&
    !p.boat &&
    !water &&
    p.sp >= 7 &&
    ready('leap') &&
    !(p.rootUntil > now || p.stunnedUntil > now)
  )
    commands[34] = { op: 'leap' }
  if (open)
    for (const [i, key] of drinks.entries()) {
      if (!availableSupply(p, key)) continue
      if (key === 'potion') {
        if (ready(key) && p.hp < full.hp) commands[35] = { op: 'act', key: 8 }
      } else {
        const stat = key === 'mana' ? 'mp' : key === 'energy' ? 'sp' : null
        if (stat ? ready('drink:' + key) && p[stat] < full[stat] : !(p[key] > now))
          commands[i + 35] = { op: 'drink', item: key }
      }
    }
  return { commands, learned, stock, full, mode, d, level, patient }
}

export function observeBattle(g, s, foes, foe = foes[0], party = allies(g, s.p), point, extended=false) {
  const { p } = s,
    { now } = g
  const { commands, learned, stock, full, mode, d, level, patient } = battleOptions(g, s, foe, party, point,extended)
  const mask = commands.map((cmd, i) => i === 0 || !!cmd)
  const role = teamRole(g, p)
  const x = [
    p.hp / full.hp,
    p.mp / full.mp,
    p.sp / full.sp,
    foe.hp / (foe.max || maxima(foe).hp),
    d / 34,
    foes.length / 5,
    Number(foe.slow > now),
    ((s.next || 0) - now) / 1600,
    level / 100,
    Number(!!foe.elite),
    party.length / 3,
    patient ? ratio(patient) : 1,
    Number(patient?.ward > now),
    Number(patient?.lifeflow?.until > now),
    Number(p.ward > now),
    Number(p.stunnedUntil > now || p.rootUntil > now || p.silencedUntil > now),
    ...modes.map((k) => Number(mode === k)),
    ...['tank', 'damage', 'heal'].map((k) => Number(role === k)),
    ...learned.slice(0,25),
    ...stock.slice(0,25),
    full.hp / 380,
    full.mp / 250,
    (equipped(p, mode)?.damage || weapons[mode].d) / 65,
    (equipped(p, 'armor')?.guard || 0) / 12,
    Number(!!species[foe.type]?.range),
    (foe.strike || species[foe.type]?.dmg || 0) / 60,
    Math.log2(1 + (foe.max || maxima(foe).hp)) / 15,
    Number(foe.target === p.id),
    Number(p.lifeflow?.until > now),
    Number(inDarkness(p, now, g.fires)),
    // Tactical orders are supplied by the offline lab only. Never infer them from the chosen spell.
    0,
    0,
    0,
    ...mask.slice(1,43).map(Number),
    ...(extended ? [
      ...extraBook.map((_,i)=>learned[i+25]||0), ...extraBook.map((_,i)=>stock[i+25]||0),
      ...Object.keys(paths).map(id=>mastery(p,id)/100),
      Number(p.bloodMark?.target===foe.id && p.bloodMark.until>now),
      Number(p.lightSparkUntil>now),Number(p.hp>=0.19*full.hp),Number(p.finish?.until>now),
      ...mask.slice(43).map(Number),
    ]:[]),
  ].map((v) => Math.max(0, Math.min(1, Math.round(v * 100) / 100)))
  return { x, mask, commands }
}
// A separate observation format. Never feed an extended row to an installed v2 net.
export const masterySchema={version:3,inputs:169,outputs:51}
export const observeMastery=(g,s,foes,foe=foes[0],party=allies(g,s.p),point)=>
  observeBattle(g,s,foes,foe,party,point,true)
