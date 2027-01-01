import { wildlifeVoices } from './wildlifeVoices.js'
import { forestVoices } from './birdCalls.js'
import { winter } from './climate.js'
import { fallProfile } from './lastWords.js'
import { acoustics } from './acoustics.js'
import { cues, dragonCalls, floorSound } from './foley.js'
import { brookAt } from './springs.js'
import { leap } from './relief.js'
import { contact } from './combat.js'
import { library, orchestra } from './orchestra.js'
import { innFor } from './tavern.js'
import { bossMusic, bossStage } from './rootMusic.js'
import { scoreFor } from './bossScores.js'
import { innMusic } from './innMusic.js'
import { venues } from './provinces.js'
import { diagnostics } from './performanceMeter.js'
import { language } from './i18n.js'
import { battles } from './recordings.js'
import { landscapeFor, sceneFor, musicTransition } from './music.js'
import { species } from './depths.js'
import { pavingAt } from './streets.js'
import { coast, road, bank, swimming } from './land.js'

const hz = (m) => 440 * 2 ** ((m - 69) / 12)
export function soundscape(host = window, worldTime = Date.now) {
  const { document } = host
  let ctx,
    noise,
    speaking,
    bus = {},
    area = 'gate',
    band,
    concert,
    streaming = false,
    bossPlayer, bossTheme, bossLevel = 0, away = true, warned,
    station, innShow,
    venueId,
    active = false,
    weather = 'sun',
    wind,
    rain,
    water, nextBubble = 0, lastPondPhase,
    listener,
    wingAt = 0,
    steps = 0,
    enabled = true,
    micDuck = 'off'
  const instruments = library(host)
  let spatial = true, space, route
  try { spatial = host.localStorage.getItem('ew-spatial') !== 'off' } catch {}
  function setSpatial(on) {
    spatial = on
    if (!on) { space?.dispose(); space = undefined }
    try { host.localStorage.setItem('ew-spatial', on ? 'on' : 'off') } catch {}
    notify()
  }
  // Old synthesized effects and decoded samples share an emitter. Never
  // redirect speech, music, weather or the immediate Worldquake warning.
  function routed(emitter, render) {
    route = emitter
    try { render() } finally { route = undefined }
  }
  function destination(out) {
    if (route && (out === 'effect' || out === 'steps')) return route.input
    return out === 'steps' ? bus.stepFilter : bus[out]
  }

  let nextCup = 0,
    nextVoice = 0
  function taproom(p, t) {
    if (!enabled || document.hidden || !levels.tavern) return
    // Short, quiet syllable groups behind the score. The tavern bus ducks
    // during speech and can be muted separately from the musicians.
    if (t >= nextVoice) {
      nextVoice = t + 0.41 + Math.random() * 0.66
      const pitch = 104 + 86 * Math.random()
      for (let j = 0; j < 4; j++) {
        const n = pitch * (1 + Math.random() * 0.19)
        const when = t + j * 0.158
        note('tavern', n, when, 0.245, 0.021, 'triangle', n * (j === 3 ? 0.79 : 1.04), 0.065)
        note('tavern', n * 3.04, when, 0.191, 0.007, 'sine', n * 2.88, 0.047)
        noiseSweep('tavern', 550, 1120, 0.014, 0.32, 1.8, j * 0.165, 0.07)
      }
    }
    if (t >= nextCup) {
      nextCup = t + 2.8 + Math.random() * 4.1
      const {sign,bar} = innFor(p.room)
      const near = 0.32 + 0.68 * Math.max(0, 1 - Math.hypot(p.x - (p.room.x || 0) - sign*bar.x, p.z - bar.z) / 13)
      const pitch = 940 + Math.random() * 340
      for (const dt of [0, 0.126]) {
        note('tavern', pitch, t + dt, 0.34, 0.083 * near)
        note('tavern', pitch * 1.72, t + dt, 0.182, 0.034 * near)
      }
      note('tavern', 104, t + 0.38, 0.165, 0.16 * near, 'triangle', 72)
    }
  }
  const defaults = { music: 0.43, nature: 0.48, water: 0.48, weather: 0.48, tavern: 0.48, effect: 0.62 }
  // Footsteps are relative to Effects. A muted master must stay muted even
  // when this browser has no saved preference for the new slider yet.
  const defaultSteps = .25
  function savedLevel(key, fallback) {
    try {
      const v = host.localStorage.getItem('ew-level-' + key)
      if (v?.trim() && Number.isFinite(+v)) return Math.max(0, Math.min(1, +v))
    } catch {}
    return fallback
  }
  let stepLevel = savedLevel('steps', defaultSteps)
  let lastSteps = stepLevel || savedLevel('steps-previous', defaultSteps) || defaultSteps
  const levels = { ...defaults }
  // Use the old ambience setting only until each channel has its own saved value.
  const ambience = savedLevel('world', defaults.nature)
  for (const k of ['nature', 'water', 'weather', 'tavern']) levels[k] = ambience
  for (const k in levels) levels[k] = savedLevel(k, levels[k])
  const subscribers = new Set()
  const Context = host.AudioContext || host.webkitAudioContext
  let timer,
    failed = false
  function status() {
    if (!Context) return 'Web Audio fehlt in diesem Browser.'
    if (!enabled) return 'Spielton ausgeschaltet'
    if (!Object.values(levels).some(Boolean)) return 'Alle Regler stehen auf null.'
    if (failed) return 'Spielton blockiert · erneut antippen'
    if (!ctx) return 'Musik und Effekte'
    if (document.hidden || ctx.state !== 'running') return 'Spielton pausiert · zum Fortsetzen tippen'
    if (!levels.music) return 'Spielton aktiv · Musik aus'
    const title = bossPlayer?.title(language()) || concert?.title() || band?.title()
    return title ? '♫ ' + title : 'Spielton aktiv'
  }
  function notify() {
    for (const fn of subscribers) fn()
  }
  function volume(k, v) {
    if (!Number.isFinite(v)) return
    const value = Math.max(0, Math.min(1, v))
    if (k === 'steps') {
      if (value) lastSteps = value
      else if (stepLevel) {
        try { host.localStorage.setItem('ew-level-steps-previous', lastSteps) } catch {}
      }
      stepLevel = value
      bus.steps?.gain.setTargetAtTime(value, ctx.currentTime, .012)
      if (!value) steps = 0
    } else if (Object.hasOwn(defaults, k)) levels[k] = value
    else return
    try {
      host.localStorage.setItem('ew-level-' + k, value)
    } catch {}
    update()
  }
  function reset() {
    for (const k in defaults) volume(k, defaults[k])
    volume('steps', defaultSteps)
  }
  function gain(dest, value) {
    const g = ctx.createGain()
    g.gain.value = value
    g.connect(dest)
    return g
  }
  function note(out, frequency, t, len, volume, kind = 'sine', end = frequency, attack = 0.012) {
    const osc = ctx.createOscillator(),
      amp = gain(destination(out), 0)
    route?.track(osc)
    osc.type = kind
    osc.frequency.setValueAtTime(frequency, t)
    osc.frequency.exponentialRampToValueAtTime(end, t + len)
    amp.gain.setValueAtTime(0, t)
    amp.gain.linearRampToValueAtTime(volume, t + attack)
    amp.gain.exponentialRampToValueAtTime(0.00001, t + len)
    osc.connect(amp)
    osc.start(t)
    osc.stop(t + len + 0.02)
  }
  function noiseBand(out, freq, vol, len = 0, q = 0.65) {
    const src = ctx.createBufferSource(),
      filter = ctx.createBiquadFilter(),
      amp = gain(destination(out), len ? vol : 0)
    route?.track(src)
    src.buffer = noise
    src.loop = true
    filter.type = 'bandpass'
    filter.frequency.value = freq
    filter.Q.value = q
    src.connect(filter)
    filter.connect(amp)
    src.start(0, Math.random() * 4)
    if (len) {
      amp.gain.exponentialRampToValueAtTime(0.00001, ctx.currentTime + len)
      src.stop(ctx.currentTime + len)
    }
    return amp.gain
  }
  function noiseSweep(out, startFreq, endFreq, vol, len, q = 1.1, delay = 0, peak = 0.03) {
    const t = ctx.currentTime + delay,
      src = ctx.createBufferSource(),
      filter = ctx.createBiquadFilter(),
      amp = gain(destination(out), 0)
    route?.track(src)
    src.buffer = noise
    src.loop = true
    filter.type = 'bandpass'
    filter.frequency.setValueAtTime(Math.max(20, startFreq), t)
    filter.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), t + len)
    filter.Q.value = q
    amp.gain.setValueAtTime(0.00001, t)
    amp.gain.linearRampToValueAtTime(vol, t + Math.min(peak, len * 0.45))
    amp.gain.exponentialRampToValueAtTime(0.00001, t + len)
    src.connect(filter)
    filter.connect(amp)
    src.start(t, Math.random() * 4)
    src.stop(t + len + 0.03)
  }
  const transition = musicTransition()
  function score() {
    const silent = ctx?.state !== 'running' || document.hidden || !enabled || !levels.music
    concert?.suspend(silent, area.startsWith('tavern') ? station : null)
    if (silent) { transition('gate', 0, true); bossPlayer?.reset(); return }
    const scene = transition(area, ctx.currentTime, !!bossLevel || area === 'gate' || (away && area !== 'depths' && area !== 'deepFight'))
    if (!band) {
      bossPlayer = bossMusic(ctx, host, bus.music, gain, notify)
      concert = innMusic(ctx, host, bossPlayer.regional, gain, notify, worldTime)
      band = orchestra(ctx, host, concert.instrumental, gain, instruments, notify)
      band.load()
    }
    const wasPlaying = bossPlayer.active
    if (bossPlayer.schedule(bossTheme, bossLevel, away)) {
      concert.schedule(undefined, language())
      return
    }
    let program = landscapeFor(scene)
    if (scene.startsWith('tavern')) program = station
    else if (scene === 'gate') program = scene
    // Avoid starting an extra battle download while the boss layers load.
    else if (Object.hasOwn(battles, scene) && (!bossLevel || bossPlayer.failed)) program = scene
    const stream = concert.schedule(program, language(), innShow)
    if (!stream) band.schedule(scene, wasPlaying || streaming, concert.finishedPiece)
    streaming = stream
  }
  function mixLevels() {
    if (!ctx || ctx.state === 'closed') return
    for (const k in levels) {
      // Keep warning sounds audible and leave saved sliders untouched.
      let factor = speaking && k !== 'effect' ? 0.38 : 1
      if (micDuck === 'talking') factor = Math.min(factor, k === 'effect' ? 0.08 : 0.04)
      else if (micDuck === 'idle') factor = Math.min(factor, k === 'effect' ? 0.42 : k === 'music' ? 0.16 : 0.18)
      if (k === 'effect') bus.arena.gain.setTargetAtTime(enabled ? levels.effect * factor : 0, ctx.currentTime, 0.01)
      const value = enabled && !document.hidden ? levels[k] * factor : 0
      bus[k].gain.setTargetAtTime(value, ctx.currentTime, speaking || micDuck === 'talking' ? 0.03 : 0.1)
    }
  }
  function update() {
    if (ctx && ctx.state !== 'closed') {
      if (!enabled || document.hidden || !levels.effect || ctx.state !== 'running') space?.clear()
      if (!enabled || document.hidden || !levels.nature || ctx.state !== 'running') animals.clear()
      mixLevels()
      if (ctx.state === 'running') failed = false
      score()
    }
    notify()
  }
  function release() {
    host.clearInterval(timer)
    animals.dispose()
    space?.dispose()
    space = undefined
    bossPlayer?.reset()
    bossPlayer = null
    concert?.dispose()
    concert = null
    streaming = false
    transition('gate', 0, true)
    band?.dispose()
    band = null
    if (ctx) {
      ctx.onstatechange = null
      if (ctx.state !== 'closed') ctx.close().catch(() => {})
      ctx = null
    }
    speaking = null
    bus = {}
    calls.clear()
  }
  function create() {
    // Use media playback where available, including on iPad. Older WebKit has no audioSession.
    // Never downgrade an active play-and-record session used by microphone speech input.
    try {
      if (host.navigator.audioSession && host.navigator.audioSession.type !== 'play-and-record')
        host.navigator.audioSession.type = 'playback'
    } catch {}
    ctx = new Context()
    const mix = ctx.createDynamicsCompressor()
    mix.connect(ctx.destination)
    for (const k in levels) bus[k] = gain(mix, 0)
    // One filter and fader for recorded and synthesized movement, including
    // hoofbeats. The room send taps the filtered signal after this fader.
    bus.steps = gain(bus.effect, stepLevel)
    // Only an actionable arena invitation bypasses background muting.
    bus.arena = gain(mix, 0)
    bus.stepFilter = ctx.createBiquadFilter()
    bus.stepFilter.type = 'lowpass'
    bus.stepFilter.frequency.value = 3200
    bus.stepFilter.Q.value = -3
    bus.stepFilter.connect(bus.steps)
    noise = ctx.createBuffer(1, ctx.sampleRate * 6, ctx.sampleRate)
    const a = noise.getChannelData(0)
    for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1
    wind = noiseBand('weather', 390, 0, 0, 1.4)
    rain = noiseBand('weather', 4200, 0)
    water = noiseBand('water', 1350, 0)
    ctx.onstatechange = update
    timer = host.setInterval(() => {
      if (!diagnostics) return score()
      const now = performance.now()
      score()
      diagnostics.hitches.musicWork(performance.now() - now)
    }, 120)
  }
  function start() {
    concert?.activate()
    if (!Context || document.hidden || !enabled || ctx?.state === 'running') return
    failed = false
    try {
      if (ctx?.state === 'closed') release()
      if (!ctx) create()
      // Call resume in the gesture itself, including on first creation and after an iPad interruption.
      const current = ctx
      if (ctx.state !== 'running')
        ctx.resume().then(
          () => {
            if (ctx === current) update()
          },
          () => {
            if (ctx !== current || ctx.state === 'running') return
            failed = true
            notify()
          },
        )
      update()
    } catch {
      release()
      failed = true
      notify()
    }
  }
  function listen() {
    if (Context && levels.music) instruments.preload()
    function activate(e) {
      if (e.type === 'pointerdown' && e.pointerType !== 'mouse') return
      if (e.target.closest?.('[data-do="playSound"],[data-op="testSound"],.gate-volume')) return
      start()
    }
    for (const event of ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown'])
      host.addEventListener(event, activate, { capture: true, passive: true })
    function restore() {
      if (ctx) start()
      update()
    }
    document.addEventListener('visibilitychange', restore)
    host.addEventListener('pageshow', restore)
    host.addEventListener('focus', restore)
  }
  // Snapshots arrive over the socket even when animation frames are paused.
  // A party invitation and a later match are separate confirmations.
  let alerted, resumeAttempt
  function arenaPrompt(ticket, now) {
    if (!ticket || ticket.waiting || ticket.ready || !(ticket.until > now)) {
      alerted = resumeAttempt = undefined
      return
    }
    const key = ticket.pair || ticket.id
    if (!key || key === alerted) return
    if (!enabled || !levels.effect) {
      alerted = key
      return
    }
    if (!ctx || ctx.state === 'closed') return
    if (ctx.state !== 'running') {
      // Retry playback on the next live snapshot, never from a stale timer.
      if (resumeAttempt !== key) {
        resumeAttempt = key
        ctx.resume().catch(() => {})
      }
      return
    }
    alerted = key
    const t = ctx.currentTime + 0.02
    for (const delay of [0, 0.22]) {
      note('arena', 880, t + delay, 0.48, 0.32, 'sine', 865, 0.006)
      note('arena', 2210, t + delay, 0.18, 0.095, 'sine', 2200, 0.003)
    }
  }
  function test(restart = false) {
    if (restart && ctx) release()
    enabled = true
    start()
    if (!ctx) return
    const out = levels.effect ? 'effect' : Object.keys(levels).find((k) => levels[k] > 0)
    if (out)
      [62, 69, 74].forEach((m, i) =>
        note(out, hz(m), ctx.currentTime + 0.06 + i * 0.18, 1.3, 0.26, 'triangle'),
      )
    notify()
  }
  function effect(fx, d = 0, motion, event, point = event) {
    if (ctx?.state !== 'running' || d > 18 || !enabled || document.hidden) return
    if (fx === 'thunder') {
      if (!levels.weather) return
      // A sharp crack and a lower rumble both survive small tablet speakers.
      noiseBand('weather', 1100, .56, .46)
      noiseBand('weather', 284, .85, 2.8)
      noiseBand('weather', 113, 1.05, 5)
      const now = ctx.currentTime
      note('weather', 146, now, 1.1, .14, 'triangle', 58)
      return note('weather', 81, now + .19, 3.8, .18, 'sine', 31, .12)
    }
    if (!levels.effect) return
    if (!space || !point) {
      if (fx !== 'impact') synth(fx,d,motion)
      return
    }
    space.emit(point, event, emitter => routed(emitter, () => {
      if (cues(fx,motion,event,emitter.play)) {
        if (['ice','hail','frostfield','blizzard'].includes(fx)) {
          const at = ctx.currentTime + Math.max(0, (event.flight || 0)/1000 - .18)
          for (const [i,n] of [86,91,98].entries())
            note('effect',hz(n),at+i*.067,.58,.064,'sine',hz(n)*1.004,.003)
        }
        return
      }
      if (fx === 'impact') {
        if (event.value > 0) note('effect',142,ctx.currentTime,.16,.13,'sine',52)
        return
      }
      synth(fx,0,motion)
    }))
  }
  function synth(fx, d, motion) {
    if (ctx?.state !== 'running' || d > 18) return
    const v = Math.max(0.08, 1 - d / 18),
      t = ctx.currentTime
    const chime = (notes) => notes.forEach((m, i) => note('effect', hz(m), t + 0.084 * i, 1, 0.137 * v))
    if (fx === 'companion') {
      const { animal, special } = motion
      const heavy = ['stag','starstag','boar'].includes(animal)
      const wing = animal === 'owl' || animal === 'wyrm'
      const breath = special && (animal === 'wyrm' || animal === 'mistfox')
      const level = v * (special ? 1 : 0.55)
      noiseSweep('effect', wing ? 740 : 1450, 170, 0.15 * level, wing ? 0.24 : 0.11)
      if (wing) noiseSweep('effect', 490, 180, 0.1 * level, 0.2, 1, 0.21)
      if (breath) noiseSweep('effect', animal === 'wyrm' ? 1250 : 3600, 270, 0.26 * level, 0.51, 0.8, 0, 0.12)
      for (const delay of special && animal === 'wolf' ? [0.11, 0.31] : [0.17]) {
        note('effect', heavy ? 115 : 188, t + delay, 0.13, 0.16 * level, 'triangle', 51)
        noiseSweep('effect', heavy ? 720 : 2400, 310, 0.16 * level, 0.115, 1, delay, 0.009)
      }
      if (special && animal === 'starstag') note('effect', 1080, t + 0.14, 0.48, 0.085 * level, 'sine', 1440)
      return
    }
    if (fx === 'taunt') {
      noiseBand('effect', 190, 0.37 * v, 0.2)
      for (const [at, root, duration] of [[0, 98, 0.36], [0.23, 147, 0.95]]) {
        note('effect', root * 0.92, t + at, duration, 0.22 * v, 'triangle', root, 0.05)
        note('effect', root * 2, t + at, duration, 0.12 * v, 'sine', root * 2.03, 0.04)
        note('effect', root * 3, t + at, duration * 0.75, 0.04 * v, 'triangle', root * 3.02)
      }
      return
    }
    if (motion?.slot >= 0) {
      const seconds = contact(motion) / 1000,
        hit = t + seconds
      const bow = fx === 'arrow',
        magic = fx === 'spark'
      const base = magic ? 440 : bow ? 310 : 134
      noiseBand('effect', bow ? 2080 : magic ? 1380 : 480, 0.28 * v, seconds)
      note(
        'effect',
        base,
        t,
        seconds,
        0.11 * v,
        'triangle',
        base * (1.55 + 0.41 * motion.slot),
        seconds * 0.6,
      )
      const voices = motion.weapon === 'archery' && motion.slot === 2 ? 5 : 1
      for (let j = 0; j < voices; j++)
        note(
          'effect',
          base * 2.7 + j * 81,
          hit - 0.16 + j * 0.034,
          0.29,
          (0.12 * v) / Math.sqrt(voices),
          'triangle',
          base * 0.44,
        )
      note('effect', magic ? 225 : bow ? 158 : 103, hit, 0.66, 0.29 * v, 'sine', 39)
      if (!bow) note('effect', magic ? 987 : 510, hit, 0.46, 0.085 * v, 'triangle', magic ? 1319 : 119)
      // Extra tactile audio signature for Blade Lunge (Wuchthieb) and Guard (Klingenwall).
      if (motion.weapon === 'blade' && motion.slot === 0) {
        noiseSweep('effect', 320, 1480, 0.34 * v, Math.min(0.45, seconds), 1.3, 0, 0.08)
        note('effect', 148, hit, 0.38, 0.26 * v, 'sawtooth', 46, 0.01)
        note('effect', 1120, hit, 0.28, 0.09 * v, 'triangle', 640, 0.008)
      } else if (motion.weapon === 'blade' && motion.slot === 1) {
        for (const [f, amp] of [
          [312, 0.14],
          [488, 0.1],
          [744, 0.065],
        ])
          note('effect', f, hit, 0.72, amp * v, 'triangle', f * 0.985, 0.008)
        noiseSweep('effect', 1600, 420, 0.24 * v, 0.22, 1.8, Math.max(0, seconds - 0.04), 0.015)
      }
      return
    }
    if (fx === 'windup-charge' || fx === 'windup-cleave' || fx === 'windup-slam' || fx === 'windup-cast') {
      const dur = Math.max(0.85, Math.min(2.1, ((motion?.delay || 1450) * 0.88) / 1000))
      if (fx === 'windup-charge') {
        noiseSweep('effect', 170, 760, 0.34 * v, dur, 1.4, 0, dur * 0.78)
        note('effect', 68, t, dur, 0.22 * v, 'sawtooth', 142, dur * 0.72)
        note('effect', 136, t + dur * 0.3, dur * 0.7, 0.11 * v, 'triangle', 260, dur * 0.45)
      } else if (fx === 'windup-cleave') {
        noiseSweep('effect', 420, 1720, 0.3 * v, dur, 1.6, 0, dur * 0.75)
        note('effect', 138, t, dur, 0.18 * v, 'triangle', 325, dur * 0.7)
        note('effect', 276, t + dur * 0.25, dur * 0.75, 0.095 * v, 'sawtooth', 590, dur * 0.45)
      } else if (fx === 'windup-slam') {
        noiseSweep('effect', 130, 410, 0.42 * v, dur, 1.1, 0, dur * 0.8)
        note('effect', 52, t, dur, 0.32 * v, 'sine', 112, dur * 0.75)
        note('effect', 104, t, dur, 0.16 * v, 'triangle', 208, dur * 0.75)
      } else {
        noiseSweep('effect', 880, 2900, 0.22 * v, dur, 2.2, 0, dur * 0.8)
        note('effect', 240, t, dur, 0.14 * v, 'sine', 540, dur * 0.7)
        note('effect', 360, t + dur * 0.2, dur * 0.8, 0.11 * v, 'triangle', 810, dur * 0.5)
      }
      return
    }
    if (fx === 'impact-charge' || fx === 'impact-cleave' || fx === 'impact-slam' || fx === 'impact-cast') {
      if (fx === 'impact-charge') {
        noiseSweep('effect', 1480, 210, 0.58 * v, 0.38, 1.0, 0, 0.02)
        note('effect', 155, t, 0.42, 0.42 * v, 'sine', 34, 0.01)
        note('effect', 240, t, 0.26, 0.18 * v, 'triangle', 62, 0.01)
      } else if (fx === 'impact-cleave') {
        noiseSweep('effect', 2250, 310, 0.54 * v, 0.44, 1.2, 0, 0.02)
        note('effect', 195, t, 0.46, 0.34 * v, 'sawtooth', 44, 0.012)
        note('effect', 780, t, 0.24, 0.11 * v, 'triangle', 220, 0.008)
      } else if (fx === 'impact-slam') {
        noiseSweep('effect', 460, 88, 0.72 * v, 0.88, 0.9, 0, 0.02)
        note('effect', 112, t, 0.86, 0.52 * v, 'sine', 26, 0.012)
        note('effect', 82, t + 0.08, 0.68, 0.26 * v, 'triangle', 31, 0.02)
      } else {
        noiseSweep('effect', 2600, 320, 0.48 * v, 0.62, 1.4, 0, 0.02)
        note('effect', 320, t, 0.56, 0.28 * v, 'triangle', 54, 0.012)
        note('effect', 960, t + 0.04, 0.44, 0.12 * v, 'sine', 420, 0.015)
      }
      return
    }
    if (fx === 'dodge') {
      noiseSweep('effect', 900, 2100, 0.24 * v, 0.24, 1.6, 0, 0.03)
      note('effect', hz(74), t + 0.03, 0.42, 0.16 * v, 'triangle', hz(74), 0.01)
      note('effect', hz(81), t + 0.1, 0.58, 0.18 * v, 'sine', hz(81), 0.012)
      note('effect', hz(86), t + 0.16, 0.66, 0.12 * v, 'sine', hz(86), 0.015)
      return
    }
    if (fx === 'interrupt') {
      noiseSweep('effect', 2800, 420, 0.5 * v, 0.34, 1.5, 0, 0.012)
      note('effect', 640, t, 0.36, 0.24 * v, 'sawtooth', 92, 0.008)
      note('effect', 1180, t, 0.22, 0.16 * v, 'triangle', 880, 0.008)
      note('effect', hz(76), t + 0.08, 0.48, 0.16 * v, 'triangle', hz(76), 0.01)
      note('effect', hz(83), t + 0.15, 0.62, 0.18 * v, 'sine', hz(83), 0.012)
      return
    }
    if (fx === 'crit') {
      noiseSweep('effect', 2400, 920, 0.3 * v, 0.16, 1.8, 0, 0.006)
      note('effect', 180, t, 0.22, 0.26 * v, 'triangle', 64, 0.006)
      note('effect', hz(81), t + 0.015, 0.26, 0.15 * v, 'sine', hz(88), 0.008)
      note('effect', hz(88), t + 0.075, 0.32, 0.14 * v, 'sine', hz(93), 0.01)
      return
    }
    if (fx === 'counter') {
      noiseSweep('effect', 1500, 620, 0.34 * v, 0.22, 1.4, 0, 0.01)
      note('effect', 210, t, 0.28, 0.26 * v, 'triangle', 68, 0.008)
      note('effect', hz(79), t + 0.02, 0.38, 0.14 * v, 'sine', hz(86), 0.01)
      return
    }
    if (fx === 'shield-block') {
      noiseSweep('effect', 1900, 540, 0.28 * v, 0.16, 2.1, 0, 0.008)
      note('effect', 420, t, 0.26, 0.16 * v, 'triangle', 385, 0.006)
      note('effect', 1040, t, 0.19, 0.1 * v, 'sine', 960, 0.006)
      return
    }
    if (fx === 'burn') {
      noiseSweep('effect', 820, 1950, 0.18 * v, 0.26, 1.5, 0, 0.03)
      note('effect', 240, t, 0.22, 0.09 * v, 'triangle', 120, 0.015)
      return
    }
    if (fx === 'bleed') {
      noiseSweep('effect', 620, 190, 0.22 * v, 0.18, 1.2, 0, 0.015)
      note('effect', 118, t, 0.2, 0.14 * v, 'sine', 52, 0.01)
      return
    }
    if (fx === 'winded') {
      noiseSweep('effect', 540, 2200, 0.28 * v, 0.3, 1.9, 0, 0.04)
      note('effect', 320, t, 0.26, 0.12 * v, 'sine', 680, 0.02)
      return
    }
    if (fx === 'quest-ready') {
      const notes = [62, 66, 69, 74]
      notes.forEach((m, i) => {
        const at = t + i * 0.085
        note('effect', hz(m), at, i === 3 ? 0.95 : 0.42, 0.16 * v, 'triangle', hz(m), 0.01)
        note('effect', hz(m + 12), at + 0.01, i === 3 ? 0.85 : 0.32, 0.06 * v, 'sine', hz(m + 12), 0.012)
      })
      return
    }
    if (fx === 'leap') {
      noiseBand('effect', 680, 0.22 * v, 0.32)
      note('effect', 80, t, 0.2, 0.11 * v, 'triangle', 198)
      return note('effect', 125, t + 0.69, 0.21, 0.23 * v, 'sine', 39)
    }
    if (fx === 'trap') return chime([56, 63, 68])
    if (['firewall', 'meteors', 'vortex', 'hail', 'frostfield'].includes(fx))
      return chime(['firewall', 'meteors'].includes(fx) ? [45, 52, 57] : [67, 74, 81])
    if (fx === 'pulse-trap' || fx === 'pulse-meteors') {
      const gain = v * (fx === 'pulse-trap' ? 1 : 0.58)
      noiseBand('effect', 240, 0.83 * gain, 1.08)
      note('effect', 183, t, 0.86, 0.54 * gain, 'sine', 29)
      note('effect', 92, t + 0.17, 0.64, 0.26 * gain, 'triangle', 38)
      if (fx === 'pulse-meteors') note('effect', 731, t + 0.31, 0.52, 0.056 * v, 'triangle', 77)
      return
    }
    if (fx === 'pulse-vortex') {
      noiseBand('effect', 475, 0.36 * v, 1.32, 1.86)
      return note('effect', 245, t, 0.94, 0.054 * v, 'sine', 510, 0.42)
    }
    if (fx === 'pulse-firewall') {
      noiseBand('effect', 416, 0.3 * v, 1.3)
      for (let i = 0; i < 6; i++)
        note(
          'effect',
          1100 + Math.random() * 800,
          t + Math.random() * 0.95,
          0.055,
          v * 0.062,
          'triangle',
          122,
        )
      return
    }
    if (fx === 'pulse-frostfield' || fx === 'pulse-hail') {
      const hail = fx === 'pulse-hail'
      noiseBand('effect', hail ? 2650 : 1280, 0.14 * v, 1.15)
      for (let i = 0; i < (hail ? 8 : 3); i++)
        note(
          'effect',
          hz(76 + [0, 7, 12, 16][Math.floor(Math.random() * 4)]),
          t + Math.random() * 0.78,
          hail ? 0.19 : 0.68,
          0.052 * v,
          'sine',
        )
      return
    }
    if (fx === 'dice') {
      noiseBand('effect', 640, 0.19 * v, 0.2)
      for (const [i, f] of [310, 504, 396, 610, 455, 377, 430].entries())
        note('effect', f, t + i * (0.03 + 0.007 * i), 0.044, 0.17 * v, 'triangle', f * 0.52, 0.001)
      return
    }
    if (fx === 'nibble') {
      noiseBand('effect', 1250, 0.3 * v, 0.21)
      return chime([76, 83])
    }
    if (fx === 'rune-forged') {
      noiseBand('effect', 2700, 0.08 * v, 0.15)
      return note('effect', 1180, t + 0.78, 0.55, 0.044 * v, 'sine', 1190)
    }
    if (fx === 'gather') return noiseBand('effect', 3200, 0.24 * v, 0.43)
    if (fx === 'spark') return chime([74, 81])
    if (fx === 'swing' || fx === 'ore') {
      noiseBand('effect', 1360, 0.19 * v, 0.25)
      chime([80, 97])
    } else if (fx === 'wood' || fx === 'bite') {
      noiseBand('effect', 580, 0.55 * v, 0.22)
      note('effect', 175, t, 0.23, 0.27 * v, 'triangle', 58)
    } else if (fx === 'fish' || fx === 'arrow') {
      noiseBand('effect', 2350, 0.28 * v, 0.38)
    } else if (['chain', 'bolt'].includes(fx)) {
      noiseBand('effect', 1950, 0.45 * v, 0.4)
      note('effect', 632, t, 0.22, 0.11 * v, 'sawtooth', 67)
      note('effect', 105, t + 0.19, 0.68, 0.22 * v, 'sine', 39)
    } else if (['splash', 'jump'].includes(fx)) return
    else if (fx === 'drain') chime([72, 67, 62, 55])
    else if (['fire', 'burst', 'meteor'].includes(fx)) {
      if (fx !== 'fire') note('effect', 132, t + 0.38, 0.77, 0.24 * v, 'triangle', 32)
      noiseBand('effect', 610, 0.51 * v, 0.91)
      note('effect', 370, t, 0.54, 0.27 * v, 'triangle', 44)
    } else if (fx === 'ice' || fx === 'blizzard') {
      chime([86, 91, 98])
      noiseBand('effect', 5600, 0.14 * v, 0.47)
    } else if (['peace', 'music', 'discord'].includes(fx)) {
      const phrase =
        fx === 'discord'
          ? [62, 63, 69, 70, 65, 63]
          : fx === 'peace'
            ? [74, 72, 69, 65, 64, 62]
            : [62, 69, 74, 77, 76, 74]
      if (motion?.instrument === 'lute')
        phrase.forEach((m, i) => {
          const at = t + i * 0.18
          note('effect', hz(m), at, 0.75, 0.17 * v, 'triangle')
          note('effect', hz(i % 2 ? 57 : 50), at, 0.6, 0.095 * v)
        })
      else if (motion?.instrument === 'flute')
        phrase.forEach((m, i) =>
          note('effect', hz(m + 12), t + i * 0.22, 0.38, 0.16 * v, 'sine', hz(m + 12), 0.055),
        )
      else chime(phrase)
    } else
      chime(
        {
          ward: [55, 62, 69, 74],
          invisible: [86, 81, 69, 62, 50],
          disguise: [54, 61, 73, 78, 85],
          heal: [69, 76, 81],
          lifeflow: [62, 69, 74, 76, 81],
          recall: [81, 76, 72, 69, 62],
          light: [74, 79, 86],
          portal: [62, 69, 74, 81, 86],
          spring: [69, 72, 76, 79],
          chorus: [64, 69, 72, 76, 81],
          aegis: [50, 57, 62, 69, 74],
        }[fx] || [71, 78],
      )
  }
  function signal(phase, message) {
    if (ctx?.state !== 'running') return
    if (phase === 'victory' && message?.kind === 'boss' &&
        bossLevel && message.title === 'Weltboss · ' + bossTheme.title && bossPlayer?.win(bossTheme)) {
      bossLevel = 0
      return
    }
    const notes =
      phase === 'victory'
        ? [50, 57, 62, 66]
        : phase === 'start' || phase === 'join'
          ? [50, 57, 62]
          : [57, 50]
    notes.forEach((n, i) => {
      const t = ctx.currentTime + i * 0.21,
        f = hz(n),
        len = i === notes.length - 1 ? 1.45 : 0.61
      note('effect', f * 0.985, t, len, 0.22, 'triangle', f, 0.065)
      note('effect', 2 * f, t, len, 0.066, 'sine', 2.006 * f, 0.09)
      note('effect', 3 * f, t, len, 0.025, 'sine', 3 * f, 0.08)
    })
  }
  const calls = new Map()
  function voice(type, action, d, source = type, point) {
    if (ctx?.state !== 'running' || d >= 18 || !active || !enabled || !levels.effect || document.hidden)
      return
    const t = ctx.currentTime
    // An alert, a hit and the first attack often arrive in the same frame.
    // Thin out a chorus of the same kind without silencing nearby attackers.
    const key = source + '/' + action
    let simultaneous = 0
    for (const [id, at] of calls) {
      if (t - at >= 0.18) calls.delete(id)
      else if (id === key) return
      else if (id.endsWith('/' + action)) simultaneous++
    }
    if (simultaneous >= (action === 'idle' ? 1 : action === 'hurt' ? 3 : 6)) return
    calls.set(key, t)
    if (space && point) {
      const key = ['dragon','drake','wyrm'].includes(type) && dragonCalls[action]
      space.emit(point, { id:source, ambient:action==='idle' }, emitter => {
        if (action === 'death') routed(emitter, () => fallSound(type,point.elite,t,1/Math.sqrt(1+simultaneous)))
        if (key && emitter.play(key,0,.92/Math.sqrt(1+simultaneous))) return
        routed(emitter, () => animal(type,action,0,simultaneous,t))
      })
    } else {
      if (action === 'death') fallSound(type,point?.elite,t,(1-d/18)**1.25/Math.sqrt(1+simultaneous))
      animal(type,action,d,simultaneous,t)
    }
  }
  function fallSound(type,elite,t,v) {
    const {impact,heavy,spirit,low} = fallProfile(type,elite)
    if (spirit) return noiseSweep('effect',1650,180,.15*v,1.05,1.7,.12,.19)
    const wet = species[type]?.aquatic
    noiseSweep('effect', wet ? 3200 : 930, wet ? 410 : 110, (heavy ? .38 : .23)*v, heavy ? .68 : .39, .78, impact, .018)
    note('effect', low ? 174 : heavy ? 87 : 125, t+impact, heavy ? .45 : .24, (heavy ? .24 : .15)*v, 'sine', heavy ? 32 : 52, .009)
    if (elite) noiseSweep('effect',180,49,.19*v,.91,1.1,impact+.08,.024)
  }
  function animal(type,action,d,simultaneous,t) {
    const [pitch, band, beats, quality] =
      species[type]?.voice ||
      {
        orc: [132, 450, 2, 'sawtooth'],
        orcChief: [83, 245, 3, 'square'],
        fox: [670, 1800, 2, 'sine'],
        wolf: [225, 395, 1, 'triangle'],
        wyrm: [73, 190, 2, 'sawtooth'],
        spider: [820, 4900, 4, 'triangle'],
        skeleton: [263, 1070, 3, 'square'],
        bat: [1620, 5800, 3, 'sine'],
        wraith: [473, 890, 1, 'sine'],
        golem: [57, 114, 3, 'triangle'],
        warden: [109, 245, 2, 'sawtooth'],
      }[type]
    const end = action === 'death',
      special = action === 'special',
      hurt = action === 'hurt',
      attack = action === 'attack' || special
    const intensity = attack ? 1.4 : hurt ? 0.93 : action === 'idle' ? 0.46 : 0.85
    const v = (intensity * (1 - d / 18) ** (attack ? 0.82 : 1.25)) / Math.sqrt(1 + simultaneous)
    const length =
      (end ? 1.12 : special ? 1.04 : hurt ? 0.32 : attack ? 0.62 : 0.74) * (type === 'wraith' ? 1.42 : 1)
    const f = pitch * (0.93 + Math.random() * 0.14) * (hurt ? 1.58 : special ? 0.88 : attack ? 1.24 : 1)
    noiseBand('effect', band, v * (type === 'spider' ? 0.46 : 0.26), length, 0.96)
    // Keep a midrange overtone for deep growls on small speakers.
    if ((attack || hurt) && pitch < 220) note('effect', f * 3, t, length, 0.105 * v, 'triangle', f * 1.8)
    const count = hurt ? 1 : special ? beats + 1 : beats
    for (let i = 0; i < count; i++) {
      const p = f * (1 - i * 0.069),
        time = t + (i * 0.59 * length) / count
      const decay = length / (count * 0.68)
      const stop = p * (end ? 0.26 : hurt ? 0.44 : special ? 1.68 : attack ? 0.56 : 1.47)
      note('effect', p, time, decay, (quality === 'sine' ? 0.23 : 0.12) * v, quality, stop, 0.024)
      note('effect', p * 1.019, time + 0.019, decay, 0.075 * v, 'sine', stop * 1.035, 0.035)
      if (type === 'golem' || type === 'warden') note('effect', p / 2, time, decay, 0.3 * v, 'sine', 37)
    }
  }
  function footstep(p,sky,mount,state,t) {
    if (mount === 'skywing') {
      noiseBand('steps', 265, .17, .18)
      note('steps', 90, t, .135, .16, 'sine', 41)
    } else if (state?.me?.climbing) {
      noiseBand('steps', 850, 0.16, 0.28)
      note('steps', 152, t, 0.19, 0.12, 'triangle', 72)
    } else if (swimming(p, state?.ice)) {
      noiseBand('steps', 710, 0.16, 0.33)
      noiseBand('steps', 2450, 0.085, 0.23)
      note('steps', 155, t, 0.16, 0.06, 'sine', 340)
    } else if (mount) {
      for (const d of [0, 0.084]) {
        note('steps', d ? 175 : 132, t + d, 0.085, 0.18, 'triangle', 58)
        note('steps', d ? 532 : 430, t + d, 0.044, 0.048, 'sine', 177)
      }
    } else {
      const hard = sky === 'cave' || road(p.x, p.z) < 0 || !!pavingAt(p.x, p.z)
      noiseBand('steps', hard ? 1190 : 2900, 0.113, hard ? 0.128 : 0.23)
      note('steps', hard ? 145 : 92, t, 0.117, 0.123, 'sine', 60)
    }
  }
  const birds = forestVoices(), animals = wildlifeVoices(host)
  function follow(p, sky, mount, state, horizontal, flock, pond) {
    innShow = p?.room?.kind === 'inn' ? state?.innShow : undefined
    area = sceneFor(p, state)
    away = !p || !!(p.room || p.trip || p.instance || state?.me?.death || state?.me?.jail || state?.me?.hp <= 0)
    bossLevel = away ? 0 : bossStage(p, state)
    bossTheme = bossLevel ? scoreFor(state.boss.title) : undefined
    if (ctx?.state !== 'running') return
    if (spatial && p && enabled && levels.effect && !document.hidden) {
      space ??= acoustics(ctx, host, bus.effect, gain, { input: bus.stepFilter, level: bus.steps })
      space.follow(p, state, horizontal, stepLevel > 0)
    } else space?.clear()
    const wave = state?.boss?.quake
    if (!away && wave && wave.until > state.now && warned !== wave.until && enabled && !document.hidden) {
      warned = wave.until
      for (const [i, pitch] of [880, 660, 880].entries())
        note('effect', pitch, ctx.currentTime + i * .12, .17, .19, 'triangle', pitch * .96, .005)
    }
    if (p?.room?.venue !== venueId) {
      venueId = p?.room?.venue
      station = venueId ? venues.find((v) => v.id === venueId && v.kind === 'inn')?.station : undefined
    }
    if (p?.room?.kind === 'inn' && !venueId) station = 0
    const t = ctx.currentTime
    if (area.startsWith('tavern')) taproom(p,t)
    const canStep = p && enabled && levels.effect && stepLevel && !document.hidden
    if (canStep && state?.me?.flight?.height) {
      steps = 0
      if (t >= wingAt) {
        wingAt = t + 2 * Math.PI / 5.7
        noiseSweep('steps', 465, 92, .115, .49, .85, 0, .14)
        noiseSweep('steps', 710, 187, .046, .28, 1, .34, .1)
      }
    } else if (canStep && listener && active) {
      const distance = Math.hypot(p.x - listener.x, p.z - listener.z)
      if (distance < 3 && !leap(state?.me || {}, state?.now)) steps += distance
      if (steps > (mount ? 2.45 : 1.46)) {
        steps = 0
        if (space) {
          space.emit(p, { ambient: true, footstep: true }, emitter => {
            if (!mount && !state?.me?.climbing && emitter.play(floorSound(p,state?.ice),0,.19)) return
            routed(emitter, () => footstep(p,sky,mount,state,t))
          })
        } else footstep(p,sky,mount,state,t)
      }
    }
    if (!p) calls.clear()
    if (!canStep) steps = 0
    active = !!p
    weather = sky
    listener = p ? { x: p.x, z: p.z } : null
    const gust = weather === 'cave' || p?.room ? 0 : state?.climate?.wind ? (.33+.3*state.climate.wind)*state.climate.intensity : weather === 'storm' ? 0.83 : weather === 'wind' ? 0.58 : 0.19
    wind.setTargetAtTime(
      (active ? gust : 0.06) * (0.78 + 0.18 * Math.sin(t * 0.72) + 0.16 * Math.sin(t * 1.14)),
      t,
      0.34,
    )
    rain.setTargetAtTime(!active || !p || p.room || (state?.climate ? state.climate.snow : winter(p.x,p.z)) ? 0 : sky === 'rain' ? 0.086 : sky === 'storm' ? 0.16 : 0, t, 0.47)
    const audible = enabled && !away && !document.hidden && sky !== 'cave' && sky !== 'storm'
    animals.follow(ctx, bus.nature, p, audible && levels.nature ? state?.entities : null, spatial ? horizontal : null)
    birds(ctx, bus.nature, p, audible && levels.nature ? flock : undefined, spatial ? horizontal : null)
    // A short, pulsed throat call, then a soft splash at the first ring.
    // Trigger only on crossings, never replay a jump on returning to the tab.
    if (audible && pond?.gain && lastPondPhase != null && pond.phase-lastPondPhase<.24) {
      const gain=pond.gain*.078
      if(levels.nature && lastPondPhase<1 && pond.phase>=1){
        for(let i=0;i<2;i++){
          const delay=i*.38
          noiseSweep('nature',540,181,gain,.29,5,delay,.056)
          for(let j=0;j<5;j++)note('nature',189-j*11,t+delay+j*.049,.072,gain*.44,'triangle',125,.008)
        }
      }
      if(levels.water && lastPondPhase<3.57 && pond.phase>=3.57){
        noiseSweep('water',2020,360,gain*1.6,.33,1.3)
        note('water',330,t+.036,.123,gain*.53,'sine',790)
      }
    }
    lastPondPhase=audible ? pond?.phase : undefined
    const surf=!away && sky!=='cave' ? Math.max(0,1-Math.abs(coast(p.x,p.z))/17) : 0
    const brook = !away && sky !== 'cave' ? brookAt(p.x,p.z) : 0
    // Irregular short resonances above a continuous rush, routed like other water.
    if (levels.water && brook > .003 && t >= nextBubble && enabled && !document.hidden) {
      nextBubble = t + .055 + Math.random()*.17
      const pitch = 470 + Math.random()*1120
      noiseSweep('water',pitch,pitch*1.7,brook*.38,.10,6)
      note('water',pitch,t,.067,brook*.105,'sine',pitch*1.5,.008)
    }
    water.setTargetAtTime(
      p?.x !== undefined && !p.room ? Math.max(brook,Math.max(0, 1 - Math.max(0, bank(p.x, p.z)) / 9) * 0.19) + surf*(.078+.063*Math.sin(t*2.25)) : 0,
      t,
      0.19,
    )
  }
  return {
    start,
    get spatial() { return spatial },
    setSpatial,
    effectStats: () => space?.stats(),
    innBeat() {
      if (!enabled || !levels.music) return
      const beat = concert?.beat()
      if (!beat) return band?.innBeat()
      return { ...beat, track: concert.title() }
    },
    async playSpeech(buffer, rate, signal, scheduled) {
      start()
      const output = ctx
      if (!enabled || !output || document.hidden) throw new Error('Audio unavailable')
      const data = await output.decodeAudioData(buffer)
      if (signal.aborted || output !== ctx || !enabled) return
      if (output.state !== 'running') throw new Error('Audio suspended')
      const source = output.createBufferSource()
      source.buffer = data
      source.playbackRate.value = Math.max(0.7, Math.min(1.4, rate || 1))
      source.connect(output.destination)
      // Schedule on the audio thread, independent of frame rate and the
      // main thread's onended callback. An aborted scene leaves no delay.
      const when = Math.max(output.currentTime, speaking && !speaking.signal.aborted ? speaking.end : 0)
      const clip = { signal, end: when + data.duration / source.playbackRate.value }
      const cancel = () => source.stop()
      try {
        await new Promise((resolve) => {
          source.onended = resolve
          signal.addEventListener('abort', cancel, { once: true })
          source.start(when)
          speaking = clip
          mixLevels()
          scheduled?.()
        })
      } finally {
        signal.removeEventListener('abort', cancel)
        source.disconnect()
        if (speaking === clip) {
          speaking = null
          mixLevels()
        }
      }
    },
    nextSong() {
      if (!enabled || !levels.music || bossPlayer?.active) return
      score()
      if (!concert?.next()) band?.skip()
    },
    setMicDuck(mode) {
      const next = mode === 'talking' ? 'talking' : mode === 'idle' ? 'idle' : 'off'
      if (next === micDuck) return
      micDuck = next
      mixLevels()
    },
    follow,
    arenaPrompt,
    signal,
    effect,
    voice,
    levels,
    get stepLevel() { return stepLevel },
    enableSteps(on) { volume('steps', on ? lastSteps : 0) },
    listen,
    status,
    test,
    volume,
    reset,
    subscribe(fn) {
      subscribers.add(fn)
    },
    // Opt in only for the game. A muted town preview has its own controls.
    rememberMute() {
      const key = 'ew-game-muted'
      try {
        if (host.localStorage.getItem(key) === '1') this.mute(true)
      } catch {}
      let previous = enabled
      subscribers.add(() => {
        if (previous === enabled) return
        previous = enabled
        try { host.localStorage.setItem(key, enabled ? '0' : '1') } catch {}
      })
    },
    get enabled() {
      return enabled
    },
    get running() {
      return enabled && ctx?.state === 'running' && !document.hidden
    },
    mute(v) {
      enabled = !v
      if (enabled) start()
      update()
    },
  }
}
export function skyEffects(audio) {
  const c = document.querySelector('#sky'),
    g = c.getContext('2d')
  let last = -1,
    previous = ''
  return function draw(state, strike) {
    const w = innerWidth,
      h = innerHeight
    if (c.width !== w || c.height !== h) {
      previous = ''
      c.width = w
      c.height = h
    }
    const sky = state?.weather
    const frost = state?.climate ? state.climate.snow : state?.me && (sky === 'rain' || sky === 'storm') && winter(state.me.x,state.me.z)
    const wind = sky === 'wind' && !state?.climate
    const storm = sky === 'storm' && !frost
    const time = (state?.now || 0) / 1000
    if (storm && strike && strike.age >= strike.delay && last !== strike.turn) {
      audio.effect('thunder')
      last = strike.turn
    }
    const tint = frost ? '#adcde409' : storm ? '#0c173840' : sky==='rain' ? '#12214223' : ''
    // The bolt illuminates the 3D scene, so the overlay only changes with the sky.
    if (!wind && previous === tint) return
    previous = wind ? null : tint
    g.clearRect(0,0,w,h)
    if(tint || wind) {
      g.fillStyle = wind ? '#899fca0b' : tint
      g.fillRect(0,0,w,h)
    }
    if(!wind) return
    g.strokeStyle = '#fff5b74d'
    g.beginPath()
    for (let i=0;i<75;i++){
      const x = ((i*371.53 + time*415) % (w+50))-30
      const y = (i*872.41 + time*68) % h
      g.moveTo(x,y)
      g.lineTo(x+25,y+3)
    }
    g.stroke()
  }
}
