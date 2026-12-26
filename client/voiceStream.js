// The game socket is authenticated. Never submit dialogue to a second service.
// Keep IDs unique even when the narrator reconnects during a late reply.
let serial = 0

export function voiceStream(send, play, message, retryLocal) {
  const queue = []
  function request(line) {
    line.clip = ++serial
    line.timer = setTimeout(() => receive({ clip: line.clip }), 60000)
    send({ op: 'read', clip: line.clip, id: line.id, text: line.text })
  }

  // At most the current line and its immediate successor have been requested.
  // Local device speech and players without a scheduling clock stay sequential.
  function advance() {
    while (queue[0]?.finished) {
      const line = queue.shift()
      if (line.failed) message('Stimme gerade nicht verfügbar. Versuch es über „Anhören“ erneut.')
    }
    const [head, next] = queue
    if (!head) return
    if (!head.received) {
      if (!head.waiting) {
        head.waiting = true
        message('Sprachausgabe wird vorbereitet …')
      }
      if (!head.clip) request(head)
      return
    }
    if (head.waiting) {
      head.waiting = false
      message('')
    }
    if (!head.playing) return start(head)
    if (!next || head.local) return
    if (!next.clip) request(next)
    if (head.scheduled && next.received && !next.playing && !next.finished && !next.local)
      return start(next)
  }

  async function start(line) {
    line.playing = true
    const signal = line.controller.signal
    try {
      if (line.local) {
        line.failed = !await retryLocal(line.id, line.text, signal)
      } else {
        const bytes = line.bytes
        delete line.bytes
        const playback = play(bytes, line.rate, signal, () => {
          // The audio clock now knows the first free instant after this clip.
          line.scheduled = true
          if (!signal.aborted && queue[0] === line) advance()
        })
        if (queue[0] === line) advance()
        await playback
      }
    } catch {
      line.failed = true
    } finally {
      line.finished = true
      if (!signal.aborted && queue[0] === line) advance()
    }
  }

  function receive({ clip, bytes, retryLocal: allowed }) {
    const line = queue.find(q => q.clip !== undefined && q.clip === clip)
    if (!line || line.received) return
    clearTimeout(line.timer)
    line.received = true
    if (bytes) {
      try {
        line.bytes = Uint8Array.from(atob(bytes), c => c.charCodeAt(0)).buffer
      } catch {
        line.failed = true
      }
    } else if (allowed && retryLocal) line.local = true
    else line.failed = true
    if (line.failed) line.finished = true
    return advance()
  }

  return {
    hasGroup: group => queue.some(line => line.group === group),
    enqueue(id, text, rate, group) {
      if (queue.length >= 21) return
      queue.push({ id, text, rate, group, controller: new AbortController() })
      advance()
    },
    receive,
    stop() {
      if (!queue.length) return
      for (const line of queue.splice(0)) {
        clearTimeout(line.timer)
        line.controller.abort()
      }
      message('')
    },
  }
}
