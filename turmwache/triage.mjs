// Treat GitHub text as untrusted. Only issue numbers and locally classified
// categories reach the journal. Nothing from the issue goes to the model.
export function classify(text) {
  if (
    /token|passwort|sicherheit|secret|schwachstell|exploit|security|account|credential|@|https?:\/\//i.test(
      text,
    )
  )
    return 'vertraulich'
  if (/eigene[rn]? (server|welt)|self.host|localhost|vorschlag|feature request/i.test(text))
    return 'außerhalb'
  if (
    /ausfall|offline|down\b|nicht erreichbar|niemand|timeout|laggt|stürzt ab|absturz|ruckel|erreichbarkeit|auslastung|backup|zertifikat|disconnect|error 50[0234]|cannot connect|keine verbindung|connection refused/i.test(
      text,
    )
  )
    return 'Betriebsverdacht'
  return 'Bug oder unklar'
}
const root = 'https://api.github.com/repos/lweberru/eichenwacht/'
async function list(path) {
  const r = await fetch(root + path, {
    headers: { 'user-agent': 'Eichenwacht-Turmwache/1' },
    signal: AbortSignal.timeout(8000),
    redirect: 'error',
  })
  if (!r.ok) throw Error()
  return { rows: await r.json(), more: (r.headers.get('link') || '').includes('rel="next"') }
}
export async function github(j) {
  try {
    let count = 0
    for (const kind of ['issues', 'issues/comments']) {
      const cursor = j.memory(kind)
      const since = cursor ? '&since=' + encodeURIComponent(new Date(+cursor - 1000).toISOString()) : ''
      let watermark = Number(cursor) || 0
      for (let page = 1; page <= 4; page++) {
        const { rows, more } = await list(
          kind + '?state=open&per_page=100&sort=updated&direction=asc&page=' + page + since,
        )
        for (const row of rows) {
          const time = Date.parse(row.updated_at)
          watermark = Math.max(watermark, time)
          if (row.pull_request || row.user?.type === 'Bot') continue
          const number = row.number ?? Number(row.issue_url?.split('/').pop())
          if (!Number.isSafeInteger(number) || !Number.isSafeInteger(row.id)) continue
          const key = kind + ':' + row.id
          if (j.memory(key) === row.updated_at) continue
          if (!row.number) {
            const meta = await fetch(root + 'issues/' + number, {
              signal: AbortSignal.timeout(6000),
              redirect: 'error',
            })
            if (!meta.ok) throw Error()
            const issue = await meta.json()
            if (issue.pull_request || issue.state !== 'open') {
              j.remember(key, row.updated_at)
              continue
            }
          }
          const category = classify((row.title || '') + ' ' + (row.body || ''))
          const alerts = j
            .access('updates')
            .offen.filter((i) => i.status === 'offen')
            .map((i) => 'EW-' + i.fall)
          j.event(
            null,
            'GitHub #' + number,
            category +
              (category === 'Betriebsverdacht'
                ? ' · offene Fälle zur Prüfung: ' + (alerts.join(', ') || 'keine')
                : ''),
          )
          j.remember(key, row.updated_at)
          count++
        }
        if (!more) break
        if (page === 4) throw Error()
      }
      j.remember(kind, watermark || Date.now())
    }
    j.sample('github', { ok: true, neu: count })
    j.check('GitHub', false)
  } catch {
    j.sample('github', { ok: false })
    j.check('GitHub', true, 'Issue-Abruf unvollständig', 120000)
  }
}
