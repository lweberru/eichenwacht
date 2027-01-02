import fs from 'node:fs'
import { createHash } from 'node:crypto'
import { catalog } from '../client/martialEconomy.js'
import { t } from './language.js'
import { guideRows } from '../client/guideRows.js'
import { lookupHandbook } from './handbookKnowledge.js'

// The publisher prepares this immutable, public file before switching releases.
// An individual server can instead use the manuals in its own checkout.
function publicRows() {
  const root = new URL('../', import.meta.url)
  const build = root.pathname.split('/').at(-2)
  if (/^[a-f0-9]{64}$/.test(build)) {
    try {
      const file = new URL('../knowledge/' + build + '.json',root)
      const {schema,build:id,version,names,rows,checksum} = JSON.parse(fs.readFileSync(file,'utf8'))
      const digest = createHash('sha256').update(JSON.stringify({schema,build:id,version,names,rows})).digest('hex')
      if (schema===1 && id===build && digest===checksum && Array.isArray(rows) && rows.length &&
          rows.every(row=>typeof row.text==='string' && typeof row.section==='string')) return rows
    } catch { /* Optional on independent servers. */ }
  }
  const manual = new URL('HANDBUCH.md',root)
  const guide = new URL('client/handbuch.html', root)
  const html = fs.existsSync(guide) ? fs.readFileSync(guide, 'utf8') : ''
  return guideRows(fs.existsSync(manual) ? fs.readFileSync(manual,'utf8') : '',html)
}

const fold = s => s.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replaceAll('ß','ss')
const skip = new Set(('wer wie was wo wann warum welche welchen welcher welches ich du wir ihr sie noch bitte '+
  'bin schon einmal dann funktioniert damit oder und ein eine einer einen der dem die das des den bei zum zur mit habe mich mal '+
  'war warst ist sind muss man kann kannst bekomme brauche finde mir auf von fur the how what where when '+
  'can you for and are about tell est les une des pour comment que con como los las del').split(' '))
const terms = s => [...new Set(fold(s).split(/[^a-z0-9]+/).filter(t=>t.length>=3&&!skip.has(t)))]
const aliases = {guild:'gilde',guilde:'gilde',gremio:'gilde',guildhall:'gildenhaus',house:'haus',maison:'haus',
  casa:'haus',key:'schlussel',cle:'schlussel',llave:'schlussel',inn:'wirtshaus',tavern:'wirtshaus',
  taverne:'wirtshaus',taberna:'wirtshaus',runes:'runen',runas:'runen',craft:'herstellung',recipe:'rezept'}
let index, translations
function itemNames() {
  const names = new Map()
  for (const name of Object.values(catalog(true).names)) {
    for (const lang of ['en','fr','es']) {
      const phrase = fold(t(name,lang))
      if (phrase !== fold(name) && phrase.length >= 4) names.set(phrase,fold(name))
    }
  }
  return names
}
function guideHits(text) {
  translations ??= itemNames()
  const query = ' '+fold(text).replace(/[^a-z0-9]+/g,' ')+' '
  const items = []
  for (const [phrase,name] of translations) {
    if (query.includes(' '+phrase+' ')) items.push(name)
  }
  const words = terms([...items,text].join(' ')).slice(0,20).map(w=>Object.hasOwn(aliases,w)?aliases[w]:w)
  if (!words.length) return []
  index ??= publicRows().map(({section,text})=>({section,text,title:fold(section),body:fold(text)}))
  const hits = []
  for (const row of index) {
    let score = 0
    for (const word of words) {
      if (row.body.includes(word)) score += Math.min(word.length,12) + (row.body.includes(' '+word+' ') ? 3 : 0)
      if (row.title.includes(word)) score += 4
    }
    if (score) hits.push({score,row})
  }
  return hits.sort((a,b)=>b.score-a.score).slice(0,4).map(({row})=>row.section+' · '+row.text)
}

// Keep NPC expertise local. Adventurers can look up all species and rules.
// Reuse only the question from the same already-scoped dialogue.
export function agentKnowledge(text, history) {
  if (!text) return
  const last = history?.at(-1)?.frage
  const facts = lookupHandbook(text,3) || []
  const rows = guideHits(text)
  const extra = last && (terms(text).length<3 || !rows.length) ? guideHits(last) : []
  const result = [...new Set([...facts.slice(0,2), ...extra.slice(0,1), ...rows, ...facts.slice(2), ...extra])]
  if (result.length) return result.slice(0,5).map(line=>line.slice(0,430))
}
