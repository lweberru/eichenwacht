import test from 'node:test'
import assert from 'node:assert/strict'
import { narrator } from '../client/speech.js'
import { species } from '../client/depths.js'
import { soundscape } from '../client/sound.js'

// A touch can begin before playback is permitted. Model activation and interruptions
// separately from the sample-level checks in an actual browser.
function player(saved = {}) {
  const timers = new Set(),
    contexts = []
  const param = () => ({
    cancelScheduledValues() {},
    setValueAtTime() {},
    exponentialRampToValueAtTime() {},
    linearRampToValueAtTime() {},
    setTargetAtTime(v) {
      this.value = v
    },
  })
  const node = () => ({
    disconnect() {},
    connect(target) { this.target = target },
    start() {},
    stop() {},
    gain: param(),
    frequency: param(),
    Q: param(),
    delayTime: param(),
  })
  const host = Object.assign(new EventTarget(), {
    navigator: { audioSession: { type: 'auto' } },
    document: Object.assign(new EventTarget(), { hidden: false }),
    localStorage: {
      getItem: (key) => saved[key] ?? null,
      setItem: (key, value) => {
        saved[key] = String(value)
      },
    },
    setInterval(fn) {
      timers.add(fn)
      return fn
    },
    setTimeout() {},
    clearInterval(fn) {
      timers.delete(fn)
    },
    AudioContext: class {
      constructor() {
        contexts.push(this)
      }
      state = 'suspended'
      currentTime = 0
      sampleRate = 8000
      resumed = 0
      notes = 0
      buffers = 0
      gains = []
      createGain() {
        const g = node()
        this.gains.push(g)
        return g
      }
      createDynamicsCompressor = node
      createDelay = node
      async decodeAudioData(bytes) {
        return bytes
      }
      createBufferSource() {
        this.buffers++
        const source = {
          ...node(),
          playbackRate: param(),
          disconnect() {},
          stop() {
            this.onended?.()
          },
        }
        this.lastSource = source
        return source
      }
      createBiquadFilter = node
      createOscillator() {
        this.notes++
        return node()
      }
      createBuffer() {
        return { getChannelData: () => new Float32Array(2) }
      }
      async resume() {
        this.resumed++
        if (host.deny) throw new Error('gesture required')
        this.state = 'running'
        this.onstatechange?.()
      }
      async close() {
        this.state = 'closed'
      }
    },
  })
  const audio = soundscape(host)
  audio.listen()
  const touch = (type) => host.dispatchEvent(Object.assign(new Event(type), { pointerType: 'touch' }))
  const visible = (shown) => {
    host.document.hidden = !shown
    host.document.dispatchEvent(new Event('visibilitychange'))
  }
  return { host, audio, touch, visible, contexts, timers }
}

test('Touch end starts music once, even after a blocked pointer event', async () => {
  const { host, audio, contexts, touch, timers } = player()
  touch('pointerdown')
  assert.equal(contexts.length, 0)
  host.deny = true
  touch('pointerup')
  await Promise.resolve()
  assert.match(audio.status(), /blockiert/)
  host.deny = false
  touch('touchend')
  touch('click')
  assert.equal(host.navigator.audioSession.type, 'playback')
  assert.ok(audio.running)
  assert.equal(contexts.length, 1)
  assert.equal(contexts[0].resumed, 2)
  assert.equal(timers.size, 1)
  const n = contexts[0].notes
  assert.ok(n > 0)
  audio.test()
  assert.equal(contexts[0].notes, n + 3)
})

test('Background interruptions recover on visibility, mute survives and closed audio is rebuilt once', () => {
  const { audio, contexts, touch, timers, visible } = player()
  touch('keydown')
  const first = contexts[0]
  first.state = 'interrupted'
  visible(false)
  assert.equal(first.resumed, 1)
  visible(true)
  assert.equal(first.resumed, 2)
  audio.mute(true)
  first.state = 'interrupted'
  visible(false)
  visible(true)
  touch('touchend')
  assert.equal(first.resumed, 2)
  audio.mute(false)
  assert.ok(audio.running)
  first.state = 'closed'
  touch('click')
  assert.equal(contexts.length, 2)
  audio.test(true)
  assert.equal(contexts[1].state, 'closed')
  assert.equal(contexts.length, 3)
  assert.equal(timers.size, 1)
  assert.ok(audio.running)
})

test('Der Hauptschalter in der Figurenwahl behält alle Regler und bleibt nach einem Neustart aus', () => {
  const saved = { 'ew-level-music': '0.21', 'ew-level-effect': '0.49', 'ew-level-steps': '0' }
  const first = player(saved)
  first.audio.rememberMute()
  first.audio.mute(true)
  const second = player(saved)
  second.audio.rememberMute()
  second.touch('click')
  assert.equal(second.contexts.length, 0)
  assert.equal(second.audio.enabled, false)
  assert.equal(player(saved).audio.enabled, true, 'Ortsvorschau bleibt unabhängig')
  second.audio.mute(false)
  assert.ok(second.audio.running)
  assert.equal(second.audio.levels.music, 0.21)
  assert.equal(second.audio.levels.effect, 0.49)
  assert.equal(second.audio.stepLevel, 0)
  const third = player(saved)
  third.audio.rememberMute()
  assert.equal(third.audio.enabled, true)
})

test('Missing preferences, invalid values and deliberately silent channels stay distinct', () => {
  const prefs = { 'ew-level-music': 'invalid', 'ew-level-world': '0' }
  const { audio } = player(prefs)
  assert.deepEqual(audio.levels, { music: 0.43, nature: 0, water: 0, weather: 0, tavern: 0, effect: 0.62 })
  audio.volume('music', 0)
  audio.volume('effect', 0)
  assert.match(audio.status(), /null/)
  audio.reset()
  assert.deepEqual(player(prefs).audio.levels, {
    music: 0.43, nature: 0.48, water: 0.48, weather: 0.48, tavern: 0.48, effect: 0.62,
  })
})

test('Ambience splits independently and the tone test works with only one slider enabled', () => {
  const saved = { 'ew-level-world': '0.23', 'ew-level-water': '0', 'ew-level-weather': 'invalid' }
  const { audio, contexts } = player(saved)
  assert.deepEqual(audio.levels, { music: .43, nature: .23, water: 0, weather: .23, tavern: .23, effect: .62 })
  for (const k in audio.levels) audio.volume(k, 0)
  audio.start()
  const ctx = contexts[0]
  for (const k of ['nature', 'water', 'weather', 'tavern']) {
    audio.volume(k, .51)
    const n = ctx.notes
    audio.test()
    assert.equal(ctx.notes, n + 3)
    assert.deepEqual(player(saved).audio.levels, audio.levels)
    audio.volume(k, 0)
  }
})

test('Thunder uses weather even with effects off, respects mute and never uses the effects mix', () => {
  const { audio, contexts, visible } = player({ 'ew-level-effect': '0' })
  audio.start()
  const ctx = contexts[0]
  const weather = ctx.gains[Object.keys(audio.levels).indexOf('weather')]
  const count = ctx.gains.length
  audio.effect('swing')
  assert.equal(ctx.gains.length, count)
  audio.effect('thunder')
  const thunder = ctx.gains.slice(count)
  assert.equal(thunder.length, 5)
  assert.ok(thunder.every(g => g.target === weather))
  audio.volume('effect', 1)
  audio.volume('weather', 0)
  audio.effect('thunder')
  audio.volume('weather', 1)
  visible(false)
  audio.effect('thunder')
  visible(true)
  audio.mute(true)
  audio.effect('thunder')
  assert.equal(ctx.gains.length, count + thunder.length)
})

test('Birds and frog calls use nature, a splash stays audible with only water enabled', () => {
  const { audio, contexts } = player()
  audio.start()
  const ctx = contexts[0]
  const p = { x: 0, z: 0 }
  const flock = [{ visible: true, position: p, name: 'tit' }]
  const follow = phase => audio.follow(p, 'sun', false, {}, null, flock, { gain: 1, phase })
  const count = k => ctx.gains.filter(g => g.target === ctx.gains[Object.keys(audio.levels).indexOf(k)]).length
  follow(.9)
  const n = count('nature')
  ctx.currentTime = 2
  follow(1.05)
  assert.equal(count('nature'), n + 13)
  audio.volume('nature', 0)
  follow(.9)
  follow(1.05)
  assert.equal(count('nature'), n + 13)
  follow(3.5)
  const w = count('water')
  follow(3.6)
  assert.equal(count('water'), w + 2)
  audio.volume('water', 0)
  follow(3.5)
  follow(3.6)
  assert.equal(count('water'), w + 2)
})

test('Dialogues lower music and weather, then restore current settings after playback or stop', async () => {
  const { audio, contexts } = player()
  audio.start()
  const ctx = contexts[0]
  const channels = Object.keys(audio.levels)
  const effect = ctx.gains[channels.indexOf('effect')].gain
  const music = ctx.gains[channels.indexOf('music')].gain
  for (const stop of [false, true]) {
    const control = new AbortController()
    const playing = audio.playSpeech(new ArrayBuffer(16), 1, control.signal)
    await Promise.resolve()
    channels.forEach((k,i) => {
      if (k !== 'effect') assert.ok(ctx.gains[i].gain.value < audio.levels[k] / 2)
    })
    assert.equal(effect.value, audio.levels.effect)
    audio.volume('music', stop ? 0.7 : 0.25)
    assert.ok(music.value < audio.levels.music / 2)
    if (stop) control.abort()
    else ctx.lastSource.onended()
    await playing
    channels.forEach((k,i) => assert.equal(ctx.gains[i].gain.value, audio.levels[k]))
  }
})

test('After combat the local piece continues at its next bar. Subsequent encounters alternate.', () => {
  const { audio, contexts, timers } = player()
  audio.start()
  const ctx = contexts[0],
    tick = [...timers][0]
  const location = { x: 0, z: 0 }
  const move = (p, combat = false) => {
    audio.follow(p, 'sun', false, { combat })
    tick()
  }
  assert.match(audio.status(), /Mondbrunnen/)
  move(location)
  assert.match(audio.status(), /Frühmarkt/)
  audio.nextSong()
  tick()
  assert.match(audio.status(), /Mondbrunnen/)
  ctx.currentTime = 1
  move(location, true)
  assert.match(audio.status(), /Jagd im Farn/)
  ctx.currentTime = 5
  move(location)
  assert.match(audio.status(), /Mondbrunnen/)
  move(location, true)
  assert.match(audio.status(), /Hufschlag/)
  move(location)
  assert.match(audio.status(), /Hufschlag/)
  ctx.currentTime += 3
  tick()
  assert.match(audio.status(), /Mondbrunnen/)
  // Two bars were already scheduled before the last interruption.
  for (let i = 1; i <= 29; i++) {
    ctx.currentTime += 3
    tick()
  }
  assert.match(audio.status(), /Mondbrunnen/)
  ctx.currentTime += 3
  tick()
  assert.match(audio.status(), /Salz im Wind/)
})

test('Brief border crossings do not restart music. Muted and hidden playback schedules no more bars.', () => {
  const { audio, contexts, timers, visible } = player()
  audio.start()
  const ctx = contexts[0],
    tick = [...timers][0]
  audio.follow({ x: 0, z: 0 }, 'sun')
  tick()
  ctx.currentTime = 3
  audio.follow({ x: 85, z: 0 }, 'sun')
  tick()
  ctx.currentTime = 5
  tick()
  assert.match(audio.status(), /Frühmarkt/)
  ctx.currentTime = 7
  tick()
  assert.match(audio.status(), /Farn/)
  const before = ctx.notes
  audio.volume('music', 0)
  ctx.currentTime = 10
  tick()
  visible(false)
  audio.volume('music', 1)
  tick()
  assert.equal(ctx.notes, before)
  visible(true)
  assert.ok(ctx.notes > before)
})

test('Jump, each cast and each local field pulse produce sound with distance falloff', () => {
  const { audio, contexts, touch } = player()
  touch('touchend')
  for (const key of ['leap', 'firewall', 'frostfield', 'vortex', 'meteors', 'hail', 'trap']) {
    for (const cue of key === 'leap' ? [key] : [key, 'pulse-' + key]) {
      const before = contexts[0].notes
      audio.effect(cue, 20)
      assert.equal(contexts[0].notes, before)
      audio.effect(cue, 3)
      assert(contexts[0].notes > before, cue)
    }
  }
})

test('Every species can alert, strike, wind up, take damage and die audibly, even on one frame', () => {
  const { audio, contexts, touch } = player()
  touch('touchend')
  audio.follow({ x: 0, z: 0 }, 'sun')
  const ctx = contexts[0]
  for (const type of Object.keys(species)) {
    ctx.currentTime++
    for (const cue of ['idle', 'alert', 'attack', 'special', 'hurt', 'death']) {
      const before = ctx.notes
      audio.voice(type, cue, 7, 1)
      assert.ok(ctx.notes > before, type + ' ' + cue)
    }
  }
  ctx.currentTime++
  audio.voice('wolf', 'attack', 1, 1)
  const one = ctx.notes
  audio.voice('wolf', 'attack', 1, 1)
  audio.voice('wolf', 'attack', 18, 2)
  assert.equal(ctx.notes, one)
  audio.voice('wolf', 'attack', 2, 2)
  assert.ok(ctx.notes > one)
  for (let id = 3; id < 20; id++) audio.voice('wolf', 'attack', 1, id)
  const pack = ctx.notes
  audio.voice('wolf', 'attack', 1, 20)
  assert.equal(ctx.notes, pack)
  ctx.currentTime++
  audio.voice('wolf', 'attack', 1, 1)
  assert.ok(ctx.notes > pack)
  audio.volume('effect', 0)
  const muted = ctx.notes
  audio.voice('dragon', 'attack', 1, 21)
  assert.equal(ctx.notes, muted)
  audio.volume('effect', 1)
  audio.follow(null, 'sun')
  const away = ctx.notes
  audio.voice('golem', 'attack', 1, 22)
  assert.equal(ctx.notes, away)
})

test('Tactical combat telegraphs, impacts, dodge, interrupt, counter, shield-block and blade maneuvers all synthesize layered audio', () => {
  const { audio, contexts, touch } = player()
  touch('touchend')
  const ctx = contexts[0]
  const cues = [
    ['windup-charge', { delay: 1400 }],
    ['windup-cleave', { delay: 1550 }],
    ['windup-slam', { delay: 1650 }],
    ['windup-cast', { delay: 1500 }],
    ['impact-charge', undefined],
    ['impact-cleave', undefined],
    ['impact-slam', undefined],
    ['impact-cast', undefined],
    ['dodge', undefined],
    ['interrupt', undefined],
    ['counter', undefined],
    ['shield-block', undefined],
  ]
  for (const [fx, motion] of cues) {
    const far = ctx.notes
    audio.effect(fx, 22, motion)
    assert.equal(ctx.notes, far, fx + ' should stay silent out of range')
    audio.effect(fx, 4, motion)
    assert.ok(ctx.notes >= far + 2, fx + ' should synthesize multi-layered audio')
  }
  for (const [animal, info] of Object.entries(species)) {
    if (!info.companion) continue
    for (const special of [false, true]) {
      const {notes, buffers} = ctx
      audio.effect('companion', 22, {animal, special})
      assert.equal(ctx.notes + ctx.buffers, notes + buffers)
      audio.effect('companion', 4, {animal, special})
      assert.ok(ctx.notes > notes, animal + ' needs an impact')
      assert.ok(ctx.buffers >= buffers + 2, animal + ' needs movement and contact noise')
    }
  }
  const beforeBlade = ctx.notes
  audio.effect('swing', 2, { weapon: 'blade', slot: 0, ms: 1140 })
  assert.ok(ctx.notes >= beforeBlade + 5, 'Wuchthieb lunge should add extra steel/dash layers')
  const beforeGuard = ctx.notes
  audio.effect('swing', 2, { weapon: 'blade', slot: 1, ms: 1080 })
  assert.ok(ctx.notes >= beforeGuard + 6, 'Klingenwall should add metallic shield resonance')
})

test('Worldquake warns immediately once per cast with music off, including other world bosses', () => {
  const { audio, contexts } = player()
  audio.volume('music',0)
  audio.start()
  const ctx = contexts[0]
  const p = {x:1,z:0}
  const state = {me:p,now:111,boss:{quake:{until:2111}}}
  const n = ctx.notes
  audio.follow(p,'sun',false,state)
  assert.equal(ctx.notes,n+3)
  audio.follow(p,'sun',false,state)
  assert.equal(ctx.notes,n+3)
  state.boss.quake.until += 5000
  audio.follow(p,'sun',false,state)
  assert.equal(ctx.notes,n+6)
})

test('Footsteps default to a quarter of the old gain. Mute, restore and reset keep effects independent', () => {
  const saved = {}
  const { audio, contexts } = player(saved)
  assert.equal(audio.stepLevel, .25)
  audio.start()
  const ctx = contexts[0]
  const steps = ctx.gains[Object.keys(audio.levels).length]
  assert.equal(steps.gain.value, .25)
  audio.volume('steps', .12)
  audio.enableSteps(false)
  assert.equal(steps.gain.value, 0)
  assert.equal(audio.levels.effect, .62)
  assert.equal(saved['ew-level-steps'], '0')
  const after = player(saved).audio
  assert.equal(after.stepLevel, 0)
  after.enableSteps(true)
  assert.equal(after.stepLevel, .12)
  after.volume('steps', NaN)
  assert.equal(after.stepLevel, .12)
  after.volume('steps', 5)
  assert.equal(after.stepLevel, 1)
  after.reset()
  assert.equal(after.stepLevel, .25)
  assert.equal(player(saved).audio.stepLevel, .25)
  assert.equal(player({ 'ew-level-steps': 'n/a' }).audio.stepLevel, .25)
})

test('Silent movement creates no steps, hoofbeats or climbing sounds and preserves quake and combat cues', () => {
  for (const spatial of [true, false]) {
    const { audio, contexts } = player()
    audio.setSpatial(spatial)
    audio.start()
    const ctx = contexts[0]
    const me = { id: 'hero', x: 0, z: 0, hp: 51 }
    const state = { me, now: 0 }
    const walk = (mount = false) => {
      me.x = me.x === 0 ? 2.6 : 0
      audio.follow(me, 'sun', mount, state)
    }
    walk()
    audio.volume('steps', 0)
    const start = ctx.notes
    walk()
    walk(true)
    me.climbing = true
    walk()
    me.climbing = false
    assert.equal(ctx.notes, start)
    state.boss = { quake: { until: 1000 } }
    walk()
    assert.equal(ctx.notes, start + 3)
    audio.effect('windup-cast', 2, { delay: 1200 })
    assert.ok(ctx.notes > start + 3)
    audio.enableSteps(true)
    audio.volume('effect', 0)
    const muted = ctx.notes
    walk()
    walk(true)
    assert.equal(ctx.notes, muted)
    audio.volume('effect', .6)
    walk(true)
    assert.equal(ctx.notes, muted + 4)
    walk()
    assert.ok(ctx.notes > muted + 4)
  }
})

test('Speech schedules the next speaker on the audio clock at the selected tempo and cancels both sources', async () => {
  const { audio, contexts } = player()
  audio.start()
  const ctx = contexts[0], sent = [], clips = [], busy = []
  const source = ctx.createBufferSource.bind(ctx)
  ctx.decodeAudioData = async () => ({duration: 5})
  ctx.createBufferSource = () => {
    const node = source()
    node.start = when => { node.when = when; clips.push(node) }
    node.stop = () => { node.stopped = true; node.onended() }
    return node
  }
  ctx.currentTime = 10
  const v = narrator({})
  v.options.rate = 1.25
  v.connect(m => sent.push(m), audio.playSpeech)
  v.setBusyHandler(b => busy.push(b))
  for (const id of ['mira','kuno','siva']) v.speak('npc',id,id)
  const receive = i => v.receive({clip:sent[i].clip,bytes:'AQ=='})
  const first = receive(0)
  const second = receive(1) // even if the first decode has not finished yet
  await new Promise(resolve => setImmediate(resolve))
  assert.deepEqual(clips.map(c=>c.when),[10,14])
  assert.equal(sent.length,2)
  ctx.currentTime = 14.2
  clips[0].onended()
  await first
  assert.deepEqual(busy,[true])
  assert.ok(ctx.gains[0].gain.value < audio.levels.music / 2)
  const third = receive(2)
  await new Promise(resolve => setImmediate(resolve))
  assert.equal(clips[2].when,18)
  v.stop()
  assert.ok(clips[1].stopped && clips[2].stopped)
  v.speak('npc','Wiederholung','mira')
  const replay = receive(3)
  await Promise.all([second,third])
  assert.equal(clips[3].when,14.2)
  assert.deepEqual(busy,[true,false,true])
  clips[3].onended()
  await replay
  assert.deepEqual(busy,[true,false,true,false])
  assert.equal(ctx.gains[0].gain.value,audio.levels.music)
})

import { wildlife, wildlifeVoices } from '../client/wildlifeVoices.js'

test('All peaceful wild animals and grazing livestock have nearby nature sounds', () => {
  for (const [type,v] of Object.entries(species)) if (!v.dmg) assert.ok(wildlife[type], type)
  assert.ok(wildlife.cow && wildlife.pig)
})

test('Wildlife checks proximity after decoding, varies calls and limits a whole herd', async () => {
  let loads = 0, stopped = 0
  const calls = [], p = { x:1, z:-38 }, herd = ['stag','starstag'].map(type => ({...p, type, hp:20}))
  const sounds = wildlifeVoices({fetch:async () => {
    loads++
    return {ok:true, arrayBuffer:async () => new ArrayBuffer(8)}
  }}, () => 0)
  const ctx = {
    currentTime:0,
    decodeAudioData:async () => ({sampleRate:100, duration:30, getChannelData:() => [0,0,0,0,0,.8]}),
    createGain:() => ({gain:{}, connect(){}, disconnect(){}}),
    createBufferSource:() => ({
      playbackRate:{}, connect(){}, disconnect(){},
      start(...args){calls.push(args)}, stop(){stopped++;this.onended()},
    }),
  }
  const at = (time, entities) => {
    ctx.currentTime = time
    sounds.follow(ctx, {}, p, entities)
  }
  at(0,[{...herd[0],x:30},{...herd[1],hp:0}])
  assert.equal(loads,0)
  at(1,herd)
  at(2,[])
  await new Promise(resolve => setImmediate(resolve))
  assert.equal(calls.length,0)
  at(3,herd)
  at(4,herd)
  assert.deepEqual(calls,[[4,.2,1.35]])
  at(5,null)
  assert.equal(stopped,1)
  at(9,herd)
  at(10,herd)
  assert.equal(calls.length,1)
  at(15,herd)
  assert.deepEqual(calls[1],[15,1.6+.05,2.16])
  sounds.dispose()
  assert.equal(stopped,2)
  assert.equal(loads,1)
})

test('Arena · einmal je Zusage im Hintergrund, ohne andere Spielgeräusche oder Wiederholung', () => {
  const { audio, contexts, touch, visible } = player()
  touch('keydown')
  const ctx = contexts[0]
  visible(false)
  const n = ctx.notes
  const ticket = {id:'team', until:45000}
  audio.arenaPrompt({...ticket, waiting:true}, 500)
  audio.arenaPrompt({...ticket, ready:true}, 500)
  audio.arenaPrompt({...ticket, until:100}, 500)
  assert.equal(ctx.notes, n)
  audio.arenaPrompt(ticket, 1000)
  audio.arenaPrompt(ticket, 1050)
  assert.equal(ctx.notes, n + 4)
  const path = ctx.gains.at(-1).target
  assert.equal(path.gain.value, audio.levels.effect)
  for (const bus of ctx.gains.slice(0, Object.keys(audio.levels).length)) assert.equal(bus.gain.value, 0)
  const pair = { ...ticket, pair:'match' }
  audio.arenaPrompt(pair, 4000)
  audio.arenaPrompt(pair, 5000)
  assert.equal(ctx.notes, n + 8)
  audio.mute(true)
  assert.equal(path.gain.value, 0)
  audio.arenaPrompt({...pair, pair:'mute'}, 6000)
  audio.volume('effect', 0)
  audio.mute(false)
  audio.arenaPrompt({...pair, pair:'off'}, 7000)
  assert.equal(ctx.notes, n + 8)
  audio.volume('effect', .31)
  audio.arenaPrompt({...pair, pair:'new'}, 8000)
  assert.equal(path.gain.value, .31)
  assert.equal(ctx.notes, n + 12)
})

test('Arena · ein unterbrochener Tonkanal darf nur eine noch offene Zusage melden', () => {
  const { audio, contexts, touch, visible } = player()
  touch('keydown')
  const ctx = contexts[0]
  visible(false)
  const n = ctx.notes
  ctx.state = 'suspended'
  const ticket = {id:'match', until:45000}
  audio.arenaPrompt(ticket, 1000)
  assert.equal(ctx.state, 'running')
  assert.equal(ctx.notes, n)
  audio.arenaPrompt(ticket, 46000)
  assert.equal(ctx.notes, n)
  audio.arenaPrompt({...ticket, pair:'next', until:64000}, 47000)
  assert.equal(ctx.notes, n+4)
})
