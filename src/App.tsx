import { useState } from 'react'
import { EndingScreen } from './components/EndingScreen.tsx'
import { Journey } from './components/Journey.tsx'
import { TitleScreen } from './components/TitleScreen.tsx'
import { useI18n } from './i18n/context.tsx'

type Screen = 'title' | 'tour' | 'ending'

export default function App() {
  const { locale } = useI18n()
  const [screen, setScreen] = useState<Screen>('title')

  return (
    <div className="app">
      {screen === 'title' && <TitleScreen onStart={() => setScreen('tour')} />}
      {screen === 'tour' && (
        <Journey key={locale} onTitle={() => setScreen('title')} onEnding={() => setScreen('ending')} />
      )}
      {screen === 'ending' && (
        <EndingScreen onAgain={() => setScreen('tour')} onTitle={() => setScreen('title')} />
      )}
    </div>
  )
}
