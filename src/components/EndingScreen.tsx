import { LangToggle } from '../i18n/LangToggle.tsx'
import { useI18n } from '../i18n/context.tsx'

export function EndingScreen({ onAgain, onTitle }: { onAgain: () => void; onTitle: () => void }) {
  const { m } = useI18n()
  const [factory, harness, agent, llm] = m.ending.nest
  return (
    <div className="ending" data-testid="screen-ending">
      <LangToggle />
      <p className="eyebrow">{m.ending.eyebrow}</p>
      <h1>{m.ending.h1}</h1>
      <p className="lede ending-lede">{m.ending.lede}</p>
      <div className="nest" aria-hidden="true">
        <div className="nest-factory">
          {factory}
          <div className="nest-office">
            {harness}
            <div className="nest-desk">
              {agent}
              <div className="nest-jar">{llm}</div>
            </div>
          </div>
        </div>
      </div>
      <ol className="recap">
        {m.ending.layers.map((layer, index) => (
          <li key={layer.title}>
            <span className="recap-n">{index + 1}</span>
            <div>
              <h2>{layer.title}</h2>
              <p>{layer.body}</p>
            </div>
          </li>
        ))}
      </ol>
      <div className="ending-actions">
        <button type="button" className="wood-btn primary" onClick={onAgain}>
          {m.ending.again}
        </button>
        <button type="button" className="wood-btn" onClick={onTitle}>
          {m.ending.title}
        </button>
      </div>
      <p className="fine">{m.ending.fine}</p>
    </div>
  )
}
