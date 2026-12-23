import { createCipheriv, createDecipheriv, createHash, createHmac, randomBytes } from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import { gunzipSync, gzipSync } from 'node:zlib'
import { fileURLToPath } from 'node:url'

const MAGIC = Buffer.from('EWBK1', 'ascii') // 5-byte magic + 12-byte IV + 16-byte GCM tag + ciphertext

export function encryptBackup(plainBuffer, keyHex) {
  if (typeof keyHex !== 'string' || !/^[a-f0-9]{64}$/i.test(keyHex.trim()))
    throw new Error('BACKUP_ENCRYPTION_KEY muss 64 Hex-Zeichen (32 Bytes) enthalten.')
  const key = Buffer.from(keyHex.trim(), 'hex')
  const gz = gzipSync(plainBuffer, { level: 9 })
  const iv = randomBytes(12)
  const cipher = createCipheriv('aes-256-gcm', key, iv)
  const ct = Buffer.concat([cipher.update(gz), cipher.final()])
  const tag = cipher.getAuthTag()
  return Buffer.concat([MAGIC, iv, tag, ct])
}

export function decryptBackup(encBuffer, keyHex) {
  if (typeof keyHex !== 'string' || !/^[a-f0-9]{64}$/i.test(keyHex.trim()))
    throw new Error('BACKUP_ENCRYPTION_KEY ungültig.')
  if (!Buffer.isBuffer(encBuffer) || encBuffer.length < 34 || !encBuffer.subarray(0, 5).equals(MAGIC))
    throw new Error('Ungültiges Backup-Dateiformat.')
  const key = Buffer.from(keyHex.trim(), 'hex')
  const iv = encBuffer.subarray(5, 17)
  const tag = encBuffer.subarray(17, 33)
  const ct = encBuffer.subarray(33)
  const decipher = createDecipheriv('aes-256-gcm', key, iv)
  decipher.setAuthTag(tag)
  const gz = Buffer.concat([decipher.update(ct), decipher.final()])
  return gunzipSync(gz)
}

const sha256Hex = (data) => createHash('sha256').update(data).digest('hex')
const hmac = (key, data) => createHmac('sha256', key).update(data).digest()

export function signS3Request({
  method,
  url,
  region = 'us-east-1',
  accessKey,
  secretKey,
  body = Buffer.alloc(0),
  contentType,
  now = new Date(),
}) {
  const parsed = new URL(url)
  const amzDate = now.toISOString().replace(/[:-]|\.\d{3}/g, '')
  const dateStamp = amzDate.slice(0, 8)
  const payloadHash = sha256Hex(body)

  const headers = {
    host: parsed.host,
    'x-amz-content-sha256': payloadHash,
    'x-amz-date': amzDate,
  }
  if (contentType) headers['content-type'] = contentType

  const sortedKeys = Object.keys(headers).sort()
  const canonicalHeaders = sortedKeys.map((k) => `${k}:${headers[k].trim()}\n`).join('')
  const signedHeaders = sortedKeys.join(';')

  const params = [...parsed.searchParams.entries()].sort(([a, av], [b, bv]) =>
    a === b ? av.localeCompare(bv) : a.localeCompare(b),
  )
  const canonicalQuery = params
    .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v)}`)
    .join('&')
  const canonicalUri = parsed.pathname
    .split('/')
    .map((seg) => encodeURIComponent(decodeURIComponent(seg)))
    .join('/')

  const canonicalRequest = [
    method.toUpperCase(),
    canonicalUri || '/',
    canonicalQuery,
    canonicalHeaders,
    signedHeaders,
    payloadHash,
  ].join('\n')

  const scope = `${dateStamp}/${region}/s3/aws4_request`
  const stringToSign = ['AWS4-HMAC-SHA256', amzDate, scope, sha256Hex(canonicalRequest)].join('\n')

  const kDate = hmac('AWS4' + secretKey, dateStamp)
  const kRegion = hmac(kDate, region)
  const kService = hmac(kRegion, 's3')
  const kSigning = hmac(kService, 'aws4_request')
  const signature = createHmac('sha256', kSigning).update(stringToSign).digest('hex')

  return {
    ...headers,
    Authorization: `AWS4-HMAC-SHA256 Credential=${accessKey}/${scope}, SignedHeaders=${signedHeaders}, Signature=${signature}`,
  }
}

export function parseListXml(xml) {
  const items = []
  const re = /<Contents>([\s\S]*?)<\/Contents>/g
  let m
  while ((m = re.exec(xml))) {
    const key = m[1].match(/<Key>([^<]+)<\/Key>/)?.[1]
    const modified = m[1].match(/<LastModified>([^<]+)<\/LastModified>/)?.[1]
    if (key) items.push({ key, modified: modified ? Date.parse(modified) : 0 })
  }
  return items
}

export function selectExpiredBackups(items, { retainDays = 14, minKeep = 3, nowMs = Date.now() } = {}) {
  const valid = items
    .filter((i) => /^world-\d{8}T\d{6}Z\.json\.gz\.enc$/.test(i.key))
    .sort((a, b) => (b.modified || 0) - (a.modified || 0) || b.key.localeCompare(a.key))
  const cutoff = nowMs - retainDays * 86_400_000
  return valid.slice(minKeep).filter((i) => i.modified > 0 && i.modified < cutoff)
}

export async function runBackup(env = process.env, fetchImpl = fetch) {
  const saveFile = env.SAVE_FILE || '/var/lib/eichenwacht/world.json'
  const endpoint = (env.BACKUP_ENDPOINT || '').replace(/\/$/, '')
  const bucket = env.BACKUP_BUCKET
  const region = env.BACKUP_REGION || 'us-east-1'
  const accessKey = env.BACKUP_ACCESS_KEY
  const secretKey = env.BACKUP_SECRET_KEY
  const encKey = env.BACKUP_ENCRYPTION_KEY
  const retainDays = Math.max(1, parseInt(env.BACKUP_RETAIN_DAYS || '14', 10) || 14)

  if (!endpoint || new URL(endpoint).protocol !== 'https:') throw new Error('BACKUP_ENDPOINT mit HTTPS erforderlich.')
  if (!bucket || !accessKey || !secretKey || !encKey)
    throw new Error('BACKUP_BUCKET, BACKUP_ACCESS_KEY, BACKUP_SECRET_KEY und BACKUP_ENCRYPTION_KEY erforderlich.')

  // Read and validate JSON before uploading so we never back up a truncated file.
  const raw = fs.readFileSync(saveFile)
  JSON.parse(raw.toString('utf8'))
  const encrypted = encryptBackup(raw, encKey)

  const now = new Date()
  const stamp = now.toISOString().replace(/[:-]|\.\d{3}/g, '')
  const key = `world-${stamp}.json.gz.enc`
  const putUrl = `${endpoint}/${bucket}/${key}`
  const putHeaders = signS3Request({
    method: 'PUT',
    url: putUrl,
    region,
    accessKey,
    secretKey,
    body: encrypted,
    contentType: 'application/octet-stream',
    now,
  })
  const putRes = await fetchImpl(putUrl, { method: 'PUT', headers: putHeaders, body: encrypted })
  if (!putRes.ok) throw new Error(`Backup-Upload fehlgeschlagen: HTTP ${putRes.status} ${await putRes.text()}`)

  // Prune backups older than retainDays while keeping at least the 3 newest snapshots.
  const listUrl = `${endpoint}/${bucket}?list-type=2&prefix=world-`
  const listHeaders = signS3Request({ method: 'GET', url: listUrl, region, accessKey, secretKey, now })
  const listRes = await fetchImpl(listUrl, { method: 'GET', headers: listHeaders })
  let deleted = 0
  if (listRes.ok) {
    const items = parseListXml(await listRes.text())
    const expired = selectExpiredBackups(items, { retainDays, minKeep: 3, nowMs: now.getTime() })
    for (const item of expired) {
      const delUrl = `${endpoint}/${bucket}/${item.key}`
      const delHeaders = signS3Request({ method: 'DELETE', url: delUrl, region, accessKey, secretKey, now })
      const delRes = await fetchImpl(delUrl, { method: 'DELETE', headers: delHeaders })
      if (delRes.ok || delRes.status === 204) deleted++
    }
  }
  return { key, bytes: encrypted.length, deleted }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  if (process.argv[2] === '--restore') {
    const [, , , src, dest] = process.argv
    if (!src || !dest) {
      console.error('Verwendung: node server/backup-s3.mjs --restore <enc-datei> <ziel.json>')
      process.exit(1)
    }
    const plain = decryptBackup(fs.readFileSync(src), process.env.BACKUP_ENCRYPTION_KEY)
    JSON.parse(plain.toString('utf8'))
    fs.writeFileSync(dest, plain, { mode: 0o600 })
    console.log(`Wiederhergestellt: ${dest} (${plain.length} Bytes)`)
  } else {
    const result = await runBackup()
    console.log(`Backup hochgeladen: ${result.key} (${result.bytes} Bytes, ${result.deleted} alte entfernt)`)
  }
}
