import fs from 'node:fs'
import path from 'node:path'

const esc = (s) =>
  String(s)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')

const clean = (v) => (typeof v === 'string' ? v.trim() : '')

function operatorHtml(env) {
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
    if (email) contact.push(`E-Mail: <a href="mailto:${esc(email)}">${esc(email)}</a>`)
    if (phone) contact.push(`Telefon: ${esc(phone)}`)
    if (contact.length) lines.push(`<p>${contact.join('<br />')}</p>`)
    if (note) lines.push(`<p>${esc(note)}</p>`)
    return lines.join('\n')
  }

  return [
    '<div class="legal-notice">',
    '  <p><strong>Nichtkommerzielles Community- und Open-Source-Spielprojekt „Eichenwacht“</strong></p>',
    '  <p>Dieser Spielserver wird nichtkommerziell, kostenlos und werbefrei bereitgestellt. Für diese Instanz wurden noch keine individuellen Betreiber-Kontaktdaten hinterlegt.</p>',
    '  <p><strong>Hinweis für den Serverbetreiber:</strong> Trage deine gesetzlich erforderlichen Angaben gemäß § 5 DDG (Name, ladungsfähige Anschrift, E-Mail-Adresse) über die Server-Umgebungsvariablen <code>IMPRESSUM_NAME</code>, <code>IMPRESSUM_ADDRESS</code> und <code>IMPRESSUM_EMAIL</code> (optional <code>IMPRESSUM_PHONE</code>, <code>IMPRESSUM_NOTE</code>) in <code>/etc/eichenwacht/site.env</code> ein – so bleiben persönliche Daten außerhalb des öffentlichen Quellcodes.</p>',
    '  <p>Projektseite &amp; Kontakt zum Quellcode-Projekt: <a href="https://github.com/lweberru/eisenwacht" target="_blank" rel="noopener noreferrer">github.com/lweberru/eisenwacht</a></p>',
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
  if (!host) return 'https://eisenwacht.klue.de'
  const secure = Boolean(env.TLS_CERT && env.TLS_KEY) || env.TRUST_LOCAL_PROXY === '1'
  return (secure ? 'https://' : 'http://') + host
}

export function createPages({ root, release, env = process.env }) {
  const templates = {
    home: fs.readFileSync(path.join(root, 'home.html'), 'utf8'),
    handbuch: fs.readFileSync(path.join(root, 'handbuch.html'), 'utf8'),
    impressum: fs.readFileSync(path.join(root, 'impressum.html'), 'utf8'),
    datenschutz: fs.readFileSync(path.join(root, 'datenschutz.html'), 'utf8'),
  }
  const year = String(new Date().getFullYear())
  const today = new Date().toISOString().slice(0, 10)
  const operator = operatorHtml(env)
  const serverName = esc(clean(env.SERVER_NAME) || 'Eichenwacht · Lichtfurt')

  function render(key, req) {
    const origin = resolveOrigin(req, env)
    const html = templates[key]
      .replaceAll('__ORIGIN__', esc(origin))
      .replaceAll('__VERSION__', esc(release.version))
      .replaceAll('__YEAR__', year)
      .replaceAll('__SERVER_NAME__', serverName)
      .replaceAll('__OPERATOR_BLOCK__', operator)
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
      { path: '/handbuch', changefreq: 'weekly', priority: '0.8' },
      { path: '/vergleich.html', changefreq: 'monthly', priority: '0.5' },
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
