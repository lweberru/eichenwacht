// Public copy is curated separately from the game's live dialogue. Translate only
// text in the checked-in templates, never HTML supplied by server operators.
import { english } from './siteWords.js'
import { french, spanish } from './siteRomance.js'

const packs = { en: english, fr: french, es: spanish }

export function englishTemplate(source, missing) {
  return pageTemplate(source, 'en', missing)
}

export function pageTemplate(source, lang, missing = () => {}) {
  const pack = packs[lang]
  if (!pack) return source
  function text(value) {
    const key = value.trim().replace(/\s+/g, ' ')
    if (!key || !/[a-zäöüß]/i.test(key)) return lang !== 'en' ? value : value.replace(/(\d),(\d)/g, '$1.$2').replace(/(\d) %/g, '$1%')
    const translation = Object.hasOwn(pack, key) ? pack[key] : undefined
    if (translation === undefined) {
      missing(key)
      return value
    }
    return value.replace(/\S[\s\S]*\S|\S/, () => translation)
  }

  return source.replace('<html lang="de">', '<html lang="' + lang + '">')
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>|<style\b[^>]*>[\s\S]*?<\/style>|<!--[\s\S]*?-->|<[^>]+>|[^<]+/gi, part => {
      if (part.startsWith('<script type="application/ld+json">')) {
        return part.replace(/"(description|name|inLanguage)": "([^"]+)"/g, (_, field, value) =>
          '"' + field + '": ' + JSON.stringify(field === 'inLanguage' ? lang : text(value)))
      }
      if (!part.startsWith('<')) return text(part)
      if (part.startsWith('<style') || part.startsWith('<script') || part.startsWith('<!--')) return part
      const attributes = part.startsWith('<meta') && /(?:description|og:locale|og:title|og:image:alt|twitter:title)"/.test(part)
        ? / (content)="([^"]*)"/g
        : / (alt|title|aria-label|label|placeholder)="([^"]*)"/g
      return part.replace(attributes, (_, name, value) => ' ' + name + '="' + text(value) + '"')
    })
}
