// A slash on any line makes the whole message private, even with a stray heading.
export const hasCommand = (text) => typeof text === 'string' && /^\s*\//m.test(text)
export const whisperPrefix = /^\/(?:w|f|flüstern|whisper)\s+/i
export const replyPrefix = /^\/(?:r|reply)\s+/i
// Only a single, complete whisper may bypass private admin command handling.
export function isWhisper(text) {
  if (typeof text !== 'string' || /[\r\n\u2028\u2029]/.test(text)) return false
  const line = text.trim()
  return line.length <= 160 && (whisperPrefix.test(line) || replyPrefix.test(line))
}
export const linesOf = (text) =>
  text
    .split(/[\r\n\u2028\u2029]+/)
    .map((s) => s.trim())
    .filter(Boolean)

export function listError(lines) {
  if (lines.length > 24) return 'Höchstens 24 Befehle auf einmal.'
  const invalid = lines.findIndex((line) => !line.startsWith('/') || line.length > 160)
  if (invalid >= 0) return 'Zeile ' + (invalid + 1) + ' · Beginne mit / und nutze höchstens 160 Zeichen.'
  return ''
}
