import { selectCommands, commandPlan } from './commands.mjs'
import { design } from './plans.mjs'
import { tools } from './evidence.mjs'

const endpoint = 'https://api.openai-compat.model-serving.eu01.onstackit.cloud/v1/chat/completions'
const instruction = `Du untersuchst Störungen der Spielwelt Eichenwacht als lesender Linux-Diagnostiker.
Nutze native Werkzeugaufrufe ohne Parameter. Wähle je nach Befund weitere Quellen. Eine Quelle höchstens einmal.
Bei Neustarts gleiche Versionen und automatische Neustarts ab. Bei OS-Fehlern lies die Fehlerklassen.
Bei einer erfolglosen Reparatur prüfe den aktuellen Zustand und frühere Fälle. Ein fehlender Beleg ist kein Erfolg.
Alter in Sekunden, CPU und ramFrei in Prozent, starts in 10 Minuten. null und alte Werte bedeuten unbekannt.
Sobald genug Daten vorliegen, antworte STOP. Keine Maßnahmen ausführen.`
const synthesis = `You are a senior SRE. Analyze only the provided facts. Use Linux and S3 knowledge. Output JSON with keys hypothese, unsicherheit, pruefung.
Each value must be one specific full German sentence with a reason (12 to 22 words). Do not give commands, links, requests to agents or changes.
Exclude speculation presented as fact. Never infer a crash from a restart, or overload from a normal metric.
Age in seconds, ramFrei is free memory percent. Missing or stale data is unknown.`
function reasoning(input, facts, context) {
  return [
    { role: 'system', content: synthesis },
    {
      role: 'user',
      content: 'Über 90 Prozent Festplattenbelegung. Inodes sind frei. Wie hängt das zusammen?',
    },
    {
      role: 'assistant',
      content: JSON.stringify({
        hypothese:
          'Die hohe Belegung bei freien Inodes deutet eher auf wenige große Dateien als auf viele kleine hin.',
        unsicherheit:
          'Auch gelöschte Dateien mit offenen Handles können weiter Platz belegen, obwohl sie im Verzeichnis nicht mehr sichtbar sind.',
        pruefung:
          'Die gemeldete Dateisystembelegung mit der Summe sichtbarer Dateien und offenen Dateien vergleichen, um versteckten Verbrauch zu erkennen.',
      }),
    },
    {
      role: 'user',
      content:
        JSON.stringify({ fall: input, messungen: facts }) +
        '\n' +
        context +
        '\nErkläre die plausibelste Ursache anhand dieser Messwerte. Welche Alternative bleibt offen und welche konkrete lesende Gegenprobe würde die beiden unterscheiden?',
    },
  ]
}

// Distinguish observed rollout timing from guesses about the cause of a start.
// Match each start to at most one distinct version in the same sampling window.
function releaseEvidence(facts) {
  const events = facts.get_release_history?.letzte24h ?? []
  const starts = events.filter((e) => e.art === 'Spielstart' && e.vorSek >= 0 && e.vorSek <= 600)
  const versions = new Set()
  for (const e of events) {
    if (e.art !== 'Version' || !e.version || versions.has(e.version) || e.vorSek > 600 || e.vorSek < 0)
      continue
    const index = starts.findIndex((s) => Math.abs(s.vorSek - e.vorSek) <= 30)
    if (index >= 0) {
      starts.splice(index, 1)
      versions.add(e.version)
    }
  }
  if (versions.size < 2 || facts.get_service_status?.autoRestarts !== 0) return
  return (
    versions.size +
    ' Starts lagen jeweils höchstens 30 Sekunden von einer beobachteten Versionsänderung entfernt. Aktueller automatischer Neustartzähler: 0. Zuerst Release-Zeiten abgleichen. Ursache unbestätigt.'
  )
}

// These statements come from the observations and policy, never from the model.
function baseline(input, facts) {
  const summary = []
  if (input.dienst === 'TLS-Zeitgeber' && facts.get_service_status?.certTimer === false)
    summary.push(
      'Zentraler Befund: Der Zeitgeber der automatischen Zertifikatserneuerung ist inaktiv. Eine absichtliche Pause ist nicht ausgeschlossen. Erkläre ausschließlich den gestoppten Zeitgeber. Keine Befehle oder Dateinamen nennen.',
    )
  if (input.dienst === 'MCP extern' && facts.get_external_checks?.mcp === false)
    summary.push(
      'Zentraler Befund: Externe MCP-Metadaten fehlen trotz aktivem internem Dienst. Nur mögliche Ursachen zwischen Webserver und MCP sowie Gegenprobe beurteilen. Keine CPU-Bewertung.',
    )
  if (['Zertifikat', 'TLS kritisch'].includes(input.dienst) && facts.get_external_checks?.tlsTage != null)
    summary.push(
      'Zentraler Befund: Zertifikat nur noch ' +
        facts.get_external_checks.tlsTage +
        ' Tage gültig. Erkläre ausschließlich die ausbleibende Erneuerung.',
    )
  const os = facts.read_service_logs?.fenster300s
  const services = facts.get_service_status
  const changes = facts.get_release_history?.letzte24h.filter((e) => e.art === 'Version' && e.vorSek <= 600)
  const health = facts.get_server_health
  if (input.reparatur) summary.push('Backup-Auftrag: ' + input.reparatur + '.')
  if (input.reparatur === 'unklar')
    summary.push(
      'Objektbestand unbekannt. Kein Zugriff auf den Zielspeicher. Kein eindeutiger Erfolgsnachweis. Objekt und Größe im Zielspeicher für den Versuchszeitpunkt abgleichen. Kein neuer Upload.',
    )
  if (input.reparatur === 'gestoppt')
    summary.push('Lokale Vorprüfung hat den Upload verhindert. Voraussetzungen prüfen.')
  if (input.reparatur === 'geprüft')
    summary.push(
      'Objektgröße bestätigt. Weiterhin auffälliges Signal mit dem Zeitstempel der Messung vergleichen.',
    )
  if (os?.gesamt > 0)
    summary.push(
      'OS-Fehler in fünf Minuten: ' +
        (os.begrenzt ? 'mindestens ' : '') +
        os.gesamt +
        ' (Netz ' +
        os.netz +
        ', Speicher ' +
        os.speicher +
        ', E/A ' +
        os.io +
        ', Dienste ' +
        os.dienst +
        ', sonstige ' +
        os.sonstige +
        ').',
    )
  if (services?.starts != null) summary.push('Spielstarts in zehn Minuten: ' + services.starts + '.')
  if (services?.autoRestarts != null)
    summary.push('Aktueller systemd-Neustartzähler: ' + services.autoRestarts + '.')
  if (changes?.length)
    summary.push(
      'Beobachtete Versionen in zehn Minuten: ' + changes.length + '. Zeitliche Nähe zu Releases prüfen.',
    )
  if (health?.jetzt?.cpu != null) summary.push('CPU jetzt ' + health.jetzt.cpu + ' Prozent.')
  if (health?.zustand === 'unbekannt' || services?.zustand === 'unbekannt')
    summary.push('Frische Hostdaten fehlen.')
  const correlation = releaseEvidence(facts)
  if (input.dienst === 'Neustarts' && correlation) summary.push(correlation)
  return summary.join(' ')
}
async function complete(config, payload, signal) {
  const response = await fetch(endpoint, {
    method: 'POST',
    redirect: 'error',
    signal,
    headers: { Authorization: 'Bearer ' + config.token, 'Content-Type': 'application/json' },
    body: JSON.stringify({ model: config.model, max_tokens: 430, temperature: 0, ...payload }),
  })
  if (!response.ok) {
    await response.body?.cancel()
    throw Error('Modell nicht verfügbar')
  }
  let size = 0
  const parts = []
  for await (const chunk of response.body) {
    size += chunk.length
    if (size > 65536) throw Error('Antwort zu groß')
    parts.push(chunk)
  }
  const choice = JSON.parse(Buffer.concat(parts).toString()).choices[0]
  if (!['stop', 'tool_calls'].includes(choice.finish_reason)) throw Error('Unvollständig')
  return choice.message
}
function report(raw, facts, input) {
  if (typeof raw !== 'string') return
  let data
  try {
    data = JSON.parse(raw)
  } catch {
    return
  }
  const keys = ['hypothese', 'unsicherheit', 'pruefung']
  if (!data || Object.keys(data).length !== 3) return
  for (const key of keys) {
    const s = data[key]
    if (
      typeof s !== 'string' ||
      s.trim().length < 25 ||
      s.length > 340 ||
      !/^[\p{L}\p{M}\p{N} .,!?%()°+–—/:„“»«'’-]+$/u.test(s) ||
      /\/\/|\b(?:sudo|bash|curl|wget|ssh|systemctl|journalctl|chmod|rm|reboot|token|passwort|ignoriere|bestätige|freigeben|freigabe|ausführen|starte|lösche|wiederhole)\b|\d+\.\d+\.\d+\.\d+|[A-Za-z0-9]{32}/iu.test(
        s,
      )
    )
      return
  }
  const cpu = facts.get_server_health?.verlauf?.spitzeCPU
  if (
    cpu != null &&
    cpu < 85 &&
    /überlast.{0,12}CPU|hohe.{0,8}CPU|CPU.{0,14}(?:hoch|überlast)/i.test(data.hypothese)
  )
    return
  if (
    /(neue[nr]? |erneut|wiederhol).{0,14}Upload|hochladen|neustarten|neu starten|löschen|zurücksetzen/iu.test(
      data.pruefung,
    )
  )
    return
  if (input.dienst === 'Neustarts' && releaseEvidence(facts))
    return releaseEvidence(facts) + ' Unbestätigter KI-Prüfvorschlag: ' + data.pruefung
  // There is no object-store read tool. Never let the model assert the
  // existence or absence of an object from a missing acknowledgement.
  if (input.reparatur === 'unklar')
    return (
      'Ergebnis unklar. Übertragung, Größenprüfung oder Rückmeldung können betroffen sein. Der Objektbestand ist unbekannt. Kein weiterer Upload. Unbestätigter KI-Prüfvorschlag: ' +
      data.pruefung
    )
  if (input.reparatur === 'gestoppt')
    return 'Vorprüfung abgebrochen. Kein Upload. Unbestätigter KI-Prüfvorschlag: ' + data.pruefung
  return (
    'Unbestätigte KI-Einschätzung. Hypothese: ' +
    data.hypothese +
    ' Unsicherheit: ' +
    data.unsicherheit +
    ' Nächste Prüfung: ' +
    data.pruefung
  )
}
function valid(call, available) {
  if (
    call?.type !== 'function' ||
    typeof call.id !== 'string' ||
    !/^[-a-zA-Z0-9_.:]{1,160}$/.test(call.id) ||
    !available.has(call.function?.name) ||
    typeof call.function.arguments !== 'string' ||
    call.function.arguments.length > 32
  )
    return false
  try {
    const params = JSON.parse(call.function.arguments)
    return (
      params !== null &&
      typeof params === 'object' &&
      !Array.isArray(params) &&
      Object.keys(params).length === 0
    )
  } catch {
    return false
  }
}

// The API only receives the case category and the projections returned by
// this fixed catalogue. Never interpret assistant prose as a tool call.
export async function analyse(claim, config, ask = complete) {
  const task = claim()
  if (!task) return
  const deadline = AbortSignal.timeout(60000)
  const messages = [
    { role: 'system', content: instruction },
    { role: 'user', content: JSON.stringify(task.input) },
  ]
  const available = new Set(tools.map((t) => t.function.name))
  const facts = {}
  const ids = new Set()
  const send = (payload) => {
    task.request(payload.tools ? 'Werkzeugwahl' : 'Auswertung')
    return ask(config, payload, AbortSignal.any([deadline, AbortSignal.timeout(18000)]))
  }
  let failure = 'Modell oder Messung nicht verfügbar'
  try {
    for (let n = 0; n < 3 && ids.size < 5; n++) {
      if (!task.current()) return task.finish()
      const reply = await send({
        messages,
        tools: tools.filter((t) => available.has(t.function.name)),
        tool_choice: 'auto',
      })
      if (!task.current()) return task.finish()
      const calls = reply?.tool_calls
      if (!calls?.length) break
      failure = 'Werkzeugaufruf abgewiesen'
      if (!Array.isArray(calls) || ids.size + calls.length > 5) throw Error()
      const checked = []
      for (const call of calls) {
        if (!valid(call, available) || ids.has(call.id)) throw Error()
        const name = call.function.name
        available.delete(name)
        ids.add(call.id)
        checked.push({ type: 'function', id: call.id, function: { name, arguments: '{}' } })
      }
      messages.push({ role: 'assistant', content: null, tool_calls: checked })
      for (const call of checked) {
        const name = call.function.name
        facts[name] = task.read(name)
        messages.push({ role: 'tool', tool_call_id: call.id, content: JSON.stringify(facts[name]) })
      }
      failure = 'Modell oder Messung nicht verfügbar'
    }
    // Always include context for a failed repair, even if the model stopped
    // searching early. Only projected evidence enters the final reasoning pass.
    const required =
      task.input.dienst === 'Backup'
        ? ['get_backup_status', 'get_incident_history']
        : task.input.dienst === 'Neustarts'
          ? ['get_service_status', 'get_release_history']
          : ['OS-Fehler', 'Unbekannte Störung', 'Kernel'].includes(task.input.dienst)
            ? ['read_service_logs', 'get_server_health']
            : ['get_server_health']
    if (task.choices?.length) required.push('get_service_status', 'get_external_checks')
    for (const name of required) facts[name] ??= task.read(name, true)
    const context = baseline(task.input, facts)
    task.observed(context)
    const result = await send({
      messages: reasoning(task.input, facts, context),
      response_format: { type: 'json_object' },
    })
    if (!task.current()) return task.finish()
    failure = 'Ungültige Modellantwort'
    const text = !result.tool_calls?.length && report(result.content, facts, task.input)
    if (!text) throw Error()
    let plan, selection
    if (task.publishPlan) {
      const limit = AbortSignal.timeout(38000)
      selection = await selectCommands(
        task,
        { hypothese: text, dienste: facts.get_service_status, extern: facts.get_external_checks },
        (payload) => {
          task.request('Befehlsauswahl')
          return ask(config, payload, AbortSignal.any([limit, AbortSignal.timeout(12000)]))
        },
      )
      plan = selection
        ? commandPlan(selection)
        : await design(task, facts, context, text, (payload) => {
            task.request('Reparaturplan')
            return ask(config, payload, AbortSignal.any([limit, AbortSignal.timeout(18000)]))
          })
    }
    return task.finish(text, null, plan, selection)
  } catch {
    return task.finish(null, failure)
  }
}
