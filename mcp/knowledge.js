import fs from 'node:fs'
import { z } from 'zod'
const { version, names, rows } = JSON.parse(fs.readFileSync(new URL('./knowledge.json', import.meta.url)))
const normalize = (s) => s.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replaceAll('ß', 'ss')
const stop = new Set(
  'mit ich mein kann man wie fur eine einen das den ein die der und ist sind muss bei auf machen brauche welche gibt bekomme finde was von mir'.split(
    ' ',
  ),
)
const index = rows.map((row) => ({ ...row, search: normalize(row.text), title: normalize(row.section) }))
const info = { spielversion: version, quelle: 'https://eichenwacht.klue.de/handbuch' }
const result = (value) => ({
  structuredContent: value,
  content: [{ type: 'text', text: JSON.stringify(value) }],
})
const paging = {
  offset: z.number().int().min(0).max(5000).default(0),
  limit: z.number().int().min(1).max(20).default(8),
}
const query = z.string().trim().min(1).max(120)
function search(input, onlyItems) {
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
export function knowledge(mcp, annotations) {
  const tool = (name, description, inputSchema, run) =>
    mcp.registerTool(name, { description, inputSchema, annotations }, (args) => result(run(args)))
  tool(
    'spielregeln',
    'Öffentliches Spielwissen nach deutschen Stichworten durchsuchen, z. B. Angeln, Hausbau, Feuerkugel, Gilden. Erkläre anhand der Treffer und nenne die Spielversion.',
    { suche: query, ...paging },
    (args) => search(args, false),
  )
  tool(
    'gegenstaende',
    'Gegenstandskatalog mit deutschen und englischen Namen. Ohne Suche alle Namen seitenweise. Für Rezepte und Werte den deutschen Namen mit gegenstand_details nachschlagen.',
    { suche: query.optional(), ...paging },
    (args) => {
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
    (args) => search(args, true),
  )
}
