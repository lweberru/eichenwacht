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
  if (
    !invitation &&
    !/^(?:arena|arene|[124]\s*(?:vs?|x|gegen|on|contre|contra)\s*[124])\s*[?!]+$/.test(digits)
  )
    return
  return format ? Number(format[1]) : 0
}

const answers = {
  de: ['Ich bin bereit. Meldet euch an!', 'Ich mache mich auf den Weg zur Arena.'],
  en: ['I’m ready. Join the queue!', 'I’m on my way to the arena.'],
  fr: ['Je suis prêt. Inscrivez-vous !', 'Je pars pour l’arène.'],
  es: ['¡Ya estoy! ¡Apuntaos!', 'Voy de camino a la arena.'],
}
export function acknowledge(g, call) {
  const { sender, allowed, channel, n } = call
  const speaker = call.members.find((q) => allowed(q) && !(q.chatAt > g.now) && !blocked(q.p, sender.p))
  if (!speaker) return
  const lang = Object.hasOwn(answers, sender.lang) ? sender.lang : 'de'
  const { p } = speaker
  const chat = n + ' vs ' + n + ' · ' + answers[lang][p.exposed ? 1 : 0]
  if (!g.checkChat(speaker, chat)) return
  speaker.chatAt = g.now + 1500
  sendChat(
    g,
    { p, lang },
    g.online.values(),
    { chat, name: p.name, id: p.id, channel, voiceId: 'agent:' + p.id },
    (q) => allowed(q) && !blocked(p, q.p),
  )
}
