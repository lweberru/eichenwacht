// Run against an isolated server or the public login page. Never submit credentials.
import { createRequire } from 'node:module'
const { chromium } = createRequire(import.meta.url)('playwright')
const url = new URL('/spielen?lang=de', process.argv[2] || 'http://127.0.0.1:8080')
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] })
try {
  const page = await browser.newPage({ viewport: { width: 1180, height: 755 }, hasTouch: true })
  const errors = []
  page.on('pageerror', e => errors.push(e))
  for (const reload of [false, true]) {
    if (reload) await page.reload({ waitUntil: 'domcontentloaded' })
    else await page.goto(url.href, { waitUntil: 'domcontentloaded' })
    try {
      await page.locator('#load input[name="password"]').first().waitFor({ state: 'visible', timeout: 30000 })
    } finally {
      if (errors.length) throw errors[0]
    }
    console.log(reload ? 'Neuladen OK' : 'Spielstart OK')
  }
} finally {
  await browser.close()
}
