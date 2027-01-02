// Run under an exclusive flock on the installation directory, inside the OpenTofu state lock.
import fs from 'node:fs'
import { join } from 'node:path'
import { createHash } from 'node:crypto'
import { execFileSync } from 'node:child_process'

const digest = /^[a-f0-9]{64}$/
const historyName = '.release-history'
const incoming = '.release-incoming'
const reserve = 1024 ** 3
const stat = path => fs.lstatSync(path, { throwIfNoEntry: false })
const distinct = ids => [...new Set(ids)].slice(0, 3)

function release(path) {
  if (!stat(path)?.isDirectory() || fs.readdirSync(path).sort().join('/') !== 'client/package.json/server') return false
  if (!['client', 'server'].every(dir => stat(join(path, dir))?.isDirectory())) return false
  if (!['package.json', 'server/main.js', 'client/index.html'].every(file => stat(join(path, file))?.isFile())) return false
  try {
    return JSON.parse(fs.readFileSync(join(path, 'package.json'), 'utf8')).name === 'eichenwacht'
  } catch {
    return false
  }
}

// Match the OpenTofu release ID, including jsonencode's escaping of HTML characters.
export function buildId(path, include = () => true) {
  const sums = {}
  for (const name of fs.readdirSync(path, { recursive: true }).sort()) {
    const file = join(path, name)
    const info = fs.lstatSync(file)
    if (info.isDirectory()) continue
    if (!info.isFile()) throw Error('Unexpected release entry')
    if (!include(name)) continue
    sums[name] = createHash('sha256').update(fs.readFileSync(file)).digest('hex')
  }
  const json = JSON.stringify(sums).replace(/[<>&\u2028\u2029]/g, c => '\\u' + c.charCodeAt(0).toString(16).padStart(4, '0'))
  return createHash('sha256').update(json).digest('hex')
}

function snapshot(root, running, target) {
  const builds = fs.readdirSync(root).filter(id => digest.test(id) && release(join(root, id)))
  const link = join(root, 'current')
  const history = join(root, historyName)
  const current = stat(link)?.isSymbolicLink() ? fs.realpathSync(link) : null
  const active = builds.find(id => join(root, id) === current)
  if (!active && (stat(link) || stat(history) || builds.some(id => id !== target))) throw Error('Cannot identify current release')
  const protectedIds = running.map(path => {
    const id = builds.find(id => join(root, id) === path)
    if (!id) throw Error('Cannot identify running release')
    return id
  })
  let good = []
  if (stat(history)) {
    if (!stat(history).isFile()) throw Error('Invalid release history')
    good = JSON.parse(fs.readFileSync(history, 'utf8'))
    if (!Array.isArray(good) || !good.length || good.length > 3 || !good.every(id => builds.includes(id))) throw Error('Unknown release in history')
  } else if (active) {
    // Bootstrap legacy installations once. Later updates use activation order, even after a downgrade.
    if (protectedIds.length && protectedIds[0] !== active) throw Error('Inconsistent initial release')
    const time = id => fs.statSync(join(root, id)).mtimeMs
    good = distinct([active, ...builds.sort((a, b) => time(b) - time(a))])
  }
  return { active, builds, good, protectedIds }
}

function remember(root, good) {
  if (!good.length) return
  const path = join(root, historyName)
  const temp = path + '.new'
  fs.rmSync(temp, { force: true })
  fs.writeFileSync(temp, JSON.stringify(good), { flag: 'wx', mode: 0o600 })
  fs.renameSync(temp, path)
}

export function manage(root, { action, target, running, reported, bytes, mounts = [], extract }) {
  if (!['preview', 'receive', 'confirm'].includes(action) || !digest.test(target)) throw Error('Invalid release request')
  const { active, builds, good, protectedIds } = snapshot(root, running, target)
  const confirm = action === 'confirm'
  if (confirm && (active !== target || reported !== target || protectedIds[0] !== target)) {
    throw Error('Running build does not match target')
  }
  const keep = confirm ? distinct([target, ...good]) : good
  const remove = builds.filter(id => id !== active && id !== target && !protectedIds.includes(id) && !keep.includes(id))
  const stage = join(root, incoming)
  const destination = join(root, target)
  if (stat(stage) && !stat(stage).isDirectory()) throw Error('Invalid staging area')
  for (const id of [...remove, incoming]) {
    const path = join(root, id)
    if (mounts.some(m => m === path || m.startsWith(path + '/'))) throw Error('Mount inside release')
  }
  if (action === 'preview') return { keep, remove }
  if (!confirm && (!Number.isSafeInteger(bytes) || bytes <= 0)) throw Error('Invalid release size')
  remember(root, keep)
  for (const id of remove) fs.rmSync(join(root, id), { recursive: true })
  if (confirm) return { keep, remove }

  // A killed transfer may have left this one reserved staging directory behind.
  fs.rmSync(stage, { recursive: true, force: true })
  const { bavail, bsize } = fs.statfsSync(root)
  if (bavail * bsize < bytes + reserve) throw Error('Insufficient space for release and 1 GiB reserve')
  fs.mkdirSync(stage, { mode: 0o755 })
  try {
    extract(stage)
    if (!release(stage) || buildId(stage) !== target) throw Error('Incomplete or unexpected release')
    if (stat(destination)) {
      if (!builds.includes(target) || buildId(destination) !== target) throw Error('Conflicting release directory')
    } else {
      fs.renameSync(stage, destination)
    }
  } finally {
    fs.rmSync(stage, { recursive: true, force: true })
  }
  return { keep, remove }
}

if (import.meta.main) {
  const root = '/opt/eichenwacht'
  const [, , action, target, size] = process.argv
  const running = []
  for (const unit of ['eichenwacht', 'eichenwacht-backup']) {
    const pid = execFileSync('systemctl', ['show', '--value', '-p', 'MainPID', unit], { encoding: 'utf8' }).trim()
    if (!/^\d+$/.test(pid)) throw Error('Missing service status')
    if (pid !== '0') running.push(fs.realpathSync('/proc/' + pid + '/cwd'))
    else if (action === 'confirm' && unit === 'eichenwacht') throw Error('Game is stopped')
  }
  const mounts = fs.readFileSync('/proc/self/mountinfo', 'utf8').trim().split('\n').map(line => line.split(' ')[4])
  const reported = action === 'confirm'
    ? (await (await fetch('http://127.0.0.1:8081/version.json', { signal: AbortSignal.timeout(5000) })).json()).build
    : undefined
  const result = manage(root, { action, target, running, mounts, reported, bytes: Number(size),
    extract(stage) {
      execFileSync('tar', ['-xzf', '-', '--no-same-owner', '-C', stage], { stdio: 'inherit' })
      execFileSync('chmod', ['-R', 'a+rX', stage])
    }
  })
  console.log(action, 'keep', result.keep.map(id => id.slice(0, 12)), 'obsolete', result.remove.length)
}
