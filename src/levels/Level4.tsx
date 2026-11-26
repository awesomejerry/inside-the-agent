import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { Engineer, Garland, MiniOffice, Robot, Worker } from '../art/pieces.tsx'
import {
  OLD_LINE,
  STATIONS,
  TICKETS,
  learnFrom,
  storyboard,
  tally,
  type Blueprint,
  type Frame,
  type TicketResult,
} from '../logic/factory.ts'
import { useReducedMotion } from '../hooks/useReducedMotion.ts'

type Play = {
  frames: Frame[]
  results: TicketResult[]
  cursor: number
  blueprint: Blueprint
}

export function Level4({ spot, dockEl }: { spot?: string; dockEl: HTMLElement | null }) {
  const reduced = useReducedMotion()
  const [blueprint, setBlueprint] = useState<Blueprint>(OLD_LINE)
  const [play, setPlay] = useState<Play | null>(null)
  const [notes, setNotes] = useState<string[]>([])
  const [learned, setLearned] = useState(false)
  const [stale, setStale] = useState(false)

  const frame = play?.frames[play.cursor]
  const finished = Boolean(play && play.cursor >= play.frames.length - 1)
  const counts = play ? tally(play.results) : null
  const stationIndex = frame && frame.station !== 'production'
    ? STATIONS.findIndex((station) => station.id === frame.station)
    : STATIONS.length

  useEffect(() => {
    if (!play || finished) return
    const timer = window.setTimeout(() => {
      setPlay((current) => (current ? { ...current, cursor: current.cursor + 1 } : current))
    }, reduced ? 40 : 240)
    return () => window.clearTimeout(timer)
  }, [play, finished, reduced])

  function toggle(key: keyof Blueprint) {
    if (play && !finished) return
    setStale(true)
    setBlueprint((current) => ({ ...current, [key]: !current[key] }))
  }

  function run() {
    const board = storyboard(TICKETS, blueprint)
    setPlay({ frames: board.frames, results: board.results, cursor: 0, blueprint })
    setNotes([])
    setLearned(false)
    setStale(false)
  }

  function learn() {
    if (!play) return
    const lesson = learnFrom(play.results, blueprint)
    setBlueprint(lesson.next)
    setNotes(lesson.notes)
    setLearned(true)
    setStale(false)
  }

  const switches: { key: keyof Blueprint; label: string }[] = [
    { key: 'specContract', label: 'Spec contract: acceptance criteria' },
    { key: 'testContract', label: 'Build contract: test evidence' },
    { key: 'verify', label: 'Verify in a prod-like sandbox' },
    { key: 'planGate', label: 'Human gate: approve plan' },
    { key: 'releaseGate', label: 'Human gate: release' },
  ]

  const dock = (
    <div className={`dock${spot === 'blueprint' || spot === 'controls' ? ' is-lit' : ''}`} data-testid="l4-dock">
      {switches.map((item) => (
        <label key={item.key} className={`check${notes.length && blueprint[item.key] ? ' just-learned' : ''}`}>
          <input
            type="checkbox"
            checked={blueprint[item.key]}
            disabled={Boolean(play && !finished)}
            onChange={() => toggle(item.key)}
          />
          {item.label}
        </label>
      ))}
      <button type="button" className="wood-btn primary" onClick={run} disabled={Boolean(play && !finished)}>
        {play ? 'Run the batch again' : 'Run the batch'}
      </button>
      <button type="button" className="wood-btn" onClick={() => play && setPlay({ ...play, cursor: play.frames.length - 1 })} disabled={!play || finished}>
        Finish this batch
      </button>
      <button type="button" className="wood-btn" onClick={learn} disabled={!finished || learned || stale}>
        Learn
      </button>
      {stale && <p className="note">Blueprint changed. Run the batch again to see this line work.</p>}
      {frame && !stale && (
        <p className="beat-line" aria-live="polite">
          {frame.text}
        </p>
      )}
      {notes.length > 0 && (
        <ul className="lessons">
          {notes.map((note) => (
            <li key={note}>{note}</li>
          ))}
        </ul>
      )}
    </div>
  )

  const crateLeft = frame
    ? frame.station === 'production'
      ? 96
      : 4 + (stationIndex / (STATIONS.length - 1)) * 88
    : 2

  return (
    <>
      <div className="scene scene-factory" data-testid="level-4">
        <div className="floor floor-tile" />
        <Garland />
        <header className="banner">
          <h2>Level 4: The Software Factory - you design the line</h2>
        </header>

        <div className={`station-row${spot === 'line' || spot === 'verify' || spot === 'gates' ? ' is-lit' : ''}`}>
          {STATIONS.map((station, index) => {
            const active = frame?.station === station.id
            const stopped = active && frame?.event === 'stop'
            return (
              <article
                key={station.id}
                className={`station who-${station.who}${active ? ' is-active' : ''}${stopped ? ' is-stopped' : ''}`}
              >
                <span className="station-who">{station.who === 'human' ? 'Human' : 'Agent'}</span>
                <h3>{station.label}</h3>
                <div className="station-actor">
                  {station.id === 'build' ? (
                    <MiniOffice />
                  ) : station.who === 'human' ? (
                    <Worker shirt={station.id === 'release' ? '#c46a4a' : '#6f8fbf'} hat="cap" hold="stamp" />
                  ) : (
                    <Robot tint="lilac" />
                  )}
                </div>
                <p>{station.blurb}</p>
                {station.id !== 'triage' && station.id !== 'ship' && (
                  <Lamp
                    on={
                      (station.id === 'spec' && blueprint.specContract) ||
                      (station.id === 'build' && blueprint.testContract) ||
                      (station.id === 'verify' && blueprint.verify) ||
                      (station.id === 'plan' && blueprint.planGate) ||
                      (station.id === 'release' && blueprint.releaseGate)
                    }
                  />
                )}
                {index < STATIONS.length - 1 && <span className="belt-link" aria-hidden="true" />}
              </article>
            )
          })}
        </div>

        <div className="belt" aria-hidden="true">
          {frame && (
            <div
              key={frame.ticketId}
              className={`crate event-${frame.event}`}
              style={{ left: `${crateLeft}%` }}
            >
              {frame.ticketId}
            </div>
          )}
        </div>

        {frame?.event === 'stop' && <div className="andon">Line stopped</div>}

        <section className={`blueprint${spot === 'blueprint' ? ' is-lit' : ''}`}>
          <Engineer />
          <div className="paper">
            <h3>Blueprint</h3>
            <ul>
              {switches.map((item) => (
                <li key={item.key}>
                  <button type="button" onClick={() => toggle(item.key)} disabled={Boolean(play && !finished)}>
                    <i className={blueprint[item.key] ? 'on' : 'off'} />
                    {item.label}
                  </button>
                </li>
              ))}
            </ul>
            {notes.length > 0 && <p className="ink">Lessons are on the blueprint. Run the batch again.</p>}
          </div>
        </section>

        <aside className="tally-card">
          <h3>{frame ? `${frame.ticketId} ${frame.title}` : 'Five requests waiting'}</h3>
          {counts && finished && !stale ? (
            <p>
              <span className="pill good">{counts.clean} shipped clean</span>
              <span className="pill stop">{counts.caught} stopped</span>
              <span className="pill bad">{counts.escaped} escaped</span>
            </p>
          ) : (
            <p className="waiting">
              The old line starts with people at both gates, and no contracts or sandbox. Run it.
            </p>
          )}
          {finished && counts && counts.escaped === 0 && !stale && (
            <p className="held-line">The line held. Nothing reached production with a defect.</p>
          )}
          {finished && counts && counts.escaped > 0 && !stale && (
            <p className="leak-line">
              {counts.escaped === 1 ? 'One defect escaped.' : `${counts.escaped} defects escaped.`} That is a process bug. Ask why the line allowed it, then Learn.
            </p>
          )}
          <p className="loom">If a thread breaks, the loom stops.</p>
        </aside>

        <div className="lesson-arrow" aria-hidden="true">
          Lessons improve the line
        </div>
      </div>
      {dockEl ? createPortal(dock, dockEl) : null}
    </>
  )
}

function Lamp({ on }: { on: boolean }) {
  return <span className={on ? 'lamp on' : 'lamp'} aria-hidden="true" />
}
