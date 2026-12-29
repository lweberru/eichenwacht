import test from 'node:test'
import assert from 'node:assert/strict'
import { Game } from '../server/game.js'
import { CombatStats } from '../server/combatStats.js'
import { combatPanel } from '../client/combatPanel.js'
import { trafficPanel } from '../client/traffic.js'
import { fall } from '../server/defeat.js'

const reload = g => new Game(JSON.parse(JSON.stringify(g.db)),{martial:true,adventures:true})
const today = g => new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Berlin'}).format(g.now)
function join(g, id, point) {
  const p = g.create(id, id)
  g.login(id, () => {})
  Object.assign(p,{x:point.x,z:point.z})
  return p
}
const base = { x:142, z:-306 }
function monster(elite) {
  return { ...base, base, type:'bear', id:'target', elite, huntVersion:1, title:'Graurücken',
    hp:1000, max:1000, a:0, level:4, strike:16, seconds:30, until:Date.now()+600000 }
}

test('Ein Tod zählt einmal trotz gemeinsamer Angriffe, PvP und Wildtiere zählen nicht', () => {
  const g = new Game({spawns:[]})
  const a = join(g,'Alpha',base), b = join(g,'Beta',base)
  const m = monster()
  g.mobs.push(m)
  g.hit(a,m,12)
  g.hit(b,m,2000)
  g.hit(a,m,2000)
  assert.deepEqual(g.db.combatStats.totals,{monsters:{bear:{kills:1,human:1,eventKills:0}}})
  m.hp = 5
  g.hit(a,m,15)
  for(const type of ['fox','dummy','guard','pinto']) g.combatStats.damage({type,hp:0},a)
  assert.equal(g.db.combatStats.totals.monsters.bear.kills,2)
  assert.deepEqual(Object.keys(g.db.combatStats.totals.monsters),['bear'])
  assert.deepEqual(reload(g).db.combatStats,g.db.combatStats)
})

test('Nachwirkender Schaden bleibt einem abgemeldeten Angreifer zugeordnet', () => {
  const g = new Game({spawns:[]})
  const p = g.create('Geheim','Spieler')
  const m = monster()
  m.hp = 5
  m.burn = {by:p.id,next:g.now,until:g.now+1000,dmg:12}
  g.mobs.push(m)
  g.tick(.05,g.now+50)
  assert.equal(g.db.combatStats.totals.monsters.bear.human,1)
  assert.doesNotMatch(JSON.stringify(g.db.combatStats),/Geheim|Spieler/)
})

test('Neustart mitten im Bosskampf bewahrt Tiefstand, Tode, Angriffe und beide Seiten', () => {
  const g = new Game({ spawns:[], hunts:{roster:[monster('boss')]} },{martial:true})
  const a = join(g,'Alpha',base), m = g.hunts.boss
  g.hit(a,m,400)
  const low = m.hp / m.max
  assert.ok(low > 0 && low < 1)
  fall(g,a,m)
  fall(g,a,m)
  m.hp = m.max
  const next = reload(g)
  const report = () => next.combatStats.report(today(next),7)
  assert.equal(report().active.lowest,low)
  assert.equal(report().active.humanDeaths,1)
  const ai = join(next,'Beta',base)
  ai.automated = true
  const boss = next.hunts.boss
  next.hit(ai,boss,2000)
  next.hit(ai,boss,2000)
  assert.equal(report().active,undefined)
  const { recent,totals } = report()
  assert.equal(recent.length,1)
  assert.equal(recent[0].lowest,0)
  assert.equal(recent[0].last,'ai')
  assert.ok(recent[0].human && recent[0].ai)
  assert.deepEqual(totals.bosses.bear,{ inherited:1,attacked:1,humanDeaths:1,kills:1,ai:1 })
  assert.ok(!totals.monsters && !totals.champions)
  assert.doesNotMatch(JSON.stringify(report()),/Alpha|Beta|target/)
})

test('Zeitablauf während der Wartung beendet genau einmal, alte abgelaufene Kämpfe bleiben unbekannt', () => {
  const boss = monster('boss'), champion = {...monster('champion'),id:'champion'}
  const g = new Game({spawns:[], hunts:{roster:[boss,champion]}})
  const p = join(g,'Alpha',base)
  g.hit(p,champion,4000)
  assert.equal(g.db.combatStats.totals.champions.bear.kills,1)
  g.hit(p,boss,250)
  const lowest = boss.hp/boss.max
  boss.hp = boss.max
  boss.until = Date.now()-1
  const next = reload(reload(g))
  assert.equal(next.db.combatStats.totals.bosses.bear.expired,1)
  assert.equal(next.db.combatStats.recent[0].lowest,lowest)
  assert.equal(next.db.combatStats.recent[0].phase,'expired')
  const old = new Game({spawns:[],hunts:{roster:[{...monster('boss'),until:1}]}})
  assert.deepEqual(old.db.combatStats.totals,{})
})

test('Abgelaufene Weltereignisse, Niederlagen, Siege und manuelle Stopps bleiben getrennt', () => {
  const g = new Game({spawns:[]})
  const p = join(g,'Alpha',base)
  assert.equal(g.events.start('ghosts',2),undefined)
  assert.ok(g.events.start('ghosts',2))
  const e = g.events.data.active
  const first = e.members[0]
  g.hit(p,first,5000)
  assert.equal(g.db.combatStats.totals.monsters[first.type].eventKills,1)
  e.expires = Date.now()-1
  const next = reload(reload(g))
  for (const phase of ['stopped','defeat','victory']) {
    assert.equal(next.events.start('ghosts',2),undefined)
    next.events.finish(phase)
    next.events.finish(phase)
  }
  assert.deepEqual(next.db.combatStats.totals.events['ghosts/2/0'],{
    starts:4,expired:1,participants:1,engaged:1,stopped:1,defeat:1,victory:1,
  })
  assert.equal(next.events.start('orcs',4,true),undefined)
  assert.equal(next.db.combatStats.totals.events['orcs/4/1'].starts,1)
})

test('Berliner Tagesgrenze, 30-Tage-Fenster und 24 Bossauftritte begrenzen den Speicher, Gesamtwerte bleiben', () => {
  const g = {db:{},hunts:{},now:Date.parse('2026-03-28T22:59Z')}
  const stats = new CombatStats(g)
  stats.damage({type:'wolf',hp:0},{})
  g.now+=120000
  stats.damage({type:'bear',hp:0},{automated:true})
  assert.deepEqual(Object.keys(stats.report('2026-03-29',1).current.monsters),['bear'])
  assert.equal(stats.report('2026-03-29',7).current.monsters.wolf.kills,1)
  for(let i=0;i<75;i++){
    g.now+=86400000
    const m=monster('boss')
    stats.startHunt(m)
    stats.damage({...m,hp:0},{})
  }
  const r=stats.report(today(g),30)
  assert.equal(Object.keys(stats.data.days).length,30)
  assert.equal(r.totals.bosses.bear.kills,75)
  assert.equal(r.current.bosses.bear.kills,30)
  assert.equal(r.recent.length,24)
  for (const lang of ['de','en','fr','es']) {
    const html=combatPanel(r,lang)
    assert.match(html,/75/)
    assert.doesNotMatch(html,/undefined|NaN|\[object Object\]/)
  }
  assert.match(trafficPanel({today:today(g),days:{},combat:r},30,true),/World combat/)
  assert.equal(combatPanel(undefined,'de'),'')
})
