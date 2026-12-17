import { names, weatherNames } from '../client/world.js'
import { supplies, taskHint } from '../client/quests.js'

function prompt(npc, choices, weather) {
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
        'Du bist eine Figur im deutschen Fantasy-Rollenspiel Eichenwacht. Vergib einen lösbaren Auftrag. Wähle genau eine angebotene Ware. Entscheide mit visit, ob der Spieler zusätzlich den genannten Ort besichtigen soll. Er muss die Ware selbst beschaffen und dir persönlich bringen. Schreibe einen kurzen Titel und zwei lebendige Sätze in direkter Rede, warum du die Ware brauchst. Nenne weder Zahlen noch Belohnungen, weitere Aufgaben oder neue Orte. Nur ein JSON-Objekt mit item (exakte Kennung), visit (boolean), title (max. 55 Zeichen), speech (max. 260 Zeichen).',
    },
    {
      role: 'user',
      content: JSON.stringify({
        name: npc.name,
        beruf: npc.job,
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
  const { OPENAI_API_KEY: key, OPENAI_MODEL: model, OPENAI_BASE_URL: base } = env
  if (!key || !model || !base) return null
  let inFlight = 0,
    backoff = 0
  const calls = []
  return async (npc, choices, weather) => {
    const now = Date.now()
    while (calls.length && calls[0] <= now - 3600000) calls.shift()
    if (now < backoff || inFlight >= 3 || calls.length >= 60) return null
    inFlight++
    calls.push(now)
    try {
      const response = await request(base.replace(/\/+$/, '') + '/chat/completions', {
        method: 'POST',
        redirect: 'error',
        signal: AbortSignal.timeout(9000),
        headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + key },
        body: JSON.stringify({
          model,
          messages: prompt(npc, choices, weather),
          temperature: 0.65,
          max_tokens: 300,
        }),
      })
      if (!response.ok) throw new Error()
      const raw = (await response.json()).choices[0].message.content
      const { item, visit, title, speech } = JSON.parse(
        raw
          .trim()
          .replace(/^```(?:json)?\s*/i, '')
          .replace(/\s*```$/, ''),
      )
      if (
        !choices.includes(item) ||
        typeof visit !== 'boolean' ||
        !clean(title, 55) ||
        !clean(speech, 260)
      )
        return null
      return { item, visit, title: title.trim(), speech: speech.trim() }
    } catch {
      backoff = Date.now() + 30000
      console.warn(
        'Aufträge · Modelldienst nicht erreichbar oder ungültige Antwort. Lokale Aufträge aktiv.',
      )
      return null
    } finally {
      inFlight--
    }
  }
}
