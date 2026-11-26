import { PROMPTS } from '../logic/llm.ts'
import { PRESETS } from '../logic/harness.ts'
import { PARTS } from '../logic/harness.ts'
import { SCENARIOS } from '../logic/agent.ts'
import { STATIONS } from '../logic/factory.ts'
import { formatPct, temperatureWord } from '../logic/temperature.ts'
import type { AgentModel, FactoryModel, HarnessModel, LlmModel } from './useModels.ts'

function labelToken(token: string): string {
  if (token === '.') return 'period'
  if (token === ',') return 'comma'
  if (token === '!') return 'exclaim'
  return token
}

export function LlmDock({ model, lit }: { model: LlmModel; lit: boolean }) {
  return (
    <div className={`dock${lit ? ' is-lit' : ''}`}>
      <label className="field">
        <span>Prompt</span>
        <select className="select" value={model.prompt.id} onChange={(event) => model.reset(event.target.value)}>
          {PROMPTS.map((item) => (
            <option key={item.id} value={item.id}>
              {item.label}
            </option>
          ))}
        </select>
      </label>
      <label className="field field-grow">
        <span>
          Temperature {model.temperature.toFixed(2)} · {temperatureWord(model.temperature)}
        </span>
        <input
          type="range"
          min={0.25}
          max={3}
          step={0.05}
          value={model.temperature}
          aria-valuetext={`${temperatureWord(model.temperature)} ${model.temperature.toFixed(2)}`}
          onChange={(event) => model.setTemperature(Number(event.target.value))}
        />
      </label>
      <p className="readout">
        {model.shown.length
          ? model.shown.map((candidate) => `${labelToken(candidate.token)} ${formatPct(candidate.p)}`).join('   ·   ')
          : 'The sentence is on the tape.'}
      </p>
      <button type="button" className="wood-btn" onClick={model.peek} disabled={model.done}>
        Peek 12 draws
      </button>
      <button type="button" className="wood-btn primary" onClick={model.stamp} disabled={model.done || model.auto}>
        Stamp next word
      </button>
      <button type="button" className="wood-btn" onClick={() => model.setAuto(true)} disabled={model.done || model.auto}>
        Stamp the rest
      </button>
      <button type="button" className="wood-btn ghost" onClick={() => model.reset()}>
        Reset tape
      </button>
      {model.rare && <p className="note">{model.prompt.rareNote}</p>}
    </div>
  )
}

export function AgentDock({ model }: { model: AgentModel }) {
  return (
    <div className="dock">
      <div className="choice-row">
        {SCENARIOS.map((item) => (
          <button key={item.id} type="button" className={`wood-btn${item.id === model.scenario.id ? ' primary' : ''}`} onClick={() => model.load(item)}>
            {item.label}
          </button>
        ))}
      </div>
      <button type="button" className="wood-btn" onClick={model.step} disabled={model.playing || model.done}>
        Step
      </button>
      <button type="button" className="wood-btn primary" onClick={model.play} disabled={model.playing}>
        {model.done ? 'Replay' : 'Play the loop'}
      </button>
      <button type="button" className="wood-btn ghost" onClick={() => model.load(model.scenario)}>
        Reset desk
      </button>
      <p className="beat-line">{model.current?.caption ?? 'The request is already on the desk. Press play.'}</p>
      <ol className="transcript" aria-live="polite" ref={model.transcriptRef}>
        {model.messages.map((message, index) => (
          <li key={`${message.role}-${index}`} className={`msg msg-${message.role}`}>
            <span className="msg-role">{message.role}</span>
            {message.toolCall ? <code>{message.toolCall}</code> : <span>{message.text}</span>}
          </li>
        ))}
      </ol>
    </div>
  )
}

export function HarnessDock({ model, lit }: { model: HarnessModel; lit: boolean }) {
  const part = PARTS[model.focus]
  return (
    <div className={`dock${lit ? ' is-lit' : ''}`}>
      <div className="choice-row">
        {PRESETS.map((preset) => (
          <button key={preset.id} type="button" className="wood-btn" onClick={() => model.apply(preset.state)}>
            {preset.label}
          </button>
        ))}
      </div>
      <label className="check">
        <input type="checkbox" checked={model.state.strictRules} onChange={(event) => model.update({ strictRules: event.target.checked })} />
        Rulebook: ask before production
      </label>
      <label className="check">
        <input type="checkbox" checked={model.state.memory} onChange={(event) => model.update({ memory: event.target.checked })} />
        Memory clerk
      </label>
      <label className="check">
        <input type="checkbox" checked={model.state.approval} onChange={(event) => model.update({ approval: event.target.checked })} />
        Approval stamp
      </label>
      <label className="check">
        <input type="checkbox" checked={model.state.dangerUnlocked} onChange={(event) => model.update({ dangerUnlocked: event.target.checked })} />
        Unlock deploy_prod
      </label>
      <label className="check">
        <input
          type="checkbox"
          checked={model.state.context === 'tight'}
          onChange={(event) => model.update({ context: event.target.checked ? 'tight' : 'full' })}
        />
        Shrink the context tray
      </label>
      <button type="button" className="wood-btn primary" onClick={model.replay}>
        Replay the request
      </button>
      {model.finished && model.outcome && (
        <p className={`outcome-line tone-${model.outcome.tone}`} aria-live="polite">
          <strong>{model.outcome.title}.</strong> {model.outcome.detail}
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
}

const SWITCHES = [
  ['specContract', 'Spec contract: acceptance criteria'],
  ['testContract', 'Build contract: test evidence'],
  ['verify', 'Verify in a prod-like sandbox'],
  ['planGate', 'Human gate: approve plan'],
  ['releaseGate', 'Human gate: release'],
] as const

export function FactoryDock({ model, lit }: { model: FactoryModel; lit: boolean }) {
  const busy = Boolean(model.play && !model.finished)
  return (
    <div className={`dock${lit ? ' is-lit' : ''}`}>
      {SWITCHES.map(([key, label]) => (
        <label key={key} className={`check${model.notes.length && model.blueprint[key] ? ' just-learned' : ''}`}>
          <input type="checkbox" checked={model.blueprint[key]} disabled={busy} onChange={() => model.toggle(key)} />
          {label}
        </label>
      ))}
      <button type="button" className="wood-btn primary" onClick={model.run} disabled={busy}>
        {model.play ? 'Run this batch again' : 'Run the batch'}
      </button>
      <button type="button" className="wood-btn" onClick={model.finish} disabled={!model.play || model.finished}>
        Finish this batch
      </button>
      <button type="button" className="wood-btn" onClick={model.learn} disabled={!model.finished || model.learned || model.stale}>
        Learn
      </button>
      <button type="button" className="wood-btn ghost" onClick={model.fresh}>
        New batch
      </button>
      <ol className="station-rail" aria-label="Stations on the line">
        {STATIONS.map((station) => (
          <li key={station.id}>
            <b>{station.label}</b>
            <span>{station.who === 'human' ? 'Person' : 'Agent'}</span>
          </li>
        ))}
      </ol>
      <p className="readout" aria-live="polite">
        Seed {model.seed} · {model.counts.clean} shipped · {model.counts.caught} stopped · {model.counts.escaped} escaped
      </p>
      {model.stale && <p className="note">The blueprint changed. Run this same batch again.</p>}
      {model.frame && !model.stale && <p className="beat-line">{model.frame.text}</p>}
      {model.notes.length > 0 && (
        <ul className="lessons">
          {model.notes.map((note) => (
            <li key={note}>{note}</li>
          ))}
        </ul>
      )}
    </div>
  )
}
