// The game socket is authenticated. Never submit dialogue to a second service.
export function voiceStream(send, play, message, retryLocal) {
  let serial = 0,
    current
  const queue = []
  function next() {
    if (current || !queue.length) return
    const line = queue.shift(),
      clip = ++serial
    const controller = new AbortController()
    const timer = setTimeout(() => finish(clip, true), 60000)
    current = { clip, controller, timer, ...line }
    message('Sprachausgabe wird vorbereitet …')
    send({ op: 'read', clip, id: line.id, text: line.text })
  }
  function finish(clip, error) {
    if (current?.clip !== clip) return
    clearTimeout(current.timer)
    current = null
    message(error ? 'Stimme gerade nicht verfügbar. Versuch es über „Anhören“ erneut.' : '')
    next()
  }
  return {
    enqueue(id, text, rate) {
      if (queue.length >= 20) return
      queue.push({ id, text, rate })
      next()
    },
    async receive({ clip, bytes, retryLocal: allowed }) {
      if (!current || current.clip !== clip || current.playing) return
      clearTimeout(current.timer)
      if (!bytes && (!allowed || !retryLocal)) return finish(clip, true)
      current.playing = true
      message('')
      try {
        if (!bytes) {
          const ok = await retryLocal(current.id, current.text, current.controller.signal)
          return finish(clip, !ok)
        }
        const mp3 = Uint8Array.from(atob(bytes), (c) => c.charCodeAt(0))
        await play(mp3.buffer, current.rate, current.controller.signal)
        finish(clip)
      } catch {
        finish(clip, true)
      }
    },
    stop() {
      queue.length = 0
      if (!current) return
      clearTimeout(current.timer)
      current.controller.abort()
      current = null
      message('')
    },
  }
}
