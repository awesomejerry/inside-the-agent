import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { Garland, Gauge, Jar, Pegboard, Plant, Worker } from '../art/pieces.tsx'
import {
  COZY_ROOM,
  PARTS,
  PRESETS,
  REQUEST,
  explainHarness,
  type HarnessState,
  type Outcome,
} from '../logic/harness.ts'
import { useReducedMotion } from '../hooks/useReducedMotion.ts'

export function Level3({ spot, dockEl }: { spot?: string; dockEl: HTMLElement | null }) {
  const reduced = useReducedMotion()
  const [state, setState] = useState<HarnessState>(COZY_ROOM)
  const [focus, setFocus] = useState<string>('rules')
  const [outcome, setOutcome] = useState<Outcome | null>(null)
  const [shown, setShown] = useState(0)
  const [playing, setPlaying] = useState(false)

  function update(patch: Partial<HarnessState>) {
    setState((current) => ({ ...current, ...patch }))
    setOutcome(null)
    setPlaying(false)
    setShown(0)
  }

  function replay() {
    const next = explainHarness(state)
    setOutcome(next)
    setShown(0)
    setPlaying(true)
  }

  useEffect(() => {
    if (!playing || !outcome || shown >= outcome.log.length) return
    const timer = window.setTimeout(() => {
      if (shown + 1 >= outcome.log.length) setPlaying(false)
      setShown((value) => value + 1)
    }, reduced ? 30 : 550)
    return () => window.clearTimeout(timer)
  }, [playing, shown, outcome, reduced])

  const part = PARTS[focus]
  const visibleLog = outcome ? outcome.log.slice(0, shown) : []
  const finished = outcome && shown >= outcome.log.length

  const dock = (
    <div className={`dock${spot === 'controls' ? ' is-lit' : ''}`} data-testid="l3-dock">
      <div className="choice-row">
        {PRESETS.map((preset) => (
          <button
            key={preset.id}
            type="button"
            className="wood-btn"
            onClick={() => {
              setState(preset.state)
              setOutcome(null)
              setPlaying(false)
              setShown(0)
            }}
          >
            {preset.label}
          </button>
        ))}
      </div>
      <label className="check">
        <input
          type="checkbox"
          checked={state.strictRules}
          onChange={(event) => update({ strictRules: event.target.checked })}
        />
        Rulebook: ask before production
      </label>
      <label className="check">
        <input
          type="checkbox"
          checked={state.memory}
          onChange={(event) => update({ memory: event.target.checked })}
        />
        Memory clerk
      </label>
      <label className="check">
        <input
          type="checkbox"
          checked={state.approval}
          onChange={(event) => update({ approval: event.target.checked })}
        />
        Approval stamp
      </label>
      <label className="check">
        <input
          type="checkbox"
          checked={state.dangerUnlocked}
          onChange={(event) => update({ dangerUnlocked: event.target.checked })}
        />
        Unlock deploy_prod
      </label>
      <label className="check">
        <input
          type="checkbox"
          checked={state.context === 'tight'}
          onChange={(event) => update({ context: event.target.checked ? 'tight' : 'full' })}
        />
        Shrink the context tray
      </label>
      <button type="button" className="wood-btn primary" onClick={replay}>
        Replay the request
      </button>
      {finished && outcome && (
        <p className={`outcome-line tone-${outcome.tone}`} aria-live="polite">
          <strong>{outcome.title}.</strong> {outcome.detail}
        </p>
      )}
      {part && (
        <p className="note">
          <strong>{part.title}. </strong>
          {part.body}
        </p>
      )}
    </div>
  )

  return (
    <>
      <div className="scene scene-office" data-testid="level-3">
        <div className="floor floor-office" />
        <Garland />
        <header className="banner">
          <h2>Level 3: The Harness - the room that runs the loop</h2>
        </header>

        <button
          type="button"
          className={`hot hot-rules${spot === 'rules' ? ' is-lit' : ''}${state.strictRules ? '' : ' is-off'}`}
          onClick={() => {
            setFocus('rules')
            update({ strictRules: !state.strictRules })
          }}
        >
          <span className="hot-kicker">System prompt</span>
          <strong>{state.strictRules ? 'Be kind. Be careful. Ask.' : 'Production rule crossed out'}</strong>
          <Plant />
        </button>

        <button type="button" className="hot hot-skills" onClick={() => setFocus('skills')}>
          <span className="hot-kicker">Skills</span>
          <strong>Manuals, not memory</strong>
          <span className="skill-spines" aria-hidden="true">
            <i />
            <i />
            <i />
            <i />
          </span>
        </button>

        <button
          type="button"
          className={`hot hot-memory${spot === 'memory' ? ' is-lit' : ''}${state.memory ? '' : ' is-off'}`}
          onClick={() => {
            setFocus('memory')
            update({ memory: !state.memory })
          }}
        >
          <span className="hot-kicker">Memory</span>
          <Worker shirt="#7ea36a" hat="cap" hold="book" />
          <strong>{state.memory ? 'Clerk is filing' : 'Clerk sent home'}</strong>
        </button>

        <div className={`desk-island${spot === 'desk' ? ' is-lit' : ''}`}>
          <Jar tint="lilac" className="desk-jar" />
          <div className="desk-wood" />
          <p className="request-card">{REQUEST}</p>
          {finished && outcome && <div className={`stamp-result tone-${outcome.tone}`}>{outcome.title}</div>}
          {visibleLog.length > 0 && (
            <ul className="room-log" aria-live="polite">
              {visibleLog.map((entry) => (
                <li key={entry.label} className={entry.warn ? 'warn' : ''}>
                  <b>{entry.label}.</b> {entry.text}
                </li>
              ))}
            </ul>
          )}
        </div>

        <button
          type="button"
          className={`hot hot-tools${state.dangerUnlocked ? ' is-danger' : ''}`}
          onClick={() => {
            setFocus('tools')
            update({ dangerUnlocked: !state.dangerUnlocked })
          }}
        >
          <span className="hot-kicker">Tools</span>
          <Pegboard unlocked={state.dangerUnlocked} />
          <strong>{state.dangerUnlocked ? 'deploy_prod unlocked' : 'deploy_prod locked'}</strong>
        </button>

        <button type="button" className="hot hot-budget" onClick={() => setFocus('budget')}>
          <span className="hot-kicker">Budget</span>
          <Gauge level={finished && outcome?.tone === 'shipped' ? 0.35 : 0.72} />
        </button>

        <button
          type="button"
          className={`hot hot-approval${state.approval ? '' : ' is-off'}`}
          onClick={() => {
            setFocus('approval')
            update({ approval: !state.approval })
          }}
        >
          <span className="hot-kicker">Approval</span>
          {state.approval ? <Worker shirt="#6f8fbf" hat="beret" hold="stamp" /> : <span className="absent">Out</span>}
          <strong>{state.approval ? 'Stamp is staffed' : 'Nobody at the stamp'}</strong>
        </button>

        <button
          type="button"
          className={`hot hot-context${spot === 'context' ? ' is-lit' : ''}`}
          onClick={() => {
            setFocus('context')
            update({ context: state.context === 'full' ? 'tight' : 'full' })
          }}
        >
          <span className="hot-kicker">Context window</span>
          <Worker shirt="#6ea356" glasses hold="papers" />
          <strong>{state.context === 'full' ? 'Tray has room' : 'Folding old pages…'}</strong>
        </button>

        <aside className="plaque wide">
          Same brain, different harness, very different worker.
        </aside>
      </div>
      {dockEl ? createPortal(dock, dockEl) : null}
    </>
  )
}
