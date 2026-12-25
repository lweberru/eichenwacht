import { depthAt } from './depths.js'
import { effectBanks, position } from './foley.js'

// Predelay (ms), decay (seconds), wet gain. A single stereo return per room.
const rooms = {
  timber: [11,.42,.13], hall:[28,1.18,.21], crypt:[21,.91,.20],
  mine:[18,1.08,.17], cavern:[45,1.52,.23], astral:[34,1.36,.19],
}
function response(ctx, [delay,seconds]) {
  const hz = ctx.sampleRate, buffer = ctx.createBuffer(2, Math.ceil(hz*seconds),hz)
  let seed = 7981
  for (let side=0;side<2;side++) {
    const data = buffer.getChannelData(side)
    let previous = 0
    for (let i=Math.floor(hz*delay/1000);i<data.length;i++) {
      seed = Math.imul(1664525,seed)+1013904223|0
      previous = .63*previous+.37*(seed/2147483648)
      data[i] = previous*Math.exp(-6*i/data.length)*Math.sqrt(100/data.length)
    }
    for (const n of [1,1.76,2.24]) data[Math.round((delay*n+side*2)*hz/1000)] += .6/n
  }
  return buffer
}

export function priority(p, party, event, d) {
  if (event.fx?.startsWith('windup-')) return 6
  if (event.ambient) return 0
  if (p.id && event.to === p.id && event.value > 0) return 5
  if (p.id && event.id === p.id) return 4
  if (party?.members?.some(m=>m.id===event.id || m.id===event.to)) return 3
  return d < 8 ? 2 : 1
}

export function acoustics(ctx, host, output, gain, footsteps) {
  const banks = effectBanks(ctx,host)
  const voices = new Set()
  let player, party, horizontal, hall, room, lastScene, lastEntities, peak = 0
  function disconnectHall() {
    if (!hall) return
    footsteps?.level.disconnect(hall)
    hall.disconnect()
    hall = undefined
  }
  function clear() {
    for (const voice of voices) voice.stop()
    disconnectHall()
    room = player = lastScene = lastEntities = party = undefined
  }
  function follow(p,state,axis,loadSteps = true) {
    if (!p) { if (player) clear(); return }
    player = p
    party = state?.party
    horizontal = axis
    const scene = p.room ? p.room.venue || p.room.kind || 'inside' : depthAt(p)
    if (scene !== lastScene) {
      for (const voice of voices) voice.stop()
      lastScene = scene
      const next = p.room ? (p.room.stone || p.room.royal ? 'hall' : 'timber') : scene?.theme
      if (next !== room) {
        room = next
        disconnectHall()
        if (rooms[room] && ctx.createConvolver) {
          hall = ctx.createConvolver()
          footsteps?.level.connect(hall)
          hall.normalize = false
          hall.buffer = response(ctx,rooms[room])
          hall.connect(gain(output,rooms[room][2]))
        }
      }
    }
    if (loadSteps) banks.load('field')
    banks.load('combat')
    banks.load('techniques')
    if (state?.entities && state.entities !== lastEntities) {
      lastEntities = state.entities
      if (lastEntities.some(o => o.type === 'dragon' || o.type === 'drake' || o.type === 'wyrm'))
        banks.load('dragon')
    }
  }

  // Group a cue's layers under one fader. Retiring a distant cue stops
  // all its future nodes, including delayed attacks. Alerts bypass this pool.
  function emit(q,event,render) {
    if (!player) return
    const d = Math.hypot(q.x-player.x,q.z-player.z)
    if (!(d < 18)) return
    const rank = priority(player,party,event,d)
    if (voices.size >= 10 && rank < 2) return
    if (voices.size >= 14) {
      let lowest
      for (const v of voices) if (!lowest || v.rank<lowest.rank ||
          (v.rank===lowest.rank && v.d>lowest.d)) lowest=v
      if (lowest.rank>rank || (lowest.rank===rank && d>=lowest.d && rank<4)) return
      lowest.stop()
    }
    const {gain:level,blocked,pan} = position(player,q,horizontal)
    const step = event?.footstep && footsteps
    const channel = gain(step ? step.input : output, level)
    if (hall && !step) channel.connect(hall)
    let input = channel
    if (pan && ctx.createStereoPanner) {
      input = ctx.createStereoPanner()
      input.pan.value = pan
      input.connect(channel)
    }
    if (blocked) {
      const wall = ctx.createBiquadFilter()
      wall.type = 'lowpass'
      wall.frequency.value = 1250
      wall.connect(input)
      input = wall
    }
    const nodes = new Set()
    const voice = { rank, d, stop() {
      voices.delete(voice)
      channel.gain.setTargetAtTime(0,ctx.currentTime,.008)
      for (const source of nodes) source.stop(ctx.currentTime+.034)
    }}
    function track(source) {
      voices.add(voice)
      peak = Math.max(peak,voices.size)
      nodes.add(source)
      source.onended = () => {
        source.disconnect()
        nodes.delete(source)
        if (!nodes.size) {
          voices.delete(voice)
          channel.disconnect()
          input.disconnect()
        }
      }
    }
    function play(key,delay=0,volume=1,limit) {
      const take = banks.take(key)
      if (!take) return false
      const trim = Math.max(0,-delay)
      const length = Math.min(take.duration,limit ?? Infinity)-trim
      if (length<=0) return false
      const start = ctx.currentTime+Math.max(0,delay)
      const src = ctx.createBufferSource(), amp = gain(input,volume)
      src.buffer = take.buffer
      amp.gain.setValueAtTime(volume,start+length-.008)
      amp.gain.linearRampToValueAtTime(0,start+length)
      src.connect(amp)
      track(src)
      src.start(start,take.offset+trim,length)
      return true
    }
    render({input,track,play})
    if (!nodes.size) { input.disconnect(); channel.disconnect() }
  }
  return {
    follow, emit, clear,
    async prepareWeapons() {
      const ready = await Promise.all([banks.load('combat'),banks.load('techniques')])
      return ready.every(Boolean)
    },
    dispose() { clear(); banks.dispose() },
    stats: () => ({ room, voices:voices.size, peak, bytes:banks.bytes() }),
  }
}
