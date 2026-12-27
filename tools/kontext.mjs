// Offline briefing. Use only the public project documents, version and Git
// revision. Do not copy paths, diffs, log messages or the process environment.
import { readFileSync, existsSync } from 'node:fs'
import { spawnSync } from 'node:child_process'

const root = new URL('../', import.meta.url)
const read = (file) => readFileSync(new URL(file, root), 'utf8').replaceAll('\r\n', '\n')
const handover = read('docs/UEBERGABE.md')
const features = read('FEATURES.md')
const { version } = JSON.parse(read('package.json'))

function section(doc, heading) {
  const part = doc.split(/^## /m).find((s) => s.startsWith(heading + '\n'))
  if (!part) throw new Error('Abschnitt fehlt · ' + heading)
  return part.slice(heading.length).trim()
}

function git(...args) {
  return spawnSync('git', ['--no-optional-locks', ...args], { cwd: root, encoding: 'utf8' })
}

const last = section(handover, 'Letzter bestätigter Stand')
const reference = last.match(/\/commit\/([a-f0-9]{40})\)/)?.[1]
const revision = existsSync(new URL('.git', root)) && git('rev-parse', '--short=12', 'HEAD')
const current = revision && revision.status === 0
const notes = []
if (!features.includes('**Version ' + version + ' ') || !last.includes('**' + version + '**')) {
  notes.push('Versionsangaben weichen ab. Prüfe Paket, Featureliste und Live-Stand getrennt.')
}
if (current && reference) {
  const diff = git('diff', '--quiet', reference, '--', 'client', 'server', 'package.json', 'infra')
  if (diff.status === 1)
    notes.push('Versionierte Spiel- oder Betriebsdateien weichen vom zuletzt bestätigten Stand ab.')
  else if (diff.status !== 0) notes.push('Vergleich mit der bestätigten Revision lokal nicht möglich.')
} else {
  notes.push('Kein Git-Vergleich verfügbar.')
}

const items = (heading, prefix) =>
  section(features, heading)
    .split('\n')
    .filter((s) => s.startsWith(prefix))
    .slice(0, 3)
    .join('\n')

console.log(
  [
    'Eichenwacht · https://github.com/lweberru/eichenwacht · main',
    '3D-Sandboxrollenspiel auf Deutsch, Englisch, Französisch und Spanisch für Browser und iPad. Der Node.js-Server entscheidet die Spielregeln.',
    'Lokales Paket ' +
      version +
      (current ? ' · HEAD ' + revision.stdout.trim() : '') +
      ' · keine Live-Abfrage',
    ...notes,
    last.replaceAll(
      '](../FEATURES.md',
      '](https://github.com/lweberru/eichenwacht/blob/main/FEATURES.md',
    ),
    'Zuletzt im Projekt\n' + items('Verlauf', '- **'),
    'Auswahl offener Prüfungen ohne feste Reihenfolge\n' + items('Offen', '- [ ] '),
    'Lies [AGENTS.md](https://github.com/lweberru/eichenwacht/blob/main/AGENTS.md) und die [Projektübergabe](https://github.com/lweberru/eichenwacht/blob/main/docs/UEBERGABE.md). Prüfe git status -sb vor Änderungen. Node.js ab 22, npm test im Projektstamm. Pflege FEATURES.md und bei Bedarf README.md und die Übergabe. Verwende eine isolierte Testwelt. Keine Zugangsdaten oder Spielstände veröffentlichen.',
    'Antworte auf Deutsch. Mein nächster Auftrag ist …',
  ].join('\n\n'),
)
