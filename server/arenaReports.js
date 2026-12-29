import fs from 'node:fs'
import { createPublicKey, verify } from 'node:crypto'

const seed = JSON.parse(fs.readFileSync(new URL('./arenaHistory.json', import.meta.url)))
const groups = [
  'solo',
  'soloMage',
  'group',
  'champion',
  'early',
  'advanced',
  'open',
  'obstacle',
  'wolf',
  'bear',
  'orc',
]
const strategies = ['net', 'reference', 'teacher', 'passive']
const count = (n, max) => Number.isSafeInteger(n) && n >= 0 && n <= max

// Only synthetic, bounded statistics. Neither arbitrary text nor model files belong here.
function courseOK(c, series) {
  const limits = {
    solo: 384,
    group: 192,
    champion: 192,
    intact: 768,
    melee: 240,
    ranged: 96,
    magic: 48,
    parent: series - 1,
    warnings: 64,
  }
  return (
    c &&
    Object.keys(c).length === (Object.hasOwn(c, 'chase') ? 14 : 13) &&
    (!Object.hasOwn(c, 'chase') || count(c.chase, 900)) &&
    series >= 10 &&
    Object.entries(limits).every(([key, limit]) => count(c[key], limit)) &&
    c.melee + c.ranged + c.magic === c.solo &&
    c.intact <= c.solo + c.group + c.champion &&
    c.practices === 1536 &&
    typeof c.advance === 'boolean' &&
    (c.advance ? c.reason === 'improved' : ['balance', 'uncertain'].includes(c.reason)) &&
    ['solo', 'group', 'champion', 'open', 'obstacle'].includes(c.focus)
  )
}

export function validReport(r) {
  if (
    !r ||
    Object.keys(r).length !== (Object.hasOwn(r, 'course') ? 6 : 5) ||
    (Object.hasOwn(r, 'course') && (r.plan !== 'field' || !courseOK(r.course, r.series))) ||
    !count(r.series, 4000) ||
    !['classic', 'rescue', 'mana', 'field', 'hunt'].includes(r.plan) ||
    !count(r.training, 20000) ||
    typeof r.low !== 'boolean' ||
    !Array.isArray(r.rows) ||
    r.rows.length > 32
  )
    return false
  const byGroup = new Map()
  for (const v of r.rows) {
    if (
      !v ||
      !groups.includes(v.group) ||
      !strategies.includes(v.name) ||
      !count(v.n, 20000) ||
      !v.n ||
      !count(v.won, v.n) ||
      !count(v.deaths, 4 * v.n)
    )
      return false
    for (const k of Object.keys(v)) {
      if (['group', 'name', 'n', 'won', 'deaths'].includes(k)) continue
      if (
        !['lost_tank', 'critical', 'meditations', 'sideSteps', 'rejected'].includes(k) ||
        !count(v[k], v.n * 4000)
      )
        return false
    }
    const group = byGroup.get(v.group) || new Map()
    if (group.has(v.name)) return false
    group.set(v.name, v.n)
    byGroup.set(v.group, group)
  }
  const main = r.plan === 'hunt' ? ['wolf', 'bear', 'orc'] : ['solo', 'group', 'champion']
  return (
    main.every((k) => byGroup.has(k)) &&
    (r.plan !== 'hunt' || byGroup.size === 3) &&
    [...byGroup.values()].every((g) => g.has('net') && g.has('teacher') && new Set(g.values()).size === 1)
  )
}

export function arenaReports(file) {
  const name = file + '.arena.json'
  const extra = fs.existsSync(name) ? JSON.parse(fs.readFileSync(name, 'utf8')) : []
  const series = new Map([...seed, ...extra].filter(validReport).map((r) => [r.series, r]))
  let cache
  const publicFile = file + '.arena.pub'
  const key = fs.existsSync(publicFile) ? createPublicKey(fs.readFileSync(publicFile)) : null
  return {
    read() {
      return (cache ??= Buffer.from(JSON.stringify([...series.values()].sort((a, b) => b.series - a.series))))
    },
    submit(report, signature) {
      if (
        !key ||
        key.asymmetricKeyType !== 'ed25519' ||
        typeof signature !== 'string' ||
        signature.length !== 88 ||
        !verify(null, Buffer.from(JSON.stringify(report)), key, Buffer.from(signature, 'base64'))
      )
        return 403
      if (!validReport(report)) return 400
      const old = series.get(report.series)
      if (old) return JSON.stringify(old) === JSON.stringify(report) ? 200 : 409
      fs.writeFileSync(name + '.tmp', JSON.stringify([...extra, report]), { mode: 0o600 })
      fs.renameSync(name + '.tmp', name)
      extra.push(report)
      series.set(report.series, report)
      cache = undefined
      return 201
    },
  }
}
