import { useState } from 'react'
import { EndingScreen } from './components/EndingScreen.tsx'
import { Journey } from './components/Journey.tsx'
import { TitleScreen } from './components/TitleScreen.tsx'

type Screen = 'title' | 'tour' | 'ending'

export default function App() {
  const [screen, setScreen] = useState<Screen>('title')

  return (
    <div className="app">
      {screen === 'title' && <TitleScreen onStart={() => setScreen('tour')} />}
      {screen === 'tour' && (
        <Journey onTitle={() => setScreen('title')} onEnding={() => setScreen('ending')} />
      )}
      {screen === 'ending' && (
        <EndingScreen onAgain={() => setScreen('tour')} onTitle={() => setScreen('title')} />
      )}
    </div>
  )
}
