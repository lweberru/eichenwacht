import { t } from './i18n.js'

// Use the same language as the server-rendered controls, including when a
// browser blocks cookies. Translate only labels, never model or action keys.
export const galleryLanguage = document.documentElement.lang
export const en = galleryLanguage === 'en'
export const label = (source) => t(source, galleryLanguage)
