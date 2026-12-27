// UI labels never double as protocol values or stored game IDs.
export const languages = Object.freeze({ de: 'Deutsch', en: 'English', fr: 'Français', es: 'Español' })
export const locales = Object.freeze({ de: 'de-DE', en: 'en-US', fr: 'fr-FR', es: 'es-ES' })
export const validLanguage = (code) => typeof code === 'string' && Object.hasOwn(languages, code)
export const languageOrDefault = (code) => (validLanguage(code) ? code : 'de')
export const modelLanguages = Object.freeze({ de: 'German', en: 'English', fr: 'French', es: 'Spanish' })
export const gameTitles = {
  de: 'Eichenwacht spielen · Anmeldung & Spielwelt',
  en: 'Play Eichenwacht · Sign in & enter the world',
  fr: 'Jouer à Eichenwacht · Connexion et monde du jeu',
  es: 'Jugar a Eichenwacht · Entrada y mundo del juego',
}
