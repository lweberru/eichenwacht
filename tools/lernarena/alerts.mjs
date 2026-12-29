// Offline review thresholds only. No classification can authorize release.
export function alerts(row, baseline) {
  const {wins,n,ms} = row
  const delta = (wins - baseline.wins) / n
  const flags = []
  if (delta > .1 || (row.loss < baseline.loss * .5 && delta >= 0)) flags.push('Stärke prüfen')
  if (delta < -.1 || row.timeout/n > .1 || wins === 0) flags.push('Schwäche prüfen')
  if (row.mana > baseline.mana * 1.3) flags.push('Mana')
  if (ms < 300) flags.push('Tempo')
  return flags.join(', ') || 'weiter testen'
}
