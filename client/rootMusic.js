// D dorian, 120 bpm, 24 bars. Decode only within earshot of the Root King.
// The same player runs in the public listening room and in the world.
const bar = 2, length = 24 * bar
const parts = ['grove', 'pulse', 'drums', 'crown', 'return']

export function rootStage(p, state) {
  const boss = state?.boss
  if (!p || !boss || p.room || p.trip || p.instance || state.me?.jail || state.me?.death || state.me?.hp <= 0 ||
      boss?.title !== 'Der Wurzelkönig' || !(boss.hp > 0 && boss.max > 0) || boss.until <= state.now) return 0
  const distance = Math.hypot(p.x - boss.x, p.z - boss.z)
  if (!(distance <= 48)) return 0
  if (distance > 38 || boss.hp >= boss.max) return state.combat ? 0 : 1
  return boss.hp <= boss.max * .30 ? 4 : boss.hp <= boss.max * .65 ? 3 : 2
}

async function decode(host, ctx, name, signal) {
  const url = new URL('./rootKing/' + name + '.mp3', import.meta.url)
  const response = await host.fetch(url, { signal })
  if (!response.ok) throw Error(name)
  const buffer = await ctx.decodeAudioData(await response.arrayBuffer())
  const samples = buffer.getChannelData(0), rate = buffer.sampleRate
  let i = 0
  while (i < rate * .16 && Math.abs(samples[i]) < .35) i++
  const start = i / rate + .30
  if (i >= rate * .16 || buffer.duration < start + (name === 'return' ? 13 : length))
    throw Error('Incomplete recording')
  return { buffer, start }
}

export function rootMusic(ctx, host, output, gain, notify) {
  const regional = gain(output, 1)
  let request, buffers, failed = false, voices, coda, epoch, stage = 0, finish = 0
  function load() {
    const controller = request = new AbortController()
    Promise.all(parts.map(name => decode(host, ctx, name, controller.signal))).then(data => {
      if (request === controller) buffers = data
    }).catch(() => {
      if (request !== controller) return
      controller.abort()
      failed = true
      notify()
    })
  }
  function play({buffer, start}, time, level, loop) {
    const source = ctx.createBufferSource(), channel = gain(output, level)
    source.buffer = buffer
    source.loop = loop
    if (loop) {
      source.loopStart = start
      source.loopEnd = start + length
    }
    source.connect(channel)
    source.onended = () => { source.disconnect(); channel.disconnect() }
    source.start(time, start)
    return { source, volume: channel.gain }
  }
  function fade({source, volume}, time) {
    volume.cancelScheduledValues(ctx.currentTime)
    volume.setTargetAtTime(0, time, .075)
    source.stop(time + .55)
  }
  function reset() {
    request?.abort()
    request = buffers = undefined
    failed = false
    if (!voices && !coda) return
    const now = ctx.currentTime
    voices?.forEach(v => fade(v, now))
    if (coda) fade(coda, now)
    voices = coda = undefined
    finish = stage = 0
    regional.gain.setTargetAtTime(1, now, .095)
    notify()
  }
  function win() {
    if (!voices) return false
    const at = epoch + Math.max(0, Math.ceil((ctx.currentTime + .04 - epoch) / bar)) * bar
    voices.forEach(v => fade(v, at))
    voices = undefined
    coda = play(buffers[4], at, 1, false)
    finish = at + 6 * bar
    notify()
    return true
  }
  function schedule(next, cancel = false) {
    const now = ctx.currentTime
    if (cancel || (coda ? now >= finish : !next)) {
      reset()
      return false
    }
    if (coda) return true
    if (!request) load()
    if (!buffers) return false
    if (!voices) {
      epoch = now + .06
      voices = buffers.slice(0,4).map((part,i) => play(part, epoch, i < next ? 1 : 0, true))
      regional.gain.setTargetAtTime(0, now, .075)
    } else if (stage !== next) {
      // All layers already run on one clock. Replace pending changes if
      // several thresholds are crossed between two packets.
      const at = epoch + Math.max(0, Math.ceil((now + .025 - epoch) / bar)) * bar
      voices.forEach(({volume}, i) => {
        volume.cancelScheduledValues(now)
        volume.setTargetAtTime(i < next ? 1 : 0, at, .052)
      })
    }
    if (stage !== next) { stage = next; notify() }
    return true
  }
  return {
    regional, schedule, win, reset,
    get failed() { return failed },
    get active() { return !!(voices || coda) },
    title: () => coda ? 'Heimkehr der Wacht' : voices ? 'Der Wurzelkönig' : '',
  }
}
