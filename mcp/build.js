// Bundle public reference material once per MCP release, never ship game data files.
import fs from 'node:fs'
import { catalog } from '../client/martialEconomy.js'
import { t } from '../client/i18n.js'

const load = (name) => fs.readFileSync(new URL('../' + name, import.meta.url), 'utf8')
fs.writeFileSync(new URL('./feedbackStats.js', import.meta.url), load('client/feedbackStats.js'))
const version = JSON.parse(load('package.json')).version
const names = Object.values(catalog(true).names).map((name) => ({ name, en: t(name, 'en') }))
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
const [guide, privateSection] = load('HANDBUCH.md').split('\n## Adminbefehle')
if (!privateSection) throw Error('Handbuchgrenze prüfen')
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
for (const part of load('client/handbuch.html').matchAll(
  /<section id="[^"]+" class="doc-section">([\s\S]*?)<\/section>/g,
)) {
  const title = plain(part[1].match(/<h2>(.*?)<\/h2>/)?.[1] || '')
  for (const p of part[1].matchAll(/<(p|li|tr)>([\s\S]*?)<\/\1>/g)) add(title, plain(p[2]))
}
if (names.length < 250 || rows.length < 700) throw Error('Spielwissen unvollständig')
fs.writeFileSync(new URL('./knowledge.json', import.meta.url), JSON.stringify({ version, names, rows }))
console.log('Spielwissen', version, names.length, 'Gegenstände', rows.length, 'Einträge')
