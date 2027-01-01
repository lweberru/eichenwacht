import { bankIndex, position } from './foley.js'

// Seconds after the sync pulse. Leave the silent guard intervals out of each call.
const takes = {
  stag: [[.15,1.35],[1.60,2.16],[3.86,.81]],
  horse: [[4.77,2.15],[7.02,2.65],[9.77,1.37]],
  fox: [[11.24,.79],[12.13,.78],[13.01,.61]],
  owl: [[13.72,2.04],[15.86,1.28]],
  hare: [[17.24,1.13],[18.47,1.17],[19.74,.94]],
  cow: [[20.78,2.02],[22.90,1.89]],
  pig: [[24.89,.59],[25.58,.53],[26.21,1.48],[27.79,1.45]],
}
// Family, reach, level, pitch. A hare is audible only at very close range.
export const wildlife = {
  stag:['stag',17,.58,1], starstag:['stag',17,.52,.86],
  pinto:['horse',15,.42,1], dun:['horse',15,.42,.96], frostmare:['horse',16,.42,.92],
  moonhorn:['horse',16,.4,1.12], embermane:['horse',16,.45,.84],
  fox:['fox',12,.33,1], mistfox:['fox',12,.32,1.12],
  owl:['owl',17,.48,1], hare:['hare',5,.25,1],
  cow:['cow',16,.5,1], pig:['pig',12,.46,1],
}

export function wildlifeVoices(host, random = Math.random) {
  let bank, loading, active, scan = 0, retry = 0, next = 0, arrived
  const recent = new Map()
  async function load(ctx) {
    const request = loading = new AbortController()
    try {
      const file = await host.fetch(new URL('./foley/wildlife-v1.mp3', import.meta.url), {signal:request.signal})
      if (!file.ok) throw Error()
      const audio = bankIndex('wildlife', await ctx.decodeAudioData(await file.arrayBuffer()))
      if (audio.buffer.duration < audio.origin + 29.24) throw Error()
      if (loading === request) bank = audio
    } catch {
      if (loading === request) retry = ctx.currentTime + 60
    } finally {
      if (loading === request) loading = undefined
    }
  }
  function clear() {
    arrived = undefined
    if (active) {
      active.stop()
      active = undefined
    }
  }
  function follow(ctx, bus, p, entities, horizontal) {
    const now = ctx.currentTime
    if (!entities || !p) return clear()
    if (scan > now) return
    scan = now + .25
    let animal, best = Infinity, here = false
    for (const q of entities) {
      const voice = wildlife[q.type]
      if (!voice || q.pet || q.hp <= 0 || q.hostile) continue
      const d = Math.hypot(q.x-p.x, q.z-p.z)
      if (d >= voice[1]) continue
      here = true
      if (recent.get(voice[0])?.until > now || d >= best) continue
      best = d
      animal = q
    }
    if (!here) return clear()
    arrived ??= now + .6 + random()*.7
    if (!bank) {
      if (!loading && now >= retry && host.fetch) load(ctx)
      return
    }
    // Always recheck the current snapshot after loading, including on slow connections.
    if (!animal || active || now < arrived || now < next) return
    const [family, range, level, pitch] = wildlife[animal.type]
    const clips = takes[family], last = recent.get(family)
    let id = Math.floor(random() * (clips.length - (last ? 1 : 0)))
    if (last && id >= last.id) id++
    const [start, duration] = clips[id]
    const pos = position(p, animal, horizontal)
    const source = ctx.createBufferSource(), gain = ctx.createGain()
    const pan = horizontal && ctx.createStereoPanner?.()
    source.buffer = bank.buffer
    source.playbackRate.value = pitch * (.97 + .06 * random())
    gain.gain.value = level * pos.gain * Math.min(1, (range-best)/2)
    source.connect(gain)
    if (pan) {
      pan.pan.value = pos.pan
      gain.connect(pan)
      pan.connect(bus)
    } else gain.connect(bus)
    source.onended = () => {
      source.disconnect()
      gain.disconnect()
      pan?.disconnect()
      if (active === source) active = undefined
    }
    active = source
    source.start(now, bank.origin + start, duration)
    recent.set(family, {id, until:now + 10 + random()*12})
    next = now + 4 + random()*3
  }
  function dispose() {
    clear()
    loading?.abort()
    bank = loading = undefined
    scan = next = retry = 0
    recent.clear()
  }
  return {follow, clear, dispose}
}
