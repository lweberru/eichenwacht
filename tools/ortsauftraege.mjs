// Run against a private, local save. Never print account or character data.
import { readFileSync } from 'node:fs'
import { regions } from '../client/reputation.js'

if (!process.argv[2]) throw Error('Bitte eine lokale Spielstandsicherung angeben.')
const { regionalStats = {} } = JSON.parse(readFileSync(process.argv[2], 'utf8'))
const rows = []
for (const [key, r] of Object.entries(regionalStats).sort()) {
  const [group, city, tier, role] = key.split('/')
  if (
    !['KI', 'Spieler'].includes(group) ||
    !regions.some((o) => o.name === city) ||
    !/^[0-4]$/.test(tier) ||
    !['craft', 'scout', 'gather', 'hunt', 'peace', 'patrol'].includes(role)
  )
    continue
  rows.push({
    Gruppe: group,
    Ort: city,
    Stufe: Number(tier) + 1,
    Weg: role,
    Annahmen: r.started,
    Abbrüche: r.cancelled,
    Abgaben: r.finished,
    Zeitproben: r.timed,
    'Ø min': r.timed ? (r.ms / 60000 / r.timed).toFixed(2) : '–',
    'Gold/min': r.ms ? ((r.gold * 60000) / r.ms).toFixed(1) : '–',
  })
}
if (rows.length) console.table(rows)
else console.log('Noch keine regionalen Aufträge in dieser Sicherung erfasst.')
