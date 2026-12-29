import { configuredOperator } from './operator.js'
import { service } from './service.js'
process.umask(0o077)
const instance = service({
  operator: configuredOperator(),
  origin: 'https://eichenwacht.klue.de',
  db: '/var/lib/eichenwacht-mcp/oauth.sqlite',
  file: '/run/eichenwacht-info/summary.json',
  knowledgeCache: '/var/lib/eichenwacht-mcp/last-knowledge.json',
})
const server = instance.app.listen(8094, '127.0.0.1')
process.on('SIGTERM', () => server.close(() => instance.close()))
