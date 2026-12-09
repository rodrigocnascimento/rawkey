import { create } from 'zustand'
import { MESSAGES, type Locale, type Messages } from './messages.ts'

export { MESSAGES, type Locale, type Messages }

export type LocalizedText = string | ((t: Messages, locale: Locale) => string)

const STORAGE_KEY = 'rawkey-locale'

export function isLocale(value: unknown): value is Locale {
  return value === 'pt-BR' || value === 'en-US'
}

export function detectBrowserLocale(): Locale {
  if (typeof window === 'undefined') return 'pt-BR'
  const saved = window.localStorage.getItem(STORAGE_KEY)
  if (isLocale(saved)) return saved
  const browserLang = (navigator.languages?.[0] ?? navigator.language ?? '').toLowerCase()
  return browserLang.startsWith('pt') ? 'pt-BR' : 'en-US'
}

interface LocaleState {
  locale: Locale
  setLocale: (locale: Locale) => void
  hydrateLocale: () => void
}

export const useLocale = create<LocaleState>((set) => ({
  locale: 'pt-BR',
  setLocale: (locale) => {
    set({ locale })
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(STORAGE_KEY, locale)
      document.documentElement.lang = locale
    }
  },
  hydrateLocale: () => {
    const locale = detectBrowserLocale()
    set({ locale })
    if (typeof document !== 'undefined') {
      document.documentElement.lang = locale
    }
  },
}))

export function getMessages(locale: Locale = useLocale.getState().locale): Messages {
  return MESSAGES[locale]
}

export function resolveText(text: LocalizedText, locale: Locale): string {
  return typeof text === 'function' ? text(MESSAGES[locale], locale) : text
}

export function useI18n() {
  const locale = useLocale((state) => state.locale)
  const setLocale = useLocale((state) => state.setLocale)
  return {
    locale,
    setLocale,
    t: MESSAGES[locale],
  }
}
