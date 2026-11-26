import { useEffect } from 'react'
import { Flower, Jar, Plant } from '../art/pieces.tsx'
import { LangToggle } from '../i18n/LangToggle.tsx'
import { useI18n } from '../i18n/context.tsx'

export function TitleScreen({ onStart }: { onStart: () => void }) {
  const { m } = useI18n()
  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key === 'Enter') onStart()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onStart])

  return (
    <div className="title-screen" data-testid="screen-title">
      <LangToggle />
      <div className="title-flowers" aria-hidden="true">
        <Flower />
        <Flower color="#f0b45a" />
        <Flower color="#f7c1d0" />
      </div>
      <p className="eyebrow">{m.title.eyebrow}</p>
      <h1>{m.title.h1}</h1>
      <p className="lede">{m.title.lede}</p>
      <div className="title-jar">
        <Jar tint="gold" />
      </div>
      <button type="button" className="wood-btn primary title-start" onClick={onStart}>
        {m.title.start}
      </button>
      <ol className="title-layers">
        {m.title.layers.map((label, index) => (
          <li key={label}>
            <b>{label}</b>
            <span>{m.title.layerSubs[index]}</span>
          </li>
        ))}
      </ol>
      <p className="fine">{m.title.fine}</p>
      <div className="title-plant" aria-hidden="true">
        <Plant />
      </div>
    </div>
  )
}
