import fs from 'node:fs'
import { z } from 'zod'
import { join, basename } from 'node:path'
import { gameVersion, releaseId, validate } from './bundle.js'

const normalize = (s) => s.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replaceAll('ß', 'ss')
const stop = new Set(
  'mit ich mein kann man wie fur eine einen das den ein die der und ist sind muss bei auf machen brauche welche gibt bekomme finde was von mir'.split(
    ' ',
  ),
)
function prepare(data) {
  const index = data.rows.map(row => ({ ...row, search: normalize(row.text), title: normalize(row.section) }))
  return { index, names: data.names, build: data.build, version: data.version }
}

// Shared by all sessions. Files are immutable per build and published by atomic rename.
export function knowledgeStore(root, cache) {
  let active, stamp
  if (cache && fs.existsSync(cache)) {
    try {
      active = prepare(validate(JSON.parse(fs.readFileSync(cache, 'utf8'))))
    } catch {
      console.warn('Lokale Wissenssicherung ungültig')
    }
  }
  active ??= prepare(validate(JSON.parse(fs.readFileSync(new URL('./knowledge.json', import.meta.url)))))
  return (live) => {
    const serverversion = typeof live === 'string' && gameVersion.test(live) ? live : null
    let aktuell = false
    try {
      const build = basename(fs.readlinkSync(join(root, 'current')))
      if (!releaseId.test(build)) throw Error('Build fehlt')
      const file = join(root, 'knowledge', build + '.json')
      const stat = fs.lstatSync(file)
      if (!stat.isFile() || stat.size > 8 * 1024 * 1024) throw Error('Wissensdatei ungültig')
      const key = [build, stat.ino, stat.ctimeMs, stat.size, serverversion].join(':')
      if (key !== stamp) {
        const raw = fs.readFileSync(file, 'utf8')
        const data = validate(JSON.parse(raw), build)
        if (data.version !== serverversion) throw Error('Spielwechsel noch nicht bestätigt')
        const next = prepare(data)
        if (cache) {
          fs.writeFileSync(cache + '.tmp', raw, { mode: 0o600 })
          fs.renameSync(cache + '.tmp', cache)
        }
        active = next
        stamp = key
      }
      aktuell = true
    } catch {
      // Keep the last validated index, including during rollout, rollback and restart.
    }
    const info = {
      spielversion: active.version, serverversion, aktuell,
      quelle: 'https://eichenwacht.klue.de/handbuch',
      ...(!aktuell && { hinweis: 'Wissensstand nicht bestätigt. Angaben können veraltet sein.' }),
    }
    return { ...active, info }
  }
}
const result = (value) => ({
  structuredContent: value,
  content: [{ type: 'text', text: JSON.stringify(value) }],
})
const paging = {
  offset: z.number().int().min(0).max(5000).default(0),
  limit: z.number().int().min(1).max(20).default(8),
}
const query = z.string().trim().min(1).max(120)
function search(input, onlyItems, { index, info }) {
  const q = normalize(input.suche)
  const terms = [...new Set(q.split(/[^a-z0-9]+/).filter((t) => t.length >= 2 && !stop.has(t)))]
  const found = []
  for (const row of index) {
    if (onlyItems && !row.item) continue
    let score = row.search.includes(q) ? 15 : 0
    for (const term of terms) {
      if (row.search.includes(term)) score += 5
      if (row.title.includes(term)) score += 2
    }
    if (score) found.push({ score, row })
  }
  found.sort((a, b) => b.score - a.score)
  return {
    ...info,
    gesamt: found.length,
    treffer: found
      .slice(input.offset, input.offset + input.limit)
      .map(({ row }) => ({ kapitel: row.section, inhalt: row.text })),
  }
}
export function knowledge(mcp, annotations, current) {
  const tool = (name, description, inputSchema, run) =>
    mcp.registerTool(name, { description, inputSchema, annotations }, (args) => result(run(args, current())))
  tool(
    'wissensstand',
    'Vergleicht die Version des Regelwissens mit dem laufenden Spiel. Bei aktuell=false auf mögliche Abweichungen hinweisen.',
    {},
    (_, { info, index, names }) => ({ ...info, eintraege: index.length, gegenstaende: names.length }),
  )
  tool(
    'spielregeln',
    'Öffentliches Spielwissen nach deutschen Stichworten durchsuchen, z. B. Angeln, Hausbau, Feuerkugel, Gilden. Erkläre anhand der Treffer und nenne die Spielversion.',
    { suche: query, ...paging },
    (args, data) => search(args, false, data),
  )
  tool(
    'gegenstaende',
    'Gegenstandskatalog mit deutschen und englischen Namen. Ohne Suche alle Namen seitenweise. Für Rezepte und Werte den deutschen Namen mit gegenstand_details nachschlagen.',
    { suche: query.optional(), ...paging },
    (args, { names, info }) => {
      const term = normalize(args.suche || '')
      const found = names.filter((r) => normalize(r.name + ' ' + r.en).includes(term))
      return {
        ...info,
        gesamt: found.length,
        gegenstaende: found.slice(args.offset, args.offset + args.limit),
      }
    },
  )
  tool(
    'gegenstand_details',
    'Rezepte, Zutaten, Fundorte, Ränge, Ausrüstung und Boni zu einem deutschen Gegenstandsnamen, z. B. Heiltrank oder Bartaxt.',
    { suche: query, ...paging },
    (args, data) => search(args, true, data),
  )
}
