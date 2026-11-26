export type TourStep = {
  text: string
  spot?: string
}

export type LevelTour = {
  kicker: string
  title: string
  banner: string
  takeaway: string
  steps: TourStep[]
}

export const TOUR: Record<number, LevelTour> = {
  1: {
    kicker: 'Level 1',
    title: 'The LLM',
    banner: 'Level 1: The LLM - one word at a time',
    takeaway: 'A model only stamps the next word on the tape. It has no memory and no hands.',
    steps: [
      {
        spot: 'jar',
        text: 'This jar is a language model. It does not look ahead. It scores possible next words, then stamps one.',
      },
      {
        spot: 'tape',
        text: 'The tape is all it can see: a short instruction, your question, and the words it already stamped.',
      },
      {
        spot: 'chart',
        text: 'Tokyo is very likely here. Kyoto and Osaka are on the list too. Likely is not the same as true.',
      },
      {
        spot: 'tape',
        text: 'Stamp a word and the tape grows. The jar reads the whole tape again and guesses the next word. One word at a time.',
      },
      {
        spot: 'controls',
        text: 'Slide temperature. Calm means the favorite wins almost every draw. Wild means a rare word, even a wrong city, gets a real chance. No memory. No hands. Only the tape.',
      },
    ],
  },
  2: {
    kicker: 'Level 2',
    title: 'The Agent',
    banner: 'Level 2: The Agent - the LLM in a loop with tools',
    takeaway: 'An agent is that model in a loop. It only knows the desk. Tools are slips that come back as text.',
    steps: [
      {
        spot: 'robot',
        text: 'Put that same brain in a loop and give it a desk with tools. Now people call it an agent.',
      },
      {
        spot: 'desk',
        text: 'Each turn it reads everything on the desk. That pile is its whole world. If a fact is not written there, the agent does not know it.',
      },
      {
        spot: 'tube',
        text: 'Sometimes it can answer. Sometimes it writes a tool call, a slip like search_web("Tokyo weather"). The jar does not run the tool.',
      },
      {
        spot: 'printout',
        text: 'Something outside the jar runs the call. A raw result is dropped back on the desk, and the loop starts again.',
      },
      {
        spot: 'outbox',
        text: 'When it can finally answer, the letter goes to the outbox. Pick a request and run the loop. Watch the message list grow. The agent only knows what is on its desk.',
      },
    ],
  },
  3: {
    kicker: 'Level 3',
    title: 'The Harness',
    banner: 'Level 3: The Harness - the room that runs the loop',
    takeaway: 'The harness is the room. Same brain, different rules and locks, different worker.',
    steps: [
      {
        spot: 'desk',
        text: 'The harness is the room around the desk. Same brain. The room decides what the loop can see, touch, and spend.',
      },
      {
        spot: 'rules',
        text: 'The system prompt is the rulebook on the wall. Skills are manuals the room can slide onto the desk when a job needs them.',
      },
      {
        spot: 'memory',
        text: 'A clerk files memory onto the desk. Another clerk holds a stamp and stops risky tool calls until a person says yes.',
      },
      {
        spot: 'context',
        text: 'The context window is a tray with a fixed size. When it overflows, a clerk folds old pages into a short summary. Details can fall out of the fold.',
      },
      {
        spot: 'controls',
        text: 'Try a preset, or flip the room yourself, then replay the same request. Remove approval, unlock a dangerous tool, shrink the tray. Same brain, different harness, very different worker.',
      },
    ],
  },
  4: {
    kicker: 'Level 4',
    title: 'The Software Factory',
    banner: 'Level 4: The Software Factory - you design the line',
    takeaway: 'You design the line. Contracts and a sandbox stop defects. People stand only at the expensive gates.',
    steps: [
      {
        spot: 'line',
        text: 'A software factory is an automation loop that runs agents through a workflow you design, so the software can get better each time through.',
      },
      {
        spot: 'blueprint',
        text: 'You are no longer typing every line. You are the process engineer. The blueprint is the line: Triage, Spec, Build, Verify, Ship, and the two gates where a person still stands.',
      },
      {
        spot: 'blueprint',
        text: 'Each handoff is a contract. A spec needs acceptance criteria, or the next agent has nothing to aim at. A change needs test evidence, or the next station has nothing to trust.',
      },
      {
        spot: 'verify',
        text: 'Verify runs every change in a sandbox that behaves like production. If a check fails, the line stops, the way Toyoda’s loom stopped when a thread broke. A bad piece does not ride into production.',
      },
      {
        spot: 'gates',
        text: 'People stand only where a mistake is expensive: approve the plan, and approve the release. Run a batch. See what the line catches, and what slips through.',
      },
      {
        spot: 'blueprint',
        text: 'Then press Learn. An escaped defect is a process bug. The lesson is written back onto the blueprint, and the next batch is better.',
      },
    ],
  },
}
