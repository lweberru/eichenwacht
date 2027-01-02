import { testSurvey } from '../client/fog.js'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Game } from '../server/game.js'
import { gameMaster } from '../server/gm.js'
import { ranking } from '../server/survival.js'
import { destinations } from '../server/teleport.js'
import { fall } from '../server/defeat.js'
import { skills, spells, dist, clear, nearby, landmarks } from '../client/world.js'
import { places, supplies, help } from '../client/gmData.js'
import { maxima, skillValue } from '../client/progression.js'
import { equipped } from '../client/equipment.js'
import { depths } from '../client/depths.js'

function setup(rules) {
  const g = new Game(undefined,rules),
    db = g.db
  const p = g.create('x', 'Arin'),
    q = g.create('y', 'Ada von See')
  const replies = [],
    s = g.login('x', (m) => replies.push(m))
  let saved = 0
  const account = { admin: true, chars: ['x'], id: 'owner' }
  const send = (text, extra = {}) =>
    gameMaster(g, account, s, { op: 'chat', text, ...extra }, () => saved++).gm
  const apply = (text, extra) => {
    const result = send(text, extra)
    assert.equal(result.error, undefined, text + ' · ' + result.error)
    return result
  }
  return { g, db, s, p, q, replies, send, apply, account, saves: () => saved }
}
test('Only an active admin can inspect or edit an explicit hero, even when offline', () => {
  const { g, p, q, db, apply, send, account, saves } = setup()
  const read = apply('/admin Ada von See')
  assert.equal(read.hero.id, q.id)
  assert.ok(read.hero.mastery.budget >= 0)
  assert.ok(!JSON.stringify(read).includes('owner'))
  assert.equal(read.rows.find((o) => o.id === q.id).active, false)
  assert.equal(saves(), 0)
  apply('/skill Magie 82', { op: 'gm', target: q.id })
  apply('/für Ada von See /zauber Chor des Lebens an')
  assert.equal(q.skills.magic, 82)
  assert.ok(q.book.includes('chorus'))
  assert.ok(!p.skills.magic)
  assert.equal(db.audit[0].target, q.id)
  assert.equal(db.audit[1].by, 'owner')
  assert.equal(saves(), 2)
  const next = new Game(structuredClone(g.db))
  const { p: restored } = next.login('y', () => {})
  assert.equal(restored.skills.magic, 82)
  assert.ok(restored.book.includes('chorus'))
  account.admin = false
  for (const text of ['/admin', '/skill alle 99', '/tp Frostwacht', '/hilfe']) {
    assert.ok(send(text).error)
    assert.ok(send(text, { op: 'gm', target: q.id }).error)
  }
  assert.equal(saves(), 2)
})
test('Character editor validates all changes before mutation and never accepts arbitrary keys or IDs', () => {
  const { g, db, p, q, send, saves } = setup()
  const before = structuredClone(p)
  for (const text of [
    '/skill __proto__ 4',
    '/wert constructor 8',
    '/item toString 7',
    '/wert admin 1',
    '/wert Leben 0',
    '/wert Leben 500',
    '/wert str 24',
    '/wert Gold -1',
    '/skill magic 100.1',
    '/skill alle 101',
    '/zauber Wort aus',
    '/tier Schwein 1',
    '/tier Waldwolf 7',
    '/reittier Eber an',
    '/look Volk Pirat',
    '/name Ada von See',
    '/name <img>',
    '/item Gold 1000001',
    '/tp 900 91',
    '/tp 3960 2',
    '/tp @Ada von See',
    '/tp @Arin',
    '/test 0',
    '/für Ada von See /tp Nele',
    '/wert Mana NaN',
    '/item Gold 1 /heilen',
    '/look __proto__ a',
    '/skill Magie 1e4',
    '/für Niemand /test 80',
    '/',
    'not slash',
    null,
    42,
    '/name ' + 'n'.repeat(160),
  ]) {
    assert.ok(send(text).error, String(text))
  }
  assert.ok(send('/heilen', { op: 'gm', target: 'unknown' }).error)
  assert.deepEqual(p, before)
  assert.equal(db.audit, undefined)
  assert.equal(saves(), 0)
  for (const state of ['trip', 'death', 'jail']) {
    q[state] = {}
    assert.ok(send('/heilen', { op: 'gm', target: q.id }).error)
    delete q[state]
  }
  g.leave(g.online.get(p.id))
  assert.ok(send('/test 100').error)
})
test('Edits use actual game rules for progress, equipment, belongings, appearance and animals', () => {
  const { p, apply, send } = setup()
  p.practice = { magic: 7, wood: 3 }
  p.activeMs = 42 * 3600000
  p.skillUses = { magic: 10 }
  p.training.int = 33
  apply('/skill Magie 85')
  apply('/wert Intelligenz 99')
  apply('/heilen')
  assert.equal(skillValue(p, 'magic'), 85)
  assert.equal(p.practice.wood, 3)
  assert.equal(p.skillUses.magic, p.activeMs)
  assert.equal(p.training.int, 0)
  assert.equal(p.mp, 309)
  apply('/wert Intelligenz 25')
  assert.equal(p.mp, 125)
  apply('/wert Karma -20')
  assert.equal(p.karma, -20)
  apply('/item Holz 60')
  assert.equal(p.bag.wood, 60)
  apply('/item Holz 0')
  assert.ok(!Object.hasOwn(p.bag, 'wood'))
  apply('/zauber alle an')
  assert.equal(p.book.length, Object.keys(spells).length)
  apply('/zauber Chor des Lebens aus')
  assert.ok(!p.book.includes('chorus'))
  apply('/paket')
  assert.ok(supplies.every((k) => p.bag[k] > 0))
  apply('/ausrüsten Erstes Licht')
  assert.equal(equipped(p, 'magic').id, 'wand4')
  apply('/skill Magie 0')
  assert.ok(!equipped(p, 'magic'))
  assert.ok(send('/ausrüsten Erstes Licht').error)
  apply('/look Volk Waldelf')
  assert.equal(p.look.race, 1)
  apply('/look Kleidung Seidenrobe')
  assert.ok(p.clothes.includes(3))
  apply('/reittier alle an')
  assert.ok(!p.steeds.includes('skywing'))
  apply('/reittier Himmelsdrache an')
  assert.ok(p.steeds.includes('skywing'))
  apply('/reittier Himmelsdrache aus')
  assert.ok(!p.steeds.includes('skywing'))
  apply('/reittier Frostschimmel an')
  assert.ok(p.steeds.includes('frostmare'))
  apply('/tier Waldwolf 5')
  assert.ok(send('/tier Lindwurm 2').error)
  apply('/tier Waldwolf 0')
  assert.deepEqual(p.pets, [])
})
test('High-level test is temporary and does not inflate skills in rankings or restore spent or traded items', () => {
  const { g, p, s, apply } = setup()
  p.skills.magic = 26
  p.practice = { magic: 4 }
  p.training.dex = 12
  const before = structuredClone(p)
  const score = ranking(g)
  apply('/test 75')
  apply('/test 100')
  assert.ok(Object.keys(skills).every((k) => p.skills[k] === 100))
  assert.deepEqual(maxima(p), { hp: 380, sp: 225, mp: 313 })
  assert.equal(p.book.length, Object.keys(spells).length)
  assert.equal(g.snapshot(s).testing, true)
  assert.deepEqual(ranking(g), score)
  delete p.bag.bread
  apply('/test aus')
  for (const k of ['skills', 'practice', 'stats', 'book', 'training']) assert.deepEqual(p[k], before[k])
  assert.equal(p.hp, 100)
  assert.ok(!p.bag.bread)
  apply('/test 100')
  const restarted = new Game(structuredClone(g.db))
  assert.deepEqual(restarted.db.players.x.skills, before.skills)
  assert.equal(restarted.db.testProfiles[p.id], undefined)
  g.leave(s)
  assert.deepEqual(p.skills, before.skills)
  const ss = g.login('x', () => {})
  gameMaster(g, { admin: true }, ss, { op: 'chat', text: '/test 100' }, () => {})
  fall(g, p)
  assert.deepEqual(p.skills, before.skills)
  assert.equal(p.death.losses, undefined)
  assert.equal(p.practice.magic, 4)
})
test('Map and tablet coordinates work through the admin panel and slash command', () => {
  const { p, apply, send } = setup()
  for (const arg of ['−255 13', '–255  13', '-255 / 13', '−255,0\u00a013,0', '-255, 13']) {
    apply('/tp ' + arg, { op: 'gm', target: p.id })
    assert.deepEqual([p.x, p.z], [-255, 13])
  }
  apply('/teleport −254.5 13')
  assert.deepEqual([p.x,p.z], [-254.5, 13])
  for (const bad of ['−900 13','−255 13 0','−255','255e2 13']) assert.ok(send('/tp ' + bad).error)
  assert.deepEqual([p.x,p.z], [-254.5, 13])
})
test('Teleport resolves named sites, moving NPCs and players, clears motion and respects private rooms', () => {
  const { g, p, q, s, send, apply } = setup()
  assert.ok(places.length > 40)
  for (const [name, group, o] of destinations(g)) {
    apply('/tp ' + name)
    assert.ok(dist(p, o) <= 10.5, name)
    if (group === 'Hofstaat') assert.ok(p.room.royal)
    else assert.ok(clear(p, nearby(p, g.db.homes)), name)
  }
  const npc = g.quests.people.find((o) => o.id === 'nele')
  npc.x = 231
  npc.z = 87
  apply('/tp Nele')
  assert.ok(dist(p, npc) < 2.6)
  apply('/tp 245 81')
  assert.ok(
    dist(
      p,
      landmarks.find((o) => o.title === 'Feuer von Dornhafen'),
    ) < 4,
  )
  const other = g.login('y', () => {})
  Object.assign(other.p, { x: depths[0].x, z: 24 })
  Object.assign(s, { dx: 1, dz: 1, run: true, work: { kind: 'fish' }, goal: { x: 1, z: 0 } })
  apply('/tp @Ada von See')
  assert.ok(dist(p, q) < 3)
  assert.equal(s.dx, 0)
  assert.equal(s.work, null)
  assert.equal(s.goal, null)
  q.room = { id: 'locked' }
  assert.ok(send('/tp @Ada von See').error)
  q.room = { venue: 'abc', name: 'Hafen', x: 200000, size: 1, items: {} }
  apply('/tp @Ada von See')
  assert.equal(p.room.name, 'Hafen')
  assert.notEqual(p.room, q.room)
  apply('/tp Lichtfurt')
  assert.ok(!p.room)
})
test('All examples displayed in private help are executable', () => {
  const { g, q, apply } = setup()
  q.name = 'Ada'
  g.login('y', () => {})
  for (const [command] of help) apply(command)
})

test('Only the active admin profile can skip materials. It still pays mana, stamina and cooldowns.', () => {
  const { g, p, q, s, apply, send } = setup()
  const act = (msg, delay = 20000) => {
    g.now += delay
    g.handle(s, msg)
  }
  const fire = { op: 'cast', spell: 'fire', freeCombat: true }
  assert.ok(send('/verbrauch aus').error)
  assert.ok(send('/für Ada von See /test 100').error)
  apply('/test 100')
  assert.ok(send('/für Ada von See /verbrauch aus').error)
  assert.equal(g.db.testProfiles[q.id], undefined)
  assert.equal(g.snapshot(s).me.freeCombat, true)
  assert.equal(p.freeCombat, undefined)
  p.bag = { bow: 1 }
  act({ op: 'weapon', item: 'magic' })
  const mp = p.mp
  act(fire)
  assert.equal(p.mp, mp - spells.fire.mana)
  act(fire, 1200)
  assert.equal(p.mp, mp - spells.fire.mana)
  const special = { op: 'act', key: 1, special: 0 }
  act(special)
  assert.ok(p.mp < mp - spells.fire.mana)
  p.mp = 0
  const last = p.cooldowns.fire
  act(fire)
  assert.equal(p.cooldowns.fire, last)
  apply('/heilen')
  act({ op: 'weapon', item: 'archery' })
  const sp = p.sp
  act(special)
  assert.ok(p.sp < sp)
  act({ op: 'weapon', item: 'blade' })
  const after = p.sp
  act(special)
  assert.ok(p.sp < after)
  assert.ok(!p.wear)
  assert.deepEqual(p.bag, { bow: 1 })
  apply('/verbrauch an')
  assert.equal(g.snapshot(s).me.freeCombat, undefined)
  act({ op: 'weapon', item: 'magic' })
  act(fire)
  assert.equal(p.mp, mp)
  apply('/verbrauch aus')
  act(fire)
  assert.equal(p.mp, mp - spells.fire.mana)
  apply('/test aus')
  assert.equal(g.snapshot(s).me.freeCombat, undefined)
  assert.ok(send('/verbrauch aus').error)
  apply('/skill Magie 60')
  apply('/zauber alle an')
  const normal = p.mp
  act(fire)
  assert.equal(p.mp, normal)
})

test('Test exploration is only a preview, with no writes to the real world or dungeon maps', () => {
  const { g, p, s, apply } = setup()
  const first = g.snapshot(s).survey
  const saved = structuredClone(g.db.atlases)
  const { x, z } = p
  apply('/test 100')
  apply('/tp Dornhafen')
  assert.equal(g.snapshot(s).survey, undefined)
  assert.ok(testSurvey(p).known(-100, -100))
  Object.assign(p, { x: depths[0].x, z: 0 })
  assert.equal(g.snapshot(s).survey, undefined)
  const map = testSurvey(p)
  assert.ok(map.known(p.x + 20, 0))
  assert.ok(!map.known(0, 0))
  assert.deepEqual(g.db.atlases, saved)
  Object.assign(p, { x, z })
  apply('/test aus')
  assert.deepEqual(g.snapshot(s).survey, first)
  apply('/test 100')
  apply('/tp Dornhafen')
  g.leave(s)
  assert.deepEqual(g.db.atlases, saved)
})

test('Admin walkthrough builds a real cabin, guild stone, bed and stove, still paid for and retained', () => {
  const { g, s, p, apply } = setup()
  const act = (op, item, more = {}) => {
    g.now += 1800
    g.handle(s, { op, item, ...more })
  }
  apply('/test 100')
  apply('/tp -70 -47.7')
  act('build')
  assert.equal(g.db.homes.length, 0)
  for (const command of [
    '/item Bausatz 12',
    '/item Holz 220',
    '/item Eisenerz 125',
    '/item Wächterkern 2',
    '/item Mondsplitter 8',
    '/wert Gold 1100',
  ])
    apply(command)
  act('build')
  const home = g.db.homes[0]
  assert.equal(home.owner, p.id)
  act('enter', home.id)
  act('guild', undefined, { action: 'create', name: 'Die Morgenwacht', crest: 7 })
  assert.equal(p.guildRank, 4)
  assert.equal(p.bag.gold, undefined)
  act('furnish', 'bed')
  assert.ok(!home.items.bed)
  for (const command of [
    '/item Holz 44',
    '/item Sternkraut 10',
    '/item Silbernessel 6',
    '/item Eisenerz 36',
    '/item Mondsplitter 8',
  ])
    apply(command)
  act('furnish', 'bed')
  act('furnish', 'stove')
  apply('/test aus')
  assert.deepEqual(home.items, { bed: 1, stove: 1 })
  assert.equal(home.stone.id, p.guild)
  assert.equal(g.housing.sleep(p), true)
})

test('Command lists keep line breaks, repeat the normal permission checks and stop at the first error', () => {
  const { p, q, apply, send, saves, db, account } = setup()
  const commands = [
    '/test 100',
    '/item Bausatz 12',
    '/item Holz 264',
    '/item Eisenerz 161',
    '/item Wächterkern 2',
    '/item Mondsplitter 16',
    '/wert Gold 1100',
    '/item Sternkraut 10',
    '/item Silbernessel 6',
    '/tp -70 -47.7',
  ]
  const text = commands.join('\r\n  \r\n ')
  assert.ok(text.length > 160)
  assert.equal(apply(text).message, '10 Befehle ausgeführt.')
  assert.deepEqual(
    [p.bag.wood, p.bag.ore, p.bag.shard, p.bag.gold, p.x, p.z],
    [264, 161, 16, 1100, -70, -47.7],
  )
  assert.equal(saves(), 1)
  assert.equal(db.audit.length, 10)
  const result = send('/item Holz 44\n/für Ada von See /test 50\n/item Holz 8', { op: 'guildChat' })
  assert.match(result.error, /Zeile 2/)
  assert.equal(result.remaining, '/für Ada von See /test 50\n/item Holz 8')
  assert.equal(result.channel, 'guild')
  assert.equal(p.bag.wood, 44)
  assert.ok(!q.skills.magic)
  assert.equal(saves(), 2)
  assert.equal(db.audit.length, 11)
  for (const text of [
    '/item Holz 2\nkeine Nachricht',
    '/item Holz 2\n/' + 'x'.repeat(160),
    '/item Holz 2\n'.repeat(25),
  ]) {
    assert.ok(send(text).error)
  }
  account.admin = false
  assert.ok(send('/item Holz 3\n/item Holz 4').error)
  assert.equal(p.bag.wood, 44)
  assert.equal(saves(), 2)
})

test('Tab suggestions expose only names and destinations to an active admin, without executing commands', () => {
  const { g, account, s, saves } = setup()
  const packet = { op: 'gm', complete: true, text: '/item Holz 50' }
  assert.ok(gameMaster(g, {}, s, packet).gm.error)
  assert.ok(gameMaster(g, { ...account, blocked: true }, s, packet).gm.error)
  assert.ok(gameMaster(g, account, null, packet).gm.error)
  const { completions } = gameMaster(g, account, s, packet).gm
  assert.deepEqual(Object.keys(completions).sort(), ['names', 'online', 'places', 'self'])
  assert.deepEqual(completions.names, ['Arin', 'Ada von See'])
  assert.deepEqual(completions.online, [])
  assert.ok(completions.places.includes('Dornhafen'))
  assert.equal(saves(), 0)
})

test('Tab completes commands and arguments in place, including nested commands and multiword names', async () => {
  const { completions } = await import('../client/completion.js')
  const roster = { names: ['Ada von See'], online: ['Saline'], places: ['Dornhafen'] }
  const complete = (text, cursor = text.length, lang = 'de') => {
    const [option] = completions(text, cursor, roster, lang)
    return option && text.slice(0, option.start) + option.insert + text.slice(option.end)
  }
  assert.equal(complete('/it'), '/item ')
  assert.equal(complete('/item Ho'), '/item Holz ')
  assert.equal(complete('/item Woo', 9, 'en'), '/item Wood ')
  assert.equal(complete('/tp @sa'), '/tp @Saline ')
  assert.equal(complete('/tp Dor'), '/tp Dornhafen ')
  assert.equal(complete('/admin Ada v'), '/admin Ada von See ')
  assert.equal(complete('/für Ada'), '/für Ada von See /')
  assert.equal(complete('/for Ada von See /it'), '/for Ada von See /item ')
  assert.equal(complete('/hilfe\n/für Ada von See /item Gluth'), '/hilfe\n/für Ada von See /item Glutharz ')
  assert.equal(complete('/item Ho 30\n/hilfe', 8), '/item Holz 30\n/hilfe')
  assert.equal(complete('/zauber Feuerwand au'), '/zauber Feuerwand aus ')
  assert.equal(complete('/look Volk Wald'), '/look Volk Waldelf ')
  assert.equal(complete('/item Glutrune L'), '/item Glutrune Legendär ')
  assert.equal(complete('/item Glutrune · le'), '/item Glutrune Legendär ')
  assert.equal(complete('/item Ember rune Le', 19, 'en'), '/item Ember rune Legendary ')
  assert.equal(complete('/item Glutrune Legendär 1'), undefined)
  assert.equal(complete('/item Holz 3'), undefined)
  assert.equal(complete('Text /it'), undefined)
  assert.equal(complete('/item Holz', 8), undefined)
})

test('Admin öffnet dieselbe KI-Figur aus der Figurenwahl, im Spiel oder per Chat', () => {
  const {g,q,account,s,apply}=setup()
  q.automated = true
  const inspect={op:'gm',text:'/admin',target:q.id}
  for (const session of [null,s]) {
    const {gm}=gameMaster(g,account,session,inspect)
    assert.equal(gm.hero.id,q.id)
    assert.equal(gm.hero.automated,true)
    assert.equal(gm.fromChat,false)
  }
  assert.equal(apply('/admin Ada von See').fromChat,true)
  assert.equal(apply('/admin').hero.automated,false)
})

test('Rune grants accept plain grade labels, aliases and old pasted dots without guessing a grade', async () => {
  const {completions} = await import('../client/completion.js')
  const {p,apply,send} = setup({martial:true,runecraft:true})
  const line = '/item Glutrune'
  const choices = completions(line,line.length)
  assert.equal(choices.length,5)
  for(const [tier,choice] of choices.entries()) {
    assert.ok(!choice.insert.includes('·'))
    apply(line.slice(0,choice.start)+choice.insert+'2')
    assert.equal(p.bag['glyph_ember_'+tier],2)
  }
  apply('/item Glutrune · Legendär 3')
  assert.equal(p.bag.glyph_ember_4,3)
  apply('/item Glutrune. Legendar 4')
  assert.equal(p.bag.glyph_ember_4,4)
  apply('/item Ember rune Legendary 5')
  assert.equal(p.bag.glyph_ember_4,5)
  assert.ok(send('/item Glutrune 9').error)
  assert.equal(p.bag.glyph_ember_4,5)
  assert.ok(setup().send('/item Glutrune Legendär 1').error)
})
