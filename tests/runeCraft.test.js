import { guideSmith, journeyLabel } from '../client/visits.js'
import { worldAction, interactionRange } from '../client/touch.js'
import { interactionIcon } from '../client/strikepad.js'
import { simulateSocket, socketParts } from '../client/runeSockets.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import { Game } from '../server/game.js'
import { runeDrop } from '../server/runeForge.js'
import { legacyGrant, convertEngravings, socketKey } from '../server/runeMigration.js'
import {
  smiths,
  runeItems,
  runeNames,
  runeKinds,
  words,
  wordMatches,
  stoneId,
  sockets,
  socketEN,
  fee,
} from '../client/runeLore.js'
import { workshop } from '../client/runeWorkshop.js'
import { t } from '../client/i18n.js'
import { contents } from '../client/loadout.js'
import { catalog } from '../client/martialEconomy.js'
import { art } from '../client/itemArt.js'
import { clear, objects, town, markets } from '../client/world.js'
import { isTradeable } from '../client/tradeRules.js'

const ember = stoneId('ember', 0),
  frost = stoneId('frost', 0),
  storm = stoneId('storm', 0)
function setup(db = { spawns: [] }) {
  const g = new Game(db, { martial: true, runecraft: true })
  const p = g.db.players.test || g.create('test', 'Lara')
  const out = []
  const s = g.login('test', (m) => out.push(m))
  const send = (m) => {
    g.now += 500
    g.handle(s, m)
  }
  const move = (o) => Object.assign(p, { x: o.x, z: o.z + 1 })
  move(smiths[0])
  return { p, g, s, send, move, out }
}

test('Rune catalogue, distinct slots, words, bilingual inventory and trade', () => {
  assert.equal(Object.keys(runeItems).length, 133)
  assert.equal(Object.keys(runeKinds).length, 25)
  assert.equal(words.length, 12)
  for (const [id, r] of Object.entries(runeItems)) {
    assert.equal(catalog(true).names[id], runeNames[id])
    assert.equal(catalog(false).names[id], undefined)
    assert.ok(!catalog(true).recipes[id] && !catalog(true).price[id])
    assert.ok(isTradeable(id, catalog(true).names))
    assert.ok(art(id).includes(r.path))
    assert.ok(t(runeNames[id], 'en').includes(r.en))
    assert.equal(
      t(sockets[r.slot] + ' · Vorschau · ' + r.effect, 'en'),
      socketEN[r.slot] + ' · Preview · ' + r.effectEN,
    )
  }
  for (const w of words) {
    assert.equal(new Set(w.kinds.map((k) => runeKinds[k].slot)).size, 3)
    const match = (tier) =>
      wordMatches(w.kinds.map((k, i) => stoneId(k, i ? tier : 4))).find((v) => v.name === w.name)
    assert.equal(match(2).tier, 2)
    assert.equal(match(1).tier, -1)
  }
  assert.deepEqual(contents({ bag: { [frost]: 1, rune: 1 }, arts: [] }, 0, { group: 'Runen' }), [frost])
  assert.deepEqual(fee('merge', 3, { inscription: 50 }), [750, 135])
  assert.deepEqual(fee('extract', 4, { inscription: 75 }), [200, 40])
  assert.deepEqual(fee('grind', 3, { alchemy: 100 }), [0, -162])
})

test('Conversion rehearsal is idempotent and preserves travel, equipment and smith signatures', () => {
  const p = {
    bag: { sword: 2, rune: 17, armor: 1 },
    enchants: { sword: 'ember', armor: 'ward', ring: 'ward', fake: 'focus' },
    makers: { sword: 'A' },
    runeDust: 2,
  }
  const before = structuredClone(p)
  assert.deepEqual(legacyGrant(p), { dust: 100, voucher: true })
  assert.deepEqual(before, p)
  convertEngravings(p)
  convertEngravings(p)
  assert.equal(p.runeDust, 102)
  assert.equal(p.runeGift.letterDust, 100)
  assert.deepEqual(p.bag, before.bag)
  assert.deepEqual(p.makers, before.makers)
  assert.equal(p.enchants, undefined)
  assert.notEqual(socketKey('sword', frost), socketKey('sword', ember))
  assert.equal(socketKey('sword', stoneId('ember', 2)), undefined)
  assert.equal(socketKey('sword', stoneId('iron', 0)), undefined)
})

test('World boss loot boundaries, scaled contributions and school preference', () => {
  const roll =
    (...values) =>
    () =>
      values.shift()
  for (const [v, tier] of [
    [0, 2],
    [0.74999, 2],
    [0.75, 3],
    [0.98, 4],
  ]) {
    const id = runeDrop('boss', 'dragon', 1, 'magic', roll(0.99, v, 0.1, 0.99))
    assert.equal(runeItems[id].tier, tier)
    assert.equal(runeItems[id].kind, 'community')
  }
  assert.equal(
    runeDrop('boss', 'dragon', 0.5, 'magic', () => 0.5),
    undefined,
  )
  assert.equal(
    runeDrop('wild', 'wolf', 1, null, () => 0.005),
    undefined,
  )
  assert.equal(
    runeDrop('wild', 'troll', 1, null, () => 0),
    frost,
  )
  assert.equal(
    runeDrop('vault', null, 1, null, () => 0.35),
    undefined,
  )
  assert.equal(
    runeDrop('chest', null, 1, null, () => 0),
    undefined,
  )
  const { p, g } = setup()
  g.runeRoll = () => 0
  g.teams.contributions.finish = () => [{ p, weight: 1, items: {} }]
  g.teams.reward({ type: 'troll' }, {}, 'elite')
  assert.equal(p.bag[stoneId('frost', 1)], 1)
})

test('Smiths can be visited, merging consumes exactly once and persists over a reload', () => {
  const { p, g, s, move, send, out } = setup()
  for (const o of smiths) {
    assert.equal(town(o).name, o.city)
    assert.ok(clear(o, objects, 1))
    move(o)
    assert.ok(g.snapshot(s).entities.some((v) => v.id === o.id))
    send({ op: 'act', key: 0, id: o.id })
    assert.equal(out.at(-1).panel, 'runeForge')
  }
  Object.assign(p.bag, { [ember]: 6, gold: 100 })
  p.runeDust = 20
  const job = {
    op: 'forge',
    action: 'merge',
    inputs: [ember, ember, ember],
    gold: 25,
    dust: 5,
    revision: 0,
    shop: 'sivra',
    confirmed: true,
  }
  for (const change of [
    { gold: 0 },
    { dust: -9 },
    { confirmed: false },
    { shop: 'tharion' },
    { inputs: ['__proto__', ember, ember] },
  ])
    send({ ...job, ...change })
  assert.equal(p.bag[ember], 6)
  send(job)
  send(job)
  assert.equal(p.bag[ember], 3)
  assert.equal(p.bag.gold, 75)
  assert.equal(p.runeDust, 15)
  assert.equal(p.bag[stoneId('ember', 1)], 1)
  const restored = setup(JSON.parse(JSON.stringify(g.db)))
  restored.move(smiths[1])
  restored.send(job)
  assert.equal(restored.p.bag[ember], 3)
  assert.equal(restored.p.runeDust, 15)
})

test('Same-slot conversion, stack protection, apprentice limit, review and salvage', () => {
  const { p, move, send } = setup()
  const rare = stoneId('ember', 2)
  Object.assign(p.bag, { gold: 500, [rare]: 3, [ember]: 2, [frost]: 1 })
  p.runeDust = 150
  move(smiths[1])
  const base = { op: 'forge', shop: 'sivra', revision: 0, confirmed: true }
  send({ ...base, action: 'merge', inputs: [rare, rare, rare], gold: 250, dust: 50 })
  assert.equal(p.bag[rare], 3)
  const job = { ...base, action: 'reshape', inputs: [ember, ember, frost], output: storm, gold: 10, dust: 2 }
  send({ ...job, output: stoneId('iron', 0) })
  send({ ...base, action: 'lock', item: frost })
  send({ ...job, revision: 1 })
  assert.equal(p.bag[frost], 1)
  send({ ...base, action: 'lock', item: frost, revision: 1 })
  send({ ...job, revision: 2 })
  assert.equal(p.bag[storm], 1)
  assert.equal(p.bag[ember], undefined)
  const w = workshop()
  const click = (action, id) => w.click(action, id, p, send)
  click('select', rare)
  click('mode', 'grind')
  click('commit')
  assert.equal(p.bag[rare], 3)
  click('review')
  assert.match(w.render(p), /Verbindlich bestätigen/)
  click('commit')
  assert.equal(p.runeDust, 193)
  assert.equal(p.bag[rare], 2)
})

test('A listed rune leaves the bag and can be retrieved, dust never enters the market', () => {
  const { g, p, move, send } = setup()
  move(markets[0])
  p.bag[storm] = 1
  p.runeDust = 20
  send({ op: 'offer', item: 'runeDust', gold: 10 })
  assert.equal(g.db.offers.length, 0)
  send({ op: 'offer', item: storm, gold: 10 })
  assert.equal(g.db.offers.length, 1)
  assert.equal(p.bag[storm], undefined)
  send({ op: 'take', id: g.db.offers[0].id })
  assert.equal(p.bag[storm], 1)
  assert.equal(p.runeDust, 20)
})

test('Direct trade exchanges loose runes but neither personal dust nor travel runes', () => {
  const { p, s, g } = setup()
  const b = g.create('B', 'Abel')
  const other = g.login('B', () => true)
  Object.assign(b, { x: p.x, z: p.z + 0.5 })
  Object.assign(p.bag, { [storm]: 3, rune: 2 })
  p.runeDust = 41
  function trade(session, action, options) {
    g.now += 1000
    g.handle(session, { op: 'trade', action, ...options })
  }
  trade(s, 'invite', { id: b.id })
  trade(other, 'accept')
  trade(s, 'item', { item: storm, amount: 2 })
  trade(s, 'item', { item: 'runeDust', amount: 3 })
  trade(s, 'confirm')
  trade(other, 'confirm')
  assert.equal(p.bag[storm], 1)
  assert.equal(b.bag[storm], 2)
  assert.equal(p.runeDust, 41)
  assert.equal(p.bag.rune, 2)
  assert.equal(b.bag.runeDust, undefined)
})

test('Out of range, active combat, invalid quality and insufficient funds never debit', () => {
  const { p, g, send } = setup()
  const job = {
    op: 'forge',
    action: 'merge',
    inputs: [ember, ember, ember],
    gold: 25,
    dust: 5,
    revision: 0,
    shop: 'tharion',
    confirmed: true,
  }
  Object.assign(p.bag, { [ember]: 3, gold: 25 })
  p.runeDust = 4
  send(job)
  p.runeDust = 5
  p.x += 10
  send(job)
  p.x -= 10
  send({ ...job, inputs: [ember, ember, stoneId('ember', 1)] })
  p.watchUntil = g.now + 6000
  send(job)
  assert.equal(p.bag.gold, 25)
  assert.equal(p.runeDust, 5)
  assert.equal(p.bag[ember], 3)
})

test('Socket preview separates two identical weapons and returns only the selected rune without changing live stock', () => {
  const { p } = setup()
  p.bag = { sword: 2, [ember]: 1, [frost]: 1, gold: 100 }
  p.skills.inscription = 75
  const original = structuredClone(p)
  const one = simulateSocket(p, 'sword', ember)
  assert.equal(one.gold, 9)
  assert.equal(one.bag.sword, 1)
  assert.equal(one.bag[one.key], 1)
  assert.equal(one.bag[ember], undefined)
  const two = simulateSocket({ ...p, bag: one.bag }, 'sword', frost)
  assert.equal(two.bag.sword, undefined)
  assert.equal(two.bag[one.key], 1)
  assert.equal(two.bag[two.key], 1)
  assert.deepEqual(socketParts(two.key), { item: 'sword', stone: frost })
  assert.equal(socketParts(two.key + '~bad'), undefined)
  assert.equal(simulateSocket({ ...p, bag: two.bag }, 'sword', ember), undefined)
  const recovered = simulateSocket(
    { ...p, bag: JSON.parse(JSON.stringify(two.bag)) },
    'sword',
    frost,
    'extract',
  )
  assert.equal(recovered.gold, 4)
  assert.equal(recovered.bag[one.key], 1)
  assert.equal(recovered.bag[frost], 1)
  assert.equal(recovered.bag[ember], undefined)
  assert.equal(recovered.bag.sword, 1)
  assert.deepEqual(simulateSocket({ ...p, bag: recovered.bag }, 'sword', ember, 'extract').bag, original.bag)
  const shop = workshop()
  shop.click('select', ember, p)
  assert.match(shop.render(p), /data-look="sword" data-stone="glyph_ember_0"/)
  assert.deepEqual(p, original)
})

test('Beide Werkstätten sind ohne Beute, ohne Ziel und während der Angriffspause ansprechbar', () => {
  const { g, p, s, move, out } = setup()
  for (const shop of smiths) {
    move(shop)
    p.z = shop.z + 2.4
    s.next = g.now + 500
    const next = s.next
    for (const id of [undefined, shop.id]) {
      out.length = 0
      g.handle(s, { op: 'act', key: 0, id })
      assert.deepEqual(out.at(-1), { panel: 'runeForge', shop: shop.id })
      assert.equal(s.next, next)
    }
    assert.equal(worldAction('touch', shop, 2.4), 'use')
    assert.equal(interactionRange(shop), 2.45)
    assert.equal(interactionIcon({ combat: 0 }, shop), 'craft')
    p.z += 0.4
    out.length = 0
    g.handle(s, { op: 'act', key: 0, id: shop.id })
    assert.equal(out.at(-1).panel, undefined)
    guideSmith(shop)
    assert.ok(journeyLabel(p, g.now).includes(shop.name))
    move(shop)
    assert.match(journeyLabel(p, g.now), /Runenwerkstatt/)
  }
})

test('Mit Leihsteinen alle 25 Rezepte in beiden Werkstätten ohne Besitzänderung üben', () => {
  const { p, move } = setup()
  const w = workshop()
  const click = (action, item) => w.click(action, item, p, () => assert.fail('Übung sendet keine Aufträge'))
  for (const shop of smiths) {
    move(shop)
    const before = structuredClone(p)
    assert.match(w.render(p), /Noch keine losen Runen/)
    for (const kind of Object.keys(runeKinds)) {
      click('lesson', stoneId(kind, 0))
      assert.match(w.render(p), /Kostenlos verschmelzen/)
      click('practice')
      click('commit')
      assert.ok(w.render(p).includes('data-loan="' + stoneId(kind, 1) + '"'))
      click('back')
    }
    assert.deepEqual(p, before)
    click('lesson')
    p.x += 10
    assert.doesNotMatch(w.render(p), /Kostenlos verschmelzen/)
  }
})

test('Ein ausführbarer Auftrag geht vor einer einzelnen seltenen Rune, Kosten und Bestätigung bleiben aktuell', () => {
  const { p, send } = setup()
  const w = workshop()
  const click = (action, item) => w.click(action, item, p, send)
  p.bag = { gold: 25, [ember]: 3, [stoneId('storm', 2)]: 1 }
  p.runeDust = 5
  assert.match(w.render(p), /Auftrag prüfen/)
  click('review')
  assert.match(w.render(p), /Verbindlich bestätigen/)
  assert.doesNotMatch(w.render(p, true), /Verbindlich bestätigen/)
  click('commit')
  assert.equal(p.bag[ember], 3)
  p.runeDust = 2
  assert.match(w.render(p), /Es fehlen 3 Runenstaub/)
  click('mode', 'reshape')
  assert.match(w.render(p), /1 \/ 3/)
  click('mode', 'merge')
  assert.match(w.render(p), /Es fehlen 3 Runenstaub/)
})

test('Werkstatt zeigt die tatsächliche Wortänderung nur für die gezogene Waffe und verwirft veraltete Aufträge', () => {
  const w = workshop()
  const gem = stoneId('ember', 2)
  const p = {
    ...smiths[0],
    skills: { blade: 100, resist: 100, armoring: 100, magic: 100 },
    weapon: 'blade',
    runeDust: 200,
    forgeRevision: 4,
    equipment: {
      melee: 'sword2',
      bracers: socketKey('bracers2', stoneId('hunt', 2)),
      amulet: socketKey('amulet2', stoneId('focus', 2)),
    },
    bag: { gold: 500, sword2: 1, [gem]: 1 },
  }
  for (const key of Object.values(p.equipment)) p.bag[key] = 1
  const click = (op, id) => w.click(op, id, p, () => assert.fail('Vorschau darf nichts buchen'))
  const original = structuredClone(p)
  click('pick', gem)
  assert.match(w.render(p), /Aktiv nach Einsetzen/)
  click('insert', 'sword2')
  assert.match(w.render(p), /— → Asche und Glut · Selten/)
  assert.deepEqual(p, original)
  p.forgeRevision++
  click('accept')
  assert.doesNotMatch(w.render(p), /Verbindlich bestätigen/)
  p.weapon = 'magic'
  click('pick', gem)
  click('insert', 'sword2')
  assert.match(w.render(p), /Wirkt erst beim Anlegen/)
  assert.doesNotMatch(w.render(p), /— → Asche/)
  p.weapon = 'blade'
  const bound = socketKey('sword2', gem)
  p.equipment.melee = bound
  p.bag = { [bound]: 1, [p.equipment.bracers]: 1, [p.equipment.amulet]: 1, gold: 500 }
  click('slot', '0')
  assert.match(w.render(p), /data-forge="extract"/)
  click('extract', bound)
  assert.match(w.render(p), /Asche und Glut · Selten → —/)
  click('slot', '3')
  assert.doesNotMatch(w.render(p), /Verbindlich bestätigen|data-forge="extract"/)
})

test('Werkstatt trennt Rituale, Leihsteine und eigene Runen, auch bei geschützten Stapeln', () => {
  const w = workshop()
  const p = {
    ...smiths[0],
    bag: { gold: 3000, glyph_life_4: 1 },
    skills: {},
    runeDust: 500,
    fragments: { treant: 5 },
  }
  const click = (op, id) => w.click(op, id, p, () => assert.fail('Nur Vorschau'))
  click('myths', 'glyph_life_5')
  assert.match(w.render(p), /data-gem="glyph_life_5"/)
  click('review')
  assert.match(w.render(p), /data-forge="commit"/)
  click('dummy', 'ashes')
  assert.match(w.render(p), /Asche und Glut/)
  click('inventory')
  assert.doesNotMatch(w.render(p), /data-forge="commit"|Probekampf/)
  p.lockedRunes = ['glyph_life_4']
  click('myths', 'glyph_life_5')
  assert.match(w.render(p), /Schutz aufheben/)
  assert.doesNotMatch(w.render(p), /data-forge="review"/)
  click('slot', '4')
  assert.doesNotMatch(w.render(p), /data-gem="glyph_life_4"/)
  for (const r of Object.values(runeItems)) {
    p.bag = { [r.id]: 1 }
    click('pick', r.id)
    const html = w.render(p)
    assert.ok(html.includes('data-gem="' + r.id + '"'))
    assert.doesNotMatch(html, /undefined|NaN/)
  }
})
