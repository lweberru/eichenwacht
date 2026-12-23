const MAX_MEMORIES = 5
const MAX_LEN = 110

const clean = (s) =>
  typeof s === 'string'
    ? s
        .replace(/[\u0000-\u001f\u007f]+/g, ' ')
        .replace(/\s+/g, ' ')
        .trim()
        .slice(0, MAX_LEN)
    : ''

const TRIVIAL_RE = /^(?:hello|thanks|thank you|goodbye|yes|no|hallo|hi|hey|moin|servus|guten\s+(?:tag|morgen|abend)|tschüss|tschuess|ciao|bye|danke|ok|okay|ja|nein)[\s!.,?]*$/i

export function remember(game, playerId, entityKey, fact, now = game.now) {
  if (!game?.db || !playerId || !entityKey) return
  const text = clean(fact)
  if (!text) return
  game.db.memories ??= {}
  game.db.memories[playerId] ??= {}
  const list = (game.db.memories[playerId][entityKey] ??= [])
  const norm = text.toLocaleLowerCase('de')
  const idx = list.findIndex((m) => m.text.toLocaleLowerCase('de') === norm)
  if (idx >= 0) list.splice(idx, 1)
  list.push({ at: now || Date.now(), text })
  if (list.length > MAX_MEMORIES) list.splice(0, list.length - MAX_MEMORIES)
}

export function recall(game, playerId, entityKey) {
  const list = game?.db?.memories?.[playerId]?.[entityKey]
  if (!Array.isArray(list) || !list.length) return []
  return list.map((m) => m.text)
}

export function forgetEntity(game, playerId, entityKey) {
  const map = game?.db?.memories?.[playerId]
  if (!map) return
  delete map[entityKey]
  if (!Object.keys(map).length) delete game.db.memories[playerId]
}

export function speechFact(text) {
  const trimmed = clean(text)
  if (trimmed.length < 10 || TRIVIAL_RE.test(trimmed)) return ''
  const snippet = trimmed.length > 78 ? trimmed.slice(0, 77).trimEnd() + '…' : trimmed
  return 'Sprach über: „' + snippet + '“'
}
