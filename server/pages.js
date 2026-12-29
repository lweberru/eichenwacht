import { filmCatalog } from '../client/filmCatalog.js'
import fs from 'node:fs'
import path from 'node:path'
import { requestLanguage } from './language.js'
import { reference } from './reference.js'
import { martialGuide } from './martialGuide.js'
import { languages } from '../client/languages.js'
import { learningPrivacy } from '../client/learningPanel.js'
import { pageTemplate } from './siteEnglish.js'

const esc = (s) =>
  String(s)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')

const clean = (v) => (typeof v === 'string' ? v.trim() : '')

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

function operatorHtml(env, lang) {
  const en = lang === 'en'
  const name = clean(env.IMPRESSUM_NAME)
  const address = clean(env.IMPRESSUM_ADDRESS)
  const email = clean(env.IMPRESSUM_EMAIL)
  const phone = clean(env.IMPRESSUM_PHONE)
  const note = clean(env.IMPRESSUM_NOTE)

  if (name || address || email || phone) {
    const lines = []
    if (name) lines.push(`<p><strong>${esc(name)}</strong></p>`)
    if (address)
      lines.push(
        `<p>${address
          .split(/\r?\n|\s*;\s*/)
          .filter(Boolean)
          .map(esc)
          .join('<br />')}</p>`,
      )
    const contact = []
    if (email) contact.push(`${({fr:'Courriel',es:'Correo',en:'Email'})[lang] || 'E-Mail'}: <a href="mailto:${esc(email)}">${esc(email)}</a>`)
    if (phone) contact.push(`${({fr:'Téléphone',es:'Teléfono',en:'Phone'})[lang] || 'Telefon'}: ${esc(phone)}`)
    if (contact.length) lines.push(`<p>${contact.join('<br />')}</p>`)
    if (note) lines.push(`<p>${esc(note)}</p>`)
    return lines.join('\n')
  }

  if (lang === 'fr' || lang === 'es') {
    const fr = lang === 'fr'
    return '<div class="legal-notice"><p>' + (fr
      ? 'Eichenwacht est un projet privé, gratuit, sans publicité et sans but commercial.'
      : 'Eichenwacht es un proyecto privado y gratuito, sin anuncios ni fines comerciales.') +
      '</p><a href="https://github.com/lweberru/eichenwacht">' + (fr ? 'Contact et projet sur GitHub' : 'Contacto y proyecto en GitHub') + '</a></div>'
  }
  if (en) return [
    '<div class="legal-notice">',
    '  <p><strong>Eichenwacht – A private, noncommercial game project</strong></p>',
    '  <p>This privately run game server is free, ad-free and noncommercial.</p>',
    '  <p><a href="https://github.com/lweberru/eichenwacht" target="_blank" rel="noopener noreferrer">Contact and project page on GitHub</a></p>',
    '</div>',
  ].join('\n')

  return [
    '<div class="legal-notice">',
    '  <p><strong>Eichenwacht – Nichtkommerzielles, privates Spielprojekt</strong></p>',
    '  <p>Dieser Spielserver wird privat, kostenlos, werbefrei und ohne kommerzielle Absicht bereitgestellt.</p>',
    '  <p>Kontakt &amp; Projektseite: <a href="https://github.com/lweberru/eichenwacht" target="_blank" rel="noopener noreferrer">github.com/lweberru/eichenwacht</a></p>',
    '</div>',
  ].join('\n')
}

export function resolveOrigin(req, env = process.env) {
  if (clean(env.PUBLIC_URL)) {
    try {
      return new URL(clean(env.PUBLIC_URL)).origin
    } catch {
      /* Fall back to request host. */
    }
  }
  const host = clean(req?.headers?.host)
  if (!host) return 'https://eichenwacht.klue.de'
  const secure = Boolean(env.TLS_CERT && env.TLS_KEY) || env.TRUST_LOCAL_PROXY === '1'
  return (secure ? 'https://' : 'http://') + host
}

export function createPages({ root, release, env = process.env, martial = false }) {
  const year = String(new Date().getFullYear())
  const today = new Date().toISOString().slice(0, 10)
  const serverName = esc(clean(env.SERVER_NAME) || 'Eichenwacht · Lichtfurt')
  const templates = Object.fromEntries(Object.keys(languages).map(code => [code, {}]))
  const main = ['home', 'feedback', 'medien', 'handbuch', 'impressum', 'datenschutz']
  const galleries = ['voelker', 'tiere', 'gegner', 'kreaturen', 'ortschaften', 'angriffe', 'vergleich']

  // Pre-render every language so crawlers, screen readers and visitors without
  // JavaScript see the same page. Only the public origin varies per request.
  for (const key of [...main, ...galleries]) {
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
        .replaceAll('__VERSION__', () => esc(release.version))
        .replaceAll('__YEAR__', year)
        .replaceAll('__SERVER_NAME__', () => serverName)
        .replaceAll('__OPERATOR_BLOCK__', () => operatorHtml(env, lang))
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
      templates[lang][key] = html
    }
  }

  function render(key, req = {}, lang = requestLanguage(req)) {
    const origin = esc(resolveOrigin(req, env))
    return Buffer.from(templates[lang][key].replaceAll('__ORIGIN__', () => origin), 'utf8')
  }

  function robots(req) {
    const origin = resolveOrigin(req, env)
    return Buffer.from(
      [
        'User-agent: *',
        'Allow: /',
        'Disallow: /api/',
        'Disallow: /welt',
        `Sitemap: ${origin}/sitemap.xml`,
        '',
      ].join('\n'),
      'utf8',
    )
  }

  function sitemap(req) {
    const origin = resolveOrigin(req, env)
    const urls = [
      { path: '/', changefreq: 'daily', priority: '1.0' },
      { path: '/spielen', changefreq: 'weekly', priority: '0.9' },
      { path: '/medien', changefreq: 'monthly', priority: '0.7' },
      { path: '/handbuch', changefreq: 'weekly', priority: '0.8' },
      { path: '/hirsch.html', changefreq: 'monthly', priority: '0.6' },
      { path: '/angriffe.html', changefreq: 'monthly', priority: '0.5' },
      { path: '/vergleich.html', changefreq: 'monthly', priority: '0.5' },
      { path: '/voelker.html', changefreq: 'monthly', priority: '0.5' },
      { path: '/ortschaften.html', changefreq: 'monthly', priority: '0.5' },
      { path: '/tiere.html', changefreq: 'monthly', priority: '0.6' },
      { path: '/gegner.html', changefreq: 'monthly', priority: '0.6' },
      { path: '/kreaturen.html', changefreq: 'monthly', priority: '0.6' },
      { path: '/impressum', changefreq: 'yearly', priority: '0.2' },
      { path: '/datenschutz', changefreq: 'yearly', priority: '0.2' },
    ]
    const body = urls
      .map(
        (u) =>
          `  <url>\n    <loc>${esc(origin + u.path)}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>${u.changefreq}</changefreq>\n    <priority>${u.priority}</priority>\n  </url>`,
      )
      .join('\n')
    return Buffer.from(
      `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>\n`,
      'utf8',
    )
  }

  return { render, robots, sitemap }
}
