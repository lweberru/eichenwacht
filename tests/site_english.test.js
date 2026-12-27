import { words, wordDetail } from '../client/runeLore.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { createPages } from '../server/pages.js'
import { createDirectory } from '../server/directory.js'
import { pageTemplate, englishTemplate } from '../server/siteEnglish.js'
import { t } from '../client/i18n.js'

const root = join(process.cwd(), 'client')
const release = { version: '1.1.0' }
const origin = 'https://world.example'
const env = { PUBLIC_URL: origin }
const headings = {
  feedback: 'Your opinion matters',
  medien: 'Media &amp; press',
  home: 'Enter the world of Eichenwacht',
  handbuch: 'Player guide',
  impressum: 'Legal notice',
  datenschutz: 'Privacy policy',
  voelker: 'The four peoples',
  tiere: 'Wildlife',
  gegner: 'Enemies',
  kreaturen: 'Creatures of the realm',
  ortschaften: 'Towns by day and night',
  angriffe: 'Weapon practice',
  vergleich: 'Graphics comparison',
}

test('Both languages are served as HTML for all public pages and galleries, including accessible labels', () => {
  const pages = createPages({ root, release, env })
  for (const [key, heading] of Object.entries(headings)) {
    const missing = []
    englishTemplate(readFileSync(join(root, key + '.html'), 'utf8'), (s) => missing.push(s))
    assert.deepEqual(missing, [], key + ' needs English copy in server/siteWords.js')
    for (const lang of ['fr','es']) {
      const missing = []
      pageTemplate(readFileSync(join(root, key+'.html'),'utf8'),lang,s=>missing.push(s))
      assert.deepEqual(missing, [], key + ' ' + lang)
      const html = pages.render(key, {}, lang).toString()
      assert.ok(html.includes('<html lang="'+lang+'">'))
      assert.doesNotMatch(html, /__(ORIGIN|OPERATOR_BLOCK|YEAR|SERVER_NAME|VERSION)__/)
    }
    const en = pages.render(key, { headers: { 'accept-language': 'en-GB' } }).toString()
    assert.ok(en.includes('<html lang="en">'), key)
    assert.ok(en.includes(heading), key)
    assert.match(en, /class="site-language" href="\?lang=de"/)
    assert.match(en, /hreflang="en" href="https:\/\/world\.example\/[^"]*\?lang=en"/)
    assert.doesNotMatch(en, /__(ORIGIN|OPERATOR_BLOCK|YEAR|SERVER_NAME|VERSION)__/)
    const de = pages.render(key, { url: '/?lang=de', headers: { cookie: 'ew_lang=en' } }).toString()
    assert.match(de, /<html lang="de">/)
    assert.match(de, /class="site-language" href="\?lang=en"/)
  }
  const home = pages.render('home', { url: '/?lang=en' }).toString()
  assert.ok(home.includes('<a href="https://browsermmorpg.com/vote.php?id=2141" target="_blank" rel="noopener noreferrer">Vote on BrowserMMORPG</a>'))
  assert.match(home, /automatic chat translation/)
  assert.match(home, /Turn on the sound for music and effects/)
  assert.match(home, /aria-label="Eichenwacht in 27 seconds"/)
  assert.match(home, /rel="canonical" href="https:\/\/world\.example\/\?lang=en"/)
  const data = JSON.parse(home.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])
  assert.equal(data['@graph'][0].inLanguage, 'en')
  assert.deepEqual(data['@graph'][1].inLanguage, ['de', 'en', 'fr', 'es'])
  assert.match(data['@graph'][1].description, /47 skills/)
  assert.doesNotMatch(home, /(?:client|sound|english|i18n)\.js/)
  assert.match(pages.render('handbuch', { url: '/?lang=en' }).toString(), /\+5\.6%/)
})

test('English legal texts preserve operator details, link to authoritative German and explain chat translation', () => {
  const pages = createPages({ root, release, env: { ...env, IMPRESSUM_NAME: 'Tiere <Anna> $&', IMPRESSUM_PHONE: '123' } })
  for (const key of ['impressum', 'datenschutz']) {
    const en = pages.render(key, { headers: { cookie: 'ew_lang=en' } }).toString()
    assert.match(en, /German version<\/a> is authoritative/)
    assert.ok(en.includes('Tiere &lt;Anna&gt; $&amp;'))
    assert.match(en, /Phone: 123/)
    const de = pages.render(key).toString()
    assert.match(de, /Telefon: 123/)
    assert.doesNotMatch(de, /English translation/)
  }
  const privacy = pages.render('datenschutz', { url: '/?lang=en' }).toString()
  for (const text of ['external language model service in the EU', 'original message', 'disable translation', 'ew_lang', 'two minutes'])
    assert.ok(privacy.includes(text), text)
  assert.match(pages.render('datenschutz').toString(), /Chatübersetzung/)
})

test('The official listing announces both languages and the gallery translates model names, preserving IDs', () => {
  const game = { onlineCount: 0 }
  const directory = createDirectory({ game, release, env: { SERVER_LANGUAGE: 'Deutsch', PUBLIC_URL: 'https://eichenwacht.klue.de' } })
  assert.equal(directory.list().servers[0].language, 'DE · EN · FR · ES')
  const custom = createDirectory({ game, release, env: { ...env, SERVER_LANGUAGE: 'English' } })
  assert.equal(custom.list().servers[0].language, 'English')
  assert.equal(t('Auenschecke', 'en'), 'Meadow Pinto')
  assert.equal(t('Steppenmantikor', 'en'), 'Steppe Manticore')
  assert.equal(t('Waldwolf', 'de'), 'Waldwolf')
})

test('Guide uses the active catalog and links every combat entry to its own 3D exercise', async () => {
  const { catalog } = await import('../client/martialEconomy.js')
  const { catalog: skills, weapons } = await import('../client/progression.js')
  const { arts } = await import('../client/martial.js')
  const { spells } = await import('../client/world.js')
  const pages = createPages({ root, release, env, martial: true })
  for (const lang of ['de', 'en', 'fr', 'es']) {
    const html = pages.render('handbuch', {}, lang).toString()
    assert.doesNotMatch(html, /<strong>(Ziel|Stopp)<\/strong>|Angriffsrad|attack wheel|undefined|NaN/)
    const guide = html.split('<section id="nachschlagen"')[1].split('</section>')[0]
    const links = [...guide.matchAll(/<li><strong>([^<]+)<\/strong>[^<]*(?:<br>[^<]*)? <a href="\/angriffe.html\?lang=(\w+)&amp;([^"]+)"/g)]
    const entries = new Map(links.map(([,name,code,query]) => {
      assert.equal(code, lang)
      return [query, name]
    }))
    for (const [id, w] of Object.entries(weapons))
      for (let slot = 0; slot <= 3; slot++)
        assert.equal(entries.get('waffe=' + id + '&amp;angriff=' + slot), t(w.name,lang))
    for (const [id, a] of Object.entries(arts)) assert.equal(entries.get('kunst=' + id), t(a.name,lang))
    for (const [id, s] of Object.entries(spells)) assert.equal(entries.get('zauber=' + id), t(s.name,lang))
    const book = guide.split('<details id="runenwoerter">')[1].split('</details>')[0]
    assert.equal(book.match(/<li>/g).length, words.length)
    for (const w of words) {
      const row = book.split('<strong>' + (lang === 'en' ? w.en : t(w.name,lang)) + '</strong>')[1]?.split('</li>')[0]
      assert.ok(row?.includes(lang==='en' ? wordDetail(w,undefined,true) : t(wordDetail(w),lang)), w.id + ' ' + lang)
    }
    assert.equal(guide.match(/<li>/g).length, entries.size + words.length +
      Object.keys(skills).length + Object.keys(catalog(true).recipes).length)
  }
  const ordinary = createPages({ root, release, env, martial: false }).render('handbuch').toString()
  assert.doesNotMatch(ordinary, /&amp;kunst=|× Waffenöl|runenwoerter/)
})
