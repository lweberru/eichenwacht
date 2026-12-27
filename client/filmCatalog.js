// Shared by the homepage player and the server-rendered press kit.
import { t } from './i18n.js'
export function filmCatalog(lang) {
  return [
    ['weltspiel', 'Lichtfurt entdecken', 'Exploring Lichtfurt', 'DE', '0:20', 'gameplay'],
    ['merlespiel', 'Kommt Merle mit?', 'Will Merle join?', 'DE', '0:18', 'gameplay'],
    ['frostspiel', 'Vier gegen den Frosttroll', 'Four against the frost troll', 'DE', '0:27', 'gameplay'],
    ['einstieg', 'Kurzfilm · Willkommen', 'Short · Welcome', 'DE', '1:05', 'portrait'],
    ['merle', 'Kurzfilm · Regionsruf', 'Short · Regional chat', 'DE', '0:20', 'portrait'],
    ['frost', 'Kurzfilm · Frosttroll', 'Short · Frost troll', 'DE', '0:22', 'portrait'],
    ['streifzug', 'Streifzug durchs Reich', 'Across the realm', 'EN', '0:40', 'landscape'],
    ['krug', 'The Seventh Mug', 'The Seventh Mug', 'EN', '0:27', 'landscape'],
  ].map(([key, de, english, language, duration, format]) => ({
    key, duration, format, language, title: lang === 'en' ? english : t(de,lang),
    src: '/filme/' + key + '.mp4' + (key === 'frostspiel' ? '?v=1372' : ''),
    poster: '/filme/' + key + '.jpg' + (key === 'frostspiel' ? '?v=1372' : ''),
  }))
}
