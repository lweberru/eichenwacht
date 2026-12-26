// Separate budgets for contracts and conversations so chat cannot starve the quest system.
export function completion(env, request, { budget, timeout, limit, temperature, parallel = 3, json = false }) {
  const { OPENAI_API_KEY: key, OPENAI_MODEL: model, OPENAI_BASE_URL: base } = env
  if (!key || !model || !base) return null
  let inFlight = 0,
    backoff = 0
  const calls = []
  return async (messages) => {
    const now = Date.now()
    while (calls.length && calls[0] <= now - 3600000) calls.shift()
    if (now < backoff || inFlight >= parallel || calls.length >= budget) return null
    calls.push(now)
    inFlight++
    try {
      const response = await request(base.replace(/\/+$/, '') + '/chat/completions', {
        method: 'POST',
        redirect: 'error',
        signal: AbortSignal.timeout(timeout),
        headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + key },
        body: JSON.stringify({ model, messages, temperature, max_tokens: limit,
          ...(json ? {response_format:{type:"json_object"}} : {}) }),
      })
      if (!response.ok) throw new Error()
      return (await response.json()).choices[0].message.content.trim()
    } catch {
      backoff = Date.now() + 30000
      console.warn('Modelldienst nicht erreichbar. Nächster Versuch frühestens in 30 Sekunden.')
      return null
    } finally {
      inFlight--
    }
  }
}
