import { blocked } from './contacts.js'
import { sendChat } from './translation.js'

// Invitations only. An arena result, rules question or negative answer isn't a summons.
export function arenaCall(text) {
  const clean = text.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace(/ß/g, 'ss').trim()
  if (
    /^[/@]|\b(?:kein\w*|nicht|nie|spater|morgen|gestern|wo|wann|warum|wie|gewonnen|verloren|no|not|never|won|lost|where|when|how|pas|jamais|ou|comment|donde|cuando|como)\b/.test(
      clean,
    )
  )
    return
  const digits = clean
    .replace(/\b(eins?|one|un|uno)\b/g, '1')
    .replace(/\b(zwei|two|deux|dos)\b/g, '2')
    .replace(/\b(vier|four|quatre|cuatro)\b/g, '4')
  const format = /\b([124])\s*(?:vs?\.?|[x×]|gegen|on|versus|contre|contra|a)\s*\1\b/.exec(digits)
  if (!format && !/\b(?:arena|arene|arenakampf|arenarunde|arenaliga)\b/.test(clean)) return
  if (!format && /\b\d+\s*(?:vs?|x|gegen|on|contre|contra)\s*\d+\b/.test(digits)) return
  const invitation =
    /\b(wer|jemand|auf in|alle in|geht in|traut|mitstreiter|wart[e]?|lasst|lass|los|kommt?|mitkommen|lust|bock|suche[n]?|auf gehts|brauche[n]?|will|wollen|meldet|ab in|queue|join|anyone|who|wants?|let[’']?s|come|looking|need|up for|qui|viens|venez|cherche|envie|allons|quien|alguien|vamos|busco|venid|apunta)\b/.test(
      clean,
    )
  // The format alone can be a question, as in "Arena 2v2?".
  const short = format ? digits.replace(format[0], '').trim() : digits
  if (!invitation && !/^(?:arena|arene)?[\s,·-]*[?!]+$/.test(short)) return
  return format ? Number(format[1]) : 0
}

const answers = {
  de: ['Bin dabei!', 'Ich hätte Lust!', 'Zählt auf mich!', 'Bin unterwegs!'],
  en: ['Count me in!', 'I’m up for it!', 'I’m ready!', 'On my way!'],
  fr: ['Je suis de la partie !', 'Ça me tente !', 'Comptez sur moi !', 'En route !'],
  es: ['¡Me apunto!', '¡Me apetece!', '¡Contad conmigo!', '¡Voy de camino!'],
}

// One voice at a time. A delayed or muted speaker never prevents a different volunteer from answering.
export function acknowledge(g, call) {
  const { sender, allowed, channel, n, answered } = call
  if (g.now < call.nextReply || g.now - call.at > 15000 || (channel === 'region' && answered.size)) return
  const lang = Object.hasOwn(answers, sender.lang) ? sender.lang : 'de'
  for (const speaker of call.members) {
    const { p } = speaker
    if (answered.has(p.id) || !allowed(speaker) || speaker.chatAt > g.now || blocked(p, sender.p)) continue
    const chat = n + ' vs ' + n + ' · ' + answers[lang][p.exposed ? 3 : answered.size % 3]
    if (!g.checkChat(speaker, chat)) continue
    answered.add(p.id)
    call.nextReply = g.now + 2000
    speaker.chatAt = g.now + 1500
    sendChat(
      g,
      { p, lang },
      g.online.values(),
      { chat, name: p.name, id: p.id, channel, voiceId: 'agent:' + p.id },
      (q) => allowed(q) && !blocked(p, q.p),
    )
    return
  }
}
