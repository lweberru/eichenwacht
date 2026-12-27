import fs from 'node:fs'
import { randomUUID, createHash } from 'node:crypto'
import { topics, states, dateKey, selectRows, summary, trend } from '../client/feedbackStats.js'

const day = 86400000
const digest = value => createHash('sha256').update(value).digest('hex')
function save(file, value, mode) {
  fs.writeFileSync(file + '.tmp', JSON.stringify(value), { mode: 0o600 })
  fs.chmodSync(file + '.tmp', mode)
  fs.renameSync(file + '.tmp', file)
}
function clean(text = '') {
  if (typeof text !== 'string' || text.length > 800 || /[\x00-\x08\x0b\x0c\x0e-\x1f]/.test(text)) throw Error('text')
  return text.trim()
}
function parse(input) {
  const ratings = {}
  for (const [k,v] of Object.entries(input.ratings || {})) {
    if (!Object.hasOwn(topics,k) || !Number.isInteger(v) || v < 1 || v > 5) throw Error('rating')
    ratings[k] = v
  }
  if (!Object.keys(ratings).length || input.website) throw Error('empty')
  return { ratings, liked: clean(input.liked), improve: clean(input.improve), share: input.share === true }
}
const visible = ({ owner, receipt, ...row }) => row
export function feedbackStore({ file, output, version, clock = Date.now }) {
  const limits = new Map()
  let rows = [], damaged = false, revision
  try {
    if (fs.existsSync(file)) rows = JSON.parse(fs.readFileSync(file, 'utf8'))
    if (!Array.isArray(rows) || rows.some(r => !r?.id || !r.ratings || !Number.isFinite(r.at))) throw Error()
  } catch {
    damaged = true
    rows = []
    console.warn('Feedback-Speicher nicht lesbar. Keine Änderungen möglich.')
  }
  function publish() {
    if (!output || damaged || revision) return revision
    const next = randomUUID()
    const data = rows.map(({ ratings, at, date, kind, version, share, liked, improve }) =>
      ({ ratings, at, date, kind, version, ...(share ? { liked, improve } : {}) }))
    save(output, { revision: next, rows: data }, 0o640)
    return revision = next
  }
  function commit(next) {
    if (damaged) throw Error('unavailable')
    save(file, next, 0o600)
    rows = next
    revision = undefined
    try { publish() } catch { console.warn('Feedback-Export ausstehend.') }
  }
  function prune() {
    const cutoff = clock() - 180 * day
    if (rows.some(r => r.at <= cutoff)) commit(rows.filter(r => r.at > cutoff))
    for (const [k,v] of limits) if (v.until <= clock()) limits.delete(k)
  }
  function limit(key, max) {
    const now = clock()
    let item = limits.get(key)
    if (!item || item.until <= now) {
      if (limits.size >= 10000) throw Error('limit')
      limits.set(key, item = { n: 0, until: now + 3600000 })
    }
    if (++item.n > max) throw Error('limit')
  }
  const ownerKey = id => digest('feedback:' + id)
  function forget(id) {
    const next = rows.filter(r => r.owner !== ownerKey(id))
    if (next.length !== rows.length) commit(next)
  }
  function submit(input, ip, account) {
    if (damaged) throw Error('unavailable')
    limit('ip:' + ip, 20)
    const owner = account ? ownerKey(account.id) : undefined
    if (input.remove) {
      if (owner) forget(account.id)
      else {
        const receipt = digest(clean(input.remove))
        const next = rows.filter(r => r.receipt !== receipt)
        if (next.length === rows.length) throw Error('invalid')
        commit(next)
      }
      return { removed: true }
    }
    const fields = parse(input)
    const now = clock()
    const next = owner ? rows.filter(r => r.owner !== owner || r.version !== version) : rows
    if (next.length >= 5000) throw Error('full')
    limit(owner || 'guest:' + ip, owner ? 10 : 3)
    const code = owner ? undefined : randomUUID()
    const row = { ...fields, owner, receipt: code && digest(code), kind: owner ? 'account' : 'guest',
      id: randomUUID(), at: now, date: dateKey(now), version, state: 'new' }
    commit([row, ...next])
    return { saved: true, code }
  }
  function report(query) {
    if (damaged) throw Error('unavailable')
    if (query.mark) {
      if (!states.includes(query.mark) || !rows.some(r => r.id === query.id)) throw Error('invalid')
      commit(rows.map(r => r.id === query.id ? { ...r, state: query.mark } : r))
    }
    const days = [7,30,90,180].includes(query.days) ? query.days : 30
    const topic = Object.hasOwn(topics,query.topic) ? query.topic : undefined
    const filters = { days, topic, version: query.version, kind: query.kind, state: query.state }
    const selected = selectRows(rows, filters, clock())
    const prev = selectRows(rows,filters,Date.parse(dateKey(clock())) + 43200000 - days*day)
      .filter(r => r.date < dateKey(Date.parse(dateKey(clock())) + 43200000 - (days-1)*day))
    const offset = Number.isSafeInteger(query.offset) && query.offset > 0 ? query.offset : 0
    const items = selected.slice(offset,offset+20).map(visible)
    if (query.csv) return { items, offset, total: selected.length, csv: true }
    return { items, offset, ...summary(selected), unread: rows.filter(r => r.state === 'new').length,
      previous: days <= 90 ? summary(prev).scores : null, versions: [...new Set(rows.map(r => r.version))],
      daily: trend(selected,'date',topic || 'overall'), releases: trend(selected,'version',topic || 'overall') }
  }
  function hasAccount(id) {
    const key = ownerKey(id)
    return rows.some(r => r.owner === key)
  }
  return { hasAccount, submit, report, prune, forget, publish, unread: () => rows.filter(r => r.state === 'new').length,
    mine: id => {
      const row = rows.find(r => r.owner === ownerKey(id) && r.version === version)
      return row ? parse(row) : null
    } }
}
