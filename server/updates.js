import { createHash } from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'

export function releaseInfo(project) {
  const { version } = JSON.parse(fs.readFileSync(path.join(project, 'package.json'), 'utf8'))
  // OpenTofu installs into a content-addressed directory. For local starts
  // fingerprint the playable client and server, never the save or environment.
  // Press downloads alone need no reconnect and cost hundreds of MB per restart.
  const name = path.basename(project)
  if (/^[0-9a-f]{64}$/.test(name)) return { version, build: name }
  const hash = createHash('sha256').update(version)
  for (const dir of ['client', 'server']) {
    const base = path.join(project, dir)
    for (const entry of fs
      .readdirSync(base, { recursive: true, withFileTypes: true })
      .filter((e) => e.isFile())
      .map((e) => path.join(e.parentPath, e.name))
      .sort()) {
      if (dir === 'client' && path.dirname(entry) === path.join(base, 'presse')) continue
      if (!/\.(js|mjs|cjs|html|css|webmanifest|png|webp|mp3|mp4|webm|woff2|jpg|svg|glb|bin)$/.test(entry) &&
          !(dir === 'server' && path.dirname(entry) === path.join(base, 'models', 'default') && entry.endsWith('.json'))) continue
      hash.update(path.relative(project, entry)).update('\0').update(fs.readFileSync(entry))
    }
  }
  return { version, build: hash.digest('hex') }
}

// Only a graceful stop enables a one-use transfer for a currently active
// character. Login passwords and transfer secrets never enter the save.
export function transfers(file, build) {
  const next = file + '.handoff'
  let pending = new Map(),
    until = 0
  if (fs.existsSync(next)) {
    try {
      const data = JSON.parse(fs.readFileSync(next, 'utf8'))
      if (data.build !== build && data.until > Date.now()) {
        pending = new Map(data.entries)
        until = data.until
      }
    } catch {
      /* A broken handoff must never prevent a normal login. */
    }
    fs.unlinkSync(next)
  }
  return {
    prepare(online) {
      const entries = []
      for (const s of online.values()) {
        if (!s.away && s.transfer)
          entries.push([s.transfer.proof, { account: s.transfer.account, character: s.p.id }])
      }
      if (entries.length)
        fs.writeFileSync(next, JSON.stringify({ entries, build, until: Date.now() + 90000 }), {
          mode: 0o600,
        })
    },
    revoke(account, character) {
      for (const [proof, entry] of pending)
        if (entry.account === account && (!character || entry.character === character))
          pending.delete(proof)
    },
    take(token) {
      if (Date.now() >= until || typeof token !== 'string' || !/^[A-Za-z0-9+/]{43}=$/.test(token)) return
      const proof = createHash('sha512').update(Buffer.from(token, 'base64')).digest('base64')
      const entry = pending.get(proof)
      pending.delete(proof)
      return entry
    },
  }
}
