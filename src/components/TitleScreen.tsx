import { useEffect } from 'react'
import { Flower, Jar, Plant } from '../art/pieces.tsx'

export function TitleScreen({ onStart }: { onStart: () => void }) {
  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key === 'Enter') onStart()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onStart])

  return (
    <div className="title-screen" data-testid="screen-title">
      <div className="title-flowers" aria-hidden="true">
        <Flower />
        <Flower color="#f0b45a" />
        <Flower color="#f7c1d0" />
      </div>
      <p className="eyebrow">A picture tour for anyone who builds with AI</p>
      <h1>Inside the Agent</h1>
      <p className="lede">
        Four rooms, one camera pulling back. A next-word machine becomes a worker, then a room, then a factory you design.
      </p>
      <div className="title-jar">
        <Jar tint="gold" />
      </div>
      <button type="button" className="wood-btn primary title-start" onClick={onStart}>
        Step inside
      </button>
      <ol className="title-layers">
        <li>
          <b>1 · LLM</b>
          <span>One word at a time</span>
        </li>
        <li>
          <b>2 · Agent</b>
          <span>The jar in a loop</span>
        </li>
        <li>
          <b>3 · Harness</b>
          <span>The room around it</span>
        </li>
        <li>
          <b>4 · Factory</b>
          <span>You design the line</span>
        </li>
      </ol>
      <p className="fine">
        No account. No model call. The brains are clockwork, so the lesson costs nothing.
      </p>
      <div className="title-plant" aria-hidden="true">
        <Plant />
      </div>
    </div>
  )
}
