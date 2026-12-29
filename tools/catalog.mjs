// Detached distribution. The game itself never needs network access to a model source.
import { createPrivateKey, createPublicKey, sign, verify } from 'node:crypto'
import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { changeModel, compile, digest, format, modelPaths, readData } from '../server/modelStore.js'

const check = (ok) => {
  if (!ok) throw Error('Modellverzeichnis ungültig oder inkompatibel')
}
const maxIndex = 16384
function metadata(raw, channel, report) {
  check(['stable', 'experimental'].includes(channel))
  const bundle = JSON.parse(raw)
  const { label: version } = compile(bundle)
  const { parent, source, tests, failed } = report
  check(typeof parent === 'string' && /^(default|legacy|[0-9a-f]{64})$/.test(parent))
  check(['synthetic', 'mixed', 'human'].includes(source))
  check(Number.isSafeInteger(tests) && tests > 0 && failed === 0)
  const components = Object.fromEntries(
    ['players', 'prediction', 'monsters'].map((k) => [k, digest(JSON.stringify(bundle[k]))]),
  )
  return { format, channel, version, sha256: digest(raw), components, parent, source, tests, failed }
}

export function publish(channel, file, results, pem, out) {
  const raw = readData(file)
  const entry = metadata(raw, channel, JSON.parse(readData(results, maxIndex)))
  const key = createPrivateKey(readData(pem, 4096))
  check(key.asymmetricKeyType === 'ed25519')
  const body = JSON.stringify(entry)
  const signature = sign(null, Buffer.from(body), key).toString('base64')
  mkdirSync(out, { recursive: true })
  const dest = join(out, entry.sha256 + '.json')
  try {
    writeFileSync(dest, raw, { flag: 'wx' })
  } catch (e) {
    if (e.code !== 'EEXIST') throw e
    check(digest(readData(dest)) === entry.sha256)
  }
  writeFileSync(join(out, channel + '.json'), JSON.stringify({ body, signature }) + '\n', { flag: 'wx' })
  return entry
}

async function obtain(source, file, max) {
  if (!source.includes('://')) return readData(join(source, file), max)
  let url = new URL(source.replace(/\/?$/, '/') + file)
  const signal = AbortSignal.timeout(15000)
  // Release assets may redirect to a short-lived download URL.
  for (let i = 0; i < 4; i++) {
    check(url.protocol === 'https:' && !url.username && !url.password)
    const result = await fetch(url, { signal, redirect: 'manual' })
    if (result.status >= 300 && result.status < 400) {
      await result.body?.cancel()
      const next = result.headers.get('location')
      check(next)
      url = new URL(next, url)
      continue
    }
    check(result.status === 200)
    const chunks = []
    let size = 0
    for await (const part of result.body) {
      size += part.length
      check(size <= max)
      chunks.push(part)
    }
    return Buffer.concat(chunks)
  }
  throw Error('Zu viele Weiterleitungen')
}

export async function stage(paths, channel, source, pem) {
  check(['stable', 'experimental'].includes(channel))
  const publicPem = readData(pem, 4096)
  check(publicPem.toString().startsWith('-----BEGIN PUBLIC KEY-----'))
  const key = createPublicKey(publicPem)
  check(key.asymmetricKeyType === 'ed25519')
  const { body, signature } = JSON.parse(await obtain(source, channel + '.json', maxIndex))
  check(typeof body === 'string' && typeof signature === 'string')
  check(verify(null, Buffer.from(body), key, Buffer.from(signature, 'base64')))
  const entry = JSON.parse(body)
  check(
    entry.channel === channel &&
      entry.format === format &&
      typeof entry.sha256 === 'string' &&
      /^[a-f0-9]{64}$/.test(entry.sha256),
  )
  const raw = await obtain(source, entry.sha256 + '.json', 524288)
  check(digest(raw) === entry.sha256 && JSON.stringify(metadata(raw, channel, entry)) === body)
  changeModel(paths, 'stage', { raw, id: entry.sha256, channel })
  return entry
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [cmd, ...args] = process.argv.slice(2)
  try {
    const paths = modelPaths(
      process.env.SAVE_FILE || fileURLToPath(new URL('../data/world.json', import.meta.url)),
    )
    if (cmd === 'make' && args.length === 5) console.log(JSON.stringify(publish(...args)))
    else if (cmd === 'stage' && args.length === 3) console.log(JSON.stringify(await stage(paths, ...args)))
    else
      throw Error(
        'npm run catalog -- make KANAL PAKET PRÜFBERICHT PRIVAT.pem ZIEL | stage KANAL QUELLE ÖFFENTLICH.pem',
      )
  } catch (e) {
    console.error(e instanceof SyntaxError ? 'Ungültiges JSON' : e.message)
    process.exitCode = 1
  }
}
