// Run with the local game server. Playwright is a development tool only.
// Render the same frame twice so only the lighting changes across the slider.
import { writeFile } from 'node:fs/promises'
import { houses } from '../client/hirsch/houses.js'
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright')
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] })
const base = 'http://127.0.0.1:' + (process.env.PORT || 8080)
const scenes = ['gardens', 'town0', 'observatory', ...houses.map((h) => h.slug)]
try {
  for (const key of scenes) {
    if (process.argv.length > 2 && !process.argv.slice(2).includes(key)) continue
    const inn = houses.some((h) => h.slug === key)
    const page = await browser.newPage({ viewport: { width: 1200, height: 750 } })
    const errors = []
    page.on('pageerror', (e) => errors.push(e.message))
    page.setDefaultTimeout(95000)
    await page.route('**/' + (inn ? 'hirsch/visit' : 'ortschaften') + '.js', async (route) => {
      const response = await route.fetch()
      let body = await response.text()
      if (inn)
        body = body.replace(
          'requestAnimationFrame(tick)',
          'window.capture = n => { dayTarget = day = 1 - n; tick(then) }'
        )
      else
        body = body
          .replace('renderer.setAnimationLoop((now) => {', 'function snapshot(now) {')
          .replace(/\}\)\s*$/, '}\nwindow.capture = n => { slider.value=n*100; lighting(); snapshot(1500) }')
      await route.fulfill({ response, body })
    })
    await page.goto(base + '/' + (inn ? 'hirsch' : 'ortschaften') + '.html?lang=de#' + key)
    await page.addStyleTag({
      content: inn
        ? 'body > :not(canvas){display:none!important}'
        : '#stage {position:fixed!important; margin:0!important; inset:0!important; width:100vw!important;height:100vh!important;border:none;border-radius:0;z-index:5}#status,#clock{display:none!important}',
    })
    await page.waitForFunction(
      (sel) => window.capture && document.querySelector(sel).hidden,
      inn ? '#loading' : '#status',
      { polling: 100 }
    )
    for (const [n, mode] of ['tag', 'nacht'].entries()) {
      await page.evaluate((n) => window.capture(n), n)
      const image = await page.screenshot({ type: 'jpeg', quality: 90 })
      if (errors.length) throw Error(errors.join(', '))
      await writeFile('client/vergleich/' + mode + '-' + key + '.jpg', image)
      console.log(key, mode, image.length)
    }
    await page.close()
  }
} finally {
  await browser.close()
}
