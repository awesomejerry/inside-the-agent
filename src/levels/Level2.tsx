import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Flower, Garland, Plant, Robot } from '../art/pieces.tsx'
import { SCENARIOS, messagesThrough, type AgentScenario } from '../logic/agent.ts'
import { useReducedMotion } from '../hooks/useReducedMotion.ts'

const LOOP = [
  { n: 1, title: 'Read everything on the desk', tint: '#f3b6c4' },
  { n: 2, title: 'Decide: answer or use a tool', tint: '#d7c4ef' },
  { n: 3, title: 'Call tool', tint: '#b7d7a8' },
  { n: 4, title: 'Result added to desk', tint: '#b7d4e8' },
]

export function Level2({ spot, dockEl }: { spot?: string; dockEl: HTMLElement | null }) {
  const reduced = useReducedMotion()
  const transcriptRef = useRef<HTMLOListElement>(null)
  const [scenarioId, setScenarioId] = useState(SCENARIOS[0].id)
  const [beat, setBeat] = useState(-1)
  const [playing, setPlaying] = useState(false)

  const scenario = SCENARIOS.find((item) => item.id === scenarioId) ?? SCENARIOS[0]
  const current = beat >= 0 ? scenario.beats[beat] : undefined
  const messages = beat >= 0 ? messagesThrough(scenario, beat) : scenario.prelude
  const slip = [...scenario.beats.slice(0, beat + 1)].reverse().find((item) => item.slip)?.slip
  const printout = [...scenario.beats.slice(0, beat + 1)].reverse().find((item) => item.printout)?.printout
  const letter = [...scenario.beats.slice(0, beat + 1)].reverse().find((item) => item.letter)?.letter
  const done = beat >= scenario.beats.length - 1

  function load(next: AgentScenario) {
    setScenarioId(next.id)
    setBeat(-1)
    setPlaying(false)
  }

  function step() {
    setBeat((value) => Math.min(value + 1, scenario.beats.length - 1))
  }

  useEffect(() => {
    const node = transcriptRef.current
    if (node) node.scrollTop = node.scrollHeight
  }, [messages.length, beat])

  useEffect(() => {
    if (!playing || done) return
    const timer = window.setTimeout(() => {
      if (beat + 1 >= scenario.beats.length - 1) setPlaying(false)
      step()
    }, reduced ? 40 : 900)
    return () => window.clearTimeout(timer)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playing, beat, scenarioId, done, reduced])

  const dock = (
    <div className={`dock${spot === 'controls' ? ' is-lit' : ''}`} data-testid="l2-dock">
      <div className="choice-row">
        {SCENARIOS.map((item) => (
          <button
            key={item.id}
            type="button"
            className={`wood-btn${item.id === scenarioId ? ' primary' : ''}`}
            onClick={() => load(item)}
          >
            {item.label}
          </button>
        ))}
      </div>
      <button type="button" className="wood-btn" onClick={step} disabled={playing || done}>
        Step
      </button>
      <button
        type="button"
        className="wood-btn primary"
        onClick={() => {
          if (done) load(scenario)
          setPlaying(true)
          if (beat < 0) setBeat(0)
        }}
        disabled={playing}
      >
        {done ? 'Replay' : 'Play the loop'}
      </button>
      <button type="button" className="wood-btn ghost" onClick={() => load(scenario)}>
        Reset desk
      </button>
      <p className="beat-line">{current?.caption ?? 'The request is already on the desk. Press play.'}</p>
      <ol className="transcript" aria-live="polite" data-testid="transcript" ref={transcriptRef}>
        {messages.map((message, index) => (
          <li key={`${message.role}-${index}`} className={`msg msg-${message.role}`}>
            <span className="msg-role">{message.role}</span>
            {message.toolCall ? (
              <code>{message.toolCall}</code>
            ) : (
              <span>{message.text}</span>
            )}
          </li>
        ))}
      </ol>
    </div>
  )

  return (
    <>
      <div className="scene scene-cabin" data-testid="level-2">
        <div className="floor floor-desk" />
        <Garland />
        <header className="banner">
          <h2>Level 2: The Agent - the LLM in a loop with tools</h2>
        </header>

        <section className={`outbox${spot === 'outbox' ? ' is-lit' : ''}`}>
          <div className="outbox-box">
            <span>Outbox</span>
          </div>
          {letter ? (
            <pre className="letter">{letter}</pre>
          ) : (
            <p className="waiting">The letter appears when the loop can answer.</p>
          )}
        </section>

        <div className={`robot-anchor${spot === 'robot' || spot === 'desk' ? ' is-lit' : ''}`}>
          <Robot tint="lilac" />
          {scenario.deskNote && <pre className="desk-note">{scenario.deskNote}</pre>}
          {!scenario.deskNote && <div className="order-slip">The question is lying on the desk.</div>}
        </div>

        <section className={`machine${spot === 'tube' || spot === 'printout' ? ' is-lit' : ''}`}>
          <div className="tube" />
          <div className="machine-body">
            <span>Tool call</span>
            {slip ? <pre className="slip">{slip}</pre> : <p className="waiting">Waiting for a slip.</p>}
          </div>
          <div className="machine-body result">
            <span>Tool result</span>
            {printout ? <pre className="printout">{printout}</pre> : <p className="waiting">Nothing has come back yet.</p>}
          </div>
        </section>

        <div className="l2-plant">
          <Plant />
          <Flower color="#f0b45a" />
        </div>

        <ol className="loop-bar">
          {LOOP.map((item) => {
            const active = current?.loop === item.n
            const skipped = !scenario.hasTool && (item.n === 3 || item.n === 4) && beat >= 0
            return (
              <li
                key={item.n}
                className={`loop-step${active ? ' is-on' : ''}${skipped ? ' is-skipped' : ''}`}
                style={{ background: item.tint }}
              >
                <span className="loop-n">{item.n}</span>
                <span>{skipped ? `${item.title} · skipped` : item.title}</span>
              </li>
            )
          })}
        </ol>
      </div>
      {dockEl ? createPortal(dock, dockEl) : null}
    </>
  )
}
