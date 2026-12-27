import { validLanguage as supported, languages, gameTitles } from './languages.js'
import { french, spanish } from './romance.js'
import { runeEnglish } from './runeLore.js'
import { startEnglish } from './startLanguage.js'
import { english as catalog } from './english.js'
import { martialEnglish } from './martialLanguage.js'




function initialLanguage() {
  if (typeof document === 'undefined' || typeof location === 'undefined') return 'de'
  const param = new URLSearchParams(location.search).get('lang')
  if (supported(param)) return param
  const cookie = document.cookie?.match(/(?:^|;\s*)ew_lang=(de|en|fr|es)(?:;|$)/)?.[1]
  if (cookie) return cookie
  try {
    const saved = localStorage.getItem('ew_lang')
    if (supported(saved)) return saved
  } catch {}
  return (
    (globalThis.navigator?.languages || [globalThis.navigator?.language])
      .map((l) => l?.split('-')[0])
      .find(supported) || 'de'
  )
}
let current = initialLanguage()
export const language = () => current
const dictionaries = {}
function dictionary(lang) {
  const english = Object.create(null)
  const memo = new Map()
  const word = /[\p{L}\d_]+/gu
  const phrases = new Map()
  const rendered = new Set()
  function add(dict) {
    Object.assign(english, dict)
    memo.clear()
    for (const [source, target] of Object.entries(dict)) {
      rendered.add(target)
      const first = source.match(word)?.[0]
      if (!first || !source.startsWith(first) || ['an', 'An', 'die', 'am'].includes(source)) continue
      if (!phrases.has(first)) phrases.set(first, [])
      phrases.get(first).push([source, target])
    }
    for (const rows of phrases.values()) rows.sort((a, b) => b[0].length - a[0].length)
  }

  const verb = {
    en: ['Inspect','Pick','Talk to','Enter','Leave','Attack','Tame','Return gear to','Recover gear from','Extinguish fire on'],
    fr: ['Examiner','Cueillir','Parler à','Entrer dans','Quitter','Attaquer','Apprivoiser','Rendre le matériel à','Récupérer le matériel de','Éteindre le feu sur'],
    es: ['Examinar','Recoger','Hablar con','Entrar en','Salir de','Atacar','Domar','Devolver el equipo a','Recuperar el equipo de','Apagar el fuego de'],
  }[lang]
  function translate(text) {
    if (Object.hasOwn(english, text)) return english[text]
    // Keep the surrounding punctuation from dialogue, hints and fragments.
    const part = text.match(/^([\s.„“”"·›•…:;!?|+\-–×/]*)(.*?)([\s.„“”"·›•…:;!?|+\-–×/]*)$/s)
    const key = part[2].replace(/\s+/g, ' ')
    if (rendered.has(key)) return text
    if (key.includes(' · ')) return part[1] + key.split(' · ').map(translate).join(' · ') + part[3]
    // Context prompts put the verb last in German. Keep character names intact.
    const gear = key.match(/^Gepäck (?:an (.+) zurückgeben|von (.+) bergen)$/)
    if (gear) return part[1] + (gear[1] ? verb[7] + ' ' + gear[1] : verb[8] + ' ' + gear[2]) + part[3]
    const fire = key.match(/^Feuer auf (.+) löschen$/)
    if (fire) return part[1] + verb[9] + ' ' + translate(fire[1]) + part[3]
    const action = key.match(/^(.+) (prüfen|pflücken|ansprechen|betreten|verlassen|angreifen|zähmen)$/)
    if (action && Object.hasOwn(english, action[1])) {
      const index = ['prüfen','pflücken','ansprechen','betreten','verlassen','angreifen','zähmen'].indexOf(action[2])
      return part[1] + verb[index] + ' ' + english[action[1]] + part[3]
    }
    const talk = key.match(/^Mit (.+) (?:reden|sprechen)$/)
    if (talk) return part[1] + verb[2] + ' ' + talk[1] + part[3]
    const exact = Object.hasOwn(english, key)
      ? english[key]
      : key === key.toUpperCase() && english[key[0] + key.slice(1).toLowerCase()]
    if (typeof exact === 'string') return part[1].replace(/„/g, '“') + exact + part[3].replace(/“/g, '”')
    let result = '',
      end = 0
    // Prefer entire phrases, including ones adjacent to numbers and dynamic names.
    for (const match of text.matchAll(word)) {
      if (match.index < end) continue
      const entries = phrases.get(match[0])
      if (!entries) continue
      for (const [de, en] of entries) {
        const next = match.index + de.length
        if (!text.startsWith(de, match.index) || /[\p{L}\d_]/u.test(text[next] || '')) continue
        result += text.slice(end, match.index) + en
        end = next
        break
      }
    }
    return (result + text.slice(end)).replace(/„(.*?)“/g, '“$1”')
  }
  function lookup(text) {
    if (memo.has(text)) return memo.get(text)
    const value = lang !== 'en' ? translate(text).replace(/\b(NO|SO|O|NW|SW|W)(?=\s*·\s*\d+\s*m\b)/g, dir => ({ NO: 'NE', SO: 'SE', O: 'E', NW: 'NO', SW: 'SO', W: 'O' })[dir]) : translate(text)
      .replace(/Talk to ([\p{L} -]+) (?:reden|speak|sprechen)\b/gu, 'Talk to $1')
      .replace(/\b(NO|SO|O)(?=\s*·\s*\d+\s*m\b)/g, (dir) => ({ NO: 'NE', SO: 'SE', O: 'E' })[dir])
      .replace(/(\d),(\d{1,2})(?!\d)/g, '$1.$2')
    if (memo.size >= 4096) memo.clear()
    memo.set(text, value)
    return value
  }
  return { add, lookup }
}

export function addPhrases(dict, lang = 'en') {
  if (!supported(lang) || lang === 'de') return
  const pack = dictionaries[lang] ??= dictionary(lang)
  pack.add(dict)
}
addPhrases(catalog)
addPhrases({ ...martialEnglish, ...runeEnglish })
addPhrases(startEnglish)
addPhrases(french, 'fr')
addPhrases(spanish, 'es')

export function t(text, lang = current) {
  if (lang === 'de' || !supported(lang) || typeof text !== 'string' || !/[a-zäöüß]|\d,\d/i.test(text)) return text
  return dictionaries[lang].lookup(text)
}
export function setLanguage(lang) {
  if (!supported(lang)) return
  current = lang
  if (typeof document === 'undefined') return
  document.dispatchEvent(new Event('ew-language'))
  try {
    document.cookie = 'ew_lang=' + lang + '; Path=/; Max-Age=31536000; SameSite=Lax'
    localStorage.setItem('ew_lang', lang)
  } catch {}
  localizePage()
}

// Templates render HTML in many different game panels. Work with text nodes and
// descriptive attributes only. IDs, form data, commands and HTML never go through
// the dictionary. Remember the source so switching languages needs no reload.
const sources = new WeakMap()
const attributes = ['aria-label', 'placeholder', 'title', 'alt']
const skip = 'script,style,textarea,code,[translate="no"],[contenteditable="true"]'
function update(node, attribute) {
  const parent = attribute ? node : node.parentElement
  if (!parent || parent.closest(skip)) return
  const raw = attribute ? node.getAttribute(attribute) : node.data
  if (!raw || !raw.trim()) return
  const key = attribute || 'text'
  const previous = sources.get(node)
  const before = previous?.[key]
  const source = before && before.display === raw ? before.original : raw
  const display = parent.classList.contains('dir-e') ? (current === 'de' ? 'O' : 'E') :
    parent.classList.contains('dir-w') ? (['fr','es'].includes(current) ? 'O' : 'W') : t(source)
  if (display === raw) return
  if (!previous) sources.set(node, { [key]: { original: source, display } })
  else previous[key] = { original: source, display }
  if (attribute) node.setAttribute(attribute, display)
  else {
    if (parent.tagName === 'OPTION' && !parent.hasAttribute('value')) parent.value = parent.value
    node.data = display
  }
}
function scan(root) {
  if (root.nodeType === 3) return update(root)
  if (root.nodeType !== 1 || root.closest(skip)) return
  for (const name of attributes) if (root.hasAttribute(name)) update(root, name)
  for (let child = root.firstChild; child; child = child.nextSibling) scan(child)
}
let observer
export function localizePage() {
  observer?.disconnect()
  document.documentElement.lang = current
  document.title = gameTitles[current]
  scan(document.documentElement)
  if (current !== 'de') {
    observer ??= new MutationObserver((records) => {
      for (const r of records) {
        if (!r.target.isConnected) continue
        if (r.type === 'childList') {
          for (const node of r.addedNodes) if (node.isConnected) scan(node)
        } else update(r.target, r.attributeName)
      }
    })
    observer.observe(document.documentElement, {
      subtree: true,
      characterData: true,
      childList: true,
      attributes: true,
      attributeFilter: attributes,
    })
  }
}
export function hasSource(el, value) {
  if (current === 'de' || !el.firstChild || el.firstChild !== el.lastChild) return false
  const src = sources.get(el.firstChild)?.text
  return !!src && src.display === el.firstChild.data && src.original === value
}
let explicitLang = typeof location !== 'undefined' && supported(new URLSearchParams(location.search).get('lang'))
let translateChat = true
export const loginLanguage = () => ({ lang: current, explicitLang })
export function languagePicker(chat = false) {
  return (
    '<div class="language-picker"><label translate="no"><span aria-hidden="true">◎</span> <select data-language aria-label="Sprache / Language / Langue / Idioma">' +
    Object.entries(languages).map(([code, name]) =>
      '<option value="' + code + '"' + (current === code ? ' selected' : '') + '>' + name + '</option>'
    ).join('') + '</select></label>' +
    (chat
      ? '<label><input type="checkbox" data-translate-chat ' +
        (translateChat ? 'checked' : '') +
        '> Chat automatisch übersetzen</label>' +
        '<small>Anderssprachige Nachrichten werden zur Übersetzung an den KI-Dienst gesendet. Im Chat kannst du das Original anzeigen.</small>'
      : '') +
    '</div>'
  )
}
export function receivePreferences(prefs) {
  explicitLang = false
  translateChat = prefs.translateChat !== false
  if (current !== prefs.lang) setLanguage(prefs.lang)
  for (const picker of document.querySelectorAll('[data-language]')) picker.value = current
  for (const toggle of document.querySelectorAll('[data-translate-chat]')) toggle.checked = translateChat
}
export function initLanguages(send) {
  localizePage()
  document.addEventListener('change', (e) => {
    if (e.target.matches('[data-language]')) {
      explicitLang = true
      setLanguage(e.target.value)
      if (new URLSearchParams(location.search).has('lang')) {
        const url = new URL(location.href)
        url.searchParams.delete('lang')
        history.replaceState(history.state, '', url)
      }
      if (!e.target.closest('[data-stage="login"],[data-stage="register"],[data-stage="resetPassword"]')) {
        send({ op: 'preferences', lang: current })
      }
    }
    if (e.target.matches('[data-translate-chat]')) {
      translateChat = e.target.checked
      send({ op: 'preferences', translateChat })
    }
  })
}
export function chatLine(line, text, packet) {
  line.translate = false
  line.textContent = text
  if (!packet?.original) return
  const details = document.createElement('details')
  const summary = document.createElement('summary')
  summary.textContent = 'Original · ' + (supported(packet.translatedFrom) ? packet.translatedFrom.toUpperCase() : 'DE')
  details.append(summary, document.createTextNode(packet.original))
  line.append(details)
}
export const confirmText = (text) => window.confirm(t(text))
