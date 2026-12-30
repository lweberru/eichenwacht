import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { art, martialIcon } from '../client/itemArt.js'
import { spells } from '../client/world.js'
import { arts, martialItems } from '../client/martial.js'

function checkAtlas(suffix, width, height) {
  const file = 'martial' + suffix + '.svg'
  const svg = readFileSync(new URL('../client/art/' + file, import.meta.url), 'utf8')
  assert.ok(svg.includes('viewBox="0 0 ' + width * 100 + ' ' + height * 100 + '"'))
  const cells = [...svg.matchAll(/<svg id="(\w+)" x="(\d+)" y="(\d+)" width="100" height="100">(.*?)<\/svg>/gs)]
  assert.equal(cells.length, width * height)
  assert.equal(new Set(cells.map(cell => cell[4])).size, cells.length)
  return cells.map(([, id, x, y], i) => {
    const col = i % width, row = Math.floor(i / width)
    assert.equal(Number(x), col * 100)
    assert.equal(Number(y), row * 100)
    const style = martialIcon(id)
    assert.ok(style.includes('url(art/' + file + ')'), id)
    assert.ok(style.includes('background-size:' + width * 100 + '% ' + height * 100 + '%'), id)
    assert.ok(style.includes('background-position:' + x / (width - 1) + '% ' + y / (height - 1) + '%'), id)
    if (martialItems[id]) assert.match(art(id), /vorrat-3d\.webp/)
    else assert.ok(art(id).includes(style), id)
    return id
  })
}

test('Both school atlases cover the 50 individual abilities in book order', () => {
  for (const school of ['N', 'F']) {
    const entries = Object.keys(arts).filter(id => id.startsWith(school)).sort()
    assert.deepEqual(checkAtlas(school, 5, 5), entries)
  }
  assert.equal(martialIcon('unknown'), '')
})

test('Martial inventory, instructors and will have dedicated artwork, with six manual variants', () => {
  const ids = checkAtlas('Kit', 3, 7)
  const manuals = new Map()
  for (const [id, skill] of Object.entries(arts)) {
    for (const key of Object.keys(skill.learn)) {
      if (key === 'gold') continue
      const name = martialItems[key].split(' · ')[0]
      const tier = ['Lehrbuch I', 'Lehrbuch II', 'Meisterlehrbuch'].indexOf(name) + 1
      const book = 'book' + id[0] + tier
      assert.ok(ids.includes(book), key)
      assert.equal(martialIcon(key), martialIcon(book), key)
      assert.match(art(key), /vorrat-3d\.webp/)
      assert.notEqual(art(key), art(book), key)
      manuals.set(key, book)
    }
  }
  assert.equal(new Set(manuals.values()).size, 6)
  assert.equal(manuals.get('masterManual'), 'bookF1')
  const materials = Object.keys(martialItems).filter(id => !manuals.has(id))
  assert.equal(materials.length, 12)
  for (const key of [...materials, 'will', 'garrik', 'elara']) assert.ok(ids.includes(key), key)
})

test('Every spell and combat art has its own image or atlas cell, even without color filters', () => {
  const motifs = new Map()
  for (const id of [...Object.keys(spells), ...Object.keys(arts)]) {
    const markup = art(id)
    const file = markup.match(/background-image:url\(art\/([^)]+)\)/)?.[1]
    assert.ok(file, id)
    const cell = markup.match(/background-position:([^;"]+)/)?.[1] || 'full'
    const key = file + '/' + cell
    assert.ok(!motifs.has(key), id + ' reuses the artwork of ' + motifs.get(key))
    motifs.set(key, id)
  }
  for (const id of ['heal', 'ice']) assert.match(art(id), /art\/zauber\.webp/)
  const atlas = readFileSync(new URL('../client/art/meisterzauber.webp', import.meta.url))
  assert.equal(atlas.toString('ascii', 8, 12), 'WEBP')
  for (const id of ['ray', 'arcspark', 'splinter', 'gust', 'sting', 'bloodmark', 'bloodreap', 'veil']) {
    assert.match(art(id), /meisterzauber\.webp.*background-size:400% 200%/)
    assert.doesNotMatch(art(id), /hue-rotate/)
  }
})
