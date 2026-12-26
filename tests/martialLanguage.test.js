import test from 'node:test'
import assert from 'node:assert/strict'
import { join } from 'node:path'
import { t } from '../client/i18n.js'
import { arts, martialItems } from '../client/martial.js'
import { courses, manualSource } from '../client/academy.js'
import { createPages } from '../server/pages.js'

const en = source => t(source, 'en')
const numbers = s => s.replaceAll(',', '.').match(/\d+(?:\.\d+)?/g)

test('Beide Bücher übersetzen Namen, Gruppen und Wirkungen mit allen Werten des Katalogs', () => {
  for (const group of Object.keys(courses)) {
    const list = Object.values(arts).filter(a => a.group === group)
    assert.equal(list.length, 25)
    assert.equal(new Set(list.map(a => en(a.name))).size, list.length)
    for (const art of list) {
      const { name, description, section } = art
      for (const text of [name, description, section]) {
        assert.equal(t(text, 'de'), text)
        assert.notEqual(en(text), text, name)
        assert.doesNotMatch(en(text), /[äöüß#]|undefined/i)
        assert.equal(en(en(text)), en(text))
      }
      assert.deepEqual(numbers(en(description)), numbers(description), name)
      const title = name + ' · ' + art.sp + ' AU · ' + art.cooldown + ' s Pause · ' + description
      assert.equal(en(title), en(name) + ' · ' + art.sp + ' SP · ' + art.cooldown + ' s cooldown · ' + en(description))
    }
  }
})

test('Materialien und individuelle Lehrbücher behalten Stufe, Fähigkeit und Bezugsquelle', () => {
  for (const [key, name] of Object.entries(martialItems)) {
    assert.notEqual(en(name), name)
    if (!key.startsWith('manual')) continue
    const a = arts[key.slice(6)]
    assert.match(en(name), /^(Manual II?|Master manual) · /)
    assert.ok(en(name).endsWith(' · ' + en(a.name)))
    assert.match(en(manualSource(a)), /^(Manual II? · (World|Dungeon) chests|Master manual from the Crown Warden)/)
  }
  assert.equal(en('Waffenöl 12/1 (8 gebunden)'), 'Weapon oil 12/1 (8 bound)')
  assert.equal(en('Jagdschnur fehlt (1/2).'), 'Hunting cord missing (1/2).')
})

test('Lehrer, Übungsfolgen und Trainingsstand beider Schulen haben englische Texte', () => {
  for (const course of Object.values(courses)) {
    assert.match(en(course.intro), /^(Garrik · Weapon master|Elara · Ranger)$/)
    for (const speech of [course.done, ...course.steps.map(step => step[1])]) {
      assert.notEqual(en(speech), speech)
      assert.doesNotMatch(en(speech), /[äöüß]|\b(du|ich|die|der|das|den|mit|ein)\b/i)
      assert.deepEqual(numbers(en(speech)), numbers(speech))
    }
  }
  assert.equal(en('Zielscheibe · 4/6 Treffer · 2 kritisch · 324 Schaden direkt. Nur die ersten 5 Treffer zählen fürs Training.'),
    'Archery target · 4/6 Hits · 2 critical · 324 direct damage. Only the first 5 hits count toward training.')
  assert.equal(en('Zielscheibe · Erneut antippen oder Grundangriff nutzen.'),
    'Archery target · Tap again or use a basic attack.')
  assert.equal(en('Übungspuppe anvisiert · Grundangriff oder Übung im Buch wählen.'),
    'Training dummy targeted · Use a basic attack or select a practice move in the book.')
})

test('Favoriten, Zielwahl, Restzeit und Abbruchmeldungen werden dynamisch übersetzt', () => {
  for (const star of ['★', '☆']) assert.equal(en(star + ' Favorit'), star + ' Favorite')
  assert.equal(en('Test · frei'), 'Test · No reagents needed')
  assert.equal(en('★ Favorit ersetzen …'), '★ Replace favorite …')
  assert.equal(en('Ungültiger Favorit.'), 'Invalid favorite.')
  assert.equal(en('Brandpfeil · Baum zum Entzünden wählen · 18 m   ×'), 'Fire arrow · Select a tree to ignite · 18 m   ×')
  assert.equal(en('Im Visier! Deckung · 1,3 s'), 'Targeted! Take cover · 1.3 s')
  assert.equal(en('Ansturm · In Erholung (12 s)'), 'Charge · Recovering (12 s)')
  assert.equal(en('Meisterschuss abgebrochen. Bewegung.'), 'Master shot canceled. Movement.')
  assert.equal(en('Aktive Waffe benötigt Rang 24.'), 'Equipped weapon requires rank 24.')
})

test('Nur die aktive Kampfprobe zeigt beide vollständigen Bücher auf den Handbuchseiten', () => {
  const options = { root: join(process.cwd(), 'client'), release: { version: 'test' }, env: { KAMPFPROBE: '1' } }
  const ordinary = createPages(options)
  const trial = createPages({ ...options, martial: true })
  for (const lang of ['de', 'en']) {
    assert.doesNotMatch(ordinary.render('handbuch', {}, lang).toString(), /kampfprobe|trial-guide|Garrik|Elara/i)
    const page = trial.render('handbuch', {}, lang).toString()
    assert.match(page, /id="kampfprobe"/)
    for (const a of Object.values(arts)) {
      assert.ok(page.includes('<strong>' + t(a.name, lang) + '</strong>'), a.name)
      assert.ok(page.includes(t(a.description, lang)), a.description)
    }
  }
})
