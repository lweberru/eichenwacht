const ALLOWED_ACTIONS = new Set([
  'none',
  'follow',
  'enter',
  'team',
  'heal',
  'wood',
  'ore',
  'herb',
  'fish',
  'quest',
  'hunt',
  'prepare',
  'craft',
  'cook',
  'music',
  'rest',
])

function cleanSpeech(text) {
  if (typeof text !== 'string') return ''
  const clean = text.trim().replace(/^[„"»]|[“"«]$/g, '')
  if (clean.length < 3 || clean.length > 260 || /[<>\x00-\x1f{}]|https?:|^\//i.test(clean)) return ''
  return clean
}

export function parseReply(raw) {
  if (typeof raw !== 'string') return { say: '', action: 'none' }
  const trimmed = raw.trim().replace(/^```(?:json)?\s*|\s*```$/gi, '').trim()
  if (trimmed.startsWith('{')) {
    try {
      const parsed = JSON.parse(trimmed)
      const say = cleanSpeech(parsed.say || parsed.text || parsed.antwort || '')
      const act = typeof parsed.action === 'string' ? parsed.action.trim().toLowerCase() : 'none'
      return { say, action: ALLOWED_ACTIONS.has(act) ? act : 'none' }
    } catch {
      /* fall through to plain text */
    }
  }
  return { say: cleanSpeech(trimmed), action: 'none' }
}
