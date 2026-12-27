import { languageOrDefault, modelLanguages } from '../client/languages.js'
import { completion } from './model.js'
import { lore } from './lore.js'
import { names, weatherNames } from '../client/world.js'
import { supplies, taskHint } from '../client/quests.js'

function prompt(npc, choices, weather, lang) {
  const options = choices.map((item) => ({
    item,
    ware: names[item],
    menge: supplies[item][0],
    weg: taskHint(item),
  }))
  return [
    {
      role: 'system',
      content:
        'Du bist eine Figur im deutschen Fantasy-Rollenspiel Eichenwacht. Vergib einen lösbaren Auftrag. Wähle genau eine angebotene Ware. Entscheide mit visit, ob der Spieler zusätzlich den genannten Ort besichtigen soll. Er muss die Ware selbst beschaffen und dir persönlich bringen. Schreibe einen kurzen Titel und zwei lebendige Sätze in direkter Rede, warum du die Ware brauchst. Nenne weder Zahlen noch Belohnungen, weitere Aufgaben oder neue Orte. Nur ein JSON-Objekt mit item (exakte Kennung), visit (boolean), title (max. 55 Zeichen), speech (max. 260 Zeichen).' +
        (languageOrDefault(lang) !== 'de'
          ? ' Write title and speech in natural ' +
            modelLanguages[lang] +
            '. Keep place and character names unchanged. Preserve item IDs.'
          : ''),
    },
    {
      role: 'user',
      content: JSON.stringify({
        name: npc.name,
        beruf: npc.job,
        stimme: lore[npc.id]?.voice,
        beweggrund: lore[npc.id]?.aim,
        stadt: npc.city,
        wetter: weatherNames[weather],
        ausflugsziel: npc.site.title,
        auswahl: options,
      }),
    },
  ]
}

function clean(s, length) {
  return typeof s === 'string' && s.trim().length > 2 && s.length <= length && !/[<>\x00-\x1f]/.test(s)
}

// Only server-owned data leaves the process. No free text, account details or player coordinates.
export function storyteller(env, request = fetch) {
  const ask = completion(env, request, { budget: 60, timeout: 9000, limit: 300, temperature: 0.65 })
  if (!ask) return null
  return async (npc, choices, weather, lang, context) => {
    const messages = context
      ? [
          {
            role: 'system',
            content:
              'Du bist eine Figur in Eichenwacht. Wähle eine passende Aufgabe aus der Liste. Schreibe zwei persönliche Sätze in direkter Rede, warum gerade du Hilfe brauchst. Erfinde keine zusätzlichen Ziele, Mengen, Orte, Belohnungen oder Spielmechaniken. Gib nur JSON mit item (exakte Kennung), title (bis 55 Zeichen), speech (bis 260 Zeichen) aus. Write the title and speech in natural ' +
              modelLanguages[languageOrDefault(lang)] +
              '.',
          },
          {
            role: 'user',
            content: JSON.stringify({
              name: npc.name,
              beruf: npc.job,
              ort: npc.city,
              wetter: weatherNames[weather],
              stimme: lore[npc.id].voice,
              beweggrund: lore[npc.id].aim,
              ...context,
            }),
          },
        ]
      : prompt(npc, choices, weather, lang)
    const raw = await ask(messages)
    if (!raw) return null
    try {
      const { item, visit, title, speech } = JSON.parse(
        raw
          .trim()
          .replace(/^```(?:json)?\s*/i, '')
          .replace(/\s*```$/, ''),
      )
      if (
        !choices.includes(item) ||
        (!context && typeof visit !== 'boolean') ||
        !clean(title, 55) ||
        !clean(speech, 260)
      )
        return null
      return { item, visit, title: title.trim(), speech: speech.trim() }
    } catch {
      return null
    }
  }
}
