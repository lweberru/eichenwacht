import fs from 'node:fs'
import path from 'node:path'
import { requestLanguage } from './language.js'
import { martialGuide } from './martialGuide.js'
import { englishTemplate } from './siteEnglish.js'

const esc = (s) =>
  String(s)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')

const clean = (v) => (typeof v === 'string' ? v.trim() : '')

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
    if (email) contact.push(`${en ? 'Email' : 'E-Mail'}: <a href="mailto:${esc(email)}">${esc(email)}</a>`)
    if (phone) contact.push(`${en ? 'Phone' : 'Telefon'}: ${esc(phone)}`)
    if (contact.length) lines.push(`<p>${contact.join('<br />')}</p>`)
    if (note) lines.push(`<p>${esc(note)}</p>`)
    return lines.join('\n')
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

function trialGuide(lang) {
  const { title, paragraphs, books, headers } = martialGuide(lang)
  const html = ['<h3 id="kampfprobe">' + esc(title) + '</h3>', ...paragraphs.map(p => '<p>' + esc(p) + '</p>')]
  for (const { intro, lesson, rows } of books) {
    html.push('<details><summary><strong>' + esc(intro) + '</strong></summary><p>' + esc(lesson) + '</p><ul>')
    for (const [name, group, level, source, stamina, supplies, cooldown, effect] of rows) {
      const stats = [group, headers[2] + ' ' + level, source, stamina + ' ' + headers[4], supplies, headers[6] + ' ' + cooldown]
      html.push('<li><strong>' + esc(name) + '</strong> · ' + esc(stats.join(' · ')) + '<br>' + esc(effect) + '</li>')
    }
    html.push('</ul></details>')
  }
  return html.join('')
}

export function createPages({ root, release, env = process.env, martial = false }) {
  const year = String(new Date().getFullYear())
  const today = new Date().toISOString().slice(0, 10)
  const serverName = esc(clean(env.SERVER_NAME) || 'Eichenwacht · Lichtfurt')
  const templates = { de: {}, en: {} }
  const main = ['home', 'medien', 'handbuch', 'impressum', 'datenschutz']
  const galleries = ['voelker', 'tiere', 'gegner', 'kreaturen', 'ortschaften', 'angriffe', 'vergleich']

  // Pre-render both languages so crawlers, screen readers and visitors without
  // JavaScript see the same page. Only the public origin varies per request.
  for (const key of [...main, ...galleries]) {
    const source = fs.readFileSync(path.join(root, key + '.html'), 'utf8')
    const route = key === 'home' ? '/' : '/' + key + (galleries.includes(key) ? '.html' : '')
    for (const lang of ['de', 'en']) {
      const en = lang === 'en'
      const other = en ? 'de' : 'en'
      const title = en ? 'Deutsch' : 'English'
      const switcher = `<a class="site-language" href="?lang=${other}" lang="${other}" hreflang="${other}" title="${title}" aria-label="${title}">${other.toUpperCase()}</a>`
      const canonical = '__ORIGIN__' + route
      const current = canonical + (en ? '?lang=en' : '')
      let html = en ? englishTemplate(source) : source
      if (key === 'handbuch') html = html.replace('<!-- trial-guide -->', () => martial ? trialGuide(lang) : '')
      if (key === 'medien') html = html.replaceAll('__AUDIO__', lang.toUpperCase())
      const anchor = main.includes(key) ? '</nav>' : '</header>'
      html = html.replace(anchor, anchor === '</nav>' ? anchor + switcher : switcher + anchor)
        .replace('</head>', `<link rel="stylesheet" href="/siteLanguage.css" />
    <link rel="alternate" hreflang="de" href="${canonical}?lang=de" />
    <link rel="alternate" hreflang="en" href="${canonical}?lang=en" />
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
