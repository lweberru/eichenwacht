// Only active probes collect timings. Each connection gets its own peak since
// its previous echo, including ticks between probes. No socket or player data.
export function stepMeter(clock = () => performance.now()) {
  const active = new Set()
  return {
    begin() {
      if (active.size) return clock()
    },
    finish(start) {
      if (start === undefined) return
      const end = clock()
      const cost = Math.round((end - start) * 10) / 10
      for (const sample of active) {
        if (end - sample.sent > 6000) {
          active.delete(sample)
          continue
        }
        sample.cost = cost
        sample.peakCost = Math.max(sample.peakCost, cost)
        if (sample.start !== undefined) {
          sample.interval = Math.round(start - sample.start)
          sample.peakInterval = Math.max(sample.peakInterval, sample.interval)
        }
        sample.start = start
      }
    },
    probe(sample, id, restart) {
      if (!Number.isSafeInteger(id) || id < 1) return
      const now = clock()
      if (sample.sent !== undefined && now - sample.sent < 1000) return
      const reply = { probe: id }
      if (!restart && active.has(sample)) {
        const { cost, peakCost, interval, peakInterval } = sample
        Object.assign(reply, { cost, peakCost, interval, peakInterval })
      } else {
        sample.start = undefined
      }
      Object.assign(sample, { sent: now, cost: undefined, interval: undefined, peakCost: 0, peakInterval: 0 })
      active.add(sample)
      return reply
    },
  }
}
