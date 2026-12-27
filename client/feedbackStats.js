export const topics = {
  overall: ['Gesamtbewertung', 'Overall rating'],
  atmosphere: ['Spielatmosphäre', 'Atmosphere'],
  world: ['Grafik und Spielwelt', 'Graphics and world'],
  sound: ['Musik und Sound', 'Music and sound'],
  controls: ['Bedienung und Steuerung', 'Controls and interface'],
  start: ['Einstieg und Verständlichkeit', 'Getting started'],
  combat: ['Kampfsystem', 'Combat'],
  characters: ['KI-Figuren und Gespräche', 'AI characters and conversations'],
  fun: ['Spielspaß und Langzeitmotivation', 'Fun and lasting appeal'],
  difficulty: ['Schwierigkeit', 'Difficulty'],
}
export const levels = [
  ['Viel zu leicht', 'Zu leicht', 'Genau richtig', 'Zu schwer', 'Viel zu schwer'],
  ['Much too easy', 'Too easy', 'Just right', 'Too hard', 'Much too hard'],
]
export const states = ['new', 'read', 'working', 'done']
const day = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Berlin' })
export const dateKey = time => day.format(time)
export function selectRows(rows, { days = 30, kind, version, topic, since, state }, now = Date.now()) {
  const first = dateKey(Date.parse(dateKey(now)) + 43200000 - (days - 1) * 86400000)
  return rows.filter(r => r.date >= first && (!kind || kind === r.kind) &&
    (!version || r.version === version) && (!topic || r.ratings[topic]) &&
    (!since || r.at > Date.parse(since)) && (!state || r.state === state))
}
export function summary(rows) {
  const scores = {}
  for (const key of Object.keys(topics)) {
    const bins = [0, 0, 0, 0, 0]
    let n = 0, sum = 0
    for (const row of rows) {
      const v = row.ratings[key]
      if (v) { bins[v - 1]++; n++; sum += v }
    }
    scores[key] = { n, bins, mean: n && key !== 'difficulty' ? Math.round(sum * 100 / n) / 100 : null }
  }
  return { count: rows.length, scores }
}
export function trend(rows, field, topic) {
  const groups = new Map()
  for (const row of rows) {
    if (!groups.has(row[field])) groups.set(row[field], [])
    groups.get(row[field]).push(row)
  }
  return [...groups].map(([key, group]) => ({ key, count: group.length, ...summary(group).scores[topic] }))
}
