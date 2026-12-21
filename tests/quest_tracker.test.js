import test from 'node:test'
import assert from 'node:assert/strict'
import {
  compassArrow,
  collectTrackedQuests,
  renderTrackerHtml,
  TRACKER_LIMIT,
} from '../client/questTracker.js'
import { patrons } from '../client/quests.js'

test('compassArrow maps all 8 cardinal/intercardinal directions and arrival accurately', () => {
  const origin = { x: 0, z: 0 }
  assert.equal(compassArrow(origin, { x: 0, z: 0 }), '◎')
  assert.equal(compassArrow(origin, { x: 0, z: -40 }), '↑')
  assert.equal(compassArrow(origin, { x: 40, z: -40 }), '↗')
  assert.equal(compassArrow(origin, { x: 40, z: 0 }), '→')
  assert.equal(compassArrow(origin, { x: 40, z: 40 }), '↘')
  assert.equal(compassArrow(origin, { x: 0, z: 40 }), '↓')
  assert.equal(compassArrow(origin, { x: -40, z: 40 }), '↙')
  assert.equal(compassArrow(origin, { x: -40, z: 0 }), '←')
  assert.equal(compassArrow(origin, { x: -40, z: -40 }), '↖')
})

test('collectTrackedQuests lists quests with title, direction and distance, prioritizes ready quests and enforces display cap', () => {
  const mira = patrons.find((n) => n.id === 'mira')
  const jorik = patrons.find((n) => n.id === 'jorik')
  const nele = patrons.find((n) => n.id === 'nele')
  const ida = patrons.find((n) => n.id === 'ida')
  const brann = patrons.find((n) => n.id === 'brann')

  const makeState = (quests, bag = {}) => ({
    me: { id: 'hero', x: 0, z: 0, quests, journeys: {}, bag },
    entities: [],
    spent: [],
  })

  // 5 active quests: 1 ready for turn-in (farther away), 4 still in progress.
  const state = makeState(
    [
      { id: 'q1', npc: mira.id, title: 'Holz für die Mühle', item: 'wood', count: 5, done: 2 },
      { id: 'q2', npc: jorik.id, title: 'Wölfe im Norden', item: 'wood', count: 1, done: 1, hunt: { name: 'Waldwolf', x: 0, z: -120, r: 20, kills: 1, count: 3 } },
      { id: 'q3', npc: nele.id, title: 'Leuchtfeuer-Harz', item: 'resin', count: 3, done: 3 },
      { id: 'q4', npc: ida.id, title: 'Kräutersuche', item: 'herb', count: 4, done: 1 },
      { id: 'q5', npc: brann.id, title: 'Eisenerz für Falkenfels', item: 'ore', count: 6, done: 0 },
    ],
    { resin: 3, wood: 2, herb: 1 },
  )

  const view = collectTrackedQuests(state, TRACKER_LIMIT)
  assert.equal(view.total, 5)
  assert.equal(view.items.length, TRACKER_LIMIT)
  assert.equal(view.hiddenCount, 1)
  assert.equal(view.readyCount, 1)

  // Completed quest q3 MUST be sorted to the very top despite Nele being far away!
  assert.equal(view.items[0].key, 'q:q3')
  assert.equal(view.items[0].ready, true)
  assert.match(view.items[0].detail, /Abgeben bei Nele/)
  assert.match(view.items[0].nav, /[↑↗→↘↓↙←↖◎].*m/)

  // Hunt quest includes direction & distance to the hunt area.
  const huntItem = view.items.find((o) => o.key === 'q:q2')
  if (huntItem) {
    assert.match(huntItem.detail, /Jagd 1\/3/)
    assert.match(huntItem.nav, /↑.*120 m/)
  }

  // Rendered HTML includes ready pill, titles, navigation and overflow button.
  const html = renderTrackerHtml(view, false)
  assert.match(html, /✓ 1 fertig/)
  assert.match(html, /Leuchtfeuer-Harz/)
  assert.match(html, /\+ 1 weitere im Auftragsbuch/)

  // Collapsed HTML keeps header & ready badge without the list items.
  const collapsedHtml = renderTrackerHtml(view, true)
  assert.match(collapsedHtml, /Aufträge \(5\)/)
  assert.match(collapsedHtml, /✓ 1 fertig/)
  assert.ok(!collapsedHtml.includes('<ul>'))
})
