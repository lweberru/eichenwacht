import test from 'node:test'
import assert from 'node:assert/strict'
import { languages } from '../client/languages.js'
import { english } from '../client/english.js'
import { startEnglish } from '../client/startLanguage.js'
import { martialEnglish } from '../client/martialLanguage.js'
import { runeEnglish, runeNames, runeItems, grades } from '../client/runeLore.js'
import * as display from '../client/romance.js'
import { manuscript } from '../server/english.js'
import * as story from '../server/romance.js'
import { requestLanguage, prepareQuests, questTranslation, t } from '../server/language.js'
import { sendChat } from '../server/translation.js'
import { spokenChat } from '../client/hudChat.js'
import { spells } from '../client/world.js'
import { matchVoiceCommand } from '../client/voiceCommands.js'
import { normalize } from '../server/teamAddress.js'
import { intentBody } from '../server/intentLanguage.js'
import { regionPlan } from '../server/agentRegionPlans.js'
import { requestedLanguage } from '../server/band.js'
import { readFileSync } from 'node:fs'
import { pageTemplate } from '../server/siteEnglish.js'

test('The four homepage languages keep a single passive voting link', () => {
  const source = readFileSync(new URL('../client/home.html', import.meta.url), 'utf8')
  const labels = {
    de: 'Auf BrowserMMORPG abstimmen',
    en: 'Vote on BrowserMMORPG',
    fr: 'Voter sur BrowserMMORPG',
    es: 'Votar en BrowserMMORPG',
  }
  for (const [lang, label] of Object.entries(labels)) {
    const html = pageTemplate(source, lang)
    const exchange = { de:'Weitere Browserspiele', en:'More browser games', fr:'Autres jeux par navigateur', es:'Otros juegos de navegador' }
    assert.ok(html.includes('referrerpolicy="origin">' + exchange[lang] + '</a>'), lang)
    if (lang !== 'de') assert.ok(!html.includes('Beim Klick wird unsere Herkunftsdomain'), lang)
    assert.equal(html.match(/browsermmorpg\.com/gi)?.length, 1, lang)
    assert.ok(html.includes(`<a href="https://browsermmorpg.com/vote.php?id=2141" target="_blank" rel="noopener noreferrer">${label}</a>`), lang)
    assert.doesNotMatch(html, /rating_card\.js|browsermmorpg\.com\/img\//i)
  }
})

test('Both new languages cover all public and private dictionaries and rune grades', () => {
  for (const [lang, key] of [
    ['fr', 'french'],
    ['es', 'spanish'],
  ]) {
    const original = { ...english, ...martialEnglish, ...runeEnglish, ...startEnglish }
    for (const [base, local] of [
      [original, display[key]],
      [manuscript, story[key]],
    ]) {
      const missing = Object.keys(base).filter((k) => !local[k]?.trim())
      assert.deepEqual(missing, [], lang)
    }
    for (const [id, stone] of Object.entries(runeItems)) {
      const name = t(runeNames[id], lang)
      assert.ok(name.endsWith(' · ' + t(grades[stone.tier], lang)), name)
    }
    assert.equal(requestLanguage({ url: '/', headers: { 'accept-language': lang + '-CA,en;q=0.3' } }), lang)
    assert.equal(requestLanguage({ url: '/?lang=' + lang, headers: { cookie: 'ew_lang=en' } }), lang)
  }
})

test('Twelve directions in the same team with source messages preserved', () => {
  const greetings = { de: 'Hallo', en: 'Hello', fr: 'Bonjour', es: 'Hola' }
  const online = new Map()
  for (const lang of Object.keys(languages))
    online.set(lang, {
      lang,
      p: { id: lang, name: 'Test' + lang },
      send(packet) {
        this.received = packet
      },
    })
  for (const from of online.values()) {
    sendChat({ online }, from, online.values(), { chat: greetings[from.lang], channel: 'team' })
    for (const to of online.values()) {
      assert.equal(to.received.chat, greetings[to.lang])
      if (from !== to) assert.equal(to.received.original, greetings[from.lang])
    }
  }
})

test('Legacy quests keep EN while FR and ES translations are requested concurrently and saved', async () => {
  const q = {
    id: 'a',
    ai: true,
    lang: 'de',
    title: 'Titel',
    speech: 'Rede',
    translated: { title: 'Title', speech: 'Talk' },
  }
  const game = { translateQuest: async (s, from, to) => s + '-' + to }
  await Promise.all(['fr', 'es'].map((lang) => prepareQuests(game, { lang, p: { quests: [q] } })))
  const saved = JSON.parse(JSON.stringify(q))
  assert.equal(questTranslation(saved, 'en').title, 'Title')
  assert.equal(questTranslation(saved, 'fr').speech, 'Rede-fr')
  assert.equal(questTranslation(saved, 'es').speech, 'Rede-es')
  assert.equal(questTranslation(saved, 'de'), undefined)
})

test('Spoken channel choices, spell names and independent singing preferences', () => {
  assert.deepEqual(spokenChat('discussion de groupe : salut'), { channel: 'team', text: 'salut' })
  assert.deepEqual(spokenChat('chat de equipo: hola'), { channel: 'team', text: 'hola' })
  assert.equal(requestedLanguage('Chante en espagnol'), 'es')
  assert.equal(requestedLanguage('Canta en francés'), 'fr')
  for (const lang of ['fr', 'es'])
    for (const [id, s] of Object.entries(spells))
      assert.equal(matchVoiceCommand(t(s.name, lang), 'magic', lang)?.spell, id, lang + ' ' + s.name)
})

test('Regional invitations, healer and tank requests and explicit refusals in both languages', () => {
  for (const [lang, call, heal, tank, negative] of [
    [
      'fr',
      'Qui vient au camp des orques ?',
      'Qui peut soigner ?',
      'Je fais le tank',
      'Ne combattez pas le boss',
    ],
    ['es', '¿Quién viene al campamento orco?', '¿Quién puede curar?', 'Soy el tanque', 'No ataquéis al jefe'],
  ]) {
    const body = (s) => intentBody(normalize(s), lang)
    assert.equal(regionPlan({}, { p: { x: 0, z: 0 } }, body(call), [], () => null)?.kind, 'camp')
    assert.equal(body(heal), 'who can heal')
    assert.equal(body(tank), 'i tank')
    assert.match(body(negative), /not/)
    assert.equal(
      regionPlan({}, { p: { x: 0, z: 0 } }, body(call + ' ' + negative), [], () => null)?.skip,
      true,
    )
  }
})
