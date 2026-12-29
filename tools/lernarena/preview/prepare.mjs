// Assemble a separate, disposable checkout. Never patch the playable repository.
import fs from 'node:fs'
import { resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { randomBytes, randomUUID, scryptSync } from 'node:crypto'
import { execFileSync } from 'node:child_process'
import assert from 'node:assert/strict'
process.umask(0o077)
const source = dirname(fileURLToPath(import.meta.url))
const root = resolve(source, '../../..')
const [name, backup, hero] = process.argv.slice(2)
assert(/^[a-zA-Z0-9_-]+$/.test(name) && name && hero)
const dir = resolve(root, '.private/lernarena', name)
const app = resolve(dir, 'app')
assert(fs.realpathSync(dir) === dir && (!fs.existsSync(app) || fs.readdirSync(app).length === 0))
for (const file of ['7.json', 'memory.json']) JSON.parse(fs.readFileSync(resolve(dir, file)))
const db = JSON.parse(fs.readFileSync(backup))
const entries = Object.entries(db.players).filter(([, p]) => !p.automated && p.name === hero)
assert.equal(entries.length, 1)
fs.mkdirSync(app, { recursive: true })
const revision = execFileSync('git', ['rev-parse', 'HEAD'], { cwd: root, encoding: 'utf8' }).trim()
save('revision', revision)
execFileSync(
  'git',
  ['archive', '-o', dir + '/source.tar', revision, 'client', 'server', 'package.json', 'tools/lernarena'],
  { cwd: root },
)
execFileSync('tar', ['xf', dir + '/source.tar'], { cwd: app })
fs.unlinkSync(dir + '/source.tar')
const pick = (obj, keys) =>
  Object.fromEntries(
    keys
      .split(' ')
      .filter((k) => Object.hasOwn(obj, k))
      .map((k) => [k, obj[k]]),
  )
const world = pick(
  db,
  'spawns landscapeVersion faunaVersion herdVersion labyrinthVersion housingVersion settlements habitats waterFaunaVersion bastionVersion encounterVersion deedHistoryVersion timber',
)
world.homes = db.homes.map((h) => ({
  ...pick(h, 'id x z r type style decor center size wear'),
  owner: randomUUID(),
  bag: {},
  items: [],
  guests: [],
  sleepers: [],
  visited: [],
}))
world.settings = {
  ...pick(db.settings, 'pvp harvest weather precipitation weatherInterval'),
  registration: false,
}
world.players = {}
world.agents = {}
const fields =
  'name x z a hp mp sp skills bag stats training practice trainingVersion vitalsVersion loadoutVersion weapon book arts artPractice artSupplies arcana willUntil armor clothes color outfit look wear karma equipment enchants lightKit steeds stabled mount petProgress hideHelmet hideShield quick spellOrder spellRack artRacks favorite bossMarks runeDust lockedRunes forgeRevision runeVersion runeGift saltsGranted aiGrace betaLevel localFame activeMs explored ordersDone discoveries visitedTowns deeds deedRevision botany botanyRevision'
function copy(p) {
  const key = randomUUID()
  world.players[key] = {
    ...pick(p, fields),
    id: randomUUID(),
    hp: Math.max(p.hp, 1),
    pets: (p.pets || []).filter((v) => typeof v === 'string'),
    quests: [],
    automated: !!p.automated,
  }
  return key
}
for (const [id, a] of Object.entries(db.agents)) {
  const p = db.players[id]
  if (!p?.automated) continue
  const key = copy(p)
  world.agents[key] = {
    ...pick(a, 'profile story ethic play sleep weights enabled traits'),
    awake: true,
    since: Date.now(),
    until: Date.now() + 3600000,
  }
}
const [prior, p] = entries[0]
const key = copy(p)
const atlas = db.atlases?.[prior] || db.atlases?.[p.id]
if (atlas) world.atlases = { [db.atlases[prior] ? key : world.players[key].id]: atlas }
const salt = randomBytes(24).toString('hex')
const password = randomBytes(18).toString('base64url')
const hash = scryptSync(password, salt, 64, { N: 131072, r: 8, p: 1, maxmem: 160 * 1024 * 1024 }).toString(
  'hex',
)
const id = randomUUID()
world.accounts = { [id]: { id, name: 'Lernwelt', salt, hash, admin: true, chars: [key], blocked: false } }
world.founder = id
function save(file, content) {
  fs.writeFileSync(resolve(dir, file), content, { flag: 'wx', mode: 0o600 })
}
save('world.json', JSON.stringify(world))
save('start.json', JSON.stringify(world))
save(
  'Zugang.txt',
  'Nur für die private Lernwelt. Kein Passwort aus der Spielwelt verwenden.\n\nKonto    Lernwelt\nPasswort ' +
    password +
    '\n',
)
console.log(
  'Kopie angelegt',
  world.spawns.length,
  'Spawnpunkte',
  Object.keys(world.agents).length,
  'KI-Figuren, ein separates Testkonto',
)
