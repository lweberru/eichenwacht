import { chromium } from 'playwright'
import fs from 'node:fs/promises'

// Let the offline texture generators import the real shared modules, with no server or eval.
export async function bake(file, draw) {
  const data = await render(draw)
  await fs.writeFile(new URL('../client/art/' + file, import.meta.url), Buffer.from(data, 'base64'))
  console.log(file, Math.round((data.length * 0.75) / 1024) + ' KiB')
}

export async function render(draw) {
  const b = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] })
  try {
    const p = await b.newPage()
    await p.route('**/*', async (r) => {
      const f = new URL(r.request().url()).pathname
      if (f === '/') return r.fulfill({ contentType: 'text/html', body: '<!doctype html>' })
      if (
        !/^\/[a-zA-Z0-9_-]+\.js$/.test(f) &&
        !['/hirsch/floor.js', '/vendor/three.module.min.js', '/vendor/three.core.min.js'].includes(f)
      )
        return r.abort()
      return r.fulfill({
        contentType: 'application/javascript',
        body: await fs.readFile(new URL('../client' + f, import.meta.url)),
      })
    })
    await p.goto('http://terrain.test/')
    return await p.evaluate(draw)
  } finally {
    await b.close()
  }
}
