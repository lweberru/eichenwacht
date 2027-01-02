import test from 'node:test'
import assert from 'node:assert/strict'
import { huntingGrounds } from '../client/huntingGrounds.js'
import { bank, outside } from '../client/land.js'
import { ground } from '../client/relief.js'
import { nearby, dist, clear, safe } from '../client/world.js'
import { clearShot } from '../client/cover.js'
import { bosses } from '../client/finds.js'
import { Game } from '../server/game.js'
import { holdsBoss } from '../server/worldboss.js'

function encounter(martial = true) {
  const g = new Game({ spawns: [] }, { weather: 'sun', martial })
  g.events.data.enabled = false
  g.now += 720000 - g.now % 1440000
  const base = { x: 142, z: -306 }
  const boss = { id: 'bear', type: 'bear', elite: 'boss', level: 4, base, ...base, a: 0,
    strike: 15, hp: 1000, max: 1000, until: g.now + 600000 }
  g.hunts.data.roster.push(boss)
  g.mobs.push(boss)
  function join(name, d = 10, team) {
    const p = g.create(name, name)
    g.login(name, () => {})
    Object.assign(p, base, { x: base.x + d, team })
    if (team) (g.teams.groups[team] ??= []).push(p.id)
    return p
  }
  const tick = ms => {
    g.now += ms
    g.hunts.tick()
  }
  const hero = join('Alva')
  g.hit(hero, boss, 10)
  tick(0)
  return { g, hero, boss, join, tick, cue: p => g.hunts.snapshot(p)?.quake }
}

test('Weltenbeben · Solo möglich, vollständige Warnzeit und nur ein Treffer nach Verzögerung', () => {
  const { g, hero, boss, tick, cue } = encounter()
  assert.ok(boss.hp < boss.max)
  const hp = hero.hp
  tick(7799)
  assert.equal(cue(hero), undefined)
  tick(1)
  assert.deepEqual(g.snapshot(g.online.get(hero.id)).boss.quake,
    { ...boss.base, r: 32, delay: 2200, until: g.now + 2200 })
  tick(2199)
  assert.equal(hero.hp, hp)
  tick(60000)
  assert.ok(hero.hp < hp && hero.hp > 0)
  assert.equal(cue(hero), undefined)
  const after = hero.hp
  tick(0)
  assert.equal(hero.hp, after)
  assert.equal(cue(hero), undefined)
})

test('Weltenbeben · auch bei schnellen Treffern 10 s bis zum ersten und mindestens 12 s zwischen Einschlägen', () => {
  const { g, hero, boss, tick, cue } = encounter()
  boss.hp = 840
  tick(7799)
  assert.equal(cue(hero), undefined)
  tick(1)
  assert.equal(cue(hero).until, g.now + 2200)
  boss.hp = 220
  tick(2200)
  tick(9799)
  assert.equal(cue(hero), undefined)
  tick(1)
  assert.equal(cue(hero).until, g.now + 2200)
})

test('Weltenbeben · Team und Mitkämpfer im festen Kreis, Schutz und Rückzug', () => {
  const { g, hero, boss, join, tick, cue } = encounter()
  const front = join('Bero', 5, 'oak')
  const healer = join('Cara', 12, 'oak')
  const edge = join('Dora', 32, 'oak')
  const retreat = join('Erik', 28, 'oak')
  const passing = join('Fritz')
  g.hit(front, boss, 1)
  const hp = hero.hp
  tick(7800)
  assert.equal(cue(passing), undefined)
  assert.equal(cue(healer), cue(hero))
  const late = join('Gerd')
  g.hit(late, boss, 1)
  healer.aegis = g.now + 4000
  retreat.x += 5
  boss.x += 5
  tick(2200)
  for (const p of [hero, front, healer, edge]) assert.ok(p.hp < hp)
  assert.ok(healer.hp > front.hp)
  for (const p of [passing, late, retreat]) assert.equal(p.hp, hp)
  assert.equal(g.teams.contributions.fights.get(boss).get(healer.id).taken, hp - healer.hp)
})

test('Weltenbeben · Nahkampf bindet und entlastet das Team nur bei aktiver Front', () => {
  const { g, boss, hero, tick, join } = encounter()
  const tank = join('Bero', 2)
  tank.weapon = 'blade'
  tick(4800)
  g.hit(tank, boss, 1)
  assert.equal(boss.target, hero.id)
  tick(1200)
  g.hit(tank, boss, 1)
  g.hit(hero, boss, 1)
  assert.equal(boss.target, tank.id)
  assert.ok(holdsBoss(g, boss))
  tick(3000)
  g.hit(tank, boss, 1)
  const other = encounter()
  other.tick(7800)
  other.tick(2200)
  tick(1000)
  assert.ok(hero.hp > other.hero.hp)
  tank.x += 3
  assert.ok(!holdsBoss(g, boss))
  tank.x -= 3
  tick(1701)
  assert.ok(!holdsBoss(g, boss))
  g.hit(hero, boss, 1)
  assert.equal(boss.target, tank.id)
  tick(3300)
  g.hit(tank, boss, 1)
  g.hit(hero, boss, 10)
  assert.ok(holdsBoss(g, boss))
  assert.equal(boss.target, tank.id)
  tick(2701)
  g.hit(hero, boss, 10)
  assert.equal(boss.target, hero.id)
})

test('Weltenbeben · abgebrochene Kämpfe und geschützte Spieler', () => {
  for (const change of [
    ({ boss }) => { boss.hp = boss.max },
    ({ boss }) => { boss.hp = 0 },
    ({ boss }) => { boss.until = 0 },
    ({ hero }) => { hero.room = 'home' },
    ({ g, hero }) => { g.online.get(hero.id).away = true },
    ({ hero }) => { hero.trip = {} },
    ({ hero }) => { hero.jail = true },
    ({ hero }) => { hero.x += 34 },
  ]) {
    const e = encounter()
    const hp = e.hero.hp
    e.tick(7800)
    assert.ok(e.cue(e.hero))
    change(e)
    e.tick(2200)
    assert.equal(e.hero.hp, hp)
    assert.equal(e.cue(e.hero), undefined)
  }
})

test('Ohne Kampfprobe bleibt der Weltboss unverändert', () => {
  const { hero, tick, cue, g, boss } = encounter(false)
  const hp = hero.hp
  tick(7800)
  assert.equal(cue(hero), undefined)
  assert.equal('quake' in g.hunts.snapshot(hero), false)
  tick(2200)
  assert.equal(hero.hp, hp)
  assert.equal(holdsBoss(g, boss), false)
})

test('Weltboss · feste PvP-Grenze an beiden Enden, Monster und Nachschutz', () => {
  for (const phase of ['victory','expired']) {
    const {g,boss,hero,join,tick}=encounter()
    const q=join('Bero', 11)
    assert.equal(g.canPvP(hero,q),false)
    const hp=q.hp
    g.hurt(q,40,hero,true,0,false,true)
    assert.equal(q.hp,hp)
    g.hurt(q,40,boss)
    assert.ok(q.hp<hp)
    boss.x+=12
    hero.x=boss.base.x+50
    q.x=hero.x+1
    assert.ok(g.hunts.truce(hero))
    assert.ok(!g.hunts.truce(q))
    assert.ok(!g.canPvP(q,hero) && !g.canPvP(hero,q,true))
    hero.x+=2
    assert.ok(g.canPvP(hero,q))
    hero.x-=3
    if(phase==='expired') {boss.until=g.now; tick(0)}
    else {
      hero.x=boss.x
      g.hit(hero,boss,boss.hp)
    }
    assert.ok(!g.hunts.boss)
    tick(14999)
    assert.ok(g.snapshot(g.online.get(hero.id)).bossTruce)
    assert.ok(!g.canPvP(hero,q))
    tick(1)
    assert.ok(g.canPvP(hero,q))
  }
})

test('Grimmfaust lässt PvP zu und respektiert eine abgeschaltete Weltregel', () => {
  const {g,boss,hero,join}=encounter()
  const q=join('Bero',11)
  boss.type='orcChief'
  assert.equal(g.hunts.snapshot(hero).pvp,true)
  assert.ok(g.canPvP(hero,q))
  g.rules.pvp=false
  assert.ok(!g.canPvP(hero,q))
  assert.equal(g.hunts.snapshot(hero).pvp,false)
  g.hunts.remove(boss,'victory')
  assert.ok(!g.hunts.truce(hero))
})

test('Weltboss · Beben und Folgetreffer lassen ein Reaktionsfenster, kein dauerhafter Schutz', () => {
  for (const first of ['wave', 'strike']) {
    const { g, hero, boss, tick } = encounter()
    tick(7800)
    if (first === 'strike') {
      tick(1600)
      g.hurt(hero, 65, boss, false, 1)
      tick(600)
    } else {
      tick(2200)
      assert.equal(hero.hp, 100 - g.damage(hero, 35, true, 0.9))
      g.hurt(hero, 65, boss, false, 1)
    }
    assert.equal(hero.hp, 25)
    assert.equal(g.teams.contributions.fights.get(boss).get(hero.id).taken, 75)
    g.now += first === 'strike' ? 899 : 1499
    assert.equal(g.hurt(hero, 90, boss, true, 1), 0)
    assert.equal(g.hurt(hero, 5, { type: 'wolf', hp: 50 }, false, 1), 5)
    g.now++
    assert.equal(g.hurt(hero, 7, boss, false, 1), 7)
  }
})

test('Weltboss · auch spät im Kampf höchstens ein halber Lebensbalken pro Beben', () => {
  const { g, hero, boss, tick } = encounter()
  hero.stats.str = 75
  hero.hp = 248
  tick(7800)
  boss.hp = 200
  tick(50000)
  assert.equal(hero.hp, 248 - g.damage(hero, 124, true, 0.9))
  assert.equal(boss.max, 1000)
})

test('Weltboss erholt sich nach einer Minute ohne Treffer nur ohne Ziel, unabhängig vom Server-Takt', () => {
  for (const step of [25, 50, 80]) {
    const {g, hero, boss} = encounter()
    Object.assign(hero, {x: 0, z: 0})
    Object.assign(boss, {hp: 21991, max: 26250, target: null, stunnedUntil: g.now + 180000})
    const run = ms => g.tick(ms / 1000, g.now + ms)
    g.now += 59950
    run(50)
    assert.equal(boss.hp, 21991)
    assert.ok(!g.hunts.snapshot(hero).recovering)
    for (let ms = 0; ms < 4000; ms += step) run(step)
    assert.equal(boss.hp, 21991 + 525)
    assert.equal(g.hunts.snapshot(hero).recovering, true)
    boss.target = hero.id
    run(100)
    assert.equal(boss.hp, 22516)
    assert.ok(!g.hunts.snapshot(hero).recovering)
    boss.target = null
    Object.assign(hero, boss.base)
    g.hit(hero, boss, 8)
    hero.x = 0
    boss.target = null
    assert.ok(boss.hp < 22516)
    const hp = boss.hp
    run(100)
    assert.equal(boss.hp, hp)
    assert.ok(!g.hunts.snapshot(hero).recovering)
  }
})

test('Heilzeichen teilen eine Instanzgruppe für beide Grafikstufen', async () => {
  const { recoveryAura } = await import('../client/bossModels.js')
  const { Scene, Vector3 } = await import('../client/vendor/three.module.min.js')
  const scene = new Scene(), aura = recoveryAura(scene)
  const position = new Vector3(3, 5, 7)
  assert.equal(aura.visible, false)
  aura.rise(position, 1, 4, false)
  assert.equal(aura.count, 9)
  const old = aura.instanceMatrix.array.slice(0, 16)
  aura.rise(position, 2, 4, true)
  assert.equal(aura.count, 4)
  assert.deepEqual(aura.position, position)
  assert.notDeepEqual(aura.instanceMatrix.array.slice(0, 16), old)
  assert.equal(scene.children.length, 1)
})

test('Wurzelkönig · normale Folge nach 16 Sekunden und Abstand zum kleinen Beben', () => {
  const { g, hero, boss, tick, cue } = encounter()
  boss.type = 'treant'
  tick(7800)
  assert.ok(cue(hero))
  assert.ok(g.hunts.quakes.nearWave(boss, g.now))
  tick(2200)
  assert.ok(g.hunts.quakes.nearWave(boss, g.now))
  tick(3000)
  assert.ok(!g.hunts.quakes.nearWave(boss, g.now))
  g.hit(hero, boss, 1)
  tick(10799)
  assert.ok(!cue(hero))
  tick(1)
  assert.equal(cue(hero).until, g.now + 2200)
})

import { windUp } from '../server/techniques.js'
test('Weltenbeben · kein zusätzliches kleines Beben rund um die Warnung und den Einschlag', () => {
  const { g, hero, boss, tick } = encounter()
  const quake = () => {
    Object.assign(boss, { attacks:1, pattern:1 })
    return windUp(g, boss, hero, 15)
  }
  tick(7500)
  assert.equal(quake(), false)
  tick(300)
  assert.equal(quake(), false)
  tick(2200)
  assert.equal(quake(), false)
  tick(3000)
  assert.equal(quake(), true)
})

test('Alle Weltbosslichtungen haben einen freien Kampfkern und sechs breite Wege aus dem Beben', () => {
  for (const p of huntingGrounds) {
    const obs = nearby(p, [], 48)
    const here = JSON.stringify(p)
    assert.ok(clear(p, obs, 24), here)
    const h = ground(p.x, p.z)
    for (let dx = -38; dx <= 38; dx++) for (let dz = -38; dz <= 38; dz++) {
      const r = Math.hypot(dx,dz)
      if (r > 38) continue
      const x = p.x + dx, z = p.z + dz, y = ground(x,z)
      assert.ok(!outside({x,z}) && !safe({x,z}) && bank(x,z) > 0, here)
      const grade = Math.hypot(ground(x+1,z)-y, ground(x,z+1)-y)
      assert.ok(grade < (r <= 24 ? .17 : .36), here)
      if (r <= 24) assert.ok(Math.abs(y-h) < 2.6, here)
    }
    for (let i = 0; i < 72; i++) {
      const a = i * Math.PI / 36
      assert.ok(clearShot({}, p, {x:p.x + 24 * Math.cos(a), z:p.z + 24 * Math.sin(a)}), here)
    }
    for (let i = 0; i < 6; i++) {
      const a = p.angle + i * Math.PI / 3
      for (let r = 22; r <= 38; r += .5) {
        const q = {x:p.x + r * Math.cos(a), z:p.z + r * Math.sin(a)}
        assert.ok(clear(q, obs, 2.45), here)
      }
    }
  }
})

test('Weltbosswahl umgeht Häuser und laufende Kämpfe und weicht nie auf ungeprüftes Gelände aus', () => {
  const g = new Game({spawns:[]})
  const point = huntingGrounds[0]
  g.db.spawns = [{type:'treant', x:point.x, z:point.z}]
  const spawn = type => g.hunts.spawn('boss', () => 0, type)
  const blocked = () => huntingGrounds.map(p => ({x:p.x+40, z:p.z, r:3.75}))
  g.db.homes = blocked()
  assert.equal(spawn('bear'),undefined)
  g.db.homes.pop()
  const last = huntingGrounds.at(-1)
  const p = g.create('guest','Greta')
  g.login('guest',()=>{})
  Object.assign(p,{x:last.x+10,z:last.z})
  assert.equal(spawn('bear'),undefined)
  Object.assign(p,{x:0,z:0})
  g.hunts.data.truce = {...last, until:g.now+15000}
  assert.equal(spawn('bear'),undefined)
  g.now += 16000
  g.events.data.active = {members:[],route:[last]}
  assert.equal(spawn('bear'),undefined)
  g.events.data.active = null
  for (const type of Object.keys(bosses)) {
    const boss = spawn(type)
    assert.equal(boss.type,type)
    assert.equal(dist(last,boss.base),0)
    assert.ok(g.hunts.blocksPlot({x:last.x+44,z:last.z,r:3.75}))
    assert.ok(!g.hunts.blocksPlot({x:last.x+50,z:last.z,r:3.75}))
    g.hunts.remove(boss,'expired')
    assert.ok(!g.hunts.blocksPlot({...last,r:3.75}))
  }
})

function clearing() {
  const {g,hero,boss} = encounter()
  const base = huntingGrounds[0]
  Object.assign(boss,base,{base})
  Object.assign(hero,base,{activeMs:6*3600000})
  hero.bag.gold = 1250
  g.die(hero,boss)
  return {g,hero,boss,s:g.online.get(hero.id),id:hero.death.id}
}

test('Rückkehr prüft acht Sekunden, Bosskennung und Bergungsgebühr auf dem Server',()=>{
  const {g,hero,boss,s,id} = clearing()
  const msg = {op:'revive',choice:'keep',near:true,id,x:0,z:0,readyAt:0}
  assert.equal(g.snapshot(s).nearRevival,g.now+8000)
  g.now+=7999
  g.handle(s,msg)
  assert.equal(hero.death.bag.gold,1250)
  g.now++
  g.handle(s,msg)
  assert.ok(!hero.death && dist(hero,boss) >= 36-1e-6 && dist(hero,boss) <= 41)
  assert.equal(hero.recoveryEnd,hero.activeMs+1200000)
  assert.equal(hero.bag.gold,1230)
  g.handle(s,msg)
  assert.equal(hero.bag.gold,1230)
})

test('Kein Wechsel zu einem späteren Boss, kein Gepäckverlust bei abgelaufenem Angebot',()=>{
  const {g,hero,boss,s,id} = clearing()
  g.now+=8000
  boss.id='other'
  assert.equal(g.snapshot(s).nearRevival,undefined)
  g.handle(s,{op:'revive',choice:'drop',near:true,id})
  assert.equal(hero.death.bag.gold,1250)
  assert.equal(g.db.loot.filter(b=>b.ownerId===hero.id).length,0)
  g.handle(s,{op:'revive',choice:'keep',id})
  assert.ok(!hero.death && dist(hero,boss)>42)
  g.die(hero,{...boss})
  assert.equal(hero.death.battle,undefined)
})

test('Alle Lichtungen bieten trockene Rückwege außerhalb der laufenden Welle, Beutel bleibt liegen',()=>{
  for (const base of huntingGrounds) {
    const {g,hero,boss,join} = encounter()
    Object.assign(boss,base,{base,x:base.x+8})
    Object.assign(hero,base)
    const other=join('Bela')
    g.die(hero,boss)
    g.now+=8000
    const wave=g.hunts.quakes.wave={x:base.x-18,z:base.z,r:32,until:g.now+900}
    const msg={op:'revive',choice:'drop',near:true,id:hero.death.id}
    g.hazards.zones.push({...base,r:60,until:g.now+500})
    g.handle(g.online.get(hero.id),msg)
    assert.ok(hero.death.battle.blocked)
    g.hazards.zones.length=0
    g.now+=3000
    g.handle(g.online.get(hero.id),msg)
    assert.ok(!hero.death && dist(hero,boss)>35 && dist(hero,wave)>33 && dist(hero,base)<41)
    assert.ok(clear(hero,nearby(hero),1) && bank(hero.x,hero.z)>1)
    assert.equal(dist(g.db.loot.find(b=>b.ownerId===hero.id),base),0)
    Object.assign(other,base)
    g.die(other,boss)
    g.now+=8000
    g.handle(g.online.get(other.id),{...msg,id:other.death.id})
    assert.ok(!other.death && dist(other,hero)>=2)
  }
})

test('Weltereignis bleibt bei Wellenwechsel gültig, auch nach Wiederanmeldung',()=>{
  const {g,hero}=encounter()
  g.events.start('orcs')
  const e=g.events.data.active, m=e.members[0]
  Object.assign(hero,{x:m.x,z:m.z})
  g.die(hero,m)
  assert.equal(hero.death.battle.kind,'event')
  const id=hero.death.id
  e.members=[]
  const restored=new Game(JSON.parse(JSON.stringify(g.db)),{martial:true})
  const s=restored.login('Alva',()=>{})
  restored.now=g.now+8000
  restored.handle(s,{op:'revive',choice:'keep',near:true,id})
  assert.ok(!s.p.death && dist(s.p,m)>27 && dist(s.p,m)<41)
})

test('Nach Ende des Ereignisses und bei gewöhnlichem Tod bleibt der Ortsweg offen',()=>{
  const {g,hero}=encounter(), s=g.online.get(hero.id)
  g.events.start('orcs')
  const m=g.events.data.active.members[0]
  g.die(hero,m)
  g.events.finish('stopped')
  g.now+=8000
  for (const killer of [null,{type:'wolf'}]) {
    if(killer) g.die(hero,killer)
    const msg={op:'revive',choice:'keep',id:hero.death.id}
    g.handle(s,{...msg,near:true})
    assert.ok(hero.death)
    g.handle(s,msg)
    assert.ok(!hero.death)
  }
})
