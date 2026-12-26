import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { musicTransition } from '../client/music.js'
import { innMusic } from '../client/innMusic.js'
import { innPrograms } from '../client/innPrograms.js'
import { settlements, venues } from '../client/provinces.js'
import '../client/world.js'

test('Four exclusive bilingual songs per inn, complete media and ordered singer cues', () => {
  const dir = new URL('../client/innSongs/', import.meta.url)
  const stations = venues.filter((o) => o.kind === 'inn').map((o) => o.station)
  assert.equal(innPrograms.length, 7)
  assert.equal(innPrograms.length, settlements.length)
  assert.deepEqual(stations, innPrograms.map((_, i) => i))
  assert.equal(readdirSync(dir).length, 112)
  const titles = new Set(), hashes = new Set(), ids = new Set()
  for (const list of innPrograms) {
    assert.equal(list.length, 4)
    for (const track of list) {
      ids.add(track.id)
      let de
      for (const lang of ['de', 'en']) {
        assert.ok(track[lang])
        titles.add(track[lang])
        const file = track.id + lang
        const data = readFileSync(new URL(file + '.mp3', dir))
        assert.ok(data.length > 1500000)
        assert.ok(data.subarray(0, 2048).includes('CHiAKi'))
        hashes.add(createHash('sha256').update(data).digest('hex'))
        const timing = JSON.parse(readFileSync(new URL(file + '.json', dir)))
        assert.ok(timing.duration > 115 && timing.bar > 1 && timing.bar < 3)
        assert.deepEqual([...new Set(timing.lines.map(([, code]) => code))].sort(), ['1','2','3','4','C'])
        assert.ok(timing.lines.filter(([, code]) => code === 'C').length >= 2)
        assert.ok(timing.cues.length > 135)
        let previous = 0
        for (const [start, end] of timing.cues) {
          assert.ok(end > previous && start < end && end < timing.duration * 1000)
          previous = end
        }
        if (de) {
          assert.equal(timing.duration, de.duration)
          assert.deepEqual(timing.lines, de.lines)
        } else de = timing
      }
    }
  }
  assert.equal(ids.size, 28)
  assert.equal(hashes.size, 56)
  assert.equal(titles.size, 56)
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
  const music = innMusic(Object.assign(clock, { createMediaElementSource: gain }), { Audio, fetch }, {}, gain, () => {})
  return { instances, music, ramps }
}

test('Room, language, playback, skip, return and mute share one stream and the music bus', async () => {
  const { instances, music } = setup()
  music.schedule(undefined,'de')
  assert.equal(instances.length, 0)
  assert.ok(music.schedule(0,'de'))
  const a = instances[0]
  assert.match(a.src,/01de\.mp3$/)
  await new Promise(resolve => setImmediate(resolve))
  a.currentTime = 2.2
  assert.ok(music.beat().syllable > .99)
  a.currentTime = 3
  assert.deepEqual(music.beat(), {phase:.5,syllable:0})
  music.schedule(0,'en')
  a.onloadedmetadata()
  assert.equal(a.currentTime,3)
  assert.match(music.title(),/Seventh Mug/)
  for (const id of ['02','03','04','01']) {
    a.onended()
    assert.ok(a.src.endsWith(id+'en.mp3'))
  }
  music.next()
  a.currentTime = 45
  music.schedule(6,'en')
  assert.match(a.src,/25en\.mp3$/)
  music.schedule(undefined,'en')
  assert.equal(a.src,'')
  music.schedule(0,'en')
  a.onloadedmetadata()
  assert.equal(a.currentTime,45)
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
  assert.match(a.src,/07en\.mp3$/)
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
  assert.match(a.src,/01en.mp3$/)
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
  assert.match(a.src, /01en.mp3$/)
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
