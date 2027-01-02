const site = 'https://status.stackit.cloud'
const component = 'mwwy22cnv0ml'
const states = new Map([
  ['operational', 'betriebsbereit'],
  ['under_maintenance', 'in Wartung'],
  ['degraded_performance', 'eingeschränkte Leistung'],
  ['partial_outage', 'Teilausfall'],
  ['major_outage', 'größerer Ausfall'],
])
const phases = new Map([
  ['investigating', 'in Untersuchung'],
  ['identified', 'Ursache laut Anbieter identifiziert'],
  ['monitoring', 'unter Beobachtung'],
])
const affected = (item) =>
  typeof item.id === 'string' &&
  /^[a-z0-9]{12}$/.test(item.id) &&
  item.components?.some((c) => c.id === component)
const url = (item) => site + '/incidents/' + item.id
const iso = (t) => new Date(t).toISOString()
const local = new Intl.DateTimeFormat('de-DE', {
  timeZone: 'Europe/Berlin',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  timeZoneName: 'short',
})

// Project only known fields. Never pass status page prose or third-party URLs to DOT or the agent.
export function projectStatus(data) {
  const model = data.components.find((c) => c.id === component && c.name === 'AI Model Serving')
  if (data.page?.id !== '1s5n5g5wh9fr' || !states.has(model?.status)) throw Error('Status unbekannt')
  const wartungen = []
  for (const item of data.scheduled_maintenances) {
    if (!['in_progress', 'verifying'].includes(item.status) || !affected(item)) continue
    const start = Date.parse(item.scheduled_for),
      end = Date.parse(item.scheduled_until)
    if (!(start < end)) continue
    wartungen.push({ gpu: /\bGPU\b/i.test(item.name), von: iso(start), bis: iso(end), quelle: url(item) })
  }
  const stoerungen = []
  for (const item of data.incidents) {
    if (!phases.has(item.status) || !affected(item)) continue
    const start = Date.parse(item.started_at || item.created_at)
    if (Number.isFinite(start)) stoerungen.push({ von: iso(start), status: item.status, quelle: url(item) })
  }
  return { status: model.status, wartungen: wartungen.slice(0, 5), stoerungen: stoerungen.slice(0, 5) }
}

export async function pollStatus(j, request = fetch) {
  let data
  try {
    const response = await request(site + '/api/v2/summary.json', {
      redirect: 'error',
      signal: AbortSignal.timeout(8000),
      cache: 'no-store',
    })
    if (!response.ok || Number(response.headers.get('age')) > 300) throw Error()
    let bytes = 0
    const chunks = []
    for await (const chunk of response.body) {
      bytes += chunk.length
      if (bytes > 1048576) throw Error()
      chunks.push(chunk)
    }
    data = projectStatus(JSON.parse(Buffer.concat(chunks).toString()))
  } catch {
    data = { status: 'unbekannt' }
  }
  j.sample('stackit', data)
}

export function recentStatus(sample, now) {
  const age = now - Date.parse(sample?.at)
  return age >= 0 && age <= 300000 ? sample : { status: 'unbekannt' }
}

export function modelFinding(h, provider) {
  const at = h.modelLast
  const knownTime = Number.isSafeInteger(at) && at > 0 && at <= h.logTime && h.logTime - at <= 301000
  const label = provider ? 'STACKIT AI Model Serving' : 'KI-Modell'
  const signal =
    label +
    ' · ' +
    h.modelErrors +
    (h.modelErrors === 1 ? ' fehlgeschlagener Modellaufruf' : ' fehlgeschlagene Modellaufrufe') +
    ' in fünf Minuten' +
    (knownTime ? ', zuletzt ' + local.format(at) : '') +
    '.'
  if (!provider) return signal + ' Ursache offen.'
  if (provider.status === 'unbekannt') return signal + ' STACKIT-Status unbekannt. Ursache offen.'
  const outage = knownTime && provider.stoerungen.find((i) => Date.parse(i.von) <= at)
  const maintenance =
    knownTime && provider.wartungen.find((m) => Date.parse(m.von) <= at && at < Date.parse(m.bis))
  const notes = [signal]
  if (outage)
    notes.push(
      'STACKIT meldet eine Störung des Modelldienstes (' + phases.get(outage.status) + '). ' + outage.quelle,
    )
  if (maintenance)
    notes.push(
      'STACKIT meldet eine geplante ' +
        (maintenance.gpu ? 'GPU-' : '') +
        'Wartung für AI Model Serving vom ' +
        local.format(Date.parse(maintenance.von)) +
        ' bis ' +
        local.format(Date.parse(maintenance.bis)) +
        '. ' +
        maintenance.quelle,
    )
  if (outage || maintenance) notes.push('Zeitlicher Zusammenhang plausibel, Ursache unbestätigt.')
  else
    notes.push(
      'STACKIT-Komponentenstatus beim Abruf „' +
        states.get(provider.status) +
        '“. Keine zeitlich zugeordnete Anbietermeldung. Ursache offen. ' +
        site +
        '/',
    )
  return notes.join(' ')
}
