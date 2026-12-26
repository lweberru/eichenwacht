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
