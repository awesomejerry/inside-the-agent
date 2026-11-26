import { useI18n } from './context.tsx'

export function LangToggle() {
  const { locale, setLocale, m } = useI18n()
  return (
    <div className="lang-toggle" role="group" aria-label={m.switcher.label}>
      <button type="button" className={locale === 'en' ? 'is-on' : ''} aria-pressed={locale === 'en'} onClick={() => setLocale('en')}>
        {m.switcher.en}
      </button>
      <button
        type="button"
        className={locale === 'zh-TW' ? 'is-on' : ''}
        aria-pressed={locale === 'zh-TW'}
        onClick={() => setLocale('zh-TW')}
      >
        {m.switcher.zh}
      </button>
    </div>
  )
}
