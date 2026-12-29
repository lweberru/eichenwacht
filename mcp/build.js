import { guideRows } from '../client/guideRows.js'
// Package public rules for a game build or the standalone MCP fallback.
import { pack } from './bundle.js'
import fs from 'node:fs'
import { catalog } from '../client/martialEconomy.js'
import { t } from '../client/i18n.js'

const load = (name) => fs.readFileSync(new URL('../' + name, import.meta.url), 'utf8')
fs.writeFileSync(new URL('./feedbackStats.js', import.meta.url), load('client/feedbackStats.js'))
const version = JSON.parse(load('package.json')).version
const names = Object.values(catalog(true).names).map((name) => ({ name, en: t(name, 'en') }))
const rows = guideRows(load('HANDBUCH.md'), load('client/handbuch.html'))
fs.writeFileSync(new URL('./knowledge.json', import.meta.url), JSON.stringify(pack(process.argv[2] || 'bundled', version, names, rows)))
console.log('Spielwissen', version, names.length, 'Gegenstände', rows.length, 'Einträge')
