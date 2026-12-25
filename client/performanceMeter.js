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
  diagnostics = {
    stop() {
      document.removeEventListener('visibilitychange', diagnostics.reset)
      label.remove()
      renderer.info.autoReset = autoReset
      diagnostics = undefined
    },
    world: meter.world,
    echo: meter.echo,
    reset() {
      meter.reset()
      label.hidden = true
    },
  }
  document.addEventListener('visibilitychange', diagnostics.reset)
  return () => {
    if (document.hidden) return
    const text = meter.render(performance.now(), renderer.info.render, language())
    if (text) {
      const fx = diagnostics.effects?.()
      const unit = language() === 'en' ? 'Effects' : 'Effekte'
      label.textContent = fx ? text + '\n' + unit + ' ' + fx.voices + '/' + fx.peak +
        ' · ' + (fx.bytes / 1048576).toLocaleString(language(), { maximumFractionDigits: 1 }) + ' MiB' : text
      label.hidden = false
    }
  }
}
