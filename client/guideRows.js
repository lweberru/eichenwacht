import { catalog } from './skillCatalog.js'

// Both the game and MCP use this public subset. Keep operator material out.
export function guideRows(markdown, html) {
  html = html.replaceAll('{{skills}}', String(Object.keys(catalog).length))
  const rows = []
  function add(section, text, item = false) {
    if (
      text &&
      !/admin|\/test\b|\/beta\b|serververwaltung|passwort|wiederherstellungscode|statistik|mcp_reader/i.test(
        text,
      )
    )
      rows.push({ section, text, item })
  }
  const [guide, privateSection] = markdown.split('\n## Adminbefehle')
  if (markdown && !privateSection) throw Error('Handbuchgrenze prüfen')
  const itemSection =
    /^(Rezepte|Ausrüstung|Setboni|Kräuter|Tränke|Runen auf|Mythische|Einrichtung|Hausbau|Private Boote|Sortiment)/
  let section, header
  for (const line of guide.split('\n')) {
    if (line.startsWith('## ')) {
      section = line.slice(3)
      header = null
      continue
    }
    if (!section || !line.trim()) continue
    if (line.startsWith('|')) {
      const parts = line
        .slice(1, -1)
        .split('|')
        .map((s) => s.trim())
      if (!header) {
        header = parts
        continue
      }
      if (parts[0].startsWith('---')) continue
      add(section, parts.map((v, i) => header[i] + ': ' + v).join(' · '), itemSection.test(section))
    } else {
      header = null
      add(section, line.replaceAll('**', ''))
    }
  }
  const plain = (s) =>
    s
      .replace(/<[^>]+>/g, ' ')
      .replaceAll('&amp;', '&')
      .replace(/\s+/g, ' ')
      .trim()
  for (const part of html.matchAll(
    /<section id="[^"]+" class="doc-section">([\s\S]*?)<\/section>/g,
  )) {
    const title = plain(part[1].match(/<h2>(.*?)<\/h2>/)?.[1] || '')
    for (const p of part[1].matchAll(/<(p|li|tr)>([\s\S]*?)<\/\1>/g)) add(title, plain(p[2]))
  }
  return rows
}
