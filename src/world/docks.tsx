import { PRESETS } from '../logic/harness.ts'
import { STATIONS } from '../logic/factory.ts'
import { formatPct, temperatureWord } from '../logic/temperature.ts'
import { useI18n } from '../i18n/context.tsx'
import type { AgentModel, FactoryModel, HarnessModel, LlmModel } from './useModels.ts'

function labelToken(token: string): string {
  if (token === '.') return 'period'
  if (token === ',') return 'comma'
  if (token === '!') return 'exclaim'
  return token
}

export function LlmDock({ model, lit }: { model: LlmModel; lit: boolean }) {
  const { m } = useI18n()
  const tempKey = temperatureWord(model.temperature) as keyof typeof m.temp
  return (
    <div className={`dock${lit ? ' is-lit' : ''}`}>
      <label className="field">
        <span>{m.llm.prompt}</span>
        <select className="select" value={model.prompt.id} onChange={(event) => model.reset(event.target.value)}>
          {m.prompts.map((item) => (
            <option key={item.id} value={item.id}>
              {item.label}
            </option>
          ))}
        </select>
      </label>
      <label className="field field-grow">
        <span>
          {m.llm.temperature} {model.temperature.toFixed(2)} · {m.temp[tempKey]}
        </span>
        <input
          type="range"
          min={0.25}
          max={3}
          step={0.05}
          value={model.temperature}
          aria-valuetext={`${m.temp[tempKey]} ${model.temperature.toFixed(2)}`}
          onChange={(event) => model.setTemperature(Number(event.target.value))}
        />
      </label>
      <p className="readout">
        {model.shown.length
          ? model.shown.map((candidate) => `${labelToken(candidate.token)} ${formatPct(candidate.p)}`).join('   ·   ')
          : m.llm.onTape}
      </p>
      <button type="button" className="wood-btn" onClick={model.peek} disabled={model.done}>
        {m.llm.peek}
      </button>
      <button type="button" className="wood-btn primary" onClick={model.stamp} disabled={model.done || model.auto}>
        {m.llm.stamp}
      </button>
      <button type="button" className="wood-btn" onClick={() => model.setAuto(true)} disabled={model.done || model.auto}>
        {m.llm.rest}
      </button>
      <button type="button" className="wood-btn ghost" onClick={() => model.reset()}>
        {m.llm.reset}
      </button>
      {model.rare && <p className="note">{model.prompt.rareNote}</p>}
    </div>
  )
}

export function AgentDock({ model }: { model: AgentModel }) {
  const { m } = useI18n()
  return (
    <div className="dock">
      <div className="choice-row">
        {m.scenarios.map((item) => (
          <button key={item.id} type="button" className={`wood-btn${item.id === model.scenario.id ? ' primary' : ''}`} onClick={() => model.load(item)}>
            {item.label}
          </button>
        ))}
      </div>
      <button type="button" className="wood-btn" onClick={model.step} disabled={model.playing || model.done}>
        {m.agent.step}
      </button>
      <button type="button" className="wood-btn primary" onClick={model.play} disabled={model.playing}>
        {model.done ? m.agent.replay : m.agent.play}
      </button>
      <button type="button" className="wood-btn ghost" onClick={() => model.load(model.scenario)}>
        {m.agent.reset}
      </button>
      <p className="beat-line">{model.current?.caption ?? m.agent.idle}</p>
      <ol className="transcript" aria-live="polite" ref={model.transcriptRef}>
        {model.messages.map((message, index) => (
          <li key={`${message.role}-${index}`} className={`msg msg-${message.role}`}>
            <span className="msg-role">{m.agent.roles[message.role]}</span>
            {message.toolCall ? <code>{message.toolCall}</code> : <span>{message.text}</span>}
          </li>
        ))}
      </ol>
    </div>
  )
}

export function HarnessDock({ model, lit }: { model: HarnessModel; lit: boolean }) {
  const { m } = useI18n()
  const part = m.harness.parts[model.focus as keyof typeof m.harness.parts]
  return (
    <div className={`dock${lit ? ' is-lit' : ''}`}>
      <div className="choice-row">
        {PRESETS.map((preset, index) => (
          <button key={preset.id} type="button" className="wood-btn" onClick={() => model.apply(preset.state)}>
            {m.harness.presets[index]}
          </button>
        ))}
      </div>
      <label className="check">
        <input type="checkbox" checked={model.state.strictRules} onChange={(event) => model.update({ strictRules: event.target.checked })} />
        {m.harness.toggles[0]}
      </label>
      <label className="check">
        <input type="checkbox" checked={model.state.memory} onChange={(event) => model.update({ memory: event.target.checked })} />
        {m.harness.toggles[1]}
      </label>
      <label className="check">
        <input type="checkbox" checked={model.state.approval} onChange={(event) => model.update({ approval: event.target.checked })} />
        {m.harness.toggles[2]}
      </label>
      <label className="check">
        <input type="checkbox" checked={model.state.dangerUnlocked} onChange={(event) => model.update({ dangerUnlocked: event.target.checked })} />
        {m.harness.toggles[3]}
      </label>
      <label className="check">
        <input
          type="checkbox"
          checked={model.state.context === 'tight'}
          onChange={(event) => model.update({ context: event.target.checked ? 'tight' : 'full' })}
        />
        {m.harness.toggles[4]}
      </label>
      <button type="button" className="wood-btn primary" onClick={model.replay}>
        {m.harness.replay}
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

const SWITCH_KEYS = ['specContract', 'testContract', 'verify', 'planGate', 'releaseGate'] as const

export function FactoryDock({ model, lit }: { model: FactoryModel; lit: boolean }) {
  const { m } = useI18n()
  const busy = Boolean(model.play && !model.finished)
  return (
    <div className={`dock${lit ? ' is-lit' : ''}`}>
      {SWITCH_KEYS.map((key, index) => (
        <label key={key} className={`check${model.notes.length && model.blueprint[key] ? ' just-learned' : ''}`}>
          <input type="checkbox" checked={model.blueprint[key]} disabled={busy} onChange={() => model.toggle(key)} />
          {m.factory.switches[index]}
        </label>
      ))}
      <button type="button" className="wood-btn primary" onClick={model.run} disabled={busy}>
        {model.play ? m.factory.again : m.factory.run}
      </button>
      <button type="button" className="wood-btn" onClick={model.finish} disabled={!model.play || model.finished}>
        {m.factory.finish}
      </button>
      <button type="button" className="wood-btn" onClick={model.learn} disabled={!model.finished || model.learned || model.stale}>
        {m.factory.learn}
      </button>
      <button type="button" className="wood-btn ghost" onClick={model.fresh}>
        {m.factory.fresh}
      </button>
      <ol className="station-rail" aria-label={m.factory.stations}>
        {STATIONS.map((station, index) => (
          <li key={station.id}>
            <b>{m.factory.labels[index]}</b>
            <span>{station.who === 'human' ? m.factory.person : m.factory.whoAgent}</span>
          </li>
        ))}
      </ol>
      <p className="readout" aria-live="polite">
        {m.factory.seed} {model.seed} · {model.counts.clean} {m.factory.shipped} · {model.counts.caught} {m.factory.stopped} · {model.counts.escaped} {m.factory.escaped}
      </p>
      {model.stale && <p className="note">{m.factory.stale}</p>}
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
