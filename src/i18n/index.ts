import { createI18n } from 'vue-i18n'
import en from './en'
import pt from './pt'

export type Locale = 'pt' | 'en'
const KEY = 'locale'

function initialLocale(): Locale {
  try {
    const saved = localStorage.getItem(KEY)
    if (saved === 'pt' || saved === 'en') return saved
  } catch {
    /* armazenamento bloqueado */
  }
  return navigator.language.toLowerCase().startsWith('pt') ? 'pt' : 'en'
}

export const i18n = createI18n({
  legacy: false,
  locale: initialLocale(),
  fallbackLocale: 'pt',
  messages: { pt, en },
})

export function setLocale(locale: Locale) {
  i18n.global.locale.value = locale
  document.documentElement.lang = locale === 'pt' ? 'pt-BR' : 'en'
  try {
    localStorage.setItem(KEY, locale)
  } catch {
    /* armazenamento bloqueado */
  }
}
