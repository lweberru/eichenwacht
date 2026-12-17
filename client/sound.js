import { contact } from './combat.js'
import { region, battleScore, themes } from './battle.js'
import { species } from './depths.js'
import { safe } from './world.js'
import { road, bank, swimming } from './land.js'
// "Am Mondbrunnen" • original 6/8 theme, alternating harp and recorder over bowed fifths.
const harmony = [
  [50, 57, 62, 65],
  [48, 55, 60, 64],
  [46, 53, 58, 62],
  [45, 52, 57, 61],
  [50, 57, 62, 65],
  [53, 60, 65, 69],
  [48, 55, 60, 64],
  [43, 50, 58, 62],
  [46, 53, 58, 65],
  [48, 55, 60, 64],
  [50, 57, 62, 65],
  [45, 52, 57, 61],
  [43, 50, 58, 62],
  [46, 53, 58, 62],
  [45, 52, 57, 61],
  [50, 57, 62, 65],
]
const air = [
  [69, 0, 72, 74, 0, 76],
  [79, 0, 76, 72, 0, 0],
  [77, 0, 76, 74, 0, 72],
  [73, 0, 0, 69, 0, 0],
  [65, 0, 69, 74, 0, 77],
  [81, 0, 0, 79, 77, 0],
  [76, 0, 72, 67, 0, 64],
  [67, 0, 0, 0, 0, 0],
  [70, 0, 74, 77, 0, 81],
  [79, 0, 76, 72, 0, 67],
  [69, 0, 72, 74, 77, 0],
  [76, 0, 0, 73, 0, 69],
  [70, 0, 69, 67, 0, 62],
  [65, 0, 67, 70, 0, 74],
  [73, 0, 76, 69, 0, 73],
  [74, 0, 0, 0, 0, 0],
]
const hz = (m) => 440 * 2 ** ((m - 69) / 12)
export function soundscape(host = window) {
  const { document } = host
  let ctx,
    noise,
    speaking,
    bus = {},
    next = 0,
    tick = 0,
    active = false,
    weather = 'sun',
    wind,
    rain,
    water,
    listener,
    steps = 0,
    enabled = true
  const defaults = { music: 0.43, world: 0.48, effect: 0.62 }
  const levels = { ...defaults }
  for (const k in levels) {
    try {
      const v = host.localStorage.getItem('ew-level-' + k)
      if (v?.trim() && Number.isFinite(+v)) levels[k] = Math.max(0, Math.min(1, +v))
    } catch {}
  }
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
    return levels.music ? 'Spielton aktiv' : 'Spielton aktiv · Musik aus'
  }
  function notify() {
    for (const fn of subscribers) fn()
  }
  function volume(k, v) {
    if (!Object.hasOwn(defaults, k) || !Number.isFinite(v)) return
    levels[k] = Math.max(0, Math.min(1, v))
    try {
      host.localStorage.setItem('ew-level-' + k, levels[k])
    } catch {}
    update()
  }
  function reset() {
    for (const k in defaults) volume(k, defaults[k])
  }
  function gain(dest, value) {
    const g = ctx.createGain()
    g.gain.value = value
    g.connect(dest)
    return g
  }
  function note(out, frequency, t, len, volume, kind = 'sine', end = frequency, attack = 0.012) {
    const osc = ctx.createOscillator(),
      amp = gain(out === 'music' ? bus.score : bus[out], 0)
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
      amp = gain(bus[out], len ? vol : 0)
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
  let track = null,
    bankId = -1
  const variations = [0, 0, 0]
  function switchTrack(id) {
    const t = ctx.currentTime
    const old = bus.score
    if (old) {
      old.gain.cancelScheduledValues(t)
      old.gain.setTargetAtTime(0, t, 0.08)
      host.setTimeout(() => old.disconnect(), 1200)
    }
    bus.score = gain(bus.music, 0)
    bus.score.gain.setTargetAtTime(1, t, 0.09)
    bankId = id
    track = id < 0 ? null : themes[2 * id + (variations[id]++ % 2)]
    tick = 0
    next = t + 0.02
  }
  function score() {
    if (!ctx || ctx.state !== 'running') return
    if (next < ctx.currentTime) next = ctx.currentTime + 0.04
    while (next < ctx.currentTime + 0.55) {
      if (track) {
        if (tick === track.bass.length * 16) {
          track = themes[2 * bankId + (variations[bankId]++ % 2)]
          tick = 0
        }
        next += battleScore(track, tick++, next, note, hz)
        continue
      }
      const bar = Math.floor(tick / 6) % 16,
        i = tick % 6,
        c = harmony[bar],
        gentle = !listener || safe(listener),
        tempo = weather === 'cave' ? 0.385 : gentle ? 0.335 : 0.275
      const n = c[[0, 1, 2, 3, 2, 1][i]] - (weather === 'cave' ? 12 : 0)
      note('music', hz(n), next, 1.34, 0.11, 'triangle')
      note('music', hz(n + 12), next, 0.82, 0.039)
      note('music', hz(n + 19), next, 0.39, 0.021)
      if (!i) {
        for (const d of [0, 7])
          note(
            'music',
            hz(c[0] - 12 + d),
            next,
            tempo * 10,
            0.112,
            'sine',
            hz(c[0] - 12 + d) * 1.002,
            0.39,
          )
      }
      let lead = air[bar][i]
      if (lead && !(tick % 192 > 144 && bar < 12)) {
        if (!gentle || tick % 192 >= 96) lead -= 12
        note('music', hz(lead) * 0.995, next, 1.85, 0.109, 'sine', hz(lead) * 1.008, 0.119)
        note('music', hz(lead + 12), next, 1.52, 0.021, 'sine', hz(lead + 12) * 0.998, 0.128)
      }
      if (!gentle && i % 3 === 0) note('music', 102, next, 0.5, 0.173, 'sine', 43)
      tick++
      next += tempo
    }
  }
  function mixLevels() {
    if (!ctx || ctx.state === 'closed') return
    for (const k in levels) {
      // Keep warning sounds audible and leave saved sliders untouched.
      const factor = speaking && k !== 'effect' ? 0.38 : 1
      const value = enabled && !document.hidden ? levels[k] * factor : 0
      bus[k].gain.setTargetAtTime(value, ctx.currentTime, speaking ? 0.04 : 0.1)
    }
  }
  function update() {
    if (ctx && ctx.state !== 'closed') {
      mixLevels()
      if (ctx.state === 'running') failed = false
      score()
    }
    notify()
  }
  function release() {
    host.clearInterval(timer)
    if (ctx) {
      ctx.onstatechange = null
      if (ctx.state !== 'closed') ctx.close().catch(() => {})
      ctx = null
    }
    speaking = null
    bus = {}
    lastVoice = -1
  }
  function create() {
    // Use media playback where available, including on iPad. Older WebKit has no audioSession.
    try {
      if (host.navigator.audioSession) host.navigator.audioSession.type = 'playback'
    } catch {}
    ctx = new Context()
    const mix = ctx.createDynamicsCompressor()
    mix.connect(ctx.destination)
    for (const k in levels) bus[k] = gain(mix, 0)
    const echo = ctx.createDelay()
    echo.delayTime.value = 0.34
    bus.music.connect(echo)
    echo.connect(gain(mix, 0.19))
    echo.connect(gain(echo, 0.2))
    noise = ctx.createBuffer(1, ctx.sampleRate * 6, ctx.sampleRate)
    const a = noise.getChannelData(0)
    for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1
    wind = noiseBand('world', 390, 0, 0, 1.4)
    rain = noiseBand('world', 4200, 0)
    water = noiseBand('world', 1350, 0)
    switchTrack(bankId)
    ctx.onstatechange = update
    timer = host.setInterval(score, 120)
  }
  function start() {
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
    function activate(e) {
      if (e.type === 'pointerdown' && e.pointerType !== 'mouse') return
      if (e.target.closest?.('[data-do="playSound"],[data-op="testSound"]')) return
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
  function test(restart = false) {
    if (restart && ctx) release()
    enabled = true
    start()
    if (!ctx) return
    const out = ['effect', 'music', 'world'].find((k) => levels[k] > 0)
    if (out)
      [62, 69, 74].forEach((m, i) =>
        note(out, hz(m), ctx.currentTime + 0.06 + i * 0.18, 1.3, 0.26, 'triangle'),
      )
    notify()
  }
  function effect(fx, d = 0, motion) {
    if (ctx?.state !== 'running' || d > 18) return
    const v = Math.max(0.08, 1 - d / 18),
      t = ctx.currentTime
    const chime = (notes) => notes.forEach((m, i) => note('effect', hz(m), t + 0.084 * i, 1, 0.137 * v))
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
      return
    }
    if (fx === 'nibble') {
      noiseBand('effect', 1250, 0.3 * v, 0.21)
      return chime([76, 83])
    }
    if (fx === 'gather') return noiseBand('effect', 3200, 0.24 * v, 0.43)
    if (fx === 'spark') return chime([74, 81])
    if (fx === 'thunder') {
      noiseBand('world', 90, 0.91, 4)
      note('world', 66, t, 3, 0.17, 'sine', 31)
    } else if (fx === 'swing' || fx === 'ore') {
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
    } else if (['peace', 'music', 'discord'].includes(fx))
      chime(fx === 'discord' ? [62, 63, 69, 70] : [62, 69, 74, 77, 76, 74])
    else
      chime(
        {
          ward: [55, 62, 69, 74],
          invisible: [86, 81, 69, 62, 50],
          disguise: [54, 61, 73, 78, 85],
          heal: [69, 76, 81],
          recall: [81, 76, 72, 69, 62],
          spring: [69, 72, 76, 79],
        }[fx] || [71, 78],
      )
  }
  function signal(phase) {
    if (ctx?.state !== 'running') return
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
  let lastVoice = -1
  function voice(type, action, d) {
    if (ctx?.state !== 'running' || d >= 18 || !active) return
    const t = ctx.currentTime
    if (t - lastVoice < 0.115 && action !== 'death') return
    lastVoice = t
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
      attack = action === 'attack'
    const v = (1 - d / 18) ** 1.4 * (action === 'idle' ? 0.58 : 1)
    const length = (end ? 1.12 : attack ? 0.44 : 0.74) * (type === 'wraith' ? 1.42 : 1)
    const f = pitch * (0.9 + Math.random() * 0.2) * (attack ? 1.24 : 1)
    noiseBand('effect', band, v * (type === 'spider' ? 0.46 : 0.26), length, 0.96)
    for (let i = 0; i < beats; i++) {
      const p = f * (1 - i * 0.069),
        time = t + (i * 0.59 * length) / beats
      const decay = length / (beats * 0.68)
      const stop = p * (end ? 0.26 : attack ? 0.56 : 1.47)
      note('effect', p, time, decay, (quality === 'sine' ? 0.23 : 0.12) * v, quality, stop, 0.024)
      note('effect', p * 1.019, time + 0.019, decay, 0.075 * v, 'sine', stop * 1.035, 0.035)
      if (type === 'golem' || type === 'warden') note('effect', p / 2, time, decay, 0.3 * v, 'sine', 37)
    }
  }
  function follow(p, sky, mount, state) {
    if (ctx?.state !== 'running') return
    const area = p && state?.combat ? region(p) : -1
    if (area !== bankId) {
      switchTrack(area)
      score()
    }
    const t = ctx.currentTime
    if (p && listener && active) {
      const distance = Math.hypot(p.x - listener.x, p.z - listener.z)
      if (distance < 3) steps += distance
      if (steps > (mount ? 2.45 : 1.46)) {
        steps = 0
        if (swimming(p, state?.ice)) {
          noiseBand('effect', 710, 0.16, 0.33)
          noiseBand('effect', 2450, 0.085, 0.23)
          note('effect', 155, t, 0.16, 0.06, 'sine', 340)
        } else if (mount) {
          for (const d of [0, 0.084]) {
            note('effect', d ? 175 : 132, t + d, 0.085, 0.18, 'triangle', 58)
            note('effect', d ? 532 : 430, t + d, 0.044, 0.048, 'sine', 177)
          }
        } else {
          const hard = sky === 'cave' || road(p.x, p.z) < 0
          noiseBand('effect', hard ? 1190 : 2900, 0.113, hard ? 0.128 : 0.23)
          note('effect', hard ? 145 : 92, t, 0.117, 0.123, 'sine', 60)
        }
      }
    }
    active = !!p
    weather = sky
    listener = p ? { x: p.x, z: p.z } : null
    const gust = weather === 'cave' ? 0 : weather === 'storm' ? 0.83 : weather === 'wind' ? 0.58 : 0.19
    wind.setTargetAtTime(
      (active ? gust : 0.06) * (0.78 + 0.18 * Math.sin(t * 0.72) + 0.16 * Math.sin(t * 1.14)),
      t,
      0.34,
    )
    rain.setTargetAtTime(!active ? 0 : sky === 'rain' ? 0.086 : sky === 'storm' ? 0.16 : 0, t, 0.47)
    water.setTargetAtTime(
      p?.x !== undefined ? Math.max(0, 1 - Math.max(0, bank(p.x, p.z)) / 9) * 0.19 : 0,
      t,
      0.19,
    )
  }
  return {
    start,
    async playSpeech(buffer, rate, signal) {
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
      speaking = source
      mixLevels()
      const cancel = () => source.stop()
      try {
        await new Promise((resolve) => {
          source.onended = resolve
          signal.addEventListener('abort', cancel, { once: true })
          source.start()
        })
      } finally {
        signal.removeEventListener('abort', cancel)
        source.disconnect()
        if (speaking === source) {
          speaking = null
          mixLevels()
        }
      }
    },
    follow,
    signal,
    effect,
    voice,
    levels,
    listen,
    status,
    test,
    volume,
    reset,
    subscribe(fn) {
      subscribers.add(fn)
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
    empty = false
  return function draw(state) {
    const w = innerWidth,
      h = innerHeight
    if (c.width !== w || c.height !== h) {
      c.width = w
      c.height = h
    }
    const sky = state?.weather
    if (!sky || sky === 'cave' || sky === 'sun') {
      if (!empty) g.clearRect(0, 0, w, h)
      empty = true
      return
    }
    empty = false
    const storm = sky === 'storm',
      wind = sky === 'wind'
    const time = state.now / 1000,
      phase = time % 19
    g.clearRect(0, 0, w, h)
    g.fillStyle = wind ? '#899fca0b' : storm ? '#0c173852' : '#1221422b'
    g.fillRect(0, 0, w, h)
    if (storm) {
      if (phase < 0.45 && !matchMedia('(prefers-reduced-motion)').matches) {
        g.fillStyle = 'rgba(233,245,255,' + 0.34 * (1 - phase / 0.45) + ')'
        g.fillRect(0, 0, w, h)
      }
      if (phase > 0.65 && phase < 1.5 && last !== Math.floor(time / 19)) {
        audio.effect('thunder')
        last = Math.floor(time / 19)
      }
    }
    g.strokeStyle = wind ? '#fff5b74d' : '#d0eaff64'
    g.beginPath()
    for (let i = 0; i < (wind ? 75 : storm ? 840 : 470); i++) {
      const x = ((i * 371.53 + time * (wind ? 415 : 187)) % (w + 50)) - 30
      const y = (i * 872.41 + time * (wind ? 68 : 690 + (i % 20) * 11)) % h
      g.moveTo(x, y)
      g.lineTo(x + (wind ? 25 : 4), y + (wind ? 3 : 16))
    }
    g.stroke()
  }
}
