const LAYERS = [
  {
    n: '1',
    title: 'The LLM',
    body: 'A brain in a jar. It reads a tape and stamps the next word. It does not remember, browse, or act. Likely is not the same as true.',
  },
  {
    n: '2',
    title: 'The agent',
    body: 'That brain, in a loop. Tools are how it touches the world, but only as slips that go out and printouts that come back. It knows the desk, and nothing else.',
  },
  {
    n: '3',
    title: 'The harness',
    body: 'The room that runs the loop: rules, skills, memory, tool locks, approval, a budget, and the size of the tray. Same brain, different room, different worker.',
  },
  {
    n: '4',
    title: 'The software factory',
    body: 'The line you design. Agents work the stations. Contracts and a production-like sandbox stop bad work early. People approve the plan and the release. When something slips, you fix the blueprint.',
  },
]

export function EndingScreen({ onAgain, onTitle }: { onAgain: () => void; onTitle: () => void }) {
  return (
    <div className="ending" data-testid="screen-ending">
      <p className="eyebrow">You have zoomed all the way out</p>
      <h1>The jar is the small part</h1>
      <p className="lede ending-lede">
        The model is the brain in the jar. Everything worth trusting is the room and the line around it.
      </p>
      <div className="nest" aria-hidden="true">
        <div className="nest-factory">
          Factory
          <div className="nest-office">
            Harness
            <div className="nest-desk">
              Agent
              <div className="nest-jar">LLM</div>
            </div>
          </div>
        </div>
      </div>
      <ol className="recap">
        {LAYERS.map((layer) => (
          <li key={layer.n}>
            <span className="recap-n">{layer.n}</span>
            <div>
              <h2>{layer.title}</h2>
              <p>{layer.body}</p>
            </div>
          </li>
        ))}
      </ol>
      <div className="ending-actions">
        <button type="button" className="wood-btn primary" onClick={onAgain}>
          Step inside again
        </button>
        <button type="button" className="wood-btn" onClick={onTitle}>
          Back to the title
        </button>
      </div>
      <p className="fine">
        A real software factory is a workflow a team can run, measure, and edit: an automation loop that
        orchestrates agents so the software gets better over time. The engineer becomes the process engineer.
        This demo is a toy model of that idea, in the sense used by Warp, The New Stack, and Devfab. The
        stop-the-line lamp is Toyoda’s loom: when a thread breaks, the machine stops.
      </p>
    </div>
  )
}
