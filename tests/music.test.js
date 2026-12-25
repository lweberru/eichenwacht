import test from 'node:test'
import assert from 'node:assert/strict'
import { programs, sceneFor, measure, landscapeFor } from '../client/music.js'
import { songs } from '../client/songbook.js'
import { samples } from '../client/samples.js'
import { indexBank, library } from '../client/orchestra.js'
import { depths } from '../client/depths.js'

test('Title, travel, indoor rooms, time of day, terrain and battle route to local ensembles', () => {
  const forest = { x: 85, z: 0 },
    cave = { x: depths[0].x, z: 24 }
  assert.equal(sceneFor(null), 'gate')
  assert.equal(sceneFor({ x: 0, z: 0 }), 'town')
  assert.equal(sceneFor({ room: { stone: {} } }), 'hall')
  assert.equal(sceneFor({ room: { royal: true } }), 'hall')
  assert.equal(sceneFor({ room: { kind: 'inn' } }), 'tavern')
  assert.equal(sceneFor({ trip: { kind: 'port' } }), 'sea')
  assert.equal(sceneFor({ trip: { kind: 'post' } }), 'journey')
  assert.equal(sceneFor(forest, { now: 0 }), 'dark')
  assert.equal(sceneFor(forest, { now: 720000 }), 'forest')
  assert.equal(sceneFor({ x: 0, z: -330 }), 'cold')
  assert.equal(sceneFor({ x: -250, z: 43 }), 'bog')
  assert.equal(sceneFor(cave), 'depths')
  assert.equal(sceneFor(cave, { combat: 1200 }), 'deepFight')
  assert.equal(sceneFor(forest, { combat: 1200 }), 'fight')
  assert.equal(sceneFor({ x: 0, z: -330 }, { combat: 1200 }), 'frostFight')
  for (const list of Object.values(programs)) {
    assert.ok(list.length >= 2)
    assert.equal(new Set(list).size, list.length)
  }
})

test('Every arrangement has playable, independent parts and available recordings in range', () => {
  const all = new Set(Object.values(programs).flat()),
    used = new Set()
  assert.equal(all.size, 22)
  assert.equal(new Set([...all].map((t) => t.name)).size, all.size)
  let seconds = 0
  for (const t of all) {
    const voices = new Set()
    for (let i = 0; i < t.bars; i++) {
      const notes = []
      const length = measure(t, i, (...args) => notes.push(args))
      seconds += length
      for (const [v, midi, at, duration, velocity] of notes) {
        assert.ok(samples[v], v)
        assert.ok(
          Math.min(...samples[v].map(([base]) => Math.abs(base - midi))) <= 6.1,
          t.name + ' ' + v + ' ' + midi,
        )
        assert.ok(at >= 0 && at < length && duration > 0 && duration <= 5)
        assert.ok(velocity > 0 && velocity <= 1)
        voices.add(v)
        used.add(v)
      }
      assert.ok(new Set(notes.filter((n) => n[2] < 0.1).map((n) => n[0])).size >= 3, t.name)
    }
    assert.ok(voices.size >= 7)
  }
  assert.ok(seconds > 1200)
  assert.deepEqual(used, new Set(Object.keys(samples)))
  for (const t of Object.values(songs)) {
    assert.equal(t.sections.length, 3)
    const beats = t.sections[0][0].lead.length
    for (const section of t.sections) {
      assert.equal(section.length, 8)
      for (const { lead, counter } of section) {
        assert.equal(lead.length, beats)
        assert.equal(counter.length, beats)
        for (const n of [...lead, ...counter]) assert.ok(n === '-' || n === '.' || Number.isFinite(n))
      }
      assert.notDeepEqual(
        section.flatMap((b) => b.lead.map(Number.isFinite)),
        section.flatMap((b) => b.counter.map(Number.isFinite)),
      )
    }
  }
})

test('Sample offsets compensate decoder padding and reject silence or truncated audio', () => {
  const size = Object.values(samples)
    .flat()
    .reduce((s, [, d]) => s + d + 0.05, 0.2)
  const pcm = new Float32Array(8000)
  const buffer = { duration: size, sampleRate: 8000, getChannelData: () => pcm }
  assert.throws(() => indexBank(buffer), /sync/)
  pcm[680] = 0.78
  const bank = indexBank(buffer)
  assert.equal(bank.voices.harp[0].start, 0.235)
  assert.ok(bank.voices.gong[0].start + 3.8 < size + 0.04)
  assert.throws(() => indexBank({ ...buffer, duration: 20 }), /Incomplete/)
})

test('A failed download falls back and a restart reuses the successful decode', async () => {
  let fetches = 0,
    decodes = 0
  const sounds = library({
    async fetch() {
      fetches++
      return { ok: fetches > 1, arrayBuffer: () => new ArrayBuffer(16) }
    },
  })
  const ctx = {
    async decodeAudioData() {
      decodes++
      const x = new Float32Array(8000)
      x[400] = 0.66
      return { getChannelData: () => x, sampleRate: 8000, duration: 242.65 }
    },
  }
  sounds.preload()
  assert.equal(await sounds.load(ctx), null)
  const bank = await sounds.load(ctx)
  assert.ok(bank?.voices.harp)
  assert.equal(await sounds.load(ctx), bank)
  assert.equal(fetches, 2)
  assert.equal(decodes, 1)
})

test('H02 shares a horn call and keeps a separate, singable tavern score', async () => {
  const { oath, lantern, seconds } = await import('../tools/audio/score.mjs')
  const call = (score) => score.events.filter(e => e.voice === 'horn')
  assert.deepEqual(call(oath()), call(oath(true)))
  const song = lantern()
  assert.equal(seconds(song, song.meter * song.bars), 60)
  const lyrics = song.events.filter(e => e.voice === 'vocal')
  assert.equal(lyrics.length, 96)
  assert.equal(lyrics[0].start, 4 * song.meter)
  assert.deepEqual(lyrics.slice(24,48).map(e => e.text), lyrics.slice(72).map(e => e.text))
  for (const [i,e] of lyrics.entries()) {
    assert.ok(e.text && e.midi >= 60 && e.midi <= 72)
    assert.ok(e.start + e.length <= (lyrics[i+1]?.start ?? 216))
  }
  for (const s of [oath(),oath(true),song]) {
    for (const e of s.events) {
      assert.ok(e.length > 0 && e.start >= 0 && e.start + e.length <= s.meter*s.bars)
      assert.ok(e.velocity > 0 && e.velocity <= 127)
      assert.ok(e.voice === 'vocal' || samples[e.voice])
    }
  }
})

test('Wirtshaus · Die Gesangsprobe behält Silben und Einsätze des ersten Refrains', async () => {
  const { lantern, lanternRefrain, seconds } = await import('../tools/audio/score.mjs')
  const song = lantern(), clip = lanternRefrain()
  const voices = clip.events.filter(e => e.voice === 'vocal')
  assert.equal(voices.length, 24)
  assert.equal(voices[0].start, clip.meter * 4)
  assert.equal(seconds(clip, clip.bars * clip.meter), 20)
  assert.deepEqual(voices.map(e => ({ ...e, start: e.start + 8 * clip.meter })),
    song.events.filter(e => e.voice === 'vocal').slice(24, 48))
  assert.ok(clip.events.some(e => e.voice === 'frame' && e.start === 0))
  assert.ok(clip.events.every(e => e.start >= 0 && e.start < clip.bars*clip.meter))
})

test('All settlements, wards, ferries and outdoor scenes map to the available regional recordings', async () => {
  const { settlements, wards, ports } = await import('../client/provinces.js')
  const { landscapes } = await import('../client/recordings.js')
  const { statSync } = await import('node:fs')
  const region = p => landscapeFor(sceneFor(p))
  assert.deepEqual(settlements.map(region), ['market', 'frost', 'coast', 'crown', 'market', 'wood', 'frost'])
  assert.deepEqual(settlements.map(p => sceneFor(p)), ['town', 'cold', 'sea', 'hall', 'town', 'forest', 'cold'])
  for (const w of wards) assert.equal(region(w), region(settlements[w.i]))
  for (const port of ports) assert.equal(region(port), 'coast')
  for (const area of ['forest', 'journey', 'sea', 'cold', 'dark', 'bog', 'hall']) {
    assert.ok(landscapes[landscapeFor(area)])
  }
  for (const area of ['gate', 'tavern', 'fight', 'deepFight', 'frostFight', 'depths']) {
    assert.equal(landscapeFor(area), undefined)
  }
  assert.equal(new Set(Object.values(landscapes).map(s => s.path)).size, 6)
  for (const song of Object.values(landscapes)) {
    assert.ok(song.en && song.de)
    assert.ok(statSync(new URL('../client/' + song.path, import.meta.url)).size > 1e6)
  }
})

test('Each battle region has two distinct bilingual streams and keeps its fallback arrangements', async () => {
  const { battles } = await import('../client/recordings.js')
  const { statSync } = await import('node:fs')
  const paths = new Set()
  for (const p of [{x:85,z:0}, {x:0,z:-330}, {x:depths[0].x,z:24}]) {
    const area = sceneFor(p, { combat: 1 })
    assert.equal(battles[area].length, 2)
    assert.equal(programs[area].length, 2)
    for (const song of battles[area]) {
      assert.ok(song.en && song.de)
      assert.ok(statSync(new URL('../client/' + song.path, import.meta.url)).size > 1000000)
      paths.add(song.path)
    }
  }
  assert.equal(paths.size, 6)
})
