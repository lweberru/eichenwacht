import { filmCatalog } from '../client/filmCatalog.js'
import fs from 'node:fs'
import path from 'node:path'
import { reference } from './reference.js'
import { martialGuide } from './martialGuide.js'
import { languages } from '../client/languages.js'
import { learningPrivacy } from '../client/learningPanel.js'
import { pageTemplate } from './siteEnglish.js'

import { esc, pageRouter } from './pageRouter.js'
import { schools, schoolIds } from '../client/martialRack.js'
import { skills } from '../client/world.js'
import { techniques } from '../client/combat.js'
import { paths } from '../client/masteries.js'
import { rooms } from '../client/arenaRooms.js'
import { options } from '../client/appearance.js'
import { rideables } from '../client/mounts.js'
import { petMoves } from '../client/companions.js'
import { species } from '../client/depths.js'
import { farmAnimals } from '../client/fieldguide.js'

export { resolveOrigin } from './pageRouter.js'
const count = obj => Object.keys(obj).length
export const siteFacts = {
  schools: count(schools), paths: count(paths), skills: count(skills),
  rooms: rooms.length, races: options.race.length, mounts: count(rideables),
  pets: count(petMoves), species: count({ ...species, ...farmAnimals }),
  specials: Object.values(techniques).flat().length,
  ...Object.fromEntries(Object.entries(schoolIds).map(([school, ids]) => [school, ids.length])),
}

// Spell out the two small numbers used as sentence openings in the headline.
const headlineNumbers = {
  de: { 3: 'Drei', 9: 'Neun' }, en: { 3: 'Three', 9: 'Nine' },
  fr: { 3: 'Trois', 9: 'Neuf' }, es: { 3: 'Tres', 9: 'Nueve' },
}

function pressFilms(lang, gameplay) {
  const en = lang === 'en'
  return filmCatalog(lang).filter(film => (film.format === 'gameplay') === gameplay).map(film => {
    const title = esc(film.title)
    const format = film.format === 'portrait' ? '9∶16' : '16∶9'
    const name = 'Eichenwacht-' + film.key
    return `<figure>
      <video data-format="${film.format}" src="${film.src}" poster="${film.poster}" preload="none" controls playsinline aria-label="${title}"></video>
      <figcaption>
        <strong>${title}</strong>
        <span>${film.duration} · ${format} · ${film.language}</span>
        <div class="p-links">
          <a href="${film.src}" download="${name}.mp4" aria-label="${title} – MP4">↓ MP4</a>
          <a href="${film.poster}" download="${name}.jpg" aria-label="${title} – JPG">↓ ${({fr:'Affiche',es:'Cartel',en:'Poster'})[lang] || 'Titelbild'}</a>
        </div>
      </figcaption>
    </figure>`
  }).join('\n')
}

export function createPages({ root, release, env = process.env, martial = false, gameOnly = false }) {
  const templates = preparePages(root, martial, gameOnly)
  return pageRouter((key, lang) => templates[lang][key], release, env)
}

export function preparePages(root, martial, gameOnly) {
  const templates = Object.fromEntries(Object.keys(languages).map(code => [code, {}]))
  const main = ['home', 'feedback', 'medien', 'handbuch', 'impressum', 'datenschutz']
  const galleries = ['voelker', 'tiere', 'gegner', 'kreaturen', 'ortschaften', 'angriffe', 'vergleich']

  // Pre-render every language so crawlers, screen readers and visitors without
  // JavaScript see the same page. Only the public origin varies per request.
  const keys = gameOnly ? ['handbuch', 'impressum', 'datenschutz', 'feedback'] : [...main, ...galleries]
  for (const key of keys) {
    const source = fs.readFileSync(path.join(root, key + '.html'), 'utf8')
    const route = key === 'home' ? '/' : '/' + key + (galleries.includes(key) ? '.html' : '')
    for (const lang of Object.keys(languages)) {
      const en = lang === 'en'
      const switcher = '<div class="site-languages" translate="no">' +
        Object.entries(languages).map(([code, name]) =>
          code === lang ? '<strong aria-current="true">' + code.toUpperCase() + '</strong>' :
            '<a class="site-language" href="?lang=' + code + '" lang="' + code + '" hreflang="' + code +
              '" title="' + name + '" aria-label="' + name + '">' + code.toUpperCase() + '</a>'
        ).join('') + '</div>'
      const canonical = '__ORIGIN__' + route
      const current = canonical + (lang === 'de' ? '' : '?lang=' + lang)
      let html = pageTemplate(source, lang)
        .replace('["de", "en"]', JSON.stringify(Object.keys(languages)))
      if (key === 'datenschutz') html = html.replace('<!-- learning -->', () => learningPrivacy(lang))
      if (key === 'handbuch') {
        const guide = martial ? martialGuide(lang) : null
        const chapter = guide ? '<h3 id="kampfprobe">' + esc(guide.title) + '</h3>' +
          guide.paragraphs.map(p => '<p>' + esc(p) + '</p>').join('') : ''
        html = html.replace('<!-- trial-guide -->', () => chapter)
          .replace('<!-- reference -->', () => reference(lang, guide, esc))
      }
      if (key === 'medien') {
        html = html.replaceAll('__AUDIO__', lang === 'de' ? 'DE' : 'EN')
          .replace('<!-- gameplay -->', () => pressFilms(lang, true))
          .replace('<!-- shorts -->', () => pressFilms(lang, false))
      }
      const anchor = main.includes(key) ? '</nav>' : '</header>'
      html = html.replace(anchor, anchor === '</nav>' ? anchor + switcher : switcher + anchor)
        .replace('</head>', `<link rel="stylesheet" href="/siteLanguage.css" />
    <link rel="alternate" hreflang="de" href="${canonical}?lang=de" />
    <link rel="alternate" hreflang="en" href="${canonical}?lang=en" />
    <link rel="alternate" hreflang="fr" href="${canonical}?lang=fr" />
    <link rel="alternate" hreflang="es" href="${canonical}?lang=es" />
    <script type="module" src="/siteLanguage.js"></script>
  </head>`)
        .replace(`rel="canonical" href="${canonical}"`, `rel="canonical" href="${current}"`)
        .replace(`property="og:url" content="${canonical}"`, `property="og:url" content="${current}"`)
        .replaceAll(`"url": "${canonical}"`, `"url": "${current}"`)
        .replace(/\{\{(\w+)\}\}/g, (_, key) => {
          if (!Object.hasOwn(siteFacts, key)) throw Error('Unknown site fact ' + key)
          const value = siteFacts[key]
          if (key === 'schools' || key === 'paths') return headlineNumbers[lang]?.[value] || String(value)
          return String(value)
        })
      if (en && ['impressum', 'datenschutz'].includes(key)) {
        html = html.replace('</h1>', '</h1><p>This English translation is provided for convenience. The <a href="?lang=de" hreflang="de">German version</a> is authoritative.</p>')
      }
      if (['fr','es'].includes(lang) && ['impressum','datenschutz'].includes(key)) {
        const notice = lang === 'fr'
          ? 'Traduction indicative. La <a href="?lang=de" hreflang="de">version allemande</a> fait foi.'
          : 'Traducción informativa. Prevalece la <a href="?lang=de" hreflang="de">versión alemana</a>.'
        html = html.replace('</h1>', '</h1><p>' + notice + '</p>')
      }
      if (key === 'medien' && ['fr','es'].includes(lang))
        html = html.replace('</h1>', '</h1><p>' + (lang === 'fr'
          ? 'Les bandes-annonces sont en anglais. Les autres vidéos indiquent leur langue d’origine.'
          : 'Los tráileres están en inglés. Los demás vídeos indican su idioma original.') + '</p>')
      if (gameOnly) {
        html = html.replace(/<a href="\/#(vorschau|server)">.*?<\/a>/g, '')
          .replace(/<a href="\/#[^"]+">(.*?)<\/a>/g, '$1')
          .replace(/<a href="\/\w+\.html">(.*?)<\/a>/g, '$1')
      }
      templates[lang][key] = html
    }
  }

  return templates
}
