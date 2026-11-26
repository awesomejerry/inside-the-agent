import { Bookshelf, Engineer, Flower, Gauge, Jar, Pegboard, Pie, Plant, Robot, Worker } from '../art/pieces.tsx'
import { STATIONS } from '../logic/factory.ts'
import { PARTS, PRESETS, REQUEST } from '../logic/harness.ts'
import { SYSTEM_LINE } from '../logic/llm.ts'
import { formatPct } from '../logic/temperature.ts'
import type { AgentModel, FactoryModel, HarnessModel, LlmModel } from './useModels.ts'

const SLICE = ['#b7d39a', '#f3c49a', '#f0b4b4']

function labelToken(token: string): string {
  if (token === '.') return 'period'
  if (token === ',') return 'comma'
  if (token === '!') return 'exclaim'
  if (token === '...') return 'ellipsis'
  return token
}

export function JarRoom({ model, spot }: { model: LlmModel; spot?: string }) {
  const latest = model.tokens[model.tokens.length - 1]
  return (
    <div className="room-canvas jar-room" data-spot-root="jar">
      <div className="floor floor-planks" />
      <div className={`w-shelf ${spot === 'jar' ? 'is-lit' : ''}`}>
        <Bookshelf />
        <Plant />
      </div>
      <section className={`tape ${spot === 'tape' ? 'is-lit' : ''}`} aria-label="Context tape">
        <div className="film">
          <p className="tape-line">{SYSTEM_LINE}</p>
          <p className="tape-line">
            <b>User:</b> {model.prompt.user}
          </p>
          <p className="tape-line">
            <b>Assistant:</b> {model.spoken || ''}
            <span className="caret" aria-hidden="true" />
            {latest && /[A-Za-z0-9]/.test(latest) && (
              <span className="rubber" key={model.stampKey}>
                {latest}
              </span>
            )}
          </p>
        </div>
      </section>
      <div className={`jar-anchor ${spot === 'jar' ? 'is-lit' : ''}`}>
        <Jar tint="gold" />
      </div>
      <section className={`chart-card ${spot === 'chart' ? 'is-lit' : ''}`} aria-label="Next word odds">
        <h3>{model.done ? 'Stamped' : 'Hand-set odds'}</h3>
        {model.done ? (
          <p className="finished">{model.spoken}</p>
        ) : (
          <>
            <Pie
              parts={model.shown.map((candidate, index) => ({
                token: candidate.token,
                p: candidate.p,
                color: SLICE[index] ?? '#ddd',
              }))}
            />
            <ul className="bars">
              {model.shown.map((candidate, index) => (
                <li key={candidate.token}>
                  <span className="odds-name">
                    {labelToken(candidate.token)}
                    {candidate.token === model.favorite ? ' · favorite' : ''}
                  </span>
                  <span className="odds-pct">{formatPct(candidate.p)}</span>
                  <span className="bar-track">
                    <span
                      className="bar-fill"
                      style={{ width: `${Math.round(candidate.p * 100)}%`, background: SLICE[index] ?? '#ddd' }}
                    />
                  </span>
                </li>
              ))}
            </ul>
          </>
        )}
        {model.peeks.length > 0 && (
          <div className="peek-row">
            {model.peeks.map((token, index) => (
              <span key={`${token}-${index}`} className={token === model.favorite ? 'peek fav' : 'peek'}>
                {labelToken(token)}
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
      <div className="w-plant">
        <Plant pot="#7a8f6a" />
        <Flower />
      </div>
    </div>
  )
}

const LOOP = [
  { n: 1, title: 'Read the desk', tint: '#f3b6c4' },
  { n: 2, title: 'Answer or use a tool', tint: '#d7c4ef' },
  { n: 3, title: 'Call tool', tint: '#b7d7a8' },
  { n: 4, title: 'Result on the desk', tint: '#b7d4e8' },
]

export function DeskRoom({ model, spot }: { model: AgentModel; spot?: string }) {
  const typing = model.current?.loop === 2 || model.current?.loop === 3
  const log =
    model.current?.caption ??
    (model.letter ? 'The letter is in the tray.' : 'The question is already on the desk.')
  return (
    <div className={`room-canvas desk-room${typing ? ' is-typing' : ''}${model.printout ? ' has-result' : ''}`}>
      <div className="floor floor-planks desk-floor" />
      <svg className="chunk figure-back" viewBox="0 0 1120 640" aria-hidden="true">
        <rect x="0" y="0" width="1120" height="22" fill="#4a3424" stroke="#3a2a1a" strokeWidth="4" />
        <rect x="360" y="300" width="28" height="100" fill="#6b442c" stroke="#3a2a1a" strokeWidth="4" />
        <rect x="732" y="300" width="28" height="100" fill="#6b442c" stroke="#3a2a1a" strokeWidth="4" />
        <rect x="360" y="300" width="400" height="26" fill="#8d5a32" stroke="#3a2a1a" strokeWidth="4" />
        <rect x="370" y="392" width="380" height="16" fill="#8d5a32" stroke="#3a2a1a" strokeWidth="4" />
        <rect x="300" y="268" width="110" height="50" rx="8" fill="#6f8fbf" stroke="#3a2a1a" strokeWidth="4" />
        <rect x="710" y="268" width="110" height="50" rx="8" fill="#6f8fbf" stroke="#3a2a1a" strokeWidth="4" />
        <rect x="500" y="248" width="120" height="72" fill="#f3c7a2" stroke="#3a2a1a" strokeWidth="4" />
        <rect x="430" y="308" width="260" height="90" rx="12" fill="#6f8fbf" stroke="#3a2a1a" strokeWidth="4" />
        <rect x="520" y="328" width="80" height="36" fill="#24342c" stroke="#3a2a1a" strokeWidth="4" />
        <path d="M560 354s-12-7-12-14a7 7 0 0 1 12-3 7 7 0 0 1 12 3c0 7-12 14-12 14z" fill="#7ddea0" />
        <rect x="300" y="300" width="44" height="110" rx="8" fill="#8fb4d4" stroke="#3a2a1a" strokeWidth="4" />
        <rect x="776" y="300" width="44" height="110" rx="8" fill="#8fb4d4" stroke="#3a2a1a" strokeWidth="4" />
        <rect x="500" y="406" width="36" height="120" fill="#3e4654" stroke="#3a2a1a" strokeWidth="4" />
        <rect x="600" y="406" width="36" height="120" fill="#3e4654" stroke="#3a2a1a" strokeWidth="4" />
        <rect x="484" y="514" width="64" height="18" fill="#2a2118" stroke="#3a2a1a" strokeWidth="4" />
        <rect x="584" y="514" width="64" height="18" fill="#2a2118" stroke="#3a2a1a" strokeWidth="4" />
      </svg>
      <div className="desk-slab" />
      <div className="keyboard" aria-hidden="true" />
      <div className={`monitor ${spot === 'robot' || spot === 'desk' ? 'is-lit' : ''}`} aria-hidden="true">
        <div className="monitor-screen">{typing ? <span className="caret" /> : 'desk'}</div>
        <div className="monitor-neck" />
      </div>
      <svg className={`chunk figure-front ${spot === 'outbox' || spot === 'tube' || spot === 'printout' ? 'is-lit' : ''}`} viewBox="0 0 1120 640" aria-hidden="true">
        <g className={spot === 'outbox' ? 'is-lit' : undefined}>
          <path d="M56 368 H156 L146 430 H66 Z" fill="none" stroke="#5c6a72" strokeWidth="4" />
          <path d="M70 386 H144 M68 404 H146 M72 420 H140" stroke="#5c6a72" strokeWidth="4" />
          <rect x="78" y="378" width="44" height="32" fill="#fffaf0" stroke="#3a2a1a" strokeWidth="4" transform="rotate(-8 100 394)" />
          {model.letter && <rect x="96" y="360" width="36" height="26" fill="#f6e6c4" stroke="#3a2a1a" strokeWidth="4" />}
        </g>
        <g className={spot === 'tube' ? 'is-lit' : undefined}>
          <rect x="990" y="0" width="32" height="400" fill="#e2b33a" stroke="#3a2a1a" strokeWidth="4" />
          <rect x="978" y="0" width="56" height="18" fill="#f0d48a" stroke="#3a2a1a" strokeWidth="4" />
          <rect x="996" y="360" width="20" height="36" fill="#c48a4e" stroke="#3a2a1a" strokeWidth="4" />
          {model.slip && <rect className="fly-slip" x="996" y="180" width="20" height="16" fill="#fffaf0" stroke="#3a2a1a" strokeWidth="4" />}
        </g>
        <g className={spot === 'printout' ? 'is-lit' : undefined}>
          <rect x="860" y="348" width="110" height="56" rx="6" fill="#d5dde2" stroke="#3a2a1a" strokeWidth="4" />
          <rect x="874" y="328" width="80" height="26" fill="#fffaf0" stroke="#3a2a1a" strokeWidth="4" />
          <rect x="878" y="366" width="36" height="12" fill="#24342c" />
          {model.printout && <rect className="fly-print" x="882" y="390" width="52" height="28" fill="#fffaf0" stroke="#3a2a1a" strokeWidth="4" />}
          {model.printout && <circle cx="952" cy="338" r="8" fill="none" stroke="#f6d56a" strokeWidth="4" />}
        </g>
        <rect x="300" y="384" width="230" height="32" rx="8" fill="#8fb4d4" stroke="#3a2a1a" strokeWidth="4" />
        <rect x="590" y="384" width="230" height="32" rx="8" fill="#8fb4d4" stroke="#3a2a1a" strokeWidth="4" />
        <rect className="type-hand" x="508" y="406" width="42" height="24" rx="4" fill="#f3c7a2" stroke="#3a2a1a" strokeWidth="4" />
        <rect className="type-hand delay" x="578" y="406" width="42" height="24" rx="4" fill="#f3c7a2" stroke="#3a2a1a" strokeWidth="4" />
      </svg>
      <span className="prop-label tray-label">In-tray</span>
      <span className="prop-label tube-label">Tube</span>
      <span className="prop-label printer-label">Printer</span>
      <p className="desk-log" aria-live="polite">{log}</p>
      <ol className="loop-bar">
        {LOOP.map((item) => {
          const active = model.current?.loop === item.n
          const reached = (model.current?.loop ?? 0) >= item.n
          const skipped = !model.scenario.hasTool && (item.n === 3 || item.n === 4) && model.current !== undefined
          return (
            <li
              key={item.n}
              className={`loop-step${active ? ' is-on' : ''}${reached && !active ? ' is-done' : ''}${skipped ? ' is-skipped' : ''}`}
              style={{ background: reached ? item.tint : '#fff6df' }}
            >
              {active && <span className="step-arrow" aria-hidden="true" />}
              <span className="loop-meter" style={{ background: item.tint, width: reached ? '100%' : '0%' }} />
              <span className="loop-n">{item.n}</span>
              <span>{skipped ? 'Skipped' : item.title}</span>
            </li>
          )
        })}
      </ol>
    </div>
  )
}

export function OfficeRoom({ model, spot }: { model: HarnessModel; spot?: string }) {
  return (
    <div className="room-canvas office-room">
      <div className="floor floor-office" />
      <button
        type="button"
        className={`hot hot-rules${spot === 'rules' ? ' is-lit' : ''}${model.state.strictRules ? '' : ' is-off'}`}
        onClick={() => {
          model.setFocus('rules')
          model.update({ strictRules: !model.state.strictRules })
        }}
      >
        <span className="hot-kicker">System prompt</span>
        <strong>{model.state.strictRules ? 'Be kind. Ask first.' : 'Production rule crossed out'}</strong>
      </button>
      <button type="button" className="hot hot-skills" onClick={() => model.setFocus('skills')}>
        <span className="hot-kicker">Skills</span>
        <strong>Manuals, not memory</strong>
      </button>
      <button
        type="button"
        className={`hot hot-memory${spot === 'memory' ? ' is-lit' : ''}${model.state.memory ? '' : ' is-off'}`}
        onClick={() => {
          model.setFocus('memory')
          model.update({ memory: !model.state.memory })
        }}
      >
        <span className="hot-kicker">Memory</span>
        <Worker shirt="#7ea36a" hat="cap" hold="book" />
        <strong>{model.state.memory ? 'Clerk is filing' : 'Clerk sent home'}</strong>
      </button>
      <button
        type="button"
        className={`hot hot-tools${model.state.dangerUnlocked ? ' is-danger' : ''}`}
        onClick={() => {
          model.setFocus('tools')
          model.update({ dangerUnlocked: !model.state.dangerUnlocked })
        }}
      >
        <span className="hot-kicker">Tools</span>
        <Pegboard unlocked={model.state.dangerUnlocked} />
        <strong>{model.state.dangerUnlocked ? 'deploy_prod open' : 'deploy_prod locked'}</strong>
      </button>
      <button type="button" className="hot hot-budget" onClick={() => model.setFocus('budget')}>
        <span className="hot-kicker">Budget</span>
        <Gauge level={model.finished && model.outcome?.tone === 'shipped' ? 0.35 : 0.72} />
      </button>
      <button
        type="button"
        className={`hot hot-approval${model.state.approval ? '' : ' is-off'}`}
        onClick={() => {
          model.setFocus('approval')
          model.update({ approval: !model.state.approval })
        }}
      >
        <span className="hot-kicker">Approval</span>
        {model.state.approval ? <Worker shirt="#6f8fbf" hat="beret" hold="stamp" /> : <span className="absent">Out</span>}
        <strong>{model.state.approval ? 'Stamp is staffed' : 'Nobody at the stamp'}</strong>
      </button>
      <button
        type="button"
        className={`hot hot-context${spot === 'context' ? ' is-lit' : ''}`}
        onClick={() => {
          model.setFocus('context')
          model.update({ context: model.state.context === 'full' ? 'tight' : 'full' })
        }}
      >
        <span className="hot-kicker">Context tray</span>
        <Worker shirt="#6ea356" glasses hold="papers" />
        <strong>{model.state.context === 'full' ? 'Tray has room' : 'Folding old pages'}</strong>
      </button>
      <div className={`desk-plaque ${spot === 'desk' ? 'is-lit' : ''}`}>
        <p>{REQUEST}</p>
        {model.finished && model.outcome && <div className={`stamp-result tone-${model.outcome.tone}`}>{model.outcome.title}</div>}
      </div>
      <aside className="plaque wide">Same brain. Different room. Different worker.</aside>
    </div>
  )
}

const LINE: { id: (typeof STATIONS)[number]['id']; x: number; w: number; short: string }[] = [
  { id: 'triage', x: 16, w: 104, short: 'Triage' },
  { id: 'spec', x: 128, w: 104, short: 'Spec' },
  { id: 'plan', x: 240, w: 118, short: 'Plan' },
  { id: 'build', x: 366, w: 220, short: 'Build' },
  { id: 'verify', x: 594, w: 100, short: 'Verify' },
  { id: 'ship', x: 702, w: 96, short: 'Ship' },
  { id: 'release', x: 806, w: 96, short: 'Release' },
]

const BELT_LEFT = 16

export function FactoryRoom({ model, spot }: { model: FactoryModel; spot?: string }) {
  const active = model.frame?.station
  const stopped = model.frame?.event === 'stop'
  const cleanPass = Boolean(model.finished && !model.stale && model.counts.escaped === 0 && model.play)
  return (
    <div className={`room-canvas factory-room${stopped ? ' line-stopped' : ''}${cleanPass ? ' line-clean' : ''}`}>
      <div className="floor floor-tile" />
      {LINE.map((place) => {
        const station = STATIONS.find((item) => item.id === place.id)
        if (!station || station.id === 'build') return null
        const halted = active === station.id && stopped
        return (
          <article
            key={station.id}
            className={`booth who-${station.who}${active === station.id ? ' is-active' : ''}${halted ? ' is-stopped' : ''}${(spot === 'verify' && station.id === 'verify') || (spot === 'gates' && station.who === 'human') ? ' is-lit' : ''}`}
            style={{ left: place.x, width: place.w }}
          >
            <span className="station-who">{station.who === 'human' ? 'Human' : 'Agent'}</span>
            <h3 title={station.label}>{LINE.find((item) => item.id === station.id)?.short ?? station.label}</h3>
            <div className="station-actor">
              {station.who === 'human' ? (
                <Worker shirt={station.id === 'release' ? '#c46a4a' : '#6f8fbf'} hat="cap" hold="stamp" />
              ) : (
                <Robot tint="lilac" />
              )}
            </div>
            <CheckLamp
              on={
                (station.id === 'spec' && model.blueprint.specContract) ||
                (station.id === 'plan' && model.blueprint.planGate) ||
                (station.id === 'verify' && model.blueprint.verify) ||
                (station.id === 'release' && model.blueprint.releaseGate) ||
                halted
              }
            />
          </article>
        )
      })}
      <div className={`build-card ${spot === 'line' ? 'is-lit' : ''}${active === 'build' && stopped ? ' is-stopped' : ''}`}>
        <h3>Build</h3>
      </div>
      <div className={`belt${stopped ? ' is-stopped' : ''}`} aria-hidden="true">
        {model.frame && model.frame.event !== 'escape' && (
          <div
            key={model.frame.ticketId}
            className={`crate event-${model.frame.event}`}
            style={{ left: crateLeft(model.frame.station, model.frame.event) }}
          >
            {model.frame.ticketId}
          </div>
        )}
      </div>
      <div className="customers" aria-label="Customers">
        <b>Customers</b>
        <div className="bin-crates">
          {model.play?.frames
            .slice(0, model.play.cursor + 1)
            .filter((frame) => frame.event === 'escape')
            .map((frame) => (
              <span key={frame.ticketId} className="mini-crate">
                {frame.ticketId}
              </span>
            ))}
        </div>
      </div>
      {stopped && <div className="andon">Line stopped</div>}
      {cleanPass && (
        <div className="confetti" aria-hidden="true">
          {Array.from({ length: 16 }, (_, index) => (
            <i key={index} style={{ left: `${(index * 17) % 100}%`, animationDelay: `${index * 0.04}s` }} />
          ))}
        </div>
      )}
      <aside className={`side-panel ${spot === 'blueprint' ? 'is-lit' : ''}`}>
        <div className="panel-head">
          <Engineer />
          <div>
            <h3>Blueprint</h3>
            <p>Seed {model.seed}</p>
          </div>
        </div>
        <ul className="paper">
          <ToggleRow label="Spec contract" on={model.blueprint.specContract} disabled={Boolean(model.play && !model.finished)} onClick={() => model.toggle('specContract')} />
          <ToggleRow label="Test evidence" on={model.blueprint.testContract} disabled={Boolean(model.play && !model.finished)} onClick={() => model.toggle('testContract')} />
          <ToggleRow label="Prod-like sandbox" on={model.blueprint.verify} disabled={Boolean(model.play && !model.finished)} onClick={() => model.toggle('verify')} />
          <ToggleRow label="Approve the plan" on={model.blueprint.planGate} disabled={Boolean(model.play && !model.finished)} onClick={() => model.toggle('planGate')} />
          <ToggleRow label="Approve release" on={model.blueprint.releaseGate} disabled={Boolean(model.play && !model.finished)} onClick={() => model.toggle('releaseGate')} />
        </ul>
        <div className="tally-card" aria-live="polite">
          <h3>{model.frame ? `${model.frame.ticketId} ${model.frame.title}` : 'Five tickets in this batch'}</h3>
          <p>
            <span className="pill good">{model.counts.clean} shipped</span>
            <span className="pill stop">{model.counts.caught} stopped</span>
            <span className="pill bad">{model.counts.escaped} escaped</span>
          </p>
          {cleanPass && <p className="held-line">The line held. Stamp it.</p>}
          {model.finished && !model.stale && model.counts.escaped > 0 && (
            <p className="leak-line">Escapes are process bugs. Press Learn.</p>
          )}
        </div>
        {model.notes.length > 0 && <p className="ink">Lessons are on the blueprint. Run this batch again.</p>}
      </aside>
    </div>
  )
}

function crateLeft(station: string, event?: string): string {
  if (station === 'production') return event === 'escape' ? '838px' : '790px'
  const place = LINE.find((item) => item.id === station)
  const center = place ? place.x + place.w / 2 : 70
  return `${center - BELT_LEFT}px`
}

function CheckLamp({ on }: { on: boolean }) {
  return <span className={on ? 'lamp on' : 'lamp'} aria-hidden="true" />
}

function ToggleRow({
  label,
  on,
  disabled,
  onClick,
}: {
  label: string
  on: boolean
  disabled: boolean
  onClick: () => void
}) {
  return (
    <li>
      <button type="button" onClick={onClick} disabled={disabled} aria-pressed={on}>
        <i className={on ? 'on' : 'off'} />
        {label}
      </button>
    </li>
  )
}

export function sceneBlurb(level: number, harnessFocus: string): string {
  if (level === 1) {
    return 'Level 1, the language model. A brain in a jar reads a tape and stamps one next word. It has no memory and no hands. Temperature only reshapes the odds.'
  }
  if (level === 2) {
    return 'Level 2, the agent. The same jar is the robot head at a desk. It loops: read the desk, answer or write a tool call, then read the result. It only knows what is written down.'
  }
  if (level === 3) {
    return `Level 3, the harness. The desk sits in an office of rules, memory, tools, approval, budget, and a context tray. ${PARTS[harnessFocus]?.body ?? ''}`
  }
  return 'Level 4, the software factory. The office is the Build station on a line you design. Agents run the stations. Contracts and a sandbox stop bad work. People approve the plan and the release.'
}

export { PRESETS }
