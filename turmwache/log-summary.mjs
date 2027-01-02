// Runs on the game VM. Never put raw message bodies, unit names or addresses
// into the sample. The classifications are hints, not confirmed causes.
const categories = [
  ['speicher', /oom[-_ ]|out of memory|killed process|cannot allocate memory/i],
  ['io', /i\/o error|read-only file system|no space left|ext4-fs error|nvme.*error/i],
  [
    'netz',
    /network is unreachable|connection (refused|reset|timed out)|dns|name resolution|no route to host/i,
  ],
  ['dienst', /failed to start|failed with result|main process exited|start request repeated/i],
]
export function summarize(lines) {
  const result = {
    gesamt: 0,
    speicher: 0,
    io: 0,
    netz: 0,
    dienst: 0,
    sonstige: 0,
    begrenzt: lines.length > 200,
  }
  for (const line of lines.slice(-200)) {
    const msg = JSON.parse(line).MESSAGE
    const key = categories.find(([, re]) => typeof msg === 'string' && re.test(msg))?.[0] ?? 'sonstige'
    result[key]++
    result.gesamt++
  }
  return result
}

// journalctl -o short-unix. Retain neither the raw line nor the host name.
export function serviceSignals(lines) {
  let modelErrors = 0,
    speechErrors = 0,
    modelLast = null
  for (const line of lines) {
    if (line.includes('Modelldienst nicht erreichbar')) {
      modelErrors++
      const stamp = /^(\d+)\.\d+\s/.exec(line)
      if (stamp) modelLast = Math.max(modelLast, Number(stamp[1]) * 1000)
    } else if (/Sprach.*(Fehler|nicht verfügbar)/.test(line)) speechErrors++
  }
  return { modelErrors, modelLast, speechErrors }
}
