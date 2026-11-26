import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { Bookshelf, Flower, Garland, Jar, Pie, Plant } from '../art/pieces.tsx'
import { PROMPTS, SYSTEM_LINE, favoriteToken } from '../logic/llm.ts'
import {
  adjustTemperature,
  formatPct,
  joinTape,
  sampleToken,
  temperatureWord,
} from '../logic/temperature.ts'
import { useReducedMotion } from '../hooks/useReducedMotion.ts'

const SLICE = ['#b7d39a', '#f3c49a', '#f0b4b4']

function labelToken(token: string): string {
  if (token === '.') return 'period'
  if (token === ',') return 'comma'
  if (token === '!') return 'exclaim'
  if (token === '...') return 'ellipsis'
  return token
}

export function Level1({ spot, dockEl }: { spot?: string; dockEl: HTMLElement | null }) {
  const reduced = useReducedMotion()
  const [promptId, setPromptId] = useState(PROMPTS[0].id)
  const [temperature, setTemperature] = useState(1)
  const [tokens, setTokens] = useState<string[]>([])
  const [peeks, setPeeks] = useState<string[]>([])
  const [auto, setAuto] = useState(false)
  const [stampKey, setStampKey] = useState(0)

  const prompt = PROMPTS.find((item) => item.id === promptId) ?? PROMPTS[0]
  const step = prompt.steps[tokens.length]
  const done = !step
  const shown = step ? adjustTemperature(step.candidates, temperature) : []
  const favorite = step ? favoriteToken(step.candidates) : ''
  const rare = tokens.length > 0 && tokens[0] !== favoriteToken(prompt.steps[0].candidates)
  const spoken = joinTape(prompt.prefix, tokens)
  const latest = tokens[tokens.length - 1]

  function reset(nextPrompt = promptId) {
    setPromptId(nextPrompt)
    setTokens([])
    setPeeks([])
    setAuto(false)
  }

  function stamp() {
    const current = prompt.steps[tokens.length]
    if (!current) {
      setAuto(false)
      return
    }
    const adjusted = adjustTemperature(current.candidates, temperature)
    const token = sampleToken(adjusted)
    setTokens((previous) => [...previous, token])
    setStampKey((value) => value + 1)
    setPeeks([])
  }

  function peek() {
    if (!step) return
    const adjusted = adjustTemperature(step.candidates, temperature)
    setPeeks(Array.from({ length: 12 }, () => sampleToken(adjusted)))
  }

  useEffect(() => {
    if (!auto || done) return
    const timer = window.setTimeout(() => {
      stamp()
      if (tokens.length + 1 >= prompt.steps.length) setAuto(false)
    }, reduced ? 40 : 700)
    return () => window.clearTimeout(timer)
    // stamp closes over the latest prompt, temperature, and token count.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [auto, tokens.length, promptId, temperature, done, reduced])

  const dock = (
    <div className={`dock${spot === 'controls' ? ' is-lit' : ''}`} data-testid="l1-dock">
      <label className="field">
        <span>Prompt</span>
        <select
          className="select"
          value={promptId}
          onChange={(event) => reset(event.target.value)}
        >
          {PROMPTS.map((item) => (
            <option key={item.id} value={item.id}>
              {item.label}
            </option>
          ))}
        </select>
      </label>
      <label className="field field-grow">
        <span>
          Temperature {temperature.toFixed(2)} · {temperatureWord(temperature)}
        </span>
        <input
          type="range"
          min={0.25}
          max={3}
          step={0.05}
          value={temperature}
          aria-valuetext={`${temperatureWord(temperature)} ${temperature.toFixed(2)}`}
          onChange={(event) => {
            setTemperature(Number(event.target.value))
            setPeeks([])
          }}
        />
      </label>
      <p className="readout">
        {shown.length
          ? shown.map((candidate) => `${labelToken(candidate.token)} ${formatPct(candidate.p)}`).join('   ·   ')
          : 'The sentence is on the tape.'}
      </p>
      <button type="button" className="wood-btn" onClick={peek} disabled={done}>
        Peek 12 draws
      </button>
      <button type="button" className="wood-btn primary" onClick={stamp} disabled={done || auto}>
        Stamp next word
      </button>
      <button type="button" className="wood-btn" onClick={() => setAuto(true)} disabled={done || auto}>
        Stamp the rest
      </button>
      <button type="button" className="wood-btn ghost" onClick={() => reset()}>
        Reset tape
      </button>
      {rare && <p className="note">{prompt.rareNote}</p>}
    </div>
  )

  return (
    <>
      <div className="scene scene-cottage" data-testid="level-1">
        <div className="floor floor-planks" />
        <Garland />
        <header className="banner">
          <h2>Level 1: The LLM - one word at a time</h2>
        </header>

        <div className="l1-shelf">
          <Bookshelf />
          <Plant />
        </div>
        <div className="l1-plant-right">
          <Plant pot="#7a8f6a" />
          <Flower />
        </div>

        <section className={`tape${spot === 'tape' ? ' is-lit' : ''}`} data-testid="tape">
          <div className="film">
            <p>{SYSTEM_LINE}</p>
            <p>
              <b>User:</b> {prompt.user}
            </p>
            <p>
              <b>Assistant:</b> {spoken || '…'}
              {latest && /[A-Za-z0-9]/.test(latest) && (
                <span className="rubber" key={stampKey}>
                  {latest}
                </span>
              )}
            </p>
          </div>
          <p className="tape-caption">Context tape · the only thing the jar can read</p>
        </section>

        <div className={`jar-anchor${spot === 'jar' ? ' is-lit' : ''}`}>
          <Jar tint="gold" />
        </div>

        <section className={`chart-card${spot === 'chart' ? ' is-lit' : ''}`}>
          <h3>{done ? 'Stamped' : 'Next word'}</h3>
          {done ? (
            <p className="finished">{spoken}</p>
          ) : (
            <>
              <Pie
                parts={shown.map((candidate, index) => ({
                  token: candidate.token,
                  p: candidate.p,
                  color: SLICE[index] ?? '#ddd',
                }))}
              />
              <ul className="bars">
                {shown.map((candidate, index) => (
                  <li key={candidate.token}>
                    <span className="bar-label">
                      {labelToken(candidate.token)}
                      {candidate.token === favorite ? ' · favorite' : ''}
                    </span>
                    <span className="bar-track">
                      <span
                        className="bar-fill"
                        style={{ width: `${Math.max(candidate.p * 100, 2)}%`, background: SLICE[index] }}
                      />
                    </span>
                    <span className="bar-pct">{formatPct(candidate.p)}</span>
                  </li>
                ))}
              </ul>
            </>
          )}
          {peeks.length > 0 && (
            <div className="peek-row" aria-label="Twelve sample draws">
              {peeks.map((token, index) => (
                <span key={`${token}-${index}`} className={token === favorite ? 'peek fav' : 'peek'}>
                  {token}
                </span>
              ))}
            </div>
          )}
        </section>

        <aside className="plaque">
          No memory. No hands.
          <br />
          Only reads the tape.
        </aside>
      </div>
      {dockEl ? createPortal(dock, dockEl) : null}
    </>
  )
}
