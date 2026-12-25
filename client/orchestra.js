import { samples } from './samples.js'
import { programs, measure } from './music.js'

// Pan, attack, release, trim. Leave space at the centre for the narrator.
const seats = {
  flute: [-0.18, 0.055, 0.095, 0.8],
  reed: [-0.09, 0.047, 0.09, 0.91],
  horn: [-0.32, 0.084, 0.14, 0.95],
  fiddle: [-0.29, 0.069, 0.11, 0.76],
  strings: [-0.44, 0.17, 0.22, 0.93],
  cello: [0.24, 0.14, 0.19, 1.08],
  bass: [0, 0.12, 0.19, 1.18],
  harp: [0.31, 0.004, 0.26, 1.1],
  pizz: [0.15, 0.003, 0.12, 0.96],
  spic: [-0.08, 0.006, 0.09, 1],
  bell: [0.49, 0.004, 0.2, 0.62],
  timp: [-0.17, 0.003, 0.18, 1.05],
  kick: [0, 0.003, 0.18, 1],
  snare: [-0.22, 0.002, 0.07, 0.78],
  tamb: [0.3, 0.002, 0.08, 0.75],
  frame: [0.09, 0.003, 0.1, 0.94],
  cymbal: [-0.37, 0.002, 0.27, 0.87],
  gong: [0.26, 0.004, 0.33, 0.79],
}
const bankURL = new URL('./orchestra.mp3?v=1', import.meta.url)

export function indexBank(buffer) {
  // Encoders and decoders vary in leading silence. Locate the pilot pulse once.
  const pcm = buffer.getChannelData(0),
    rate = buffer.sampleRate
  let i = 0
  while (i < rate * 0.16 && Math.abs(pcm[i]) < 0.35) i++
  if (i >= rate * 0.16) throw new Error('Missing sync pulse')
  let start = i / rate + 0.15
  const voices = {}
  for (const [voice, list] of Object.entries(samples)) {
    voices[voice] = list.map(([pitch, duration]) => {
      const take = { pitch, start, duration }
      start += duration + 0.05
      return take
    })
  }
  if (Math.abs(start - buffer.duration) > 0.15) throw new Error('Incomplete orchestra')
  return { voices, buffer }
}

// Keep one decoded bank across audio restarts. A failed transfer can be retried.
export function library(host) {
  let bytes, ready
  function preload() {
    if (host.fetch && !bytes && !ready)
      bytes = host
        .fetch(bankURL, { cache: 'force-cache' })
        .then((response) => (response.ok ? response.arrayBuffer() : null))
        .catch(() => null)
  }
  function load(ctx) {
    if (ready) return ready
    preload()
    if (!bytes) return null
    ready = bytes
      .then((data) => (data ? ctx.decodeAudioData(data) : null))
      .then((buffer) => (buffer ? indexBank(buffer) : null))
      .catch(() => null)
      .then((bank) => {
        bytes = null
        if (!bank) ready = null
        return bank
      })
    return ready
  }
  return { preload, load }
}

function connectRoom(ctx, output, gain) {
  const dry = gain(output, 1)
  if (!ctx.createConvolver) return dry
  // Stereo early reflections and a dark, diffuse tail, shared by every desk.
  const room = ctx.createConvolver(),
    rate = ctx.sampleRate
  const impulse = ctx.createBuffer(2, Math.ceil(rate * 1.85), rate)
  for (let side = 0; side < 2; side++) {
    const data = impulse.getChannelData(side)
    let smooth = 0
    for (let i = Math.floor(rate * 0.028); i < data.length; i++) {
      smooth = 0.67 * smooth + 0.33 * (Math.random() * 2 - 1)
      data[i] = smooth * Math.exp((-3.85 * i) / rate) * Math.sqrt(100 / rate)
    }
    for (const t of [0.019, 0.031, 0.053, 0.078]) data[Math.round((t + side * 0.004) * rate)] += 0.17
  }
  room.normalize = false
  room.buffer = impulse
  dry.connect(room)
  room.connect(gain(output, 0.23))
  return dry
}

export function orchestra(ctx, host, output, gain, library, notify) {
  const room = connectRoom(ctx, output, gain)
  const cursors = new Map()
  // Keep the sounding bar as well as the one scheduled ahead by Web Audio.
  const pubBars = []
  let bank,
    bus,
    seatsByVoice,
    current,
    scene,
    wanted,
    since = 0,
    next = 0,
    waitUntil = 0,
    disposed = false
  const combat = (area) => !!programs[area]?.[0].drums
  function play(voice, pitch, offset, duration, velocity) {
    const [pan, attack, release, trim] = seats[voice]
    const t = next + offset + Math.random() * 0.011
    let dest = bus
    if (ctx.createStereoPanner) {
      if (!seatsByVoice[voice]) {
        const seat = ctx.createStereoPanner()
        seat.pan.value = pan
        seat.connect(bus)
        seatsByVoice[voice] = seat
      }
      dest = seatsByVoice[voice]
    }
    const amp = gain(dest, 0)
    const source = bank ? ctx.createBufferSource() : ctx.createOscillator()
    let level = velocity * trim * (0.96 + Math.random() * 0.08)
    let length = duration + release * 0.7
    if (bank) {
      const take = bank.voices[voice].reduce((a, b) =>
        Math.abs(a.pitch - pitch) <= Math.abs(b.pitch - pitch) ? a : b,
      )
      const rate = 2 ** ((pitch - take.pitch) / 12)
      source.buffer = bank.buffer
      source.playbackRate.value = rate
      length = Math.min(length, (take.duration - 0.01) / rate)
      source.start(t, take.start)
    } else {
      // Keep playing the written parts even when the asset is unavailable.
      source.type = ['flute', 'bell', 'reed', 'bass'].includes(voice) ? 'sine' : 'triangle'
      const drum = ['kick', 'frame', 'timp', 'snare', 'tamb', 'cymbal', 'gong'].includes(voice)
      source.frequency.setValueAtTime(drum ? 138 : 440 * 2 ** ((pitch - 69) / 12), t)
      if (drum) source.frequency.exponentialRampToValueAtTime(42, t + 0.18)
      level *= drum ? 0.14 : 0.18
      if (drum || voice === 'harp') length = Math.min(length, drum ? 0.22 : 0.58)
      source.start(t)
    }
    const peak = t + Math.min(attack, length * 0.31),
      end = t + length
    amp.gain.setValueAtTime(0, t)
    amp.gain.linearRampToValueAtTime(level, peak)
    amp.gain.linearRampToValueAtTime(level * 0.88, Math.max(peak, end - release))
    amp.gain.exponentialRampToValueAtTime(0.00001, end)
    source.connect(amp)
    source.stop(end + 0.004)
  }
  function change(area, skip = false) {
    const now = ctx.currentTime
    const fast = combat(area) || combat(scene)
    if (bus) {
      const old = bus
      old.gain.cancelScheduledValues(now)
      old.gain.setTargetAtTime(0, now, fast ? 0.084 : 0.31)
      host.setTimeout(() => old.disconnect(), fast ? 800 : 2700)
    }
    bus = gain(room, 0)
    seatsByVoice = {}
    bus.gain.setTargetAtTime(1, now, fast || !scene ? 0.055 : 0.24)
    next = now + 0.035
    scene = area
    pubBars.length = 0
    const list = programs[scene]
    if (!cursors.has(scene)) cursors.set(scene, { track: 0, bar: 0 })
    current = cursors.get(scene)
    if (skip || (combat(scene) && current.bar > 0)) {
      current.track = (current.track + 1) % list.length
      current.bar = 0
    }
    notify()
  }
  function follow(area) {
    if (wanted !== area) {
      wanted = area
      since = ctx.currentTime
    }
  }
  function schedule(area, resume = false, onEnd) {
    follow(area)
    const now = ctx.currentTime
    if (disposed || now < waitUntil) return
    const immediate = !scene || combat(wanted) || combat(scene) || wanted === 'gate' || scene === 'gate' ||
      scene?.startsWith('tavern') || wanted?.startsWith('tavern')
    // Ignore brief border crossings. Change landscape at a bar line, but
    // answer combat on the next scheduler tick even in a slow movement.
    if (resume || (scene !== wanted && (immediate || (now - since >= 2.4 && next <= now + 0.48)))) change(wanted)
    if (next < now) next = now + 0.035
    if (next > now + 0.48) return
    const list = programs[scene]
    if (current.bar === list[current.track].bars) {
      current.bar = 0
      current.track = (current.track + 1) % list.length
      notify()
      if (scene === area && onEnd?.()) return
    }
    const length = measure(list[current.track], current.bar++, play)
    if (scene?.startsWith('tavern')) {
      if (pubBars.length === 2) pubBars.shift()
      pubBars.push({start:next,length})
    }
    next += length
  }
  function load() {
    const pending = library.load(ctx)
    if (pending) {
      waitUntil = ctx.currentTime + 1.6
      pending.then((result) => {
        if (disposed) return
        bank = result
        waitUntil = 0
        notify()
      })
    }
  }
  return {
    load,
    schedule,
    innBeat() {
      const t=ctx.currentTime
      const bar=pubBars.find(b=>b.start<=t && b.start+b.length>t)
      if(bar) return (t-bar.start)/bar.length
    },
    skip() {
      if (scene) change(scene, true)
    },
    title() {
      return scene ? programs[scene][current.track].name : ''
    },
    dispose() {
      disposed = true
    },
  }
}
