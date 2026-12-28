import { runeItems, runeNames, runeKinds } from './runeLore.js'
import { relics, relicId } from './finds.js'
import { catalog, rank, weapons } from './skillCatalog.js'

export const qualities = [
  { name: 'Gewöhnlich', color: '#e4dfcb', rank: 0 },
  { name: 'Ungewöhnlich', color: '#8cde96', rank: 10 },
  { name: 'Selten', color: '#77ccff', rank: 30 },
  { name: 'Episch', color: '#d7a1ff', rank: 60 },
  { name: 'Legendär', color: '#ffbe59' },
  { name: 'Mythisch', color: '#ff8699' },
]
const families = [
  ['axe', 'axe', ['Streitaxt', 'Bartaxt', 'Spalter', 'Donnerbeil', 'Weltenkeil']],
  ['crossbow', 'crossbow', ['Armbrust', 'Stahlarmbrust', 'Turmwache', 'Schattensporn', 'Zorn der Jagd']],
  ['wand', 'magic', ['Eschenstab', 'Runenstab', 'Sternenast', 'Stab der Gezeiten', 'Erstes Licht']],
  ['sword', 'blade', ['Stahlklinge', 'Wachschwert', 'Falkenschneide', 'Mondstahl', 'Lichtbrecher']],
  ['bow', 'archery', ['Bogen', 'Eibenbogen', 'Regenläufer', 'Sternensehne', 'Flüstern des Nordens']],
  ['rapier', 'fencing', ['Rapier', 'Silberdegen', 'Dorn von Goldhain', 'Nebelnadel', 'Letzter Tanz']],
  ['mace', 'mace', ['Streitkolben', 'Eisenhammer', 'Sturmkolben', 'Basaltstern', 'Glockenschlag']],
  [
    'armor',
    'armor',
    ['Kettenhemd', 'Schuppenpanzer', 'Frostwacht-Harnisch', 'Gewand der Asche', 'Kronenpanzer'],
  ],
  ['shield', 'shield', ['Rundschild', 'Eichenwehr', 'Flutschild', 'Spiegelwall', 'Siegel des Fährbunds']],
  ['helm', 'helm', ['Eisenkappe', 'Helm der Wache', 'Frostwacht-Helm', 'Aschenvisier', 'Kronenhelm']],
  [
    'legs',
    'legs',
    ['Lederhose', 'Schuppenhose', 'Frostwacht-Beinlinge', 'Aschenbeinschutz', 'Kronenbeinschutz'],
  ],
  [
    'boots',
    'boots',
    ['Reisestiefel', 'Jägerstiefel', 'Stiefel der Klippen', 'Stiefel des Sturms', 'Windschritt'],
  ],
  [
    'shoulders',
    'shoulders',
    ['Lederkoller', 'Jägerschultern', 'Klippenplatten', 'Sturmschultern', 'Adlerflügel'],
  ],
  [
    'gorget',
    'gorget',
    ['Lederkragen', 'Ringkragen', 'Frostwacht-Kragen', 'Kehlwehr der Asche', 'Kronenkragen'],
  ],
  ['cloak', 'cloak', ['Wollumhang', 'Nebelumhang', 'Gezeitenmantel', 'Mantel der Nacht', 'Sternenschleier']],
  ['ring', 'ring', ['Kupferring', 'Jagdring', 'Klippenring', 'Sturmring', 'Falkenauge']],
  ['amulet', 'amulet', ['Bernsteinkette', 'Nebelkette', 'Gezeitenkette', 'Kette der Nacht', 'Sternenherz']],
  ['bracers', 'bracers', ['Armschienen', 'Jägerschienen', 'Klippenschienen', 'Sturmschienen', 'Adlerklauen']],
]
export const places = {
  helm: 'Helm',
  shoulders: 'Schulter',
  armor: 'Oberkörper',
  bracers: 'Armschutz',
  legs: 'Hose',
  boots: 'Schuhe',
  gorget: 'Halsschutz',
  amulet: 'Kette',
  ring: 'Ring',
  cloak: 'Umhang',
  shield: 'Schild',
  outfit: 'Kleidung',
  melee: 'Nahkampf',
  ranged: 'Fernkampf',
  magic: 'Zauberstab',
}
export const gear = {}
export const slots = {}
const defense = {
  armor: [2, 3, 5, 7, 9],
  shield: [2, 3, 4, 6, 8],
}
const secondary = { ring: 'attack', amulet: 'spell', cloak: 'regen' }
export const effectNames = {
  guard: 'Schutz',
  attack: '% Waffenschaden',
  spell: '% direkter Zauberschaden',
  regen: '% Manaregeneration',
}
export const numberText = (n) => String(n).replace('.', ',')
export const bonusText = (key, n) => '+' + numberText(n) + (key !== 'guard' ? '' : ' ') + effectNames[key]
export const statText = (v) =>
  v.damage ? v.damage + ' Grundschaden' : bonusText(v.effect, v.value) + (v.power ? ' · ' + v.power : '')
export const sets = []
// A set refers to exact item IDs. Mixing tiers or merely carrying them cannot unlock it.
for (const [family, members, stat, value] of [
  [
    ['Eisenwacht', 'Burgwache', 'Frostwacht', 'Aschenwache', 'Kronenwacht'],
    ['helm', 'armor', 'gorget', 'legs'],
    'guard',
    1,
  ],
  [
    ['Wanderjäger', 'Hainjäger', 'Klippenjäger', 'Sturmjäger', 'Adlerbund'],
    ['shoulders', 'bracers', 'boots', 'ring'],
    'attack',
    2,
  ],
  [
    ['Bernsteinlicht', 'Nebellicht', 'Gezeitenlicht', 'Nachtlicht', 'Sternenlicht'],
    ['cloak', 'amulet'],
    'spell',
    2,
  ],
]) {
  family.forEach((name, tier) => sets.push({ name, ids: members.map((k) => k + (tier || '')), stat, value }))
}
for (const [base, slot, titles] of families) {
  slots[slot] = titles.map((name, tier) => {
    const id = base + (tier || '')
    const damage = weapons[slot]
      ? weapons[slot].d + (slot === 'blade' ? 12 : slot === 'magic' ? 5 : 0) + [0, 4, 9, 15, 23][tier]
      : 0
    const place = weapons[slot]?.group || slot
    const effect = damage ? 'damage' : secondary[slot] || 'guard'
    const value =
      damage || defense[slot]?.[tier] || (effect === 'guard' ? [0.2, 0.4, 0.5, 0.7, 1][tier] : tier + 1)
    const guard = effect === 'guard' ? value : 0
    const needs = damage
      ? [slot]
      : slot === 'shield'
        ? ['parry']
        : secondary[slot]
          ? ['resist']
          : ['armoring', 'combat']
    gear[id] = {
      id,
      base,
      slot,
      place,
      tier,
      name,
      damage,
      guard,
      effect,
      value,
      needs,
      set: sets.find((s) => s.ids.includes(id)),
    }
    return id
  })
}
// Relics are exclusive alternatives, never part of a regular random pool or a set.
for (const [boss, [name, power, glow]] of Object.entries(relics)) {
  const id = relicId(boss)
  gear[id] = { ...gear.ring4, id, name, tier: 5, boss, power, glow, set: undefined }
}
// Valid combined keys are available to direct lookups only. Iterating gear
// must never turn socketed pieces into drops, recipes or shop stock.
export const socketSlots = ['weapon', 'armor', 'bracers', 'boots', 'amulet']
export const socketNames = Object.create(null)
for (const v of Object.values(gear)) {
  const slot = v.damage ? 0 : socketSlots.indexOf(v.place)
  if (slot < 0) continue
  for (const r of Object.values(runeItems)) {
    if (r.slot !== slot || r.tier > v.tier + 1) continue
    const id = v.id + '~' + r.id
    const name = v.name + ' · ' + runeNames[r.id]
    Object.defineProperty(gear, id, { value: { ...v, id, name, plain: v.id, stone: r.id } })
    socketNames[id] = name
  }
}
export function registerSockets(names) {
  for (const [id, value] of Object.entries(socketNames)) Object.defineProperty(names, id, { value })
}

export function activeStone(p, slot) {
  const trial = runeItems[p?.runeTrial?.[slot]]
  if (trial && trial.slot === slot) return trial
  if (!p?.equipment || !p.bag) return
  const place = slot === 0 ? weapons[p.weapon]?.group : socketSlots[slot]
  const stone = gear[p.equipment[place]]?.stone
  if (!stone) return
  const piece = worn(p, place)
  if (piece && (slot || piece.slot === p.weapon)) return runeItems[stone]
}
// One additional boss power. A temporary admin choice takes precedence.
// Other equipped stones keep the underlying legendary stats and word.
export function activeMyth(p) {
  if (p.runeTrial) for (const id of Object.values(p.runeTrial)) if (runeItems[id]?.boss) return runeItems[id]
  for(let i=0;i<5;i++){
    const r=activeStone(p,i)
    if(r?.boss) return r
  }
}
export function runePower(p, kind) {
  const r = activeStone(p, runeKinds[kind].slot)
  return r?.kind === kind ? r.power / 100 : 0
}
export function artCost(p, art) {
  const discount = runePower(p, 'power')
  return discount && art?.sp ? { ...art, sp: Math.round(art.sp * (1 - discount) * 100) / 100 } : art
}

export const required = (v) => [0, 10, 25, 45, 70, 85][v.tier]
const combatKeys = Object.keys(weapons)
export const levelFor = (p, key) =>
  key === 'combat' ? Math.max(...combatKeys.map((k) => rank(p, k))) : rank(p, key)
export const skillTitle = (k) => (k === 'combat' ? 'Höchste Waffenfertigkeit' : catalog[k][0])
export function requirements(v, p) {
  if (!required(v)) return 'Ab Rang 0'
  return v.needs.map((k) => skillTitle(k) + ' ' + (p ? levelFor(p, k) + '/' : '') + required(v)).join(' · ')
}
export const usable = (p, v) => !!v && (!required(v) || v.needs.every((k) => levelFor(p, k) >= required(v)))
// Slots reference stacks. Re-check quantity, slot and current rank even before the next game tick.
export function worn(p, place) {
  const v = gear[p.equipment?.[place]]
  if (v && v.place === place && p.bag[v.id] > 0 && usable(p, v)) return v
}
export const relicOf = (p) => worn(p, 'ring')?.boss
export function equipped(p, slot) {
  const piece = worn(p, weapons[slot]?.group || slot)
  if (piece?.slot === slot) return piece
}
export function prepare(p, v, activate = false) {
  if (!usable(p, v) || !(p.bag[v.id] > 0)) return false
  ;(p.equipment ??= {})[v.place] = v.id
  if (v.damage && (activate || weapons[p.weapon]?.group === v.place)) p.weapon = v.slot
  return true
}
export function reconcile(p) {
  // Old saves are reconciled after training and interrupted test profiles are restored.
  if (!p.loadoutVersion) return
  for (const place of Object.keys(p.equipment || {})) if (!worn(p, place)) delete p.equipment[place]
  if (!weapons[p.weapon] || (weapons[p.weapon].item && !equipped(p, p.weapon)))
    p.weapon = worn(p, 'melee')?.slot || 'blade'
}
export function matching(p, slot) {
  const id = slots[slot]?.findLast((k) => p.bag[k] > 0 && usable(p, gear[k]))
  let best = gear[id]
  for (const key of Object.keys(p.bag)) {
    const v = gear[key]
    if (v?.stone && v.slot === slot && p.bag[key] > 0 && usable(p, v) && (!best || v.tier >= best.tier))
      best = v
  }
  return best
}
export function migrateGear(p) {
  if (p.loadoutVersion >= 1) return
  const previous = p.equipment || {}
  const user = p.death ? { ...p, bag: p.death.bag } : p
  // Only credit the ranks needed by a previously owned chest piece.
  const armor = slots.armor.findLast((id) => user.bag[id] > 0)
  if (armor) p.skills.armoring ??= Math.min(required(gear[armor]), levelFor(p, 'combat'))
  const saved = {}
  const candidates = ['armor', 'shield', ...combatKeys.filter((k) => slots[k])]
  for (const mode of candidates) {
    const choice = gear[previous[mode]]
    const v =
      choice?.slot === mode && user.bag[choice.id] > 0 && usable(user, choice) ? choice : matching(user, mode)
    if (!v) continue
    const old = gear[saved[v.place]]
    if (!old || mode === p.weapon || (old.slot !== p.weapon && v.tier > old.tier)) saved[v.place] = v.id
  }
  p.equipment = saved
  if (p.weapon === 'blade' && saved.melee && gear[saved.melee].slot !== 'blade') delete saved.melee
  p.loadoutVersion = 1
  if (!p.death) reconcile(p)
}
export function setCount(p, set) {
  return set.ids.filter((id) => {
    const v = worn(p, gear[id].place)
    return (v?.plain || v?.id) === id
  }).length
}
export function bonuses(p) {
  const total = { guard: 0, regen: 0, attack: 0, spell: 0, sets: [] }
  const candidates = new Set()
  for (const place of Object.keys(p.equipment || {})) {
    const v = worn(p, place)
    if (!v || v.damage) continue
    total[v.effect] += v.value
    if (v.set) candidates.add(v.set)
  }
  for (const s of candidates)
    if (setCount(p, s) === s.ids.length) {
      total[s.stat] += s.value
      total.sets.push(s)
    }
  total.guard = Math.round(total.guard)
  return total
}
export function accessories(p) {
  return Object.entries(p.equipment || {})
    .filter(
      ([place]) =>
        !['armor', 'shield', 'melee', 'ranged', 'magic'].includes(place) &&
        !(p.hideHelmet && place === 'helm') &&
        worn(p, place),
    )
    .map(([, id]) => gear[id].plain || id)
    .sort()
    .join(',')
}

// Only the model changes. Combat, equipment slots and set bonuses always use worn().
export function equipmentView(p) {
  const armor = equipped(p, 'armor')
  const weapon = equipped(p, p.weapon)
  const shield = p.hideMageShield && p.weapon === 'magic' ? undefined : equipped(p, 'shield')
  return {
    ...(p.keepsakes && {mantle:p.keepsakes.mantle, souvenir:p.keepsakes.souvenir, harness:p.keepsakes.harness}),
    armor: !!armor,
    armorTier: armor?.tier,
    shieldTier: shield?.tier,
    weaponTier: weapon?.tier || 0,
    armorRune: p.runeTrial?.[1] || armor?.stone || (armor && p.enchants?.[armor.id]),
    shieldRune: shield && p.enchants?.[shield.id],
    weaponRune: p.runeTrial?.[0] || weapon?.stone || (weapon && p.enchants?.[weapon.id]),
    bracersRune: activeStone(p, 2)?.id,
    bootsRune: activeStone(p, 3)?.id,
    amuletRune: activeStone(p, 4)?.id,
    accessories: accessories(p) || undefined,
  }
}
