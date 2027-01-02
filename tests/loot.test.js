import test from 'node:test'
import assert from 'node:assert/strict'
import { contents, fillPack, inventory } from '../client/loadout.js'
import { Game } from '../server/game.js'
import { isDiscovery, findItem } from '../client/discovery.js'
import { stoneId } from '../client/runeLore.js'
import { grant, monsterSource, treasure } from '../server/rewards.js'
import { gear, slots, prepare, bonuses } from '../client/gear.js'
import { bosses, favored, rates, relicId, totalChance, crownTier } from '../client/finds.js'
import { species, floors } from '../client/depths.js'
import { recipes, price, names, spells } from '../client/world.js'
import { pulseLife } from '../server/magic.js'
import { share } from '../server/contributions.js'
import { chapters, palace, court } from '../client/crown.js'
import { chroniclePanel } from '../client/chronicle.js'
import { potionPower, regeneration, healingPower } from '../client/vitals.js'
import { guide } from '../client/fieldguide.js'
import { ranking } from '../server/survival.js'

function character(g, key) {
  const p = g.db.players[key] || g.create(key, key)
  const messages = []
  const s = g.login(key, (m) => messages.push(m))
  function send(op, body = {}) {
    g.now += 200
    g.handle(s, { op, ...body })
  }
  return {
    p,
    s,
    messages,
    send,
    personal: () => messages.filter((m) => m.pickup).map((m) => m.pickup),
    news: () => messages.filter((m) => m.discovery).map((m) => m.discovery),
  }
}
const sequence =
  (...values) =>
  () =>
    values.shift() ?? 0.99

test('Every ticket in every loot table pays exactly its advertised tier or nothing, never twice', () => {
  for (const [key, row] of Object.entries(rates)) {
    const counts = [0, 0, 0, 0, 0]
    assert(totalChance(key) <= 10000)
    for (let n = 0; n < 10000; n++) {
      const bag = {}
      const v = treasure(bag, key, sequence((n + 0.5) / 10000), 'dragon')
      if (v) counts[v.tier - 1]++
      assert.equal(Object.keys(bag).length, v ? 1 : 0)
    }
    assert.deepEqual(counts, row, key)
    if (key !== 'boss') assert.equal(row[4], 0)
    if (!['boss', 'warden', 'vaultGuard'].includes(key)) assert.equal(row[3], 0)
  }
  assert.deepEqual(rates.boss, [6780, 2500, 600, 100, 20])
  assert.deepEqual(rates.warden, [1450, 490, 50, 10, 0])
  assert.deepEqual(rates.vaultGuard, [2000, 880, 100, 20, 0])
  assert.equal(totalChance('series'), 10000)
  assert.equal(totalChance('order'), 500)
  assert.equal(totalChance('champion'), 1600)
})
test('Every damaging species has a themed pool, peaceful animals never roll, and dungeon grades and surface levels matter', () => {
  for (const [type, kind] of Object.entries(species)) {
    if (!kind.dmg) {
      assert.equal(monsterSource({ type }), undefined)
      continue
    }
    assert.ok(
      favored[type].every((k) => slots[k]?.length === 5),
      type,
    )
    const source = monsterSource({ type, level: 4 })
    for (const [index, slot] of favored[type].entries()) {
      const roll = sequence(0, 0.599999, (index + 0.5) / favored[type].length)
      assert.equal(treasure({}, source, roll, type).slot, slot)
    }
  }
  assert.equal(treasure({}, 'elite4', sequence(0, 0.6, 0), 'drake').slot, 'axe')
  assert.deepEqual(
    [1, 2, 3, 4].map((level) => totalChance(monsterSource({ type: 'wolf', level }))),
    [50, 150, 230, 350],
  )
  assert.deepEqual(
    [1, 2, 3, 4].map((level) => totalChance(monsterSource({ type: 'orcChief', level }))),
    [50, 500, 700, 900],
  )
  assert.equal(monsterSource({ type: 'dragon', eventId: 'flight', x: 0, z: 30 }), 'elite3')
  for (const d of floors) {
    assert.equal(totalChance(monsterSource({ type: 'bat', x: d.x, z: 0 })), 300 + 100 * d.grade)
    assert.equal(monsterSource({ type: 'warden', x: d.x, z: 0 }), d.vault ? 'vaultGuard' : 'warden')
  }
  assert.equal(monsterSource({ type: 'orc', elite: 'champion' }), 'champion')
  assert.equal(monsterSource({ type: 'wyrm', elite: 'boss' }), 'boss')
  const page = guide('finds', () => '', {})
  assert.match(page, /Beute|Weltboss/)
  assert(!page.includes('undefined'))
})
test('A tank and a pure healer get independent rolls. Idle members and spectators get no loot', () => {
  const g = new Game({ spawns: [] })
  const a = character(g, 'Asta'),
    b = character(g, 'Birk'),
    c = character(g, 'Cara'),
    d = character(g, 'Dorn'),
    e = character(g, 'Ella')
  const point = { x: 148, z: -203 }
  for (const { p } of [a, b, c, d, e]) Object.assign(p, point, { team: 'one' })
  c.p.z += 19
  d.s.away = true
  delete e.p.team
  const m = { ...point, id: 'mob', type: 'wolf', level: 4, hp: 30, max: 30, seconds: 20 }
  g.hurt(a.p, 24, m)
  b.p.weapon = 'magic'
  b.send('cast', { spell: 'heal', id: a.p.id })
  assert.equal(a.p.hp, 100)
  // Tank misses, healer gets epic boots. No further rolls on a repeated hit.
  g.shareRoll = () => 0.75
  const rolls = [0.999, 0, 0, 0]
  g.lootRoll = () => {
    assert.ok(rolls.length)
    return rolls.shift()
  }
  g.hit(a.p, m, 50)
  g.hit(a.p, m, 50)
  assert.equal(rolls.length, 0)
  assert.equal(a.p.bag.boots3, undefined)
  assert.equal(b.p.bag.boots3, 1)
  assert.equal(a.p.bag.ore, 1)
  assert.equal(b.p.bag.ore, undefined)
  assert.deepEqual(a.personal()[0].items, { gold: 5, ore: 1 })
  assert.deepEqual(b.personal()[0].items, { gold: 4, boots3: 1 })
  for (const player of [c, d, e]) assert.equal(player.personal().length, 0)
  for (const player of [a, b, c, e])
    assert.deepEqual(player.news(), [{ player: 'Birk', item: 'boots3', from: 'Waldwolf' }])
  e.send('discovery', { player: 'Ella', item: 'boots4' })
  e.send('pickup', { items: { boots4: 1 } })
  assert.equal(e.p.bag.boots4, undefined)
  assert.equal(a.news().length, 1)
})
test('A small contribution scales every equipment rarity equally without raising the full rate', () => {
  for (const [source, row] of Object.entries(rates)) {
    const counts = [0, 0, 0, 0, 0]
    for (let n = 0; n < 20000; n++) {
      const v = treasure({}, source, sequence((n + 0.5) / 20000), 'dragon', 0.5)
      if (v) counts[v.tier - 1]++
    }
    assert.deepEqual(counts, row, source)
  }
  assert.equal(treasure({}, 'boss', () => 0, 'dragon', 0), undefined)
})

const fightSite = { x: 95, z: -227 }
function combatants(...keys) {
  const g = new Game({ spawns: [] })
  const party = keys.map((key) => {
    const member = character(g, key)
    Object.assign(member.p, fightSite)
    return member
  })
  const mob = { ...fightSite, id: 'enemy', type: 'wolf', level: 4, hp: 100, max: 100, seconds: 20 }
  g.mobs = [mob]
  return { g, party, mob }
}

test('Two teams and a solo player earn personal loot, independent of the last hit and overkill', () => {
  for (const last of [0, 2]) {
    const { g, party: [a, b, c, idle], mob } = combatants('Arno', 'Bela', 'Cora', 'Dora')
    a.p.team = idle.p.team = 'one'
    b.p.team = 'two'
    b.p.z += 24
    let rolls = 0
    g.lootRoll = () => {
      rolls++
      return 0.01 // wild4 at 3.5%, miss for a 1% contributor even with a huge finishing hit
    }
    g.hit(b.p, mob, 49)
    g.hit(last === 0 ? c.p : a.p, mob, last === 0 ? 1 : 50)
    g.hit(last === 0 ? a.p : c.p, mob, 99999)
    assert.equal(rolls, 7) // two successful gear rolls consume two further draws each
    for (const player of [a, b]) assert.equal(player.personal()[0].items.boots1, 1)
    for (const player of [c, idle]) assert.equal(player.p.bag.boots1, undefined)
    assert.ok(c.messages.some((m) => m.log?.includes('5 % der Tabellenchance')))
    assert.equal(idle.personal().length, 0)
    assert.equal([a, b, c].reduce((n, member) => n + member.p.bag.gold - 10, 0), 9)
    assert.equal(g.teams.contributions.fights.size, 0)
  }
})

test('One tank, one healer and an unrelated attacker can all earn the full rate on one monster', () => {
  const { g, party: [tank, caster, archer], mob } = combatants('Tank', 'Heiler', 'Jäger')
  tank.p.team = caster.p.team = 'duo'
  caster.p.weapon = 'magic'
  g.hurt(tank.p, 34, mob)
  caster.send('cast', { spell: 'heal', id: tank.p.id })
  g.lootRoll = () => 0.034
  g.hit(archer.p, mob, 100)
  for (const member of [tank, caster, archer]) {
    assert.equal(member.p.bag.boots1, 1)
    assert.equal(member.personal()[0].items.gold, 3)
  }
})

test('Group healing and Lifeflow only credit the caster for real wounds from each monster', () => {
  for (const spell of ['spring', 'chorus', 'lifeflow']) {
    const { g, party: [tank, mage, attacker], mob } = combatants('Tank', 'Magier', 'Bogen')
    tank.p.team = mage.p.team = 'duo'
    mage.p.weapon = 'magic'
    mage.p.skills.magic = mage.p.skills.heal = 100
    mage.p.book = [spell]
    for (const id of Object.keys(spells[spell].cost)) mage.p.bag[id] = 50
    const other = { ...mob, id: 'second' }
    const flow = spell === 'lifeflow'
    const cast = () => mage.send('cast', { spell, id: tank.p.id })
    if (flow) cast()
    g.hurt(tank.p, 30, mob)
    g.hurt(tank.p, 30, other)
    const before = tank.p.hp
    if (flow) {
      g.now += 1000
      pulseLife(g, tank.p)
    } else cast()
    const healed = tank.p.hp - before
    assert.ok(healed > 0, spell)
    for (const m of [mob, other]) {
      const rows = g.teams.contributions.fights.get(m)
      assert.equal(rows.get(mage.p.id).healed, healed / 2, spell)
      assert.equal(rows.get(tank.p.id).taken, (100 - before) / 2)
      g.hit(attacker.p, m, 100)
    }
  }
})

test('Healing other injuries, self healing, shields and overheal cannot create credit', () => {
  const { g, party: [tank, mage], mob } = combatants('Tank', 'Magier')
  g.hurt(tank.p, 25, mob)
  const rows = g.teams.contributions.fights.get(mob)
  g.support(mage.p, tank.p, 1)
  assert.ok(!rows.has(mage.p.id))
  g.support(tank.p, tank.p, 25, true)
  tank.p.hp = 100
  g.support(mage.p, tank.p, 100, true)
  g.hurt(tank.p, 24, { type: 'fireTrap' })
  g.support(mage.p, tank.p, 20, true)
  assert.ok(!rows.has(mage.p.id))
  assert.equal(rows.get(tank.p.id).healed, 0)
})

test('Active duty, life, instance, expiration and respawn are checked separately for each opponent', () => {
  const { g, party, mob } = combatants('Alt', 'Fort', 'Tot', 'Fremd', 'Sieger')
  const [old, away, dead, other, winner] = party
  g.hit(old.p, mob, 10)
  g.now += 60001
  for (const member of [away, dead, other]) g.hit(member.p, mob, 10)
  away.s.away = true
  dead.p.death = { at: g.now }
  Object.assign(other.p, { x: floors[0].x, z: 0 })
  g.lootRoll = () => 0
  g.hit(winner.p, mob, 100)
  for (const p of [old, away, dead, other]) assert.equal(p.personal().length, 0)
  assert.equal(winner.personal()[0].items.gold, 9)
  mob.hp = mob.max
  g.hit(old.p, mob, 100)
  assert.equal(old.personal()[0].items.gold, 9)
  assert.equal(winner.personal().length, 1)
})

test('Damage, tanking and healing earn the same full rate at their respective 20 percent thresholds', () => {
  const { g, party: [lead, fighter, tank, healer, other], mob } = combatants('Lena', 'Fei', 'Tom', 'Heidi', 'Ole')
  const rewards = g.teams.contributions
  mob.hp = mob.max = 1000
  rewards.hit(mob, lead.p, 800)
  rewards.hit(mob, fighter.p, 200)
  rewards.hurt(tank.p, mob, 40)
  tank.p.hp -= 40
  rewards.heal(tank.p, healer.p, 40)
  rewards.hurt(lead.p, mob, 140)
  rewards.hurt(other.p, mob, 20)
  assert.deepEqual(rewards.finish(mob).map((r) => r.weight), [1, 1, 1, 1, 0.5])
})

test('A nearly defeated monster does not give a new attacker full odds after the earlier party left', () => {
  const { g, party: [first, finisher], mob } = combatants('Zuerst', 'Zuletzt')
  g.hit(first.p, mob, 99)
  g.now += 61000
  g.teams.expire()
  g.lootRoll = () => 0.01
  g.hit(finisher.p, mob, 99)
  assert.deepEqual(finisher.personal()[0].items, { gold: 9, ore: 1 })
  assert.ok(finisher.messages.some((m) => m.log?.includes('5 % der Tabellenchance')))
})

test('Unequal gold, materials, scrolls and boss cores are never duplicated or lost', () => {
  const bag = { gold: 901, core: 3, scroll: 1, ore: 6 }
  for (const offset of [0, 0.25, 0.5, 0.99999]) {
    const party = [1, 1, 0.25].map((weight) => ({ weight, items: {} }))
    share(bag, party, () => offset)
    for (const [key, count] of Object.entries(bag)) {
      assert.equal(party.reduce((n, p) => n + (p.items[key] || 0), 0), count)
    }
    assert.ok(party[2].items.gold < party[0].items.gold)
  }
})

test('Rare runes now reach everyone once, while uncommon runes and rare equipment stay private', () => {
  const g = new Game({ spawns: [] }, { martial: true, runecraft: true })
  const a = character(g, 'Mira'), b = character(g, 'Tilo')
  b.p.x += 600
  const drops = Object.fromEntries([0,1,2,3,4].map(tier => [stoneId('ember', tier), 1]))
  grant(g, a.p, { ...drops, boots2: 1, helm3: 1, rune: 1 }, 'Champion')
  const ids = [2,3,4].map(tier => stoneId('ember', tier)).concat('helm3')
  assert.deepEqual(b.news(), ids.map(item => ({ player:a.p.name, item, from:'Champion' })))
  assert.deepEqual(a.news(), b.news())
  assert.equal(a.personal().length, 1)
  assert.deepEqual(b.personal(), [])
  assert.equal(findItem(ids[0]).name, 'Glutrune')
  for (const id of ['rune', 'glyph_ember_999', 'boots2']) assert.equal(isDiscovery(id), false)
  b.send('discovery', { item:ids[0], player:'Tilo' })
  assert.equal(a.news().length, ids.length)
  const copy = new Game(structuredClone(g.db), { martial:true, runecraft:true })
  const again = character(copy, 'Mira')
  assert.equal(again.p.bag[ids[0]], 1)
  assert.deepEqual(again.news(), [])
})

test('Rare equipment stays private and equipping a legendary item or reconnecting cannot trigger a banner', () => {
  const g = new Game({ spawns: [] }),
    a = character(g, 'Fara'),
    b = character(g, 'Gerd')
  g.lootRoll = () => 0
  g.hit(a.p, { x: 2, z: 5, type: 'wolf', level: 1, hp: 1, id: 'wolf', seconds: 10 }, 5)
  assert.equal(a.p.bag.boots2, 1)
  assert.equal(g.snapshot(a.s).me.newLoot.boots2.added, 1)
  assert.equal(g.snapshot(b.s).me.newLoot, undefined)
  assert.deepEqual(b.personal(), [])
  a.p.bag.helm4 = 1
  a.p.skills.blade = a.p.skills.armoring = 85
  a.send('equip', { item: 'helm4' })
  assert.deepEqual(b.news(), [])
  const copy = new Game(structuredClone(g.db))
  const again = character(copy, 'Fara')
  assert.equal(again.p.bag.boots2, 1)
  assert.deepEqual(again.personal(), [])
  assert.deepEqual(again.news(), [])
})
test('The default terrain can host every boss, whose only mythic drop is its own ring', () => {
  const g = new Game({})
  const keys = Object.keys(bosses)
  for (const [i, type] of keys.entries()) {
    const m = g.hunts.spawn(
      'boss',
      sequence(
        (i + 0.5) / keys.length,
        ...Array.from({ length: 160 }, (_, j) => ((j * 79 + 21) % 163) / 163),
      ),
    )
    assert.equal(m?.type, type)
    const v = treasure({}, monsterSource(m), () => 0, type)
    assert.equal(v.id, relicId(type))
    assert.equal(v.tier, 5)
    assert.equal(names[v.id], v.name)
    assert.ok(!recipes[v.id] && !price[v.id])
    assert.equal(treasure({}, 'boss', () => 0.002, type).tier, 4)
    g.hunts.remove(m, 'expired')
  }
})
test('Eight exclusive ring powers require 85 resistance and cannot stack or exceed the ranking budget', () => {
  const g = new Game({ spawns: [] }),
    { p } = character(g, 'Heide')
  const effects = {
    dragon: () => potionPower(p, 'mana'),
    golem: () => regeneration(p).sp,
    troll: () => potionPower(p, 'energy'),
    wyrm: () => regeneration(p).mp,
    orcChief: () => potionPower(p, 'potion'),
    drake: () => healingPower(p, 'chorus'),
    bear: () => regeneration(p).hp,
    treant: () => healingPower(p, 'heal'),
  }
  const read = () => Object.fromEntries(Object.entries(effects).map(([k, fn]) => [k, fn()]))
  const base = read()
  for (const type of Object.keys(bosses)) {
    const v = gear[relicId(type)]
    p.bag[v.id] = 1
    p.skills.resist = 84
    assert.equal(prepare(p, v), false)
    p.skills.resist = 85
    assert.ok(prepare(p, v))
    assert.equal(bonuses(p).attack, 5)
    assert.equal(ranking(g)[0].gear, 10)
    const now = read()
    assert.deepEqual(
      Object.keys(now).filter((k) => now[k] > base[k]),
      [type],
    )
  }
  p.skills.resist = 0
  assert.deepEqual(read(), base)
})
test('Only a successful hand-in can roll for a contract. A side story always adds rare or epic equipment at its end', () => {
  const g = new Game({ spawns: [] }),
    a = character(g, 'Ilka')
  g.handleOnboarding(a, { action: 'dismiss' })
  const n = g.quests.people.find((v) => v.id === 'mira')
  Object.assign(a.p, {
    x: n.x,
    z: n.z,
    quests: [{ id: 'one', npc: n.id, item: 'herb', count: 1, done: 0, reward: { gold: 3 } }],
  })
  g.lootRoll = () => 0
  const msg = { action: 'turnIn', id: 'one', npc: n.id, reward: { armor4: 1 } }
  a.send('quest', msg)
  assert.equal(a.personal().length, 0)
  a.p.quests[0].done = 1
  a.send('quest', msg)
  a.send('quest', msg)
  assert.equal(a.p.bag.axe3, 1)
  assert.equal(a.p.bag.armor4, undefined)
  assert.equal(a.news().length, 1)
  g.lootRoll = () => 0.99999
  a.p.journeys = { cargo: { step: 3, counts: [1], bonus: true, route: 0 } }
  for (let i = 0; i < 2; i++) a.send('journey', { series: 'cargo', step: 3 })
  assert.equal(a.personal().length, 2)
  assert.equal(a.p.bag.bracers2, 1)
  assert.equal(a.p.bag.armor, 1)
  assert.equal(a.p.bag.ruby, 1)
  assert.equal(a.news().length, 1)
})
test('Royal gift is available after either ending and historical endings, selected once even across save and reconnect', () => {
  for (const ending of [0, 1, 'original']) {
    let g = new Game({ spawns: [] })
    let a = character(g, 'Janna')
    const id = slots.helm[crownTier]
    a.send('claimCrown', { item: id })
    assert(!a.p.bag[id])
    if (ending === 'original') {
      a.p.crown = { stage: 9, ending: 1 }
      g = new Game(structuredClone(g.db))
      a = character(g, 'Janna')
    } else {
      const stage = chapters.length - 1
      Object.assign(a.p, { crown: { stage }, room: palace, x: court[0].x, z: court[0].z })
      a.send('chapter', { stage, choice: ending })
      assert.equal(a.p.bag.gold, 510)
      assert.equal(a.p.crown.ending, ending)
    }
    const panel = () =>
      chroniclePanel(
        a.p,
        '',
        () => '',
        () => '',
      )
    assert.equal((panel().match(/data-op="claimCrown"/g) || []).length, 18)
    for (const bad of [
      '__proto__',
      null,
      [id],
      'sigil_bear',
      'armor',
      'helm2',
      slots.helm[crownTier === 3 ? 4 : 3],
    ])
      a.send('claimCrown', { item: bad })
    assert.equal(a.p.crown.gift, undefined)
    a.send('claimCrown', { item: id })
    a.send('claimCrown', { item: id })
    assert.equal(a.p.bag[id], 1)
    assert.equal(a.news().length, 1)
    assert(!panel().includes('data-op="claimCrown"'))
    delete a.p.bag[id]
    const again = character(new Game(structuredClone(g.db)), 'Janna')
    again.send('claimCrown', { item: id })
    assert.equal(again.p.bag[id], undefined)
    assert.equal(again.p.crown.gift, id)
    assert.equal(again.news().length, 0)
  }
})


test('Neue Beute zählt nur persönliche Funde und schützt spätere Stapelzugänge vor alten Klicks',()=>{
  const g = new Game({spawns:[]})
  const a = character(g,'Maja'), b = character(g,'Britta')
  assert.equal(g.snapshot(a.s).me.newLoot,undefined)
  grant(g,a.p,{gold:60,herb:3,ore:1},'Schatztruhe')
  const rev = a.p.newLoot.herb.rev
  assert.deepEqual(contents(a.p,g.now,{group:'Neu'}),['ore','herb'])
  grant(g,a.p,{herb:2},'Belohnung')
  assert.deepEqual(contents(a.p,g.now,{group:'Neu'}),['herb','ore'])
  assert.equal(a.p.newLoot.herb.added,5)
  b.send('lootSeen',{item:'herb',rev:a.p.newLoot.herb.rev,player:a.p.id})
  assert.equal(b.p.newLoot,undefined)
  a.send('lootSeen',{item:'herb',rev})
  assert.equal(a.p.newLoot.herb.added,5)
  const copy = new Game(JSON.parse(JSON.stringify(g.db)))
  const again = character(copy,'Maja')
  again.send('lootSeen',{item:'herb',rev:again.p.newLoot.herb.rev})
  assert.deepEqual(contents(again.p,copy.now,{group:'Neu'}),['ore'])
  assert.equal(again.p.bag.herb,7)
  grant(copy,again.p,{herb:1},'Nächster Kampf')
  assert.equal(again.p.newLoot.herb.added,1)
})

test('Anlegen und Verbrauch über die Schnellleiste löschen die Markierung auch bei Restbestand',()=>{
  const g = new Game({spawns:[]})
  const a = character(g,'Bea')
  grant(g,a.p,{helm4:1,bread:2,ore:1},'Boss')
  a.send('equip',{item:'helm4'})
  assert.ok(a.p.newLoot.helm4)
  a.p.skills.blade = a.p.skills.armoring = 100
  a.send('equip',{item:'helm4'})
  assert.equal(a.p.newLoot.helm4,undefined)
  grant(g,a.p,{helm4:1},'Boss')
  assert.ok(g.snapshot(a.s).me.newLoot.helm4)
  a.send('eat',{item:'bread'})
  assert.ok(a.p.bag.bread>0)
  assert.equal(g.snapshot(a.s).me.newLoot.bread,undefined)
  delete a.p.bag.ore
  assert.deepEqual(Object.keys(g.snapshot(a.s).me.newLoot),['helm4'])
})

test('Gepäck behalten erhält ungesehene Beute, ein Beutel erzeugt keine neuen Markierungen',()=>{
  const g = new Game({spawns:[]})
  const a = character(g,'Lene')
  grant(g,a.p,{ore:3,boots2:1},'Schatz')
  g.die(a.p)
  g.snapshot(a.s)
  grant(g,a.p,{ore:1},'Ereignis')
  a.send('revive',{id:a.p.death.id,choice:'keep'})
  assert.equal(g.snapshot(a.s).me.newLoot.ore.added,4)
  assert.ok(a.p.newLoot.boots2)
  g.die(a.p)
  a.send('revive',{id:a.p.death.id,choice:'drop'})
  assert.equal(g.snapshot(a.s).me.newLoot,undefined)
})

test('Die Neu-Ansicht behält nach dem Lesen den richtigen Gegenstand im Detailfenster',()=>{
  const g = new Game({spawns:[]})
  const a = character(g,'Aron')
  grant(g,a.p,{boots2:1,herb:3},'Kampf')
  const filters = {group:'Neu'}
  const nodes = {}, root = {querySelector:k=>nodes[k]??={},querySelectorAll:()=>[]}
  const refresh = ()=>fillPack(root,a.p,g.now,filters,{tags:{},button:()=>''})
  assert.match(inventory(a.p,g.now,filters),/data-group="Neu"/)
  refresh()
  assert.match(nodes['.pack-grid'].innerHTML,/Neu<\/span> \+3/)
  assert.equal(filters.selected,undefined)
  filters.selected='boots2'
  a.send('lootSeen',{item:'boots2',rev:a.p.newLoot.boots2.rev})
  refresh()
  assert.doesNotMatch(nodes['.pack-grid'].innerHTML,/data-pack="boots2"/)
  assert.match(nodes['#pack-preview'].innerHTML,/data-look="boots2"/)
  assert.deepEqual(contents(a.p,g.now,{group:'Neu',search:'stiefel'}),[])
})
