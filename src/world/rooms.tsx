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
          <p>{SYSTEM_LINE}</p>
          <p>
            <b>User:</b> {model.prompt.user}
          </p>
          <p>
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
                  <span>
                    {labelToken(candidate.token)}
                    {candidate.token === model.favorite ? ' · favorite' : ''}
                  </span>
                  <span className="bar-track">
                    <span className="bar-fill" style={{ width: `${Math.max(candidate.p * 100, 2)}%`, background: SLICE[index] }} />
                  </span>
                  <span>{formatPct(candidate.p)}</span>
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
  return (
    <div className={`room-canvas desk-room${typing ? ' is-typing' : ''}${model.printout ? ' has-result' : ''}`}>
      <div className="floor floor-planks desk-floor" />
      <div className="chair" aria-hidden="true" />
      <div className={`agent-body ${spot === 'robot' || spot === 'desk' ? 'is-lit' : ''}`} aria-hidden="true">
        <div className="torso">
          <span className="chest">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12 20s-7-4.4-7-9a4 4 0 0 1 7-2 4 4 0 0 1 7 2c0 4.6-7 9-7 9z" fill="#7ddea0" />
            </svg>
          </span>
        </div>
        <div className="arm arm-left" />
        <div className="arm arm-right" />
      </div>
      <div className="hand hand-left" />
      <div className="hand hand-right" />
      <div className="desk-slab" />
      <div className="monitor" aria-hidden="true">
        <div className="monitor-screen">
          {typing ? <span className="caret" /> : model.slip ? 'sending…' : 'ready'}
        </div>
        <div className="monitor-neck" />
      </div>
      <div className="keyboard" aria-hidden="true" />
      <div className="mug" aria-hidden="true" />
      <i className="steam s1" />
      <i className="steam s2" />
      <section className={`in-tray ${spot === 'outbox' ? 'is-lit' : ''}`}>
        <div className="outbox-box">In-tray</div>
        {model.letter ? <pre className="letter">{model.letter}</pre> : <p className="waiting">Letters wait here.</p>}
      </section>
      <div className="desk-paper">
        {model.scenario.deskNote ? model.scenario.deskNote : 'The question is on the desk.'}
      </div>
      <section className={`printer ${spot === 'tube' || spot === 'printout' ? 'is-lit' : ''}`}>
        <div className="tube" />
        <div className="machine-body">
          <span>Pneumatic tube</span>
          {model.slip ? (
            <pre className="slip fly-slip" key={model.slip}>
              {model.slip}
            </pre>
          ) : (
            <p className="waiting">Slip goes in here.</p>
          )}
        </div>
        <div className="machine-body result">
          <span>Printer</span>
          {model.printout ? (
            <pre className="printout fly-print" key="print">
              {model.printout}
            </pre>
          ) : (
            <p className="waiting">Nothing printed yet.</p>
          )}
          {model.printout && <span className="ding" aria-hidden="true" />}
        </div>
      </section>
      <ol className="loop-bar">
        {LOOP.map((item) => {
          const active = model.current?.loop === item.n
          const skipped = !model.scenario.hasTool && (item.n === 3 || item.n === 4) && model.current !== undefined
          return (
            <li key={item.n} className={`loop-step${active ? ' is-on' : ''}${skipped ? ' is-skipped' : ''}`} style={{ background: item.tint }}>
              <span className="loop-n">{item.n}</span>
              <span>{skipped ? `${item.title} · skipped` : item.title}</span>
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

const LINE: { id: (typeof STATIONS)[number]['id']; x: number; w: number }[] = [
  { id: 'triage', x: 8, w: 96 },
  { id: 'spec', x: 110, w: 96 },
  { id: 'plan', x: 212, w: 78 },
  { id: 'build', x: 296, w: 230 },
  { id: 'verify', x: 532, w: 96 },
  { id: 'ship', x: 634, w: 90 },
  { id: 'release', x: 730, w: 96 },
]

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
            <h3>{station.label}</h3>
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
        <span className="station-who">Agent</span>
        <h3>Build · the office</h3>
      </div>
      <div className={`belt${stopped ? ' is-stopped' : ''}`} aria-hidden="true">
        {model.frame && (
          <div
            key={model.frame.ticketId}
            className={`crate event-${model.frame.event}`}
            style={{ left: crateLeft(model.frame.station) }}
          >
            {model.frame.ticketId}
          </div>
        )}
      </div>
      <div className="customers" aria-label="Customers">
        <b>Customers</b>
        <span>{model.counts.escaped === 0 ? 'Nothing bad landed.' : `${model.counts.escaped} slipped out.`}</span>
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

function crateLeft(station: string): string {
  const place = LINE.find((item) => item.id === station)
  if (place) return `${place.x + place.w / 2}px`
  return '800px'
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
