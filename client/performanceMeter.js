import { language } from './i18n.js'

export let diagnostics

// Keep only candidates for the rolling maximum, including brief single-frame stalls.
function metric() {
  const highs = []
  let latest
  return {
    add(now, value, high = value) {
      if (!Number.isFinite(value) || !Number.isFinite(high)) return
      latest = { now, value }
      while (highs.length && highs.at(-1).value <= high) highs.pop()
      highs.push({ now, value: high })
    },
    read(now, format, age = 0) {
      while (highs.length && now - highs[0].now >= 30000) highs.shift()
      const current = latest && now - latest.now < 5000 ? Math.max(latest.value, age) : age || undefined
      const peak = Math.max(highs[0]?.value || 0, age)
      return format(current) + '/' + format(highs.length || age ? peak : undefined)
    },
  }
}

// Warm up for a second after the first rendered frame or resuming a tab.
// No probes or peaks while loading, in the lobby or in the background.
export function measurements() {
  let sequence = 0, pending, lastProbe, lastPacket, lastFrame, warm, start
  let frames, calls, triangles, frame, packet, rtt, cost, interval
  function reset() {
    pending = lastProbe = lastPacket = lastFrame = warm = start = undefined
    frames = calls = triangles = 0
    frame = metric()
    packet = metric()
    rtt = metric()
    cost = metric()
    interval = metric()
  }
  reset()
  return {
    reset,
    world(now, send) {
      if (start === undefined) return
      if (lastPacket !== undefined) packet.add(now, now - lastPacket)
      lastPacket = now
      if ((lastProbe !== undefined && now - lastProbe < 2000) || (pending && now - pending.sent < 8000)) return
      pending = { id: ++sequence, sent: now }
      send({ op: 'probe', id: sequence, restart: lastProbe === undefined })
      lastProbe = now
    },
    echo(now, reply) {
      if (!pending || pending.id !== reply.probe) return
      rtt.add(now, now - pending.sent)
      pending = undefined
      cost.add(now, reply.cost, reply.peakCost)
      interval.add(now, reply.interval, reply.peakInterval)
    },
    render(now, stats, lang) {
      if (start === undefined) {
        warm ??= now
        if (now - warm >= 1000) start = lastFrame = now
        return
      }
      frame.add(now, now - lastFrame)
      lastFrame = now
      calls += stats.calls
      triangles += stats.triangles
      frames++
      const elapsed = now - start
      if (elapsed < 1000) return
      const en = lang === 'en'
      const fmt = new Intl.NumberFormat(en ? 'en-US' : 'de-DE', { maximumFractionDigits: 1 })
      const ms = (n) => n === undefined ? '–' : fmt.format(Math.round(n))
      const precise = (n) => n === undefined ? '–' : fmt.format(n)
      const age = lastPacket === undefined ? 0 : now - lastPacket
      const text = [
        fmt.format(frames * 1000 / elapsed) + ' FPS · ' + ms(triangles / frames) + ' △ · ' + ms(calls / frames) + ' Calls',
        (en ? 'ms now/max 30 s · Frame ' : 'ms jetzt/max 30 s · Bild ') + frame.read(now, ms),
        'RTT ' + rtt.read(now, ms) + (en ? ' · Updates ' : ' · Pakete ') + packet.read(now, ms, age),
        'Server ' + cost.read(now, precise) + (en ? ' · Interval ' : ' · Takt ') + interval.read(now, ms),
      ].join('\n')
      start = now
      frames = calls = triangles = 0
      return text
    },
  }
}

// Measure from one animation callback to the next. WebGL time covers calls
// made by JS, not asynchronous GPU work. Unattributed time includes waiting
// for the browser, display, GC and any tasks outside the marked sections.
export function hitchMeter() {
  let start, mark, warm, previous, stamp, combat, work, lastTimer
  const frames = [], gaps = [], moves = [], slow = []
  function record(queue, at, value, details) {
    while (queue.length && queue.at(-1).value <= value) queue.pop()
    queue.push({ at, value, details })
  }
  function peak(queue, now) {
    while (queue.length && now - queue[0].at >= 30000) queue.shift()
    return queue[0]
  }
  function reset() {
    start = mark = warm = previous = stamp = work = undefined
    frames.length = gaps.length = moves.length = slow.length = 0
  }
  function begin(now, fighting) {
    warm ??= now
    if (now - warm < 1000) return
    if (work && now - start >= 75) {
      timer(now)
      while (slow.length && now - slow[0].at >= 30000) slow.shift()
      slow.push({ at: now, shadows: work.shadows, blocked: work.timer >= 75 })
      record(frames, now, now - start, { ...work, combat })
    }
    lastTimer = start = mark = now
    combat = fighting
    work ??= {}
    work.scene = work.gl = work.hud = work.sound = work.packets = work.timer = work.updates = 0
    work.shadows = false
    work.programs = work.textures = 0
  }
  // The existing 24 ms movement timer runs even between animation frames.
  // Clip its longest silent stretch to the exact frame being reported.
  function timer(now) {
    if (!work) return
    work.timer = Math.max(work.timer, now - lastTimer)
    lastTimer = now
  }
  function phase(key, now, shadows = false) {
    if (!work) return
    if (shadows) work.shadows = true
    work[key] += now - mark
    mark = now
  }
  function packet(now, serverTime) {
    if (!work) return
    work.updates++
    if (previous != null && Number.isFinite(stamp) && Number.isFinite(serverTime) && serverTime >= stamp) {
      record(gaps, now, now - previous, serverTime - stamp)
    }
    previous = now
    stamp = serverTime
  }
  function correction(now, distance) {
    if (work && distance > .005) record(moves, now, distance)
  }
  function summary(now, lang) {
    const frame = peak(frames, now), gap = peak(gaps, now), move = peak(moves, now)
    if (!frame && !(gap?.value >= 100) && !(move?.value >= .1)) return ''
    const en = lang === 'en'
    let text = ''
    const ms = Math.round
    if (frame) {
      const { scene, gl, hud, sound, packets, timer, updates, combat, shadows } = frame.details
      const rest = Math.max(0, frame.value - scene - gl - hud - sound - packets)
      const mode = combat ? (en ? 'Combat' : 'Kampf') : (en ? 'Frame' : 'Bild')
      text += '\n' + mode + ' ' + ms(frame.value) + ' ms · ' +
        (en ? Math.floor((now - frame.at) / 1000) + ' s ago' : 'vor ' + Math.floor((now - frame.at) / 1000) + ' s') +
        ' · WS ' + ms(packets) + (en ? ' · Other ' : ' · Rest ') + ms(rest) +
        (en ? '\nScene ' : '\nSzene ') + ms(scene) + ' · GL ' + ms(gl) + ' · HUD ' + ms(hud) + (en ? ' · Sound ' : ' · Ton ') + ms(sound) +
        '\nTimer ' + ms(timer) + (en ? ' ms · Updates ' : ' ms · Pakete ') + updates +
        (shadows ? (en ? ' · Shadows' : ' · Schatten') : '')
      text += ' · ΔProg ' + frame.details.programs + ' · ΔTex ' + frame.details.textures
      while (slow.length && now - slow[0].at >= 30000) slow.shift()
      text += '\n≥75 ms ' + slow.length + (en ? ' · Shadows ' : ' · Schatten ') +
        slow.filter(v => v.shadows).length + ' · Timer ≥75 ' + slow.filter(v => v.blocked).length
    }
    const distance = (move?.value || 0).toLocaleString(lang, { maximumFractionDigits: 2 })
    return text + (en ? '\nReceive/world ' : '\nEmpfang/Welt ') +
      (gap ? ms(gap.value) + '/' + ms(gap.details) : '–/–') + (en ? ' · Corr ' : ' · Korr ') + distance + ' m'
  }
  return {
    begin, phase, packet, timer, correction, summary, reset,
    uploads(programs, textures) {
      if (!work) return
      work.programs = programs
      work.textures = textures
    },
    get frameAt() { return start },
    musicWork(ms) { if (work) work.sound += ms },
    packetWork(ms) { if (work) work.packets += ms },
  }
}

export function performanceMeter(renderer, enabled = new URLSearchParams(location.search).get('leistung') === '1') {
  diagnostics?.stop()
  if (!enabled) return
  const label = document.createElement('span')
  label.id = 'render-stats'
  label.translate = false
  label.hidden = true
  document.getElementById('hud-feed').append(label)
  // view.draw resets counters once for all passes, including shadows and first person.
  const autoReset = renderer.info.autoReset
  renderer.info.autoReset = false
  const meter = measurements()
  const hitches = hitchMeter()
  diagnostics = {
    hitches,
    stop() {
      document.removeEventListener('visibilitychange', diagnostics.reset)
      label.remove()
      renderer.info.autoReset = autoReset
      diagnostics = undefined
    },
    world: meter.world,
    echo: meter.echo,
    reset() {
      hitches.reset()
      meter.reset()
      label.hidden = true
    },
  }
  document.addEventListener('visibilitychange', diagnostics.reset)
  return () => {
    if (document.hidden) return
    const now = hitches.frameAt ?? performance.now()
    const text = meter.render(now, renderer.info.render, language())
    if (text) {
      const fx = diagnostics.effects?.()
      const unit = language() === 'en' ? 'Effects' : 'Effekte'
      const line = fx ? text + '\n' + unit + ' ' + fx.voices + '/' + fx.peak +
        ' · ' + (fx.bytes / 1048576).toLocaleString(language(), { maximumFractionDigits: 1 }) + ' MiB' : text
      label.textContent = line + hitches.summary(now, language())
      label.hidden = false
    }
  }
}

// A single local incident survives a death even when the optional overlay is off.
// No probes, persistent storage, messages or identifying data.
export function stallMonitor() {
  let first, frame, packet, stamp, combat, last
  function record(now, key, gap, world) {
    if (gap < 500 || first == null || now - first < 1000) return
    if (!last || now - last.at > 500) last = { at: now, combat }
    if (gap > (last[key] || 0)) {
      last[key] = Math.round(gap)
      if (key === 'packet') last.world = Math.round(world)
    }
  }
  return {
    reset() {
      first = frame = packet = stamp = combat = undefined
    },
    frame(now, fighting) {
      first ??= now
      if (frame != null) record(now, 'frame', now - frame)
      frame = now
      combat = fighting
    },
    packet(now, server) {
      if (packet != null && server >= stamp) record(now, 'packet', now - packet, server - stamp)
      packet = now
      stamp = server
    },
    fault(now, reason) {
      last = { at: now, combat, reason }
    },
    summary(lang, now = performance.now()) {
      if (!last) return ''
      const en = lang === 'en'
      const age = Math.max(0, Math.floor((now - last.at) / 1000))
      const parts = [en ? 'Last stall ' + age + ' s ago' : 'Letzter Aussetzer vor ' + age + ' s']
      if (last.combat) parts.push(en ? 'Combat' : 'Kampf')
      if (last.reason === 'webgl') parts.push(en ? 'WebGL context lost' : 'WebGL-Kontext verloren')
      if (last.reason === 'frame') parts.push(en ? 'Frame error' : 'Bildfehler')
      if (last.frame) parts.push((en ? 'Frame ' : 'Bild ') + last.frame + ' ms')
      if (last.packet) parts.push((en ? 'Receive/world ' : 'Empfang/Welt ') + last.packet + '/' + last.world + ' ms')
      return parts.join(' · ')
    },
  }
}
export const stalls = stallMonitor()
