// Spoken names often lack commas. Prefer the longest matching full name,
// and never let proximity resolve a shared first name.
export const normalize = s => s.toLowerCase().replaceAll('ß', 'ss').normalize('NFD')
  .replace(/\p{M}/gu, '').replace(/[^a-z0-9]+/g, ' ').trim()

const greeting = /^(?:(?:hallo|hey|hi|hello|bonjour|salut|hola|buenas|liebe|lieber|servus|moin|bitte|please|und|and|also|na) )*$/
const thirdPerson = /^(?:ist|sind|haben|wollen|kommen|hat|kann|will|soll|sagt|meint|macht|kommt|braucht|war|wird|geht|hilft|steht|wartet|fragt|findet|is|has|said|says|thinks|wants|needs|should)\b/
const secondPerson = /\b(du|ihr|dich|dir|tu|vous|peux|puedes|suivez|sigueme|curame|soigne|euch|you|your|bitte|please|komm|kommt|folge|folgt|warte|wartet|hilf|helft|heile|heilt|abbrechen|follow|come|wait|stop|heal|help|cancel)\b/

const groupQuestion = /\b(was machen wir|wie geht es weiter|wie war die|wohin jetzt|what should we|how was the|where next)\b/
const object = /\b(mit|von|fur|uber|bei|an|with|for|about|to|is|ist|kennst du|siehst du|findest du|frag|fragst du|do you know|have you seen)$/
const directQuestion = /^(geht es dir|geht s dir|wollen wir|haben wir|kommen wir|sind wir|will you|should we|should i)\b/

export function teamAddress(text, roster) {
  const tokens = [...text.matchAll(/[\p{L}\p{M}0-9]+/gu)]
  const words = tokens.map(m => normalize(m[0]))
  const names = roster.map(p => ({ p, parts:normalize(p.name).split(' ') }))
  const ids = new Set(), remove = new Set()
  let end = -1, mentioned = false
  for (let i=0; i<words.length; i++) {
    const first = names.filter(n => n.parts[0] === words[i])
    if (!first.length) continue
    const full = first.filter(n => n.parts.length > 1 && n.parts.every((w,j) => w === words[i+j]))
    const size = Math.max(1,...full.map(n => n.parts.length))
    const matches = size > 1 ? full.filter(n => n.parts.length === size) : first
    const before = words.slice(0,i).join(' ')
    const after = words.slice(i+size).join(' ')
    const left = text.slice(i ? tokens[i-1].index + tokens[i-1][0].length : 0,tokens[i].index)
    const last = tokens[i+size-1]
    const right = text.slice(last.index + last[0].length,tokens[i+size]?.index)
    const linked = end >= 0 && (i === end && /[,;]/.test(left) ||
      i === end+1 && /^(und|and)$/.test(words[i-1]))
    const vocative = !before || greeting.test(before+' ') || linked || left.includes('@') ||
      (/[,;:]/.test(left) && (!after || /[,;:]/.test(right))) ||
      (/\b(kannst du|konntest du|willst du|can you|could you)$/.test(before) && /^(bitte|please)\b/.test(after) && !/\b(helfen|heilen|fragen|holen|sagen|rufen)\b/.test(after)) ||
      (!after && (secondPerson.test(before) || groupQuestion.test(before)) && !object.test(before))
    const report = thirdPerson.test(after) && !directQuestion.test(after) && !/[,;:!?]/.test(right) && !left.includes('@')
    if (!vocative || report) {
      // "Merle und Ivo kommen mit" describes both of them.
      if (linked && report) return {ids:new Set(), mentioned:true, body:words.join(' ')}
      mentioned = true
      i += size-1
      continue
    }
    if (matches.length !== 1) return { ambiguous:true }
    ids.add(matches[0].p.id)
    if (linked && i > end) remove.add(i-1)
    if (greeting.test(before+' ')) for (let j=0; j<i; j++) remove.add(j)
    end = i+size
    for (let j=i; j<end; j++) remove.add(j)
    i = end-1
  }
  return { ids, mentioned, body:words.filter((_,i) => !remove.has(i)).join(' ') }
}
