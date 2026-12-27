// This process has no journal access, account, model key or mTLS credentials.
import { createRequire } from 'node:module'
import { renameSync, writeFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'

const target = 'https://eichenwacht.klue.de/spielen?lang=de'
const password = '#load form input[name="password"][autocomplete="current-password"]'
function classify(error) {
  if (/^Error creating WebGL context/i.test(error.message)) return 'webgl'
  if (['ReferenceError', 'TypeError', 'SyntaxError'].includes(error.name)) return error.name
  return 'javascript'
}

async function attempt(page, reload, timeout) {
  let failed
  const failure = new Promise((resolve) => {
    failed = resolve
  })
  const onError = (e) => failed(classify(e))
  const onScript = (r) => {
    if (r.resourceType() === 'script') failed('modul')
  }
  const onResponse = (r) => {
    if (r.status() >= 400) onScript(r.request())
  }
  const onCrash = () => failed('browser')
  page.on('pageerror', onError)
  page.on('requestfailed', onScript)
  page.on('response', onResponse)
  page.on('crash', onCrash)
  try {
    const deadline = Date.now() + timeout
    const options = { waitUntil: 'domcontentloaded', timeout }
    const response = await (reload ? page.reload(options) : page.goto(target, options))
    if (!response?.ok() || new URL(page.url()).origin !== new URL(target).origin) return 'seite'
    const ready = async () => {
      await page
        .locator(password)
        .first()
        .waitFor({ state: 'visible', timeout: Math.max(1, deadline - Date.now()) })
      // Do not mistake a briefly visible form followed by a startup error for success.
      await page.waitForTimeout(500)
      return (await page.locator(password).first().isEditable()) &&
        (await page.locator('#load form input[name="user"]').first().isVisible()) &&
        (await page.locator('#load form button[type="submit"]').first().isEnabled())
        ? 'ok'
        : 'formular'
    }
    return await Promise.race([
      failure,
      ready().catch(async () => {
        if (page.isClosed()) return 'browser'
        // The old generic WebGL hint is only a symptom. A captured JS exception wins.
        const hint = await page
          .locator('#load p')
          .first()
          .textContent({ timeout: 800 })
          .catch(() => null)
        return /WebGL 2/i.test(hint || '') ? 'grafikhinweis' : 'formular'
      }),
    ])
  } catch {
    return page.isClosed() ? 'browser' : 'seite'
  } finally {
    page.off('pageerror', onError)
    page.off('requestfailed', onScript)
    page.off('response', onResponse)
    page.off('crash', onCrash)
  }
}

export async function inspect(page, timeout = 36000) {
  const capable = await page.evaluate(() => {
    const gl = document.createElement('canvas').getContext('webgl2')
    gl?.getExtension('WEBGL_lose_context')?.loseContext()
    return !!gl
  })
  if (!capable) return { start: 'messgrafik', neu: null }
  const start = await attempt(page, false, timeout)
  const neu = start === 'ok' ? await attempt(page, true, timeout) : null
  return { start, neu }
}

async function probe() {
  const { chromium } = createRequire(import.meta.url)('playwright-core')
  const browser = await chromium.launch({
    executablePath: '/opt/ew-probe/chrome-headless-shell-linux64/chrome-headless-shell',
    chromiumSandbox: true,
    timeout: 15000,
    args: [
      '--enable-unsafe-swiftshader',
      '--disable-background-networking',
      '--js-flags=--optimize-for-size',
      '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE eichenwacht.klue.de',
    ],
  })
  try {
    const page = await browser.newPage({
      viewport: { width: 640, height: 480 },
      userAgent: 'Eichenwacht-Turmwache-Bot/1.0',
      hasTouch: true,
      locale: 'de-DE',
    })
    return await inspect(page)
  } finally {
    await browser.close()
  }
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const started = Date.now()
  const result = await probe().catch(() => ({ start: 'browser', neu: null }))
  const data = { ...result, time: Date.now(), dauerMs: Date.now() - started }
  const path = process.env.RUNTIME_DIRECTORY + '/status.json'
  writeFileSync(path + '.new', JSON.stringify(data), { mode: 0o644 })
  renameSync(path + '.new', path)
  console.log(JSON.stringify(data))
}
