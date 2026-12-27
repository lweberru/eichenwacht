import test from 'node:test'
import assert from 'node:assert/strict'
import { trackerBearing, compassArrow, collectTrackedQuests, renderTrackerHtml, TRACKER_LIMIT } from '../client/questTracker.js'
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
    me: {
      id: 'hero',
      crown: { stage: chapters.length, ending: 0, gift: 'ring' },
      x: 0,
      z: 0,
      quests,
      journeys: {},
      bag,
    },
    entities: [],
    spent: [],
  })

  // 5 active quests: 1 ready for turn-in (farther away), 4 still in progress.
  const state = makeState(
    [
      { id: 'q1', npc: mira.id, title: 'Holz für die Mühle', item: 'wood', count: 5, done: 2 },
      {
        id: 'q2',
        npc: jorik.id,
        title: 'Wölfe im Norden',
        item: 'wood',
        count: 1,
        done: 1,
        hunt: { name: 'Waldwolf', x: 0, z: -120, r: 20, kills: 1, count: 3 },
      },
      { id: 'q3', npc: nele.id, title: 'Leuchtfeuer-Harz', item: 'resin', count: 3, done: 3 },
      { id: 'q4', npc: ida.id, title: 'Kräutersuche', item: 'herb', count: 4, done: 1 },
      { id: 'q5', npc: brann.id, title: 'Eisenerz für Falkenfels', item: 'ore', count: 6, done: 0 },
    ],
    { resin: 3, wood: 2, herb: 1 }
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
    assert.match(huntItem.detail, /Waldwolf besiegen · 1\/3/)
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

import { voyageView } from '../server/voyage.js'
import { chapters } from '../client/crown.js'

test('Hauptgeschichte II hat nach beiden Ausgängen einen Platz und zählt nie als fertiger Nebenauftrag', () => {
  const me = {
    x: 0,
    z: 0,
    bag: { wood: 3 },
    quests: [{ id: 'a', title: 'Holz', npc: 'mira', item: 'wood', count: 1, done: 1 }],
  }
  const state = { me, entities: [], spent: [] }
  const game = { quests: { people: [] } }
  const list = () => collectTrackedQuests(state, 1)
  for (const ending of [0, 1]) {
    delete me.crown
    state.voyage = voyageView(game, me)
    assert.match(renderTrackerHtml(list()), /data-go="chronicle".*Neu · Hauptgeschichte I/)
    me.crown = { stage: chapters.length - 1 }
    state.voyage = voyageView(game, me)
    assert.equal(list().total, 2)
    assert.equal(list().items[0].page, 'chronicle')
    me.crown = { stage: chapters.length, ending }
    me.voyage = { id: 'gast', read: true }
    state.voyage = voyageView(game, me)
    delete me.voyage
    const view = list()
    assert.equal(view.items[0].page, 'voyage')
    assert.equal(view.total, 3)
    assert.equal(view.hiddenCount, 2)
    assert.match(renderTrackerHtml(collectTrackedQuests(state)), /Königsgabe wählen/)
    me.crown.gift = 'ring'
    assert.equal(view.readyCount, 1)
    assert.ok(view.items[0].nav)
    for (const collapsed of [true, false])
      assert.match(renderTrackerHtml(view, collapsed), /data-go="voyage".*Neu · Hauptgeschichte II/)
    assert.equal(view.items[0].detail, state.voyage.task)
    state.voyage = { turn: 1, read: true, title: 'Abschnitt' }
    assert.equal(list().items[0].nav, 'Weiterlesen')
    state.voyage = { ending: 1 }
    assert.equal(list().items[0].nav, 'Andenken wählen')
    state.voyage.gift = 'ring'
    assert.equal(list().total, 1)
  }
})

test('one-line tracker preserves the bearing separately and keeps full goals in the title', () => {
  assert.equal(trackerBearing('3/5 · ↖ NW · 207 m · Lichtfurt'), '↖ NW · 207 m')
  assert.equal(trackerBearing('◎ In der Nähe · Mira'), '◎ In der Nähe')
  assert.equal(trackerBearing('Zur Oberfläche'), 'Zur Oberfläche')
  for (const [detail, short] of [
    ['Zweite Ebene entsiegeln und das Rad auf Halt stellen', 'Ebene 2 · Rad auf Halt'],
    ['Unseal the second level and set the wheel to Stop', 'Level 2 · Stop the wheel'],
  ]) {
    const item = { kind: 'main', page: 'voyage', title: '"<Tor>"', detail, nav: '↓ S · 10 m · Sanktum' }
    const html = renderTrackerHtml({ total: 1, items: [item] })
    assert.ok(html.includes('title="&quot;&lt;Tor&gt;&quot; · ' + detail))
    assert.ok(html.includes('class="qt-task">' + short + '</span>'))
    assert.ok(html.includes('class="qt-nav">↓ S · 10 m</span>'))
  }
})

import { journeys } from '../client/journeys.js'
import { goodsTarget } from '../client/markers.js'
import { setLanguage } from '../client/i18n.js'
import { direction } from '../client/quests.js'

function activeState() {
  const me = { x: 0, z: 0, crown: { stage: chapters.length, ending: 0, gift: 'ring' }, quests: [], bag: {} }
  return { me, entities: [], spent: [] }
}
// Only the visible text counts. A tooltip is unavailable on a touch screen.
function quick(state) {
  return renderTrackerHtml(collectTrackedQuests(state, 20)).replace(/<[^>]+>/g, ' ')
}

test('Regionale Schnellansicht führt von Jagd über Besuch und Ware bis zur Abgabe', () => {
  const s = activeState()
  const q = { id: 'regional', region: 'Lichtfurt', role: 'hunt', item: 'wood', count: 8, done: 5,
    hunt: { name: 'Waldwolf', x: 80, z: 0, kills: 1, count: 3 },
    visit: true, site: { title: 'Westmühle', x: -19, z: 19 } }
  s.me.quests.push(q)
  s.me.bag.wood = 2
  assert.match(quick(s), /Waldwolf besiegen · 1\/3.*→ O · 80 m/)
  q.hunt.kills = 3
  assert.match(quick(s), /Westmühle besuchen.*↙ SW/)
  q.visited = true
  assert.match(quick(s), /Holz sammeln · 2\/8/)
  q.done = s.me.bag.wood = 8
  assert.match(quick(s), /Abgeben bei Alrik · Lichtfurt/)
})

test('Parallelaufträge verwenden eigene Warenziele und berücksichtigen fehlende Zutaten', () => {
  const s = activeState()
  s.me.quests = ['wood', 'ore', 'bread'].map(item => ({id:item, item, npc:'mira', count:2, done:0}))
  const view = collectTrackedQuests(s)
  for(const item of ['wood','ore']) {
    const row = view.items.find(o => o.key === 'q:'+item)
    const target = goodsTarget(item,s)
    assert.ok(row.nav.includes(direction(s.me, target.point, false)))
    assert.ok(row.nav.endsWith(target.title))
  }
  assert.match(quick(s), /Brot herstellen · 0\/2/)
  assert.doesNotMatch(quick(s), /undefined|NaN/)
})

test('Aktive Nebenreihe folgt dem offenen Ziel statt dem ersten beliebigen Kartenpin', () => {
  const s = activeState()
  const j = {step:0,counts:[1,0]}
  s.me.journeys = { [journeys[0].id]:j }
  assert.match(quick(s), /Schwimmen · 1\/4 m/)
  j.counts[0]=4
  assert.match(quick(s), /Westmühle besuchen.*↙ SW/)
  j.counts[1]=1
  assert.match(quick(s), /Abgeben bei Mira/)
  j.step=2
  j.counts=[0]
  assert.match(quick(s), /Auftrag abgeben bei Nele/)
})

test('Beide Hauptgeschichten zeigen Jagdfortschritt neben der Richtung', () => {
  const s = activeState()
  s.me.crown = {stage: chapters.findIndex(c => c.hunt?.type==='wolf'), kills:1}
  s.voyage = {task:'Tor sichern',progress:'2 / 4',point:{x:0,z:-14},turn:1}
  assert.match(quick(s), /Waldwolf besiegen · 1 \/ 3/)
  assert.match(quick(s), /2 \/ 4 · Tor sichern.*↑ N · 14 m/)
  for(const [stage,c] of chapters.entries()){
    for(const trail of [0,1]){
      s.me.crown={stage,trail}
      assert.doesNotMatch(quick(s), /undefined|NaN/, c.title)
    }
  }
})

test('Aufgabe und Zähler sind in allen vier Sprachen direkt lesbar', () => {
  const s = activeState()
  s.me.quests=[{id:'a',npc:'mira',item:'wood',count:3,done:1}]
  s.me.bag.wood=1
  try {
    for(const [lang, text] of Object.entries({de:'Holz sammeln · 1/3',en:'Gather 1/3 Wood',fr:'Récolter 1/3 Bois',es:'Recoger 1/3 Madera'})){
      setLanguage(lang)
      assert.ok(quick(s).includes(text), quick(s))
    }
  } finally {setLanguage('de')}
})
