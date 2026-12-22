import test from 'node:test'
import assert from 'node:assert/strict'
import { Game } from '../server/game.js'
import { activeEnchants } from '../client/enchanting.js'
import {
  gear,
  places,
  slots,
  sets,
  prepare,
  armament,
  bonuses,
  worn,
  reconcile,
  usable,
  requirements,
} from '../client/equipment.js'
import { binding, shortcut } from '../client/bindings.js'
import { regeneration, spellDamage } from '../client/vitals.js'
import { characterSheet, equipmentAction } from '../client/character.js'
import { names, price, recipes, spells, skills } from '../client/world.js'
import { ranking } from '../server/survival.js'
import { treasure } from '../server/rewards.js'
function session() {
  const g = new Game({ spawns: [] })
  const p = g.create('one', 'Marlis')
  const s = g.login('one', () => {})
  const op = (op, opts = {}) => {
    g.now += 500
    g.handle(s, { op, ...opts })
  }
  const give = (...ids) => {
    for (const id of ids) p.bag[id] = 1
  }
  const put = (...ids) => {
    give(...ids)
    for (const item of ids) op('equip', { item })
  }
  return { g, p, s, op, give, put }
}
test('Only worn slots count. Dedicated weapon keys follow replacements without changing the active category', () => {
  const { p, put, give, op, s } = session()
  give('sword', 'bow', 'ring', 'helm', 'wand')
  assert.equal(armament(p).weapon, undefined)
  assert.equal(armament(p).guard, 0)
  assert.ok(shortcut(p, 'ranged').locked)
  s.next = Number.MAX_SAFE_INTEGER
  put('sword', 'bow', 'wand', 'crossbow')
  const slots = () => [1, 2, 3].map((i) => shortcut(p, binding(p, i)).image)
  assert.deepEqual(slots(), ['sword', 'crossbow', 'wand'])
  assert.equal(p.weapon, 'blade')
  op('weapon', { item: 'archery', group: 'ranged' })
  assert.equal(p.weapon, 'blade')
  op('weapon', { item: 'crossbow', group: 'ranged' })
  put('axe')
  assert.equal(p.weapon, 'crossbow')
  assert.deepEqual(slots(), ['axe', 'crossbow', 'wand'])
  op('bind', { slot: 1, item: 'heal' })
  put('sword')
  assert.equal(binding(p, 1), 'heal')
  op('unequip', { place: 'ranged', item: 'bow' })
  assert.equal(p.weapon, 'crossbow')
  op('unequip', { place: 'ranged', item: 'crossbow' })
  assert.equal(p.weapon, 'blade')
  assert.ok(shortcut(p, 'ranged').locked)
  assert.equal(s.next, Number.MAX_SAFE_INTEGER)
})
test('Helmet and mage shield visibility is shared, independent per character and purely cosmetic', () => {
  const { g, p, s, put, op } = session()
  const other = g.create('two', 'Fenna')
  const observer = g.login('two', () => {})
  const model = (session) => g.snapshot(session).entities.find((e) => e.id === p.id)
  put('helm', 'armor', 'gorget', 'legs', 'shield', 'wand', 'sword')
  op('weapon', { item: 'magic', group: 'magic' })
  p.enchants = { shield: 'ward' }
  const kit = { ...p.equipment }
  const stats = armament(p)
  const enchant = activeEnchants(p)
  assert.equal(bonuses(p).sets.length, 1)
  assert.equal(model(s).accessories, 'gorget,helm,legs')
  assert.equal(model(s).shieldTier, 0)
  op('gearVisibility', { item: 'helm', hidden: true, id: other.id })
  assert.equal(model(observer).accessories, 'gorget,legs')
  assert.equal(model(observer).shieldRune, 'ward')
  op('gearVisibility', { item: 'shield', hidden: true })
  for (const viewer of [s, observer]) {
    assert.equal(model(viewer).accessories, 'gorget,legs')
    assert.equal(model(viewer).shieldTier, undefined)
    assert.equal(model(viewer).shieldRune, undefined)
    assert.equal(model(viewer).weapon, 'magic')
  }
  assert.equal(other.hideHelmet, undefined)
  assert.equal(other.hideMageShield, undefined)
  assert.deepEqual(p.equipment, kit)
  assert.deepEqual(armament(p), stats)
  assert.deepEqual(activeEnchants(p), enchant)
  assert.equal(bonuses(p).sets.length, 1)
  op('weapon', { item: 'blade', group: 'melee' })
  assert.equal(model(observer).shieldRune, 'ward')
  assert.equal(model(observer).shieldTier, 0)
  assert.equal(model(observer).accessories, 'gorget,legs')
  op('weapon', { item: 'magic', group: 'magic' })
  assert.equal(model(observer).shieldTier, undefined)
})
test('Appearance persists through login and gear changes, rejects invalid settings and can be reset', () => {
  const { g, p, put, op } = session()
  op('gearVisibility', { item: 'helm', hidden: 'false' })
  op('gearVisibility', { item: 'armor', hidden: true })
  assert.equal(p.hideHelmet, undefined)
  assert.equal(p.hideMageShield, undefined)
  for (const item of ['helm', 'shield']) op('gearVisibility', { item, hidden: true })
  Object.assign(p.skills, { armoring: 100, magic: 100, parry: 100 })
  put('helm4', 'shield4', 'wand')
  op('weapon', { item: 'magic', group: 'magic' })
  const copy = new Game(structuredClone(g.db))
  const s = copy.login('one', () => {})
  const model = () => copy.snapshot(s).entities.find((e) => e.id === p.id)
  assert.equal(model().accessories, undefined)
  assert.equal(model().shieldTier, undefined)
  copy.handle(s, { op: 'gearVisibility', item: 'helm', hidden: false })
  assert.equal(model().accessories, 'helm4')
  assert.equal(model().shieldTier, undefined)
  copy.handle(s, { op: 'gearVisibility', item: 'shield', hidden: false })
  assert.equal(model().shieldTier, 4)
})
test('Combat locks direct changes, all weapon slots and quick equipment until the last combat timer ends', () => {
  const { g, p, put, give, op } = session()
  Object.assign(p, { x: 95, z: -227 })
  put('sword', 'bow', 'wand')
  give('axe', 'crossbow', 'helm')
  const originally = { ...p.equipment }
  g.engage(p)
  op('weapon', { item: 'magic', group: 'magic' })
  op('weapon', { item: 'wrestle' })
  op('equip', { item: 'axe', place: 'melee' })
  op('equip', { item: 'bow', activate: true })
  op('equip', { item: 'crossbow', place: 'ranged' })
  for (const [place, item] of Object.entries(originally)) op('unequip', { place, item })
  assert.equal(p.weapon, 'blade')
  assert.deepEqual(p.equipment, originally)
  for (const k of ['ranged', 'magic', 'axe'])
    assert.match(shortcut(p, k, g.now).reason, /Kampfende/)
  assert.match(characterSheet(p, g.now, { item: 'sword' }), /Im Kampf gesperrt/)
  op('equip', { item: 'helm' })
  assert.equal(p.equipment.helm, 'helm')
  g.hurt(p, 1)
  g.now += 11499
  op('weapon', { item: 'archery' })
  assert.equal(p.weapon, 'blade')
  g.now++
  assert.equal(shortcut(p, 'ranged', g.now).locked, false)
  op('weapon', { item: 'archery' })
  assert.equal(p.weapon, 'archery')
  g.hit(p, { type: 'wolf', hp: 100, x: 95, z: -225 }, 1)
  op('unequip', { place: 'ranged', item: 'bow' })
  assert.equal(p.weapon, 'archery')
  assert.equal(p.equipment.ranged, 'bow')
})
test('Legacy save keeps the chosen tier, active weapon, inventory and custom keys. Only the first migration seeds armour training', () => {
  const { g, p, give } = session()
  delete p.loadoutVersion
  Object.assign(p.skills, { archery: 58, blade: 70, parry: 38 })
  give('sword3', 'sword4', 'bow', 'bow3', 'armor4', 'shield2', 'crossbow')
  Object.assign(p, {
    weapon: 'archery',
    equipment: { blade: 'sword3', archery: 'bow' },
    quick: { 2: 'heal' },
  })
  const original = structuredClone(p.bag)
  const copy = new Game(structuredClone(g.db)),
    q = copy.db.players.one
  assert.equal(q.skills.armoring, 70)
  assert.deepEqual(q.equipment, { melee: 'sword3', ranged: 'bow', armor: 'armor4', shield: 'shield2' })
  assert.equal(q.weapon, 'archery')
  assert.equal(binding(q, 2), 'heal')
  assert.deepEqual(q.bag, original)
  q.skills.armoring = 12
  delete q.equipment.armor
  const r = new Game(structuredClone(copy.db)).db.players.one
  assert.equal(r.skills.armoring, 12)
  assert.deepEqual(r.equipment, q.equipment)
  assert.deepEqual(r.bag, original)
})
test('Server rejects incorrect slots, missing stock and either insufficient skill. Armor is trained once per real incoming hit', () => {
  const { g, p, op, give, put } = session()
  give('helm2', 'shield1', 'cloak1')
  op('equip', { item: 'helm2', place: 'ring' })
  op('equip', { item: 'helm' })
  assert.deepEqual(p.equipment, {})
  p.skills.armoring = 25
  op('equip', { item: 'helm2' })
  assert.ok(!p.equipment.helm)
  p.skills.magic = 25
  p.skills.armoring = 24
  op('equip', { item: 'helm2' })
  assert.ok(!p.equipment.helm)
  p.skills.armoring = 25
  op('equip', { item: 'helm2', place: 'ring' })
  assert.ok(!p.equipment.helm)
  op('equip', { item: 'helm2', place: 'helm' })
  assert.equal(p.equipment.helm, 'helm2')
  for (const item of ['cloak1', 'shield1']) op('equip', { item })
  assert.ok(!p.equipment.cloak && !p.equipment.shield)
  put('armor', 'legs')
  g.hurt(p, 14)
  assert.equal(p.practice.armoring, 1)
  p.skills.magic = 24
  assert.equal(worn(p, 'helm'), undefined)
  reconcile(p)
  assert.equal(p.equipment.helm, undefined)
  assert.equal(p.bag.helm2, 1)
})
test('Every combination needs the exact named pieces. Replacements, sale and rank loss break sets immediately', () => {
  const { p, give } = session()
  for (const key of Object.keys(skills)) p.skills[key] = 100
  assert.equal(sets.length, 15)
  for (const set of sets) {
    p.equipment = {}
    give(...set.ids)
    for (const id of set.ids) assert.ok(prepare(p, gear[id]))
    assert.deepEqual(bonuses(p).sets, [set])
    const id = set.ids[0],
      v = gear[id]
    const other = slots[v.slot][(v.tier + 1) % 5]
    give(other)
    prepare(p, gear[other])
    assert.deepEqual(bonuses(p).sets, [])
    prepare(p, v)
    delete p.bag[id]
    assert.deepEqual(bonuses(p).sets, [])
  }
})
test('Full legendary equipment respects the old protection and ranking ceilings. Bonuses affect actual weapon, spell and regeneration formulas', () => {
  const { g, p, put } = session()
  for (const k of Object.keys(skills)) p.skills[k] = 100
  put('sword4', 'wand4', 'bow4')
  const damage = armament(p).damage
  const spell = spellDamage(p, spells.fire, 0, 4)
  const mana = regeneration(p).mp
  put(
    ...Object.values(gear)
      .filter((v) => !v.damage && v.tier === 4)
      .map((v) => v.id),
  )
  const kit = armament(p)
  assert.equal(kit.extra.sets.length, 3)
  assert.equal(kit.guard, 30)
  assert.equal(g.damage(p, 100), 70)
  assert.equal(ranking(g)[0].gear, 225)
  assert.equal(kit.damage, Math.round(damage * 1.07))
  assert.equal(spellDamage(p, spells.fire, 0, 4), Math.round(spell * 1.07))
  assert.equal(regeneration(p).mp, mana * 1.05)
  p.skills.resist = 69
  assert.equal(armament(p).damage, damage)
  assert.equal(spellDamage(p, spells.fire, 0, 4), spell)
  assert.equal(regeneration(p).mp, mana)
})
test('All new pieces are obtainable through the right routes. Legendary items never sold or crafted', () => {
  const { p } = session()
  const ids = Object.keys(slots)
  for (const [i, slot] of ids.entries()) {
    const family = slots[slot]
    for (const [tier, id] of family.entries()) {
      assert.equal(names[id], gear[id].name)
      assert.ok(requirements(gear[id], p))
      assert.equal(!!price[id], tier === 0)
      assert.equal(!!recipes[id], tier < 4)
      assert.equal(usable(p, gear[id]), !tier)
    }
    const rolls = [0, (i + 0.5) / ids.length]
    assert.equal(treasure({}, 'warden', () => rolls.shift()).id, family[4])
  }
})
test('Character sheet exposes all fifteen slots, full set details, item comparison and rank locks for every item and outfit', () => {
  const { p, g, give } = session()
  give(...Object.keys(gear))
  p.clothes = [0, 1, 2]
  assert.equal(Object.keys(places).length, 15)
  for (const v of Object.values(gear)) {
    const html = characterSheet(p, g.now, { item: v.id })
    assert.equal((html.match(/data-place=/g) || []).length, 15)
    assert.ok(html.includes('data-put="' + v.id + '"'))
    assert.ok(!html.includes('undefined') && !html.includes('NaN'))
    if (v.set) for (const id of v.set.ids) assert.ok(html.includes(gear[id].name))
    assert.equal(!!equipmentAction(p, v.id, v.place).error, !!v.tier)
    assert.ok(equipmentAction(p, v.id, 'outfit').error)
  }
  assert.deepEqual(equipmentAction(p, 'outfit.1', 'outfit'), { op: 'wear', item: 1 })
  assert.ok(equipmentAction(p, 'outfit.7', 'outfit').error)
  assert.deepEqual(p.equipment, {})
})
test('Escrow keeps a worn loadout when reviving with belongings and clears all slots on a drop', () => {
  const { g, p, put, op } = session()
  put('sword', 'bow', 'wand', 'helm', 'cloak', 'amulet')
  const kit = structuredClone(p.equipment)
  g.die(p)
  op('revive', { id: p.death.id, choice: 'keep' })
  assert.deepEqual(p.equipment, kit)
  assert.equal(bonuses(p).sets.length, 1)
  g.die(p)
  op('revive', { id: p.death.id, choice: 'drop' })
  assert.deepEqual(p.equipment, {})
  assert.equal(bonuses(p).sets.length, 0)
  assert.equal(g.db.loot.at(-1).bag.cloak, 1)
})
test('Empty weapon slots explain the fallback equipment and keep ranged attacks locked', () => {
  const { p, g } = session()
  p.wear = { starter: 4 }
  const sheet = (filter) => characterSheet(p, g.now, { filter })
  assert.match(sheet('melee'), /Übungsklinge.*Grundschaden.*Reparatur/)
  assert.match(sheet('magic'), /Übungsstab.*Grundschaden/)
  assert.match(sheet('ranged'), /Kein passendes Stück/)
  assert.ok(shortcut(p, 'ranged').locked)
  assert.equal(armament(p).weapon, undefined)
})
