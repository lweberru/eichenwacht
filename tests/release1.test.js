import test from 'node:test'
import assert from 'node:assert/strict'
import { Game } from '../server/game.js'
import { Cups, cupScore } from '../server/cups.js'
import { voyageView, voyageWin } from '../server/voyage.js'
import { stops } from '../server/passage.js'
import { book } from '../server/secondBook.js'
import { chapters, court, palace } from '../client/crown.js'
import { floors } from '../client/depths.js'
import { gear } from '../client/gear.js'
import { venues } from '../client/provinces.js'
import { visit } from '../server/visits.js'
const inn = venues.find((v) => v.kind === 'inn' && v.station === 0)
function create(g, name) {
  const p = g.create(name, name),
    s = g.login(name, (m) => {
      if (m.folio) s.page = m.folio
      return true
    })
  p.bag.gold = 100
  visit(g, s, inn)
  return s
}
const sit = (s, i) => (s.innSeat = 'stool' + i)
test('Hirschwurf · die komplette Rangfolge und beide Einsätze einschließlich Rückkehrfrist', () => {
  const hands = [
    [6, 5, 4],
    [1, 1, 2],
    [6, 1, 1],
    [2, 2, 1],
    [6, 6, 5],
    [1, 1, 1],
    [6, 6, 6],
  ]
  for (let i = 1; i < hands.length; i++) assert.ok(cupScore(hands[i]) > cupScore(hands[i - 1]))
  const g = new Game(),
    a = create(g, 'Anna'),
    b = create(g, 'Bela')
  const send = (s, action, m = {}) => g.handle(s, { op: 'cup', action, id: g.cups.view(s)?.id, ...m })
  const invite = () => send(a, 'invite', { to: b.p.id, stake: 15 })
  sit(a, 23)
  sit(b, 15)
  invite()
  assert.equal(g.cups.view(a).phase, 'seat')
  sit(b, 25)
  invite()
  assert.equal(g.cups.view(b).phase, 'accept')
  assert.equal(a.p.bag.gold, 100)
  b.p.bag.gold = 2
  send(b, 'accept')
  assert.equal(a.p.bag.gold, 100)
  b.p.bag.gold = 100
  g.now += 5100
  invite()
  send(b, 'accept')
  const r = g.db.cups[0]
  assert.equal(a.p.bag.gold, 85)
  assert.equal(b.p.bag.gold, 85)
  send(b, 'accept')
  send(a, 'throw', { mask: 8 })
  assert.equal(g.cups.view(a).locked, false)
  r.dice = [
    [2, 2, 3],
    [6, 5, 4],
  ]
  send(a, 'throw', { mask: 0 })
  send(a, 'throw', { mask: 7 })
  assert.deepEqual(r.masks, [0, null])
  assert.equal(g.cups.view(b).masks, undefined)
  const copy = JSON.parse(JSON.stringify(g.db))
  const reboot = new Game(copy)
  reboot.now = r.until + 1
  reboot.cups.tick()
  reboot.cups.tick()
  assert.equal(copy.players.Anna.bag.gold, 115)
  assert.equal(copy.players.Bela.bag.gold, 85)
  send(b, 'throw', { mask: 0 })
  assert.equal(a.p.bag.gold, 115)
  send(a, 'dismiss')
  send(b, 'dismiss')
  g.now += 5100
  invite()
  send(b, 'accept')
  g.db.cups[0].dice = [
    [1, 4, 2],
    [2, 4, 1],
  ]
  g.now += 46000
  g.cups.tick()
  assert.equal(b.p.cupResult.outcome, 0)
  assert.equal(a.p.bag.gold, 115)
  assert.equal(b.p.bag.gold, 85)
})
test('Hirschwurf · Üben kostet nichts und die Wirtskasse wird nur am neuen Tag aufgefüllt', () => {
  const g = new Game(),
    s = create(g, 'Emma'),
    p = s.p
  assert.equal(p.onboarding.steps.inn, true)
  g.now = Date.UTC(2026, 1, 1, 12)
  sit(s, 9)
  for (const stake of [0, 30, 30, 30, 30, 30]) {
    g.handle(s, { op: 'cup', action: 'invite', to: 'house', stake })
    const r = g.db.cups[0]
    r.dice = [
      [6, 6, 6],
      [1, 1, 1],
    ]
    r.masks[1] = 0
    g.handle(s, { op: 'cup', action: 'throw', id: r.id, mask: 0 })
    g.handle(s, { op: 'cup', action: 'dismiss', id: r.id })
    g.now += 1000
  }
  assert.equal(p.bag.gold, 250)
  assert.equal(g.cups.view(s).budget, 0)
  g.handle(s, { op: 'cup', action: 'invite', to: 'house', stake: 5 })
  assert.equal(g.db.cups.length, 0)
  g.now += 86400000
  assert.equal(new Cups(g).view(s).budget, 150)
})
test('Ein Teller mehr · nur in der Nähe, auch für Einsteiger, ohne bezahltes Spiel oder Fortsetzung', () => {
  const g = new Game(),
    s = create(g, 'Maja'),
    p = s.p
  g.handleOnboarding(s, { action: 'dismiss' })
  const act = () => g.handle(s, { op: 'voyage', action: 'act', turn: 0 })
  act()
  assert.ok(!p.voyage)
  Object.assign(p, voyageView(g, p).point)
  act()
  assert.equal(s.page.lines.length, book.gast.lines.length)
  assert.deepEqual(s.page.options, [])
  assert.equal(p.bag.gold, 100)
  g.handle(s, { op: 'voyage', action: 'next', turn: 1 })
  assert.ok(!voyageView(g, p))
  assert.ok(!p.voyage)
})
const act = (g, s, action, index) => g.handle(s, { op: 'voyage', action, turn: s.p.voyage?.turn || 0, index })
const hunts = { wreck: 'crab', weather: 'bat', road: 'spider' }
function reach(g, s) {
  const p = s.p,
    { id, index } = p.voyage
  delete p.room
  const [place] = stops[id][index]
  if (place === 'aldren' || (place === 'charter' && !p.crown.ending)) {
    p.room = structuredClone(palace)
    Object.assign(p, { x: court[0].x, z: court[0].z })
  } else if (place === 'tilo' || /^(post|port)/.test(place)) {
    visit(g, s, place === 'tilo' ? inn : venues.find((o) => o.kind + o.station === place))
    if (place === 'tilo') Object.assign(p, voyageView(g, p).point)
  } else if (['mine', 'dome', 'rift', 'sanctum', 'lord'].includes(place)) {
    const x = { mine: 1500, dome: 1700, rift: 1900, sanctum: 2100, lord: 2100 }[place]
    const floor = floors.find((f) => f.x === x)
    Object.assign(p, { x, z: 0, instance: 'solo:' + p.id })
    p.seals ??= {}
    p.seals[x] = (1 << floor.seals.length) - 1
    const m = {
      x,
      z: 0,
      id: 'foe',
      instance: p.instance,
      type: place === 'lord' ? 'astralLord' : place === 'dome' ? 'colossus' : 'wraith',
    }
    if (!voyageView(g, p).ready) {
      voyageWin(g, p, { ...m, instance: 'wrong' })
      assert.equal(p.voyage.kills, 0)
      for (let i = 0; i < 3; i++) voyageWin(g, p, m)
    }
    if (['rift', 'sanctum'].includes(place)) Object.assign(p, { x: x + 2, z: 23 })
  } else {
    Object.assign(p, { x: 0, z: 0 })
    const point = voyageView(g, p).point
    assert.ok(point, place)
    Object.assign(p, point)
    if (hunts[place]) for (let i = 0; i < 4; i++) voyageWin(g, p, { ...point, id: 'foe', type: hunts[place] })
  }
  assert.ok(voyageView(g, p).ready, id + ' ' + place)
}
test('Beide Vorgeschichten, alle Entscheidungen, alle drei Ausgänge, gespeicherte Seiten und einmalige freie Wahl', () => {
  const g = new Game(),
    s = create(g, 'Klara'),
    p = s.p
  g.handleOnboarding(s, { action: 'dismiss' })
  const covered = new Set()
  delete p.room
  const key = Object.keys(gear).find((k) => gear[k].tier === 4)
  for (let branch = 0; branch < 32; branch++)
    for (let end = 1; end <= 3; end++) {
      g.now += 1100
      delete p.voyage
      delete s.page
      p.crown = { stage: chapters.length, ending: branch % 2, gift: 'ring3' }
      p.bag.wood = 12
      p.bag.ore = 8
      p.bag.gold = 0
      p.honor = 'Alt'
      const giftBefore = p.bag[key] || 0
      const plan = {
        tor: (branch >> 1) & 1,
        pfand: (branch >> 2) & 1,
        hof: (branch >> 3) & 1,
        insel: (branch >> 4) & 1,
        plan: end - 1,
      }
      const view = voyageView(g, p)
      assert.equal(view.n, book[p.crown.ending ? 'bund' : 'krone'].n)
      assert.ok(!JSON.stringify(view).includes('Jonna'))
      g.handle(s, { op: 'voyage', action: 'read', back: 222 })
      assert.equal(s.page.lines.length, 0)
      act(g, s, 'choose', 2)
      assert.ok(!p.voyage)
      Object.assign(p, { x: 0, z: 0 })
      delete p.room
      if (p.crown.ending) Object.assign(p, voyageView(g, p).point)
      else {
        p.room = structuredClone(palace)
        p.x = court[0].x
        p.z = court[0].z
      }
      act(g, s, 'act')
      for (let guard = 0; guard < 180 && !p.voyage.ending; guard++) {
        const { id, index, read, turn } = p.voyage
        covered.add(id)
        assert.equal(stops[id].at(-1)[2], book[id].lines.length)
        if (read) {
          assert.ok(s.page.lines.length, id + ' ' + index)
          if (index === stops[id].length - 1 && id !== 'schluss') act(g, s, 'choose', plan[id] ?? 0)
          else act(g, s, 'next')
        } else {
          reach(g, s)
          const t = s.page.trial
          act(g, s, 'act', t ? (turn * 7 + t.move) % t.answers.length : undefined)
        }
        assert.ok(p.voyage.turn > turn, id + ' ' + index)
        p.voyage = JSON.parse(JSON.stringify(p.voyage))
      }
      assert.equal(p.voyage.ending, end)
      assert.equal(p.bag.gold, 1200)
      assert.ok(p.honor.startsWith('Alt · '))
      g.handle(s, { op: 'voyage', action: 'read', back: 0 })
      assert.ok(s.page.lines.length)
      for (const item of ['ring3', 'toString', key, key])
        g.handle(s, { op: 'voyage', action: 'gift', turn: p.voyage.turn, item })
      assert.equal(p.bag[key], giftBefore + 1)
      assert.equal(p.crown.gift, 'ring3')
    }
  assert.deepEqual(
    [...covered].sort(),
    Object.keys(stops)
      .filter((k) => k !== 'gast')
      .sort()
  )
})

test('Ungelesene Seiten, Einsätze, Rückzug, falsche Antworten und mehrfaches Tippen', () => {
  const g = new Game(),
    s = create(g, 'Kaja'),
    p = s.p
  g.handleOnboarding(s, { action: 'dismiss' })
  assert.ok(!JSON.stringify(g.snapshot(s)).includes(book.schluss.lines[0]))
  delete p.room
  p.crown = { stage: chapters.length, ending: 0 }
  p.voyage = { id: 'silber', index: 2, turn: 30, read: false, log: [], kills: 0, choices: { plan: 'silber' } }
  act(g, s, 'choose', 1)
  assert.equal(p.voyage.id, 'ort')
  assert.equal(p.voyage.choices.plan, 'ort')
  p.voyage = { id: 'probe', index: 1, turn: 7, read: false, log: [], kills: 0, choices: { insel: 'probe' } }
  p.bag.wood = 0
  p.bag.ore = 0
  reach(g, s)
  act(g, s, 'act', 0)
  assert.equal(p.voyage.move, 0)
  assert.equal(p.voyage.read, false)
  act(g, s, 'act', 0)
  assert.equal(p.voyage.move, 1)
  act(g, s, 'act', 2)
  assert.equal(p.voyage.read, false)
  act(g, s, 'choose', 0)
  assert.equal(p.voyage.id, 'rad')
  const turn = p.voyage.turn
  act(g, s, 'act')
  g.handle(s, { op: 'voyage', action: 'next', turn })
  assert.equal(p.voyage.index, 0)
  assert.equal(p.voyage.read, true)
  assert.equal(p.voyage.log.length, 1)
})
test('Eingeladene und Fremde dürfen die Sternenkarte nicht anbringen', () => {
  const g = new Game(),
    s = create(g, 'Alma'),
    p = s.p
  const home = {
    id: 'testhouse',
    owner: p.id,
    x: 0,
    z: 0,
    r: 3,
    center: 2600,
    items: { table: 1 },
    size: 1,
    sleepers: [],
    guests: [],
    wear: 0,
  }
  g.db.homes.push(home)
  p.room = { id: home.id, items: { table: 1 } }
  const mount = () => {
    g.now += 200
    g.handle(s, { op: 'furnish', house: home.id, item: 'starTable' })
  }
  mount()
  assert.ok(!home.starTable)
  p.voyage = { ending: 3 }
  mount()
  assert.equal(p.room.starTable, true)
  mount()
  assert.equal(p.room.starTable, false)
  home.owner = 'other'
  home.guests.push(p.id)
  mount()
  assert.equal(home.starTable, false)
})
