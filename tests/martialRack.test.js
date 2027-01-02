import test from 'node:test'
import assert from 'node:assert/strict'
import { Game } from '../server/game.js'
import { arts } from '../client/martial.js'
import { artLayout, editFavorites, artStatus, activeSchool, combatEffects } from '../client/martialRack.js'
import { binding, assign, resetBar, shortcut, swapBindings, orderedSpells } from '../client/bindings.js'

const player = () => ({
  weapon: 'blade', arts: Object.keys(arts), skills: { blade: 40, archery: 40 },
  book: ['fire'], spellRack: ['fire'], quick: { 1: 'fire' }, bag: {}, sp: 200,
})

for (const [group, weapon, start, other] of [['melee','blade','N01','F01'], ['ranged','archery','F01','N01']]) {
  test(group + ' · defaults share the rack and redistribute spare slots without changing manual layouts', () => {
    const p = player()
    const counts = () => Object.values(artLayout(p, group)).map(list => list.length)
    assert.deepEqual(counts(), [4, 4, 4, 4])
    const last = group + '3'
    const chapter = arts[artLayout(p, group)[last][0]].section
    const learned = p.arts.filter(id => arts[id].section === chapter)
    p.arts = p.arts.filter(id => !learned.includes(id))
    assert.deepEqual(counts(), [6, 5, 5, 0])
    p.arts.push(learned[0], learned[0], 'unknown')
    assert.deepEqual(counts(), [5, 5, 5, 1])
    assert.equal(editFavorites(p, { group, action: 'remove', art: learned[0] }), true)
    p.arts.push(...learned)
    assert.deepEqual(counts(), [5, 5, 5, 0])
    assert.equal(editFavorites(p, { group, action: 'reset' }), true)
    assert.deepEqual(counts(), [4, 4, 4, 4])
  })

  test(group + ' · book swaps move a slot to the correct chapter, even on a previously empty tab', () => {
    const p = player()
    const layout = artLayout(p, group)
    const first = layout[group + '0'], last = layout[group + '3']
    const removed = last.splice(0)
    first.push(...removed.slice(0, 3))
    const extra = p.arts.find(id => arts[id].group === group && !Object.values(layout).flat().includes(id) && !removed.includes(id))
    first.push(extra)
    p.artRacks = { [group]: layout }
    const replace = (art, to) => editFavorites(p, { group, art, to, action: 'replace' })
    const incoming = removed[3]
    assert.equal(replace(incoming, other), false)
    assert.equal(replace(other, start), false)
    assert.equal(replace(first[1], start), false)
    assert.equal(replace(incoming, start), true)
    const saved = artLayout(structuredClone(p), group)
    assert.deepEqual(saved[group + '3'], [incoming])
    assert.deepEqual(saved[group + '0'], first.slice(1))
    assert.equal(Object.values(saved).flat().length, 16)
    assert.equal(replace(start, start), false)
    assert.equal(replace(start, first[2]), true)
    assert.equal(artLayout(p, group)[group + '0'][1], start)
    assert.equal(editFavorites(p, { group, action: 'remove', art: start }), true)
    assert.equal(replace(start, incoming), false)
  })

  test(group + ' · four folders, sixteen unique learned favorites with drag, replace, reset and explicit empty', () => {
    const p = player()
    p.weapon = weapon
    assert.equal(activeSchool(p), group)
    const all = () => Object.values(artLayout(p, group)).flat()
    const change = (action, art, to) => editFavorites(p, { group, action, art, to })
    assert.equal(Object.keys(artLayout(p, group)).length, 4)
    assert.equal(all().length, 16)
    const extra = p.arts.find(id => arts[id].group === group && !all().includes(id))
    assert.equal(typeof change('add', extra), 'string')
    assert.equal(change('add', extra, start), true)
    assert.equal(all().length, 16)
    assert.ok(!all().includes(start))
    assert.equal(change('add', extra, 'cat:' + group + '3'), true)
    assert.equal(all().at(-1), extra)
    assert.equal(change('add', extra, all()[0]), true)
    assert.equal(all()[0], extra)
    for (const id of all()) assert.equal(change('remove', id), true)
    assert.equal(all().length, 0)
    assert.equal(change('add', other), false)
    assert.equal(change('add', start, 'cat:constructor'), false)
    assert.equal(change('add', '__proto__'), false)
    assert.equal(change('reset'), true)
    assert.equal(all().length, 16)
    assert.deepEqual(orderedSpells(p), ['fire'])
  })
}

test('Die acht Schnellplätze bleiben beim Waffenwechsel gleich, auch bei vorübergehend gesperrten Künsten', () => {
  const p = player()
  p.weapon = 'magic'
  assert.equal(assign(p, 1, 'N01'), false)
  assert.ok(assign(p, 1, 'ice'))
  p.weapon = 'blade'
  assert.equal(binding(p, 1), 'ice')
  assert.ok(assign(p, 1, 'N01'))
  p.weapon = 'archery'
  assert.equal(binding(p, 1), 'N01')
  assert.equal(shortcut(p, binding(p, 1), 100).reason, 'Nahkampfwaffe wählen')
  assert.ok(swapBindings(p, 1, 3))
  assert.ok(assign(p, 2, 'F02'))
  p.weapon = 'magic'
  assert.equal(shortcut(p, binding(p, 2), 100).reason, 'Fernwaffe wählen')
  assert.equal(shortcut(p, binding(structuredClone(p), 3)).art, 'N01')
  assert.equal(p.artQuick, undefined)
  resetBar(p)
  for(const mode of ['blade','archery','magic']) {
    p.weapon=mode
    assert.deepEqual([1,2,3].map(i=>binding(p,i)),['blade','ranged','magic'])
  }
})

test('Alte Leisten übernehmen genau die sichtbare Auswahl und bleiben nach einem weiteren Neustart stabil',()=>{
  const rules={martial:true}
  for (const [mode,expected] of [['magic','wand'],['blade','sword'],['archery','blade']]) {
    const g=new Game({spawns:[]},rules)
    const p=g.create('test','Klara')
    p.bag.bow=1
    p.equipment.ranged='bow'
    Object.assign(p,{weapon:mode,quick:{1:'wand'},artQuick:{melee:{1:'sword'},ranged:{}}})
    const next=new Game(structuredClone(g.db),rules)
    const saved=next.db.players.test
    assert.equal(binding(saved,1),expected,mode)
    assert.equal(saved.artQuick,undefined)
    saved.weapon='magic'
    assert.equal(binding(new Game(structuredClone(next.db),rules).db.players.test,1),expected)
  }
})

test('Waffe direkt ziehen, erneut tippen, zurückwechseln und mit derselben Leiste anmelden',()=>{
  const rules={martial:true}
  const g=new Game({spawns:[]},rules)
  const p=g.create('test','Klara'), s=g.login('test',()=>{})
  const items=['wand','sword','bow','sword2']
  p.skills.blade=50
  for(const [index,item] of items.entries()){
    p.bag[item]=1
    g.handle(s,{op:'bind',slot:3+index,item})
  }
  const slots=q=>items.map((_,i)=>binding(q,i+3))
  for(const i of [4,3,3,5,4,6,6,3,4]){
    const v=shortcut(p,binding(p,i),g.now)
    assert.ok(!v.locked,v.reason)
    g.handle(s,{op:'equip',item:v.item,activate:true})
    assert.equal(shortcut(p,items[i-3]).active,true)
    assert.deepEqual(slots(p),items)
  }
  const restored=new Game(structuredClone(g.db),rules).login('test',()=>{})
  assert.deepEqual(slots(restored.p),items)
})

test('Bound supply, rank, stun, shared recovery and stamina govern the rack and hotbar', () => {
  const p = player()
  assert.equal(artStatus(p, 'N01', 10).missingId, 'weaponOil')
  p.artSupplies = { weaponOil: 1 }
  assert.equal(shortcut(p, 'N01', 10).locked, false)
  p.cooldowns = { master: 2100 }
  assert.equal(artStatus(p, 'N25', 100).wait, 2)
  p.stunnedUntil = 500
  assert.equal(artStatus(p, 'N01', 100).reason, 'Betäubt')
  p.sp = 0
  assert.equal(artStatus(p, 'N01', 700).badge, 'AU')
  p.skills.blade = 0
  assert.match(artStatus(p, 'N25', 700).reason, /^Rang/)
})

test('Authoritative favorites and bar writes reject unknown, unlearned and cross-school keys, survive loading a save', () => {
  const game = new Game({ spawns: [] }, { martial: true })
  const p = game.create('a', 'Alva')
  const s = game.login('a', () => {})
  const send = m => game.handle(s, m)
  send({ op: 'weapon', item: 'blade' })
  for (const item of ['xyz','N25','F01']) send({ op: 'bind', slot: 1, item })
  assert.equal(p.artQuick, undefined)
  const remove = art => send({ op: 'favorites', action: 'remove', group: 'melee', art })
  remove('N25')
  assert.equal(p.artRacks, undefined)
  remove('N02')
  send({ op: 'bind', slot: 1, item: 'N02' })
  const restored = new Game(structuredClone(game.db), { martial: true }).db.players.a
  assert.deepEqual(Object.values(artLayout(restored,'melee')).flat(), ['N01'])
  assert.equal(binding(restored, 1), 'N02')
  p.watchUntil = game.now + 9000
  p.lastHit = game.now
  remove('N01')
  assert.ok(artLayout(p, 'melee').melee0.includes('N01'))
})

test('A replacement persists through login and is rejected during combat or for unknown arts', () => {
  const game = new Game({ spawns: [] }, { martial: true })
  const p = game.create('a', 'Alva')
  const s = game.login('a', () => {})
  p.arts = Object.keys(arts).filter(id => id !== 'N25')
  const swap = art => game.handle(s, { op: 'favorites', action: 'replace', group: 'melee', art, to: 'N01' })
  swap('N25')
  assert.equal(p.artRacks, undefined)
  p.arts.push('N25')
  swap('N25')
  const next = new Game(structuredClone(game.db), { martial: true })
  const restored = next.login('a', () => {})
  assert.deepEqual(restored.p.artRacks.melee.melee3, ['N13', 'N15', 'N19', 'N24', 'N25'])
  restored.p.lastHit = next.now
  restored.p.watchUntil = next.now + 9000
  next.handle(restored, { op: 'favorites', action: 'replace', group: 'melee', art: 'N01', to: 'N25' })
  assert.deepEqual(restored.p.artRacks, p.artRacks)
})

test('Ordinary world keeps legacy behavior and no additional save fields', () => {
  const p = player()
  delete p.arts
  assert.ok(!assign(p, 1, 'N01'))
  assert.equal(shortcut(p, 'N01'), undefined)
  assert.equal(editFavorites(p, { group: 'melee', action: 'add', art: 'N01' }), false)
  assert.ok(assign(p, 1, 'ice'))
  assert.equal(p.quick[1], 'ice')
  assert.equal(p.artQuick, undefined)
})

test('The combat bar shows only personal effects, incoming warnings and current wind-ups', () => {
  const me = { id: 'hero', lifeflow: { until: 4000 }, fortressUntil: 5000, stunnedUntil: 1400 }
  const artActions = [
    { id: 'N18', active: true, to: 'hero', until: 5100 },
    { id: 'N02', active: true, to: 'friend', until: 8000 },
    { id: 'F12', from: 'enemy', to: 'hero', until: 3400 },
    { id: 'F10', from: 'hero', until: 2100 },
  ]
  const visible = combatEffects({ me, now: 1000, artActions })
  assert.deepEqual(visible.map(e => e.id), ['stun', 'aim', 'lifeflow', 'N18', 'F10'])
  assert.deepEqual(visible.filter(e => e.warning).map(e => e.id), ['stun', 'aim'])
  assert.equal(visible.find(e => e.id === 'N18').until, 5100)
  assert.deepEqual(combatEffects({ me, now: 5100, artActions }), [])
  assert.deepEqual(combatEffects({ me: { ward: 2500 }, now: 1000 }).map(e => e.id), ['ward'])
})

test('All schools share the same favorites commands and keep custom chapters, empty lists and slot bindings on reload', () => {
  const game = new Game({ spawns: [] }, { martial: true })
  const p = game.create('a', 'Alva')
  const s = game.login('a', () => {})
  p.book = ['fire', 'heal', 'ice', 'ward']
  p.arts = Object.keys(arts)
  const change = (group, action, art, to) => game.handle(s, { op: 'favorites', group, action, art, to })
  const quick = structuredClone(p.quick)
  change('magic', 'add', 'N01', 'cat:combat')
  change('melee', 'add', 'fire', 'cat:melee0')
  change('magic', 'add', 'meteor', 'fire')
  change('magic', 'add', 'fire', 'cat:__proto__')
  assert.equal(p.spellRack, undefined)
  assert.equal(p.artRacks, undefined)
  change('melee', 'remove', 'N02')
  change('ranged', 'remove', 'F01')
  change('magic', 'add', 'heal', 'cat:combat')
  assert.deepEqual(artLayout(p, 'magic').combat, ['fire', 'ice', 'heal'])
  const restored = new Game(structuredClone(game.db), { martial: true }).db.players.a
  for (const school of ['melee', 'ranged', 'magic'])
    assert.deepEqual(artLayout(restored, school), artLayout(p, school))
  const other = structuredClone(p.artRacks)
  for (const id of p.book) change('magic', 'remove', id)
  assert.deepEqual(orderedSpells(p), [])
  assert.deepEqual(orderedSpells(structuredClone(p)), [])
  change('magic', 'reset')
  assert.deepEqual(artLayout(p, 'magic'), { combat: ['fire', 'ice'], support: ['heal', 'ward'], utility: [] })
  assert.equal(p.spellGroups, undefined)
  assert.deepEqual(p.artRacks, other)
  assert.deepEqual(p.quick, quick)
})

test('Legacy mage order is read without filling locked slots or rewriting its saved preferences', () => {
  const p = { book: ['fire', 'heal', 'ward'], spellRack: ['ice', 'ward', 'heal', 'fire', 'removed', 'heal'] }
  const old = structuredClone(p)
  assert.deepEqual(orderedSpells(p), ['fire', 'ward', 'heal'])
  assert.deepEqual(p, old)
  p.book.push('ice')
  assert.deepEqual(orderedSpells(p), ['ice', 'fire', 'ward', 'heal'])
})

test('Direct keys cover every spell and art per character and school, without hijacking reserved keys', async () => {
  const { abilityKey, bindAbility, freeKeys, pressedAbility, reserveSpeechKey } = await import('../client/abilityKeys.js')
  const { schoolIds } = await import('../client/martialRack.js')
  const p = { ...player(), id:'keys-test', book:schoolIds.magic, weapon:'magic' }
  const old = globalThis.localStorage
  // Existing custom layouts continue to use their historical defaults.
  const saved = new Map(['keys-test','other'].map(id=>['eichenwacht.abilityKeys.'+id+'.magic','{}']))
  globalThis.localStorage = { getItem:k => saved.get(k), setItem:(k,v) => saved.set(k,v) }
  try {
    assert.equal(abilityKey(p,'ice'),'F')
    assert.ok(!freeKeys(p,'fire').includes('F'))
    assert.ok(!bindAbility(p,'fire','W'))
    assert.ok(!bindAbility(p,'fire','F'))
    assert.ok(bindAbility(p,'ice',''))
    assert.ok(bindAbility(p,'fire','F'))
    assert.equal(pressedAbility(p,{key:'f'}),'fire')
    assert.equal(pressedAbility({...p,book:[]},{key:'f'}),undefined)
    assert.equal(abilityKey({...p,id:'other'},'ice'),'F')
    for (const flag of ['ctrlKey','metaKey','altKey','repeat','isComposing'])
      assert.equal(pressedAbility(p,{key:'f',[flag]:true}),undefined)
    reserveSpeechKey(true)
    assert.equal(pressedAbility(p,{key:'x'}),undefined)
    assert.equal(abilityKey(p,'burst'),'')
    reserveSpeechKey(false)
    for (const [school,weapon] of [['magic','magic'],['melee','blade'],['ranged','archery']]) {
      p.weapon = weapon
      for (const id of schoolIds[school]) assert.ok(bindAbility(p,id,''))
      for (const id of schoolIds[school]) {
        const key = freeKeys(p,id)[0]
        assert.ok(key && bindAbility(p,id,key))
        assert.equal(pressedAbility(p,{key:key.at(-1),shiftKey:key.startsWith('⇧')}),id)
      }
    }
    assert.equal(saved.size,4)
    const reload = await import('../client/abilityKeys.js?reload')
    assert.equal(reload.abilityKey(p,'fire'),abilityKey(p,'fire'))
    assert.equal(reload.abilityKey(p,'N01'),abilityKey(p,'N01'))
  } finally {
    reserveSpeechKey(false)
    if (old === undefined) delete globalThis.localStorage
    else globalThis.localStorage = old
  }
})

test('Direkttasten · eine bewusste Übernahme verdrängt nur das angezeigte Ziel der aktuellen Schule', async () => {
  const { abilityKey, bindAbility, keyChoices, defaultAction, pressedAbility, reserveSpeechKey } =
    await import('../client/abilityKeys.js')
  const { primaryButton } = await import('../client/strikepad.js')
  const p = { ...player(), id: 'key-override', book: ['fire', 'heal', 'ice', 'burst'], weapon: 'magic' }
  const original = globalThis.localStorage
  const saved = new Map(['key-override','other'].map(id=>['eichenwacht.abilityKeys.'+id+'.magic','{}']))
  globalThis.localStorage = { getItem: k => saved.get(k), setItem: (k,v) => saved.set(k,v) }
  const owner = key => keyChoices(p,'heal').taken.find(row => row.key === key)?.owner
  try {
    assert.equal(owner('H'),'home')
    assert.equal(owner('F'),'ice')
    assert.equal(owner('E'),'interact')
    assert.equal(owner('T'),'steal')
    assert.equal(owner('V'),'ride')
    assert.equal(owner('L'),'torch')
    for (const key of ['W','A','S','D','⇧W',' ','Enter','Escape','0','1','9','F4','Alt+H']) {
      assert.ok(!bindAbility(p,'heal',key,defaultAction(key)))
      assert.ok(!keyChoices(p,'heal').free.includes(key))
    }
    assert.ok(!bindAbility(p,'heal','H'))
    assert.ok(!bindAbility(p,'heal','H','ice'))
    assert.ok(!bindAbility(p,'lifeflow','H','home'))
    assert.ok(bindAbility(p,'heal','H','home'))
    assert.equal(pressedAbility(p,{key:'h'}),'heal')
    assert.equal(pressedAbility({...p,weapon:'archery'},{key:'h'}),'F18')
    assert.equal(pressedAbility({...p,book:['fire']},{key:'h'}),undefined)
    assert.equal(pressedAbility({...p,id:'other'},{key:'h'}),undefined)
    assert.ok(bindAbility(p,'fire','⇧H'))
    assert.equal(pressedAbility(p,{key:'H',shiftKey:true}),'fire')
    assert.equal(pressedAbility(p,{key:'h'}),'heal')
    assert.ok(bindAbility(p,'heal','F','ice'))
    assert.equal(pressedAbility(p,{key:'h'}),undefined)
    assert.equal(owner('H'),'home')
    assert.equal(abilityKey(p,'ice'),'')
    assert.equal(pressedAbility(p,{key:'f'}),'heal')
    assert.ok(!bindAbility(p,'fire','F','ice'))
    const reload = await import('../client/abilityKeys.js?takeover')
    assert.equal(reload.abilityKey(p,'ice'),'')
    assert.equal(reload.pressedAbility(p,{key:'f'}),'heal')
    assert.ok(bindAbility(p,'ice','F','heal'))
    assert.equal(abilityKey(p,'heal'),'')
    assert.equal(pressedAbility(p,{key:'f'}),'ice')
    reserveSpeechKey(true)
    assert.ok(!bindAbility(p,'heal','X','burst'))
    assert.ok(!bindAbility(p,'heal','⇧X'))
    assert.equal(owner('X'),undefined)
    reserveSpeechKey(false)
    assert.equal(pressedAbility(p,{key:'x'}),'burst')

    const b = { dataset:{}, setAttribute() {} }
    const paint = () => primaryButton({firstElementChild:b},{me:p},'chat','Reden',k => k)
    paint()
    assert.equal(b.innerHTML,'chat<kbd>E</kbd>')
    assert.ok(bindAbility(p,'heal','E','interact'))
    paint()
    assert.equal(b.innerHTML,'chat')
    assert.ok(bindAbility(p,'heal',''))
    paint()
    assert.equal(b.innerHTML,'chat<kbd>E</kbd>')
    assert.equal(owner('E'),'interact')

    globalThis.localStorage.setItem = () => { throw new Error('Storage full') }
    assert.ok(!bindAbility(p,'fire','F','ice'))
    assert.equal(abilityKey(p,'fire'),'⇧H')
    assert.equal(abilityKey(p,'ice'),'F')
    assert.equal(pressedAbility(p,{key:'f'}),'ice')
  } finally {
    reserveSpeechKey(false)
    if (original === undefined) delete globalThis.localStorage
    else globalThis.localStorage = original
  }
})

test('Kampfprofil · 75 feste Einzelgriffe, gemeinsame Eröffnungen, keine Überraschung beim Sprint', async () => {
  const { recommendations, coreKeys, combatKeys, setAdventure, profileToggle } = await import('../client/keyProfiles.js')
  const { abilityKey, pressedAbility, reservedCombatKey } = await import('../client/abilityKeys.js')
  const { schoolIds } = await import('../client/martialRack.js')
  const p = {...player(),id:'start-grip',book:schoolIds.magic}
  assert.equal(new Set(combatKeys).size,25)
  for(const [school,weapon] of [['magic','magic'],['melee','blade'],['ranged','archery']]){
    p.weapon=weapon
    setAdventure(p,false)
    const recommended=Object.keys(recommendations[school])
    const keys = recommended.map(id=>abilityKey(p,id))
    for(const id of schoolIds[school].filter(k=>!recommended.includes(k)))assert.equal(abilityKey(p,id),'')
    assert.deepEqual(new Set(keys),new Set(combatKeys))
    assert.ok(keys.every(k=>k.length===1 && !'WASDEXV'.includes(k)))
    for (const id of recommended) {
      const key=recommendations[school][id]
      assert.equal(pressedAbility(p,{key}),id)
      assert.equal(pressedAbility(p,{key,shiftKey:true}),id)
      assert.equal(pressedAbility({...p,book:[],arts:[]},{key}),undefined)
    }
    assert.ok(reservedCombatKey({...p,book:[],arts:[]},'T'))
    setAdventure(p,true)
    for (const [id,key] of Object.entries(recommendations[school])){
      const shared=coreKeys.includes(key)
      assert.equal(abilityKey(p,id),shared?key:'')
      assert.equal(pressedAbility(p,{key}),shared?id:undefined)
    }
    assert.ok(pressedAbility(p,{key:'Y'}))
    assert.ok(pressedAbility(p,{key:'Z'}))
  }
  assert.equal(profileToggle({key:'Tab'},''),true)
  for (const page of ['map','dialogue','magic','shortcuts']) assert.equal(profileToggle({key:'Tab'},page),false)
  for(const flag of ['ctrlKey','metaKey','altKey','repeat','shiftKey','isComposing'])
    assert.equal(profileToggle({key:'Tab',[flag]:true},''),false)
})
test('Tastenwechsel · Spätzauber tauschen, Empfehlung zurücknehmen, Gerät und Figur getrennt halten', async () => {
  const { swapKeys, useRecommended, undoRecommended, pressedAbility }=await import('../client/abilityKeys.js')
  const { setAdventure }=await import('../client/keyProfiles.js')
  const p={...player(),id:'late-swap',book:['firewall','meteors'],weapon:'magic'}
  const old=globalThis.localStorage
  const saved=new Map()
  globalThis.localStorage={getItem:k=>saved.get(k),setItem:(k,v)=>saved.set(k,v)}
  try {
    assert.ok(swapKeys(p,'magic','G','P'))
    assert.equal(pressedAbility(p,{key:'g'}),'meteors')
    assert.equal(pressedAbility(p,{key:'p'}),'firewall')
    assert.equal(pressedAbility({...p,id:'other-hero'},{key:'g'}),'firewall')
    setAdventure(p,true)
    assert.equal(pressedAbility(p,{key:'g'}),'meteors')
    assert.equal(pressedAbility(p,{key:'p'}),undefined)
    assert.ok(useRecommended(p,'magic'))
    assert.ok(useRecommended(p,'magic'))
    assert.equal(pressedAbility(p,{key:'g'}),'firewall')
    assert.ok(undoRecommended(p,'magic'))
    assert.equal(pressedAbility(p,{key:'g'}),'meteors')
    globalThis.localStorage.setItem=()=>{throw new Error('full')}
    assert.ok(!swapKeys(p,'magic','G','P'))
    assert.equal(pressedAbility(p,{key:'g'}),'meteors')
  }finally{
    if(old===undefined)delete globalThis.localStorage
    else globalThis.localStorage=old
  }
})

test('Tastatur · getrennte Aktionen, Löschen, Tausch und Wiederherstellung im Abenteuerprofil', async () => {
  const { deskBinding, setDeskKey, commandKey, pressedAbility, rememberKeys, restoreKeys,
    reserveSpeechKey, useRecommended, undoRecommended } = await import('../client/abilityKeys.js')
  const { setAdventure } = await import('../client/keyProfiles.js')
  const p={...player(),id:'desk-168',book:['ice','heal','fire'],weapon:'magic'}
  const old=globalThis.localStorage, data=new Map()
  globalThis.localStorage={getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)}
  const bind=(key,id,src)=>setDeskKey(p,'magic',key,id,src)
  const read=k=>deskBinding(p,'magic',k)
  try {
    setAdventure(p,true)
    assert.equal(read('C'),'ice')
    assert.ok(bind('C','page.craft'))
    assert.equal(pressedAbility(p,{key:'c'}),undefined)
    assert.equal(commandKey(p,'page.craft'),'C')
    assert.ok(bind('E',''))
    assert.equal(read('E'),'')
    assert.ok(bind('J','outdoor.N','N'))
    assert.equal(read('N'),'page.quests')
    assert.equal(read('J'),'outdoor.N')
    assert.ok(bind('⇧R','page.bag'))
    assert.equal(read('I'),'')
    assert.equal(read('⇧R'),'page.bag')
    for (const id of ['act8','craft.bread','skill.track','ranged']) assert.ok(bind('V',id),id)
    assert.equal(read('X'),'will')
    const {shortcut,assign,binding}=await import('../client/bindings.js')
    assert.ok(assign(p,1,'will'))
    assert.equal(shortcut({...p,leagueFighter:true},binding(p,1)).op,'will')
    assert.equal(shortcut({...p,leagueFighter:true},'will').locked,false)
    assert.equal(shortcut(p,'skill.steal').skill,'steal')
    assert.equal(shortcut(p,'steal').skill,undefined)
    assert.ok(bind('G','will'))
    assert.equal(read('X'),'')
    assert.equal(commandKey(p,'will'),'G')
    assert.ok(!bind('W','page.craft'))
    assert.ok(!bind('K','admin'))
    assert.ok(!bind('H','F01'))
    reserveSpeechKey(true)
    assert.ok(!bind('X','heal'))
    reserveSpeechKey(false)
    setAdventure(p,false)
    assert.equal(pressedAbility(p,{key:'c'}),'ice')
    assert.equal(read('E'),'interact')
    assert.ok(bind('C',''))
    assert.equal(read('C'),'')
    assert.ok(rememberKeys(p,2,27))
    assert.ok(useRecommended(p,'magic'))
    assert.equal(read('C'),'ice')
    assert.ok(undoRecommended(p,'magic'))
    assert.equal(read('C'),'')
    setAdventure(p,true)
    assert.equal(read('C'),'page.craft')
    assert.ok(bind('C','ice'))
    assert.ok(restoreKeys(p,2,27))
    const {deskBinding:reload}=await import('../client/abilityKeys.js?desk')
    assert.equal(reload(p,'magic','C'),'page.craft')
    assert.equal(reload(p,'magic','C',false),'')
    assert.equal(reload(p,'magic','E'),'')
    assert.equal(read('V'),'ranged')
  } finally {
    reserveSpeechKey(false)
    if (old===undefined) delete globalThis.localStorage
    else globalThis.localStorage=old
  }
})
