import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { learningPrivacy } from '../client/learningPanel.js'
import { requestLanguage } from './language.js'

export const esc = (s) =>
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

// A game-only package does not need public HTML, translations or a CMS.
export function compactPages(release, env = process.env) {
  return pageRouter((key, lang) => {
    const privacy = key === 'datenschutz'
    const title = { de: ['Impressum', 'Datenschutz'], en: ['Legal notice', 'Privacy'],
      fr: ['Mentions légales', 'Confidentialité'], es: ['Aviso legal', 'Privacidad'] }[lang][Number(privacy)]
    return `<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width">
      <title>${title} · Eichenwacht</title></head><body style="max-width:45em;margin:2em auto;padding:1em;font:1rem/1.6 system-ui">
      <a href="/spielen?lang=${lang}">← Eichenwacht</a><h1>${title}</h1>__OPERATOR_BLOCK__
      ${privacy ? learningPrivacy(lang) : ''}</body></html>`
  }, release, env)
}

// The selected template and its versioned assets must belong to one publication.
// Only the web builder reads game data. Operator details stay on the serving host.
export function publishedPages(directory, release, env = process.env) {
  const router = pageRouter(html => html, release, env)
  return {
    ...router,
    async render(key, req = {}, lang = requestLanguage(req)) {
      const html = await readFile(path.join(directory, lang, key + '.html'), 'utf8')
      return router.render(html, req, lang)
    },
  }
}

export function pageRouter(template, release, env) {
  const today = new Date().toISOString().slice(0, 10)
  const serverName = esc(clean(env.SERVER_NAME) || 'Eichenwacht · Lichtfurt')
  function render(key, req = {}, lang = requestLanguage(req)) {
    const html = template(key, lang)
      .replaceAll('__ORIGIN__', () => esc(resolveOrigin(req, env)))
      .replaceAll('__VERSION__', () => esc(release.version))
      .replaceAll('__YEAR__', String(new Date().getFullYear()))
      .replaceAll('__SERVER_NAME__', () => serverName)
      .replaceAll('__OPERATOR_BLOCK__', () => operatorHtml(env, lang))
    return Buffer.from(html, 'utf8')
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
