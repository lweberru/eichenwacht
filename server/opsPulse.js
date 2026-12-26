import fs from 'node:fs'

// Separate from the MCP grant export. Failure to publish never interrupts a save.
export function opsPulse(file, version, clock = Date.now) {
  if (!file) return
  const p = { version, started: clock(), ticks: 0, saves: 0, saved: 0, tick: 0, snapshots: 0 }
  const windows = []
  let n = 0,
    slow = 0,
    peak = 0,
    busy = false
  function bucket() {
    const t = Math.floor(clock() / 10000)
    if (windows.at(-1)?.t !== t) windows.push({ t, logins: 0, errors: 0, disconnected: 0 })
    while (windows.length > 30 || windows[0].t < t - 29) windows.shift()
    return windows.at(-1)
  }
  return {
    add(name) {
      bucket()[name]++
    },
    snapshot() {
      p.snapshots++
    },
    step(gap, cost) {
      p.tick = clock()
      p.ticks++
      n++
      if (gap > 100) slow++
      peak = Math.max(peak, cost)
    },
    saved() {
      p.saved = clock()
      p.saves++
    },
    publish(game, feedOK) {
      if (busy) return
      busy = true
      try {
        bucket()
        const sum = (k) => windows.reduce((v, b) => v + b[k], 0)
        const data = JSON.stringify({
          ...p,
          at: clock(),
          feedOK,
          slow: n ? Math.round((slow * 1000) / n) / 10 : 0,
          peakMs: Math.round(peak),
          logins: sum('logins'),
          errors: sum('errors'),
          disconnected: sum('disconnected'),
          overdue: clock() - game.events.data?.active?.expires > 60000,
        })
        n = slow = peak = 0
        fs.writeFile(file + '.tmp', data, { mode: 0o640 }, (err) => {
          if (err) {
            busy = false
            return
          }
          fs.chmod(file + '.tmp', 0o640, (err) => {
            if (err) {
              busy = false
              return
            }
            fs.rename(file + '.tmp', file, () => {
              busy = false
            })
          })
        })
      } catch {
        busy = false
      }
    },
  }
}
