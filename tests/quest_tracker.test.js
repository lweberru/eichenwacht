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
  assert.match(quick(s), /Nele · Auftrag annehmen/)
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

import { legend, npcBadge, npcTag, questPins, turnInCheck } from '../client/markers.js'
import { nearbyAction } from '../client/quests.js'
import { mayors } from '../client/council.js'
import { journal } from '../client/journal.js'

test('Brann · ✓ vor neuen Angeboten, mit aktueller Position und erst bei zwei Dietrichen',()=>{
  const npc={...patrons.find(n=>n.id==='brann'),offer:true,type:'npc'}
  npc.x+=1
  const p={x:npc.x,z:npc.z+1,bag:{lockpick:2},journeys:{seal:{step:0,counts:[1,2]}},skills:{}}
  const s={me:p,entities:[npc],adventures:true,now:1}
  const ready=turnInCheck(s)
  assert.equal(collectTrackedQuests(s).readyList[0].npcName,'Brann')
  assert.equal(npcBadge(s,npc,ready(npc)),'✓ ')
  const pins=questPins(s).filter(q=>q.title==='Brann')
  assert.deepEqual(pins.map(q=>[q.x,q.z,q.key]),[[npc.x,npc.z,'return']])
  assert.match(legend(s),/✓ Abgabe/)
  assert.doesNotMatch(legend(s),/undefined/)
  const bakery={x:p.x,z:p.z,type:'venue',id:'bakery'}
  assert.equal(nearbyAction([bakery,npc],p,null,false,null,ready),npc)
  assert.equal(nearbyAction([bakery,npc],p,bakery.id,false,null,ready),bakery)
  assert.equal(nearbyAction([bakery,npc],p,null,false,{id:bakery.id},ready),bakery)
  const html=journal(s,{conversation:'brann'},()=>'',false,()=>'')
  assert.match(html,/Das Schloss am Frosttor/)
  assert.ok(html.indexOf('Das Schloss am Frosttor')<html.lastIndexOf('data-op="journal"'))
  p.bag.lockpick=1
  assert.equal(npcBadge(s,npc,turnInCheck(s)(npc)),'! ')
  assert.ok(!questPins(s).some(q=>q.key==='return'))
  p.bag.lockpick=2
  p.journeys.seal={step:4,counts:[]}
  assert.equal(turnInCheck(s)(npc),false)
})

test('All quest chains and branches use the same return NPC on the map, in the scene and in the tracker',()=>{
  for (const series of journeys) for(const [step,row] of series.chapters.entries())
    for(const [route,ch] of (row.paths||[row]).entries()) {
      const npc=patrons.find(o=>o.id===ch.npc)
      const bag=Object.fromEntries(ch.goals.filter(g=>g.type==='goods').map(g=>[g.item,g.count]))
      const j={step,route,counts:ch.goals.map(g=>g.count)}
      const s={me:{x:1,z:1,journeys:{[series.id]:j},bag},entities:[npc]}
      const ready=turnInCheck(s)
      assert.deepEqual(patrons.filter(ready).map(n=>n.id),[npc.id])
      assert.equal(collectTrackedQuests(s).readyList[0].npcName,npc.name)
      assert.deepEqual(questPins(s).filter(q=>q.key==='return').map(q=>q.title),[npc.name])
      assert.equal(turnInCheck({...s,guided:true})(npc),false)
      assert.equal(turnInCheck({...s,duel:true})(npc),false)
    }
})

test('Abgabe · regionaler Auftrag vor offenem Auftrag und Ratstisch nur im passenden Rathaus',()=>{
  const npc=patrons.find(n=>n.id==='brann')
  const s={me:{x:0,z:0,bag:{},quests:[{npc:npc.id,count:1,done:0,item:'ore'},
    {giver:npc.id,region:npc.city,scene:{done:true}}]}}
  assert.equal(turnInCheck(s)(npc),true)
  const mayor=mayors[0], task=mayor.tasks[0]
  s.me.quests=[]
  s.me.council={0:{index:0,step:task.stops.length}}
  if(task.item) s.me.bag[task.item]=task.count
  assert.equal(turnInCheck(s)(mayor.hall),true)
  s.me.room={kind:'council',venue:mayor.venue}
  assert.equal(turnInCheck(s)({type:'counter'}),true)
  s.me.room.venue=mayors[1].venue
  assert.equal(turnInCheck(s)({type:'counter'}),false)
})

test('Persönliche Voraussetzungen in allen fünf Kapiteln führen erst zur Annahme, dann zum Ziel und zur Abgabe',()=>{
  const seen=[]
  for(const series of journeys) for(const [step,row] of series.chapters.entries())
    for(const [route,ch] of (row.paths||[row]).entries()) {
      const index=ch.goals.findIndex(g=>g.type==='order')
      if(index<0) continue
      const npc={...patrons.find(n=>n.id===ch.goals[index].npc),offer:true,type:'npc'}
      seen.push(npc.id)
      npc.x+=1
      const s=activeState(), p=s.me
      const counts=ch.goals.map((goal,i)=>i===index?0:goal.count)
      for(const goal of ch.goals) if(goal.type==='goods') p.bag[goal.item]=goal.count
      Object.assign(p,{x:npc.x,z:npc.z+1,journeys:{[series.id]:{step,route,counts}},skills:{}})
      Object.assign(s,{adventures:true,now:1,entities:[npc]})
      const badge=()=>npcBadge(s,npc,turnInCheck(s)(npc))
      const pins=()=>questPins(s).filter(q=>q.title===npc.name).map(q=>[q.x,q.z,q.key])
      assert.ok(quick(s).includes(npc.name+' · Auftrag annehmen'))
      assert.doesNotMatch(quick(s),/abgeben/i)
      assert.equal(badge(),'◆ ')
      assert.deepEqual(npcTag(s,npc,false),{text:'◆ '+npc.name+' · Auftrag annehmen',style:'patron chapter-job'})
      assert.deepEqual(pins(),[[npc.x,npc.z,'series']])
      assert.match(journal(s,{conversation:npc.id},()=>'',false,()=>''),/Persönlicher Auftrag.*Auftrag annehmen/s)
      npc.offer=false
      const job={id:'side',giver:npc.id,region:npc.city,role:'hunt',hunt:{name:'Waldwolf',count:3,kills:1,x:p.x+22,z:p.z}}
      p.quests.push(job)
      assert.equal(badge(),'? ')
      assert.deepEqual(pins(),[[npc.x,npc.z,'active']])
      assert.equal(collectTrackedQuests(s).total,1)
      assert.match(quick(s),/Waldwolf besiegen · 1\/3.*22 m/)
      assert.doesNotMatch(quick(s),/abgeben/i)
      job.hunt.kills=3
      assert.equal(badge(),'✓ ')
      assert.equal(collectTrackedQuests(s).readyCount,1)
      assert.deepEqual(pins(),[[npc.x,npc.z,'return']])
      assert.ok(quick(s).includes('Abgeben bei '+npc.name))
      p.quests=[]
      counts[index]=1
      assert.equal(badge(),'✓ ')
      assert.equal(collectTrackedQuests(s).readyList[0].kind,'series')
      assert.deepEqual(pins(),[[npc.x,npc.z,'return']])
    }
  assert.deepEqual(seen.sort(),['arvo','brann','ida','nele','tilda'])
})

test('Adlertor · Ortsruf und Kapitel nennen denselben persönlichen Auftrag, Altbestand zählt nicht',()=>{
  const n=patrons.find(n=>n.id==='brann')
  const s=activeState()
  Object.assign(s,{adventures:true,entities:[n],now:100})
  const q={id:'a',region:n.city,giver:n.id,role:'gather',tier:2,visit:true,npc:'local/'+n.city,
    site:{title:'Westmühle',x:10,z:10},route:[{title:'Steinkreis von Silberhang',x:50,z:50}],item:'ore',done:0,count:9}
  Object.assign(s.me,{x:n.x,z:n.z,skills:{},quests:[q],bag:{ore:100},journeys:{seal:{step:1,route:0,counts:[1,0]}}})
  const render=()=>journal(s,{conversation:n.id,quest:q},()=>'',false,()=>'')
  let html=render()
  assert.match(html,/data-job-for="brann".*Persönlicher Auftrag · Brann/)
  assert.match(html,/Im Schatten des Adlertors.*Vorräte · Falkenfels.*Westmühle → Steinkreis von Silberhang.*Seit Annahme neu sammeln · Eisenerz 0\/9.*data-op="chapterJob"/s)
  assert.doesNotMatch(html,/Kapitel abschließen/)
  assert.match(quick(s),/Brann · Westmühle besuchen/)
  q.visited=true
  q.done=9
  s.me.bag.ore=1
  assert.match(render(),/Im Rucksack benötigt · Eisenerz 1\/9/)
  s.me.bag.ore=9
  assert.match(quick(s),/Abgeben bei Brann/)
  s.me.quests=[]
  s.me.journeys.seal.counts[1]=1
  html=render()
  assert.match(html,/Kapitel abschließen/)
  assert.doesNotMatch(html,/data-op="chapterJob"/)
})
