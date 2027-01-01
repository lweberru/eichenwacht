import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { musicTransition } from '../client/music.js'
import { innMusic } from '../client/innMusic.js'
import { innPrograms, innPosition, silentBeat } from '../client/innPrograms.js'
import { settlements, venues } from '../client/provinces.js'
import '../client/world.js'
import { stageInstrument } from '../client/stage.js'

const elapsed = (count, station = 0) =>
  innPrograms[station].slice(0, count).reduce((sum, song) => sum + song.duration * 1000, 0)


test('Four exclusive songs in four languages per inn, complete media and ordered singer cues', () => {
  const dir = new URL('../client/innSongs/', import.meta.url)
  const stations = venues.filter((o) => o.kind === 'inn').map((o) => o.station)
  assert.equal(innPrograms.length, 7)
  assert.equal(innPrograms.length, settlements.length)
  assert.deepEqual(stations, innPrograms.map((_, i) => i))
  assert.equal(readdirSync(dir).length, 224)
  const titles = new Set(), hashes = new Set(), ids = new Set()
  for (const list of innPrograms) {
    assert.equal(list.length, 4)
    for (const track of list) {
      ids.add(track.id)
      let de
      for (const lang of ['de', 'en', 'fr', 'es']) {
        assert.ok(track[lang])
        titles.add(track[lang])
        const file = track.id + lang
        const data = readFileSync(new URL(file + '.mp3', dir))
        assert.ok(data.length > 1500000)
        assert.ok(data.subarray(0, 2048).includes('CHiAKi'))
        hashes.add(createHash('sha256').update(data).digest('hex'))
        const timing = JSON.parse(readFileSync(new URL(file + '.json', dir)))
        assert.equal(track.duration, timing.duration)
        for (const key of ['bar', 'beats', 'offset']) assert.equal(track[key], timing[key])
        assert.ok(timing.lyrics.length >= 20)
        let lastLyric = -1
        for (const [start, line, end] of timing.lyrics) {
          assert.ok(start > lastLyric && start >= 0 && start < end && end <= track.duration)
          assert.ok(line.trim())
          lastLyric = start
        }
        assert.ok([3,4].includes(timing.beats))
        assert.ok([0,.08].includes(timing.offset))
        assert.ok(timing.duration > 115 && timing.bar > 1 && timing.bar < 3)
        assert.deepEqual([...new Set(timing.lines.map(([, code]) => code))].sort(), ['1','2','3','4','C'])
        assert.ok(timing.lines.filter(([, code]) => code === 'C').length >= 2)
        // Mouth cues follow the sung syllables, which differ by language.
        assert.ok(timing.cues.length > (lang==='fr' || lang==='es' ? 120 : 135),file)
        for(const [bar] of timing.lines) {
          const start = bar * timing.bar * 1000
          assert.ok(timing.cues.some(([a])=>a>=start-800 && a<start+timing.bar*4000),file+' bar '+bar)
        }
        let previous = 0
        for (const [start, end] of timing.cues) {
          assert.ok(end > previous && start < end && end < timing.duration * 1000)
          previous = end
        }
        if (de) {
          assert.equal(timing.duration, de.duration)
          assert.deepEqual(timing.lines, de.lines)
          assert.equal(timing.beats, de.beats)
          assert.equal(timing.bar, de.bar)
          assert.equal(timing.offset, de.offset)
        } else de = timing
      }
    }
  }
  assert.equal(ids.size, 28)
  assert.equal(hashes.size, 112)
  assert.equal(titles.size, 112)
})

function setup(clock = { currentTime: 0 }) {
  const instances = []
  class Audio {
    currentTime = 0
    readyState = 1
    duration = 150
    constructor() { instances.push(this) }
    play() {
      if (this.block) return Promise.reject({ name: 'NotAllowedError' })
      this.paused = false
      this.onplaying()
      return Promise.resolve()
    }
    load() { this.currentTime = 0 }
    removeAttribute() { this.src = '' }
    pause() { this.paused = true }
  }
  const ramps = []
  const gain = () => ({ connect() {}, disconnect() {}, gain: {
    setTargetAtTime(v, at, speed) { this.value = v; ramps.push([v, at, speed]) },
    setValueAtTime(v) { this.value = v },
  } })
  const fetch = async () => ({ok:true, json: () => ({bar:2, cues:[[2000,2400]]})})
  const music = innMusic(Object.assign(clock, { createMediaElementSource: gain }), { Audio, fetch }, {}, gain, () => {}, () => clock.now ?? 0)
  return { instances, music, ramps }
}

test('Room, language, playback, skip, return and mute share one stream and the music bus', async () => {
  const clock = {currentTime:0, now:0}
  const { instances, music } = setup(clock)
  music.schedule(undefined,'de')
  assert.equal(instances.length, 0)
  assert.ok(music.schedule(0,'de'))
  const a = instances[0]
  assert.match(a.src,/01de\.mp3\?mix=3$/)
  await new Promise(resolve => setImmediate(resolve))
  a.currentTime = 2.2
  assert.ok(music.beat().syllable > .99)
  clock.now = 3000
  a.currentTime = 3
  assert.deepEqual(music.beat(), {phase:.5,syllable:0,song:'01',beats:4})
  music.schedule(0,'en')
  a.onloadedmetadata()
  assert.equal(a.currentTime,3)
  assert.match(music.title(),/Seventh Mug/)
  for (const [i,id] of ['02','03','04','01'].entries()) {
    clock.now = elapsed(i + 1)
    a.onended()
    assert.ok(a.src.endsWith(id+'en.mp3?mix=3'))
  }
  music.next()
  a.currentTime = 45
  music.schedule(6,'en')
  // At Lichtfurt's wraparound, Hochquell is already in its fourth song.
  assert.match(a.src,/28en\.mp3\?mix=3$/)
  a.onloadedmetadata()
  assert.equal(a.currentTime, (elapsed(4) - elapsed(3, 6)) / 1000)
  music.schedule(undefined,'en')
  assert.equal(a.src,'')
  music.schedule(0,'en')
  a.onloadedmetadata()
  assert.match(a.src,/01en\.mp3\?mix=3$/)
  assert.equal(a.currentTime,0)
  music.suspend(true)
  assert.ok(a.paused)
  assert.equal(music.title(),'')
  music.suspend(false)
  assert.ok(!a.paused)
  assert.equal(instances.length,1)
  music.dispose()
  assert.equal(a.src,'')
})

test('Buffering, browser autoplay and load errors leave the instrumental fallback available', async () => {
  const { music, instances } = setup()
  music.schedule(1,'en')
  const a = instances[0]
  a.onwaiting()
  assert.equal(music.instrumental.gain.value,1)
  a.onplaying()
  assert.equal(music.instrumental.gain.value,0)
  a.block = true
  music.next()
  await Promise.resolve()
  assert.equal(music.title(),'')
  a.block = false
  music.activate()
  assert.ok(music.title())
  a.onerror()
  assert.equal(music.instrumental.gain.value,1)
  assert.equal(music.schedule(1,'en'),false)
  music.next()
  assert.match(a.src,/07en\.mp3\?mix=3$/)
})

test('Login and roster retain playback and can skip or advance without changing the inn cursor', () => {
  const {instances,music} = setup()
  music.schedule('gate','de')
  const a = instances[0]
  assert.match(a.src,/oath.mp3$/)
  assert.equal(music.title(),'Der Eid unter der Eiche')
  a.currentTime=12
  music.schedule('gate','de')
  assert.equal(a.currentTime,12)
  music.schedule('gate','en')
  a.onloadedmetadata()
  assert.equal(a.currentTime,12)
  assert.equal(music.title(),'The Oath Beneath the Oak')
  music.next()
  assert.match(a.src,/market.mp3$/)
  a.onended()
  assert.match(a.src,/king.mp3$/)
  music.schedule(0,'en')
  assert.match(a.src,/01en.mp3\?mix=3$/)
  music.schedule('gate','en')
  assert.match(a.src,/king.mp3$/)
  a.onended()
  assert.match(a.src,/oath.mp3$/)
  assert.equal(instances.length,1)
})

test('Regional streams ignore short border crossings, fade, resume after combat and yield to inns', () => {
  const clock = { currentTime: 1 }
  const { music, instances } = setup(clock)
  music.schedule('wood', 'de')
  const a = instances[0]
  assert.match(a.src, /wood.mp3$/)
  a.currentTime = 27
  music.schedule('frost', 'de')
  clock.currentTime += 1.8
  music.schedule('frost', 'de')
  assert.match(a.src, /wood.mp3$/)
  music.schedule('wood', 'de')
  assert.equal(a.currentTime, 27)
  music.schedule('frost', 'de')
  clock.currentTime += 2.5
  music.schedule('frost', 'de')
  const b = instances[1]
  assert.match(b.src, /frost.mp3$/)
  assert.ok(!a.paused)
  const lateEnd = b.onended
  assert.equal(music.schedule(undefined, 'de'), false)
  assert.equal(a.src, '')
  music.schedule('wood', 'de')
  a.onloadedmetadata()
  lateEnd()
  assert.equal(a.currentTime, 27)
  music.schedule(0, 'en')
  assert.match(a.src, /01en.mp3\?mix=3$/)
  assert.equal(instances.length, 2)
})

test('Regional endings and skips rotate through local arrangements, with a fallback on network loss', () => {
  const { music, instances } = setup()
  music.schedule('coast', 'en')
  const a = instances[0]
  assert.match(music.title(), /Dornhafen/)
  a.currentTime = 90
  a.onended()
  assert.equal(music.schedule('coast', 'en'), false)
  assert.equal(a.src, '')
  music.schedule(undefined, 'en')
  assert.equal(music.finishedPiece(), false)
  assert.equal(music.schedule('coast', 'en'), false)
  assert.ok(music.finishedPiece())
  assert.ok(music.schedule('coast', 'en'))
  a.onloadedmetadata()
  assert.equal(a.currentTime, 0)
  assert.ok(music.next())
  assert.equal(music.schedule('coast', 'en'), false)
  assert.ok(music.next())
  music.schedule('coast', 'en')
  a.onerror()
  assert.equal(music.schedule('coast', 'en'), false)
  assert.equal(music.instrumental.gain.value, 1)
  assert.equal(music.title(), '')
})

test('Short encounters alternate tracks without losing exploration or either battle position', () => {
  const { music, instances } = setup()
  music.schedule('wood', 'de')
  const a = instances[0]
  a.currentTime = 31
  assert.ok(music.schedule('fight', 'de'))
  const battle = instances[1]
  assert.match(battle.src, /thorn\.mp3$/)
  battle.currentTime = 17
  music.schedule('frostFight', 'de')
  assert.match(battle.src, /thorn\.mp3$/)
  music.schedule('fight', 'en')
  assert.equal(music.title(), 'The Thorn Guard')
  assert.equal(battle.currentTime, 17)
  music.schedule('wood', 'en')
  a.onloadedmetadata()
  assert.equal(a.currentTime, 31)
  music.schedule('fight', 'en')
  assert.match(battle.src, /ford\.mp3$/)
  battle.currentTime = 21
  music.schedule('wood', 'en')
  music.schedule('fight', 'en')
  battle.onloadedmetadata()
  assert.equal(battle.currentTime, 17)
  music.next()
  battle.onloadedmetadata()
  assert.equal(battle.currentTime, 21)
  assert.equal(instances.length, 2)
})

test('Battle changes on ending, skip and dungeon entry. Stale events cannot interrupt a new stream', () => {
  const { music, instances } = setup()
  music.schedule('frostFight', 'de')
  const a = instances[0]
  assert.match(a.src, /ice\.mp3$/)
  const late = [a.onwaiting, a.onerror, a.onended, a.onloadedmetadata]
  a.currentTime = a.duration
  a.onended()
  assert.match(a.src, /wolf\.mp3$/)
  music.next()
  a.onloadedmetadata()
  assert.equal(a.currentTime, 0)
  music.schedule('deepFight', 'de')
  const dungeon = instances[1]
  assert.match(dungeon.src, /vault\.mp3$/)
  assert.equal(music.finishedPiece(), false)
  dungeon.currentTime = 7
  for (const fn of late) fn()
  assert.equal(music.title(), 'Die Gruftwache')
  assert.equal(dungeon.currentTime, 7)
  assert.equal(music.schedule(undefined, 'de'), false)
  assert.equal(a.src, '')
  music.schedule('deepFight', 'de')
  assert.match(a.src, /ember\.mp3$/)
  music.suspend(true)
  assert.ok(a.paused && dungeon.paused)
  music.suspend(false)
  assert.equal(music.title(), 'Aschenschwur')
})

test('A stalled battle stream releases the orchestra and the next encounter can play normally', () => {
  const { music, instances } = setup()
  music.schedule('fight', 'de')
  const a = instances[0]
  a.onwaiting()
  assert.equal(music.schedule('fight', 'de'), false)
  assert.equal(music.instrumental.gain.value, 1)
  a.onplaying()
  assert.equal(music.instrumental.gain.value, 0)
  a.onerror()
  assert.equal(music.schedule('fight', 'de'), false)
  music.schedule('coast', 'de')
  music.schedule('fight', 'de')
  assert.match(instances[1].src, /ford\.mp3$/)
  assert.ok(music.title())
})

test('An der Grenze bleibt der alte Stream bis zum hörbaren Nachfolger und wird danach freigegeben', () => {
  const clock = { currentTime: 0 }
  const { music, instances, ramps } = setup(clock)
  music.schedule('wood', 'de')
  const old = instances[0]
  const prototype = Object.getPrototypeOf(old)
  prototype.play = function () { this.paused = false; return Promise.resolve() }
  music.schedule('coast', 'de')
  clock.currentTime = 2.45
  const n = ramps.length
  assert.ok(music.schedule('coast', 'de'))
  assert.ok(!old.paused)
  assert.equal(ramps.length, n)
  clock.currentTime = 3.2
  instances[1].onplaying()
  assert.deepEqual(ramps.slice(-3), [[0, 3.2, .95], [0, 3.2, .95], [.85, 3.2, .95]])
  clock.currentTime = 9
  music.schedule('coast', 'de')
  assert.equal(old.src, '')
  assert.ok(old.paused)
  music.schedule('fight', 'de')
  assert.equal(instances.length, 2)
  clock.currentTime = 11
  assert.equal(music.schedule('fight', 'de'), false)
  assert.equal(music.instrumental.gain.value, 1)
  music.dispose()
  assert.ok(instances.every(a => a.paused && !a.src))
})

test('Kurze Kampfpausen setzen die Musik nicht zurück, Wirtshaus und Menü bleiben direkt erreichbar', () => {
  const choose = musicTransition()
  assert.equal(choose('fight', 1), 'fight')
  assert.equal(choose('forest', 3), 'fight')
  assert.equal(choose('fight', 3.2), 'fight')
  assert.equal(choose('cold', 5.71), 'cold')
  assert.equal(choose('deepFight', 6), 'deepFight')
  assert.equal(choose('depths', 7), 'deepFight')
  assert.equal(choose('depths', 9), 'depths')
  assert.equal(choose('fight', 10), 'fight')
  assert.equal(choose('tavern', 10.1), 'tavern')
  assert.equal(choose('gate', 10.2), 'gate')
})

test('Every inn cycles through the exact bilingual timeline across long absences and restarts', () => {
  for (const [station,list] of innPrograms.entries()) {
    const cycle = list.reduce((sum,song)=>sum+song.duration*1000,0)
    let now = cycle * 3000000
    for (const [index,song] of list.entries()) {
      assert.deepEqual(innPosition(station,now),{index,time:0})
      assert.deepEqual(innPosition(station,now+42050),{index,time:42.05})
      now += song.duration*1000
      assert.deepEqual(innPosition(station,now-1),{index,time:song.duration-.001})
    }
    assert.deepEqual(innPosition(station,now),{index:0,time:0})
  }
})

test('Two guests join the same verse, including delayed metadata and a return after the room was empty', () => {
  const clock = {currentTime:0, now:145000}
  const one = setup(clock), two = setup(clock)
  one.music.schedule(0,'de')
  const a = one.instances[0]
  assert.match(a.src,/02de\.mp3\?mix=3$/)
  clock.now += 1700
  a.onloadedmetadata()
  assert.equal(a.currentTime,24.7)
  two.music.schedule(0,'en')
  const b = two.instances[0]
  b.onloadedmetadata()
  assert.match(b.src,/02en\.mp3\?mix=3$/)
  assert.equal(b.currentTime,a.currentTime)
  one.music.next()
  assert.match(a.src,/03de\.mp3\?mix=3$/)
  a.currentTime = 8
  one.music.schedule(0,'en')
  a.onloadedmetadata()
  assert.match(a.src,/03en\.mp3\?mix=3$/)
  assert.equal(a.currentTime,8)
  assert.match(b.src,/02en\.mp3\?mix=3$/)
  one.music.schedule(undefined,'en')
  two.music.schedule(undefined,'en')
  assert.equal(a.src+b.src,'')
  clock.now = elapsed(3) + 62250
  one.music.schedule(0,'de')
  a.onloadedmetadata()
  assert.match(a.src,/04de\.mp3\?mix=3$/)
  assert.equal(a.currentTime,62.25)
  assert.equal(one.instances.length,1)
})

test('An inn catches up after a hidden tab, late stream and stalled playback without switching other music', () => {
  const clock = {currentTime:0, now:121000}
  const {music,instances} = setup(clock)
  music.schedule(0,'de')
  const a = instances[0], late = a.onloadedmetadata
  clock.now = 124000
  late()
  assert.match(a.src,/02de\.mp3\?mix=3$/)
  a.onloadedmetadata()
  assert.equal(a.currentTime,2)
  a.onwaiting()
  clock.now += 5000
  a.onplaying()
  assert.equal(a.currentTime,7)
  music.suspend(true)
  clock.now = elapsed(3) + 6000
  music.suspend(false)
  assert.match(a.src,/04de\.mp3\?mix=3$/)
  a.onloadedmetadata()
  assert.equal(a.currentTime,6)
  clock.now = elapsed(4) - 20
  a.onended()
  assert.match(a.src,/01de\.mp3\?mix=3$/)
  clock.now = elapsed(4) + 250
  a.onloadedmetadata()
  assert.equal(a.currentTime,.25)
  music.schedule('gate','de')
  late()
  assert.match(a.src,/oath\.mp3$/)
  assert.equal(a.currentTime,0)
})

test('A fresh server snapshot corrects a stale wake-up clock, with no seeking during ordinary play', () => {
  const clock = {currentTime:0, now:80000}
  const {music,instances} = setup(clock)
  music.schedule(0,'de')
  const a = instances[0]
  music.suspend(true)
  music.suspend(false)
  clock.currentTime = 6
  clock.now = elapsed(2) + 8000
  music.schedule(0,'de')
  assert.match(a.src,/03de\.mp3\?mix=3$/)
  assert.equal(a.currentTime,8)
  a.currentTime = 13.95
  clock.currentTime += 6
  clock.now += 6000
  music.schedule(0,'de')
  assert.equal(a.currentTime,13.95)
  music.next()
  music.suspend(true,0)
  music.suspend(true,null)
  assert.equal(a.src,'')
  music.suspend(false)
  music.schedule(0,'de')
  assert.match(a.src,/03de\.mp3\?mix=3$/)
  assert.equal(a.currentTime,14)
})

test('Wunschlied überblendet auch lokales Weiterschalten und bleibt für später Eintretende synchron', () => {
  const clock={currentTime:0,now:5000}
  const {music,instances}=setup(clock)
  music.schedule(0,'de')
  const old=instances[0]
  music.next()
  assert.match(old.src,/02de\.mp3\?mix=3$/)
  const show={index:3,start:clock.now}
  music.schedule(0,'de',show)
  assert.equal(instances.length,2)
  const request=instances[1]
  assert.match(request.src,/04de\.mp3\?mix=3$/)
  clock.currentTime=5
  clock.now+=11000
  music.schedule(0,'de',{...show})
  assert.equal(request.currentTime,11)
  assert.ok(old.paused)
  const newcomer=setup(clock)
  newcomer.music.schedule(0,'en',show)
  assert.match(newcomer.instances[0].src,/04en\.mp3\?mix=3$/)
  assert.equal(newcomer.instances[0].currentTime,11)
  clock.now=show.start + innPrograms[0][3].duration * 1000
  request.onended()
  assert.match(request.src,/01de\.mp3\?mix=3$/)
  assert.equal(request.currentTime,0)
  assert.equal(instances.length,2)
})

test('Gesprochene Titel, Nummern, Bezahlung und ausdrückliche Bestätigung in DE und EN', async () => {
  const {bandCommand}=await import('../client/band.js')
  for (const [station,songs] of innPrograms.entries())
    for (const [index,song] of songs.entries())
      for (const lang of ['de','en'])
        assert.equal(bandCommand(song[lang],station,true),'song'+index,song[lang])
  for (const phrase of ['Hallo Band','Was könnt ihr spielen?', 'Band, eure Liste!', 'Könnt ihr ein anderes Lied spielen?', 'Could you play another song?'])
    assert.equal(bandCommand(phrase,0),'list',phrase)
  for (const phrase of ['Team, ich gebe fünf Gold.', 'Nochmal.', 'Bier', 'Spielt los!'])
    assert.equal(bandCommand(phrase,0),undefined,phrase)
  for (const [phrase,action] of [
    ['Das zweite Lied bitte','song1'],['Ich nehme Nummer drei','song2'],['4.','song3'],
    ['The first one','song0'],['Band, spielt die Mühle lacht!','song1'],['Ich zahl mit Gold','gold'],
    ['Ein Bier für die Band!','grain'],['Gold oder Bier?','help'],['nein danke','cancel'],
    ['Musikfrei.','confirm'],['Nein, danke.','cancel'],['Spielt nicht los','help'],['Ja, spielt los!','confirm'],['play it','confirm'],
    ['Ich habe „Spielt los“ gesagt','help'],['Ja','help'],['Hinterher','help'],
  ]) assert.equal(bandCommand(phrase,0,true),action,phrase)
})

test('Ein Gastlied spielt genau einmal in der ausgehandelten Sprache und kehrt zum örtlichen Programm zurück', () => {
  for (const lang of ['de','en']) {
    const clock = {currentTime:0,now:17000}
    const {music,instances} = setup(clock)
    const show = {start:5000,guest:'05',index:2,sing:'en'}
    music.schedule(0,lang,show)
    const a=instances[0]
    assert.match(a.src,/05en\.mp3\?mix=3$/)
    assert.equal(a.currentTime,12)
    assert.match(music.title(),/White Owl Calling/)
    clock.now=148000
    a.onended()
    assert.ok(a.src.endsWith('03'+lang+'.mp3?mix=3'))
    assert.equal(a.currentTime,0)
    clock.now += elapsed(4)
    assert.deepEqual(innPosition(0,clock.now,show),{index:2,time:0})
  }
  const clock={currentTime:0,now:20000}
  const {music,instances}=setup(clock)
  music.schedule(0,'en',{start:19000,index:0,sing:'de'})
  assert.match(instances[0].src,/01de\.mp3\?mix=3$/)
  clock.now+=122000
  instances[0].onended()
  assert.match(instances[0].src,/02en\.mp3\?mix=3$/)
})

test('Gespräch und Verhandlung haben Vorrang vor Schlagwörtern in längeren Sätzen',async()=>{
  const {bandIntent}=await import('../client/band.js')
  for (const text of ['Band, wie habt ihr euch kennengelernt?', 'Band, spielt Die Mühle lacht bitte auf Englisch!',
    'Band, ich habe kein Gold, könnt ihr eine Ausnahme machen?', 'Band, what songs do you know from Frostwacht?'])
    assert.equal(bandIntent(text,0,false),'talk')
  for (const text of ['Meine Schwester hätte das zweite Lied geliebt.', 'Two beers for a song from Frostwacht?',
    'Auf Deutsch bitte', 'Do you like your music?', 'Ich zahle nicht mit Gold']) assert.equal(bandIntent(text,0,true),'talk')
  assert.equal(bandIntent('Ich gebe zwei Bier',0,false),undefined)
  assert.equal(bandIntent('Nummer zwei',0,true),'song1')
  assert.equal(bandIntent('Ja, spielt los!',0,true),'confirm')
  assert.equal(bandIntent('Nein danke',0,true),'cancel')
})

test('Die Besetzung folgt der Liednummer, auch bei Gastliedern und nach der Rückkehr zum Folk', async () => {
  const lineup = (id) => ['lute','drum','flute','fiddle','tambourine'].map(role => stageInstrument(id, role))
  const folk = ['lute','drum','flute','fiddle','tambourine']
  assert.deepEqual(lineup('01'), folk)
  assert.deepEqual(lineup('06'), ['electric','kit','bass','lead','mic'])
  assert.deepEqual(lineup('03'), ['piano','kit','clarinet','upright','mic'])
  assert.deepEqual(lineup(undefined), folk)
  assert.equal(stageInstrument('06', 'drink'), 'drink')
  const clock = {currentTime:0,now:17000}
  const {music,instances} = setup(clock)
  music.schedule(0,'en',{start:5000,guest:'06',index:0,sing:'de'})
  await new Promise(resolve => setImmediate(resolve))
  assert.equal(music.beat().song, '06')
  clock.now = 5000 + innPrograms[1][1].duration * 1000
  instances[0].onended()
  await new Promise(resolve => setImmediate(resolve))
  assert.deepEqual(lineup(music.beat().song), folk)
})

test('Muted guests see the travelling band change instruments on the shared clock', () => {
  const show = { start: 1000, guest: '06', index: 1 }
  assert.equal(silentBeat(0, 1000, show).song, '06')
  assert.equal(silentBeat(0, 121000, show).song, '02')
  assert.equal(silentBeat(0, 121000, show).syllable, 0)
})
