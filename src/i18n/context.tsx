import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { en } from './en.ts'
import type { Catalog, Locale } from './types.ts'
import { zhTW } from './zh-TW.ts'

const STORAGE_KEY = 'inside-agent-lang'
const CATALOGS: Record<Locale, Catalog> = { en, 'zh-TW': zhTW }

export function isLocale(value: string | null): value is Locale {
  return value === 'en' || value === 'zh-TW'
}

export function detectLocale(): Locale {
  if (typeof window === 'undefined') return 'en'
  const param = new URLSearchParams(window.location.search).get('lang')
  if (isLocale(param)) return param
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (isLocale(stored)) return stored
  } catch {
    /* private mode */
  }
  const nav = navigator.language || ''
  if (/^zh-(TW|Hant|HK)/i.test(nav)) return 'zh-TW'
  return 'en'
}

function writeLocale(locale: Locale) {
  document.documentElement.lang = locale
  try {
    localStorage.setItem(STORAGE_KEY, locale)
  } catch {
    /* ignore */
  }
  const url = new URL(window.location.href)
  url.searchParams.set('lang', locale)
  window.history.replaceState(null, '', url)
}

type I18nValue = { locale: Locale; m: Catalog; setLocale: (locale: Locale) => void }

const I18nContext = createContext<I18nValue | null>(null)

export function I18nProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(detectLocale)
  const value = useMemo<I18nValue>(
    () => ({
      locale,
      m: CATALOGS[locale],
      setLocale(next) {
        setLocaleState(next)
        writeLocale(next)
      },
    }),
    [locale],
  )

  useEffect(() => {
    writeLocale(locale)
    document.title = CATALOGS[locale].meta.title
    const description = document.querySelector('meta[name="description"]')
    if (description) description.setAttribute('content', CATALOGS[locale].meta.description)
  }, [locale])

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>
}

export function useI18n(): I18nValue {
  const value = useContext(I18nContext)
  if (!value) throw new Error('useI18n outside provider')
  return value
}
