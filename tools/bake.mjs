import { chromium } from 'playwright'
import fs from 'node:fs/promises'

// Let the offline texture generators import the real shared modules, with no server or eval.
export async function bake(file, draw) {
  const b = await chromium.launch()
  try {
    const p = await b.newPage()
    await p.route('**/*', async (r) => {
      const f = new URL(r.request().url()).pathname
      if (f === '/') return r.fulfill({ contentType: 'text/html', body: '<!doctype html>' })
      if (
        !/^\/[a-z]+\.js$/.test(f) &&
        !['/vendor/three.module.min.js', '/vendor/three.core.min.js'].includes(f)
      )
        return r.abort()
      return r.fulfill({
        contentType: 'application/javascript',
        body: await fs.readFile(new URL('../client' + f, import.meta.url)),
      })
    })
    await p.goto('http://terrain.test/')
    const data = await p.evaluate(draw)
    await fs.writeFile(new URL('../client/art/' + file, import.meta.url), Buffer.from(data, 'base64'))
    console.log(file, Math.round((data.length * 0.75) / 1024) + ' KiB')
  } finally {
    await b.close()
  }
}
