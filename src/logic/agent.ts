export type AgentRole = 'system' | 'user' | 'assistant' | 'tool'

export type AgentMessage = {
  role: AgentRole
  text: string
  toolCall?: string
}

export type LoopStep = 0 | 1 | 2 | 3 | 4

export type AgentBeat = {
  loop: LoopStep
  caption: string
  /** Tool-call slip shown at the tube. */
  slip?: string
  /** Raw printout added to the desk. */
  printout?: string
  /** Finished letter in the outbox. */
  letter?: string
  message?: AgentMessage
}

export type AgentScenario = {
  id: string
  label: string
  request: string
  deskNote?: string
  hasTool: boolean
  prelude: AgentMessage[]
  beats: AgentBeat[]
}

const SYSTEM: AgentMessage = {
  role: 'system',
  text: 'You are a helpful assistant. Tools on the desk: search_web, calculator. You only know what is written down. To use a tool, write a tool call. Otherwise answer. Never invent a tool you do not have.',
}

export const SCENARIOS: AgentScenario[] = [
  {
    id: 'weather',
    label: 'Tokyo weather',
    request: "What's the weather in Tokyo right now?",
    hasTool: true,
    prelude: [SYSTEM, { role: 'user', text: "What's the weather in Tokyo right now?" }],
    beats: [
      {
        loop: 1,
        caption: 'Reads the desk. The question is here. Today’s weather is not.',
      },
      {
        loop: 2,
        caption: 'Decides it cannot answer yet. It will write a tool call instead of guessing.',
      },
      {
        loop: 3,
        caption: 'Writes a slip and drops it in the tube. The jar does not run the search.',
        slip: 'search_web("Tokyo weather")',
        message: {
          role: 'assistant',
          text: 'I need a tool for this.',
          toolCall: 'search_web("Tokyo weather")',
        },
      },
      {
        loop: 4,
        caption: 'A result comes back and is added to the desk. Now the weather is on the tape.',
        printout: `{
  "current": {
    "temp_c": 17,
    "condition": "Partly Cloudy"
  },
  "location": "Tokyo",
  "source": "open-meteo",
  "ts": "2024-05-25T12:00:00Z"
}`,
        message: {
          role: 'tool',
          text: '{"temp_c": 17, "condition": "Partly Cloudy", "location": "Tokyo", "source": "open-meteo"}',
        },
      },
      {
        loop: 1,
        caption: 'Reads everything again, including the printout.',
      },
      {
        loop: 2,
        caption: 'The fact it needed is on the desk now, so it can answer with no further tool.',
      },
      {
        loop: 0,
        caption: 'The reply is a letter in the outbox. The loop stops.',
        letter:
          'Dear Traveler,\nThe weather in Tokyo is 17°C and partly cloudy.\nHave a wonderful day!\n~ Agent',
        message: {
          role: 'assistant',
          text: 'The weather in Tokyo is 17°C and partly cloudy.',
        },
      },
    ],
  },
  {
    id: 'math',
    label: '17 times 24',
    request: 'What is 17 × 24?',
    hasTool: true,
    prelude: [SYSTEM, { role: 'user', text: 'What is 17 × 24?' }],
    beats: [
      {
        loop: 1,
        caption: 'Reads the desk. Arithmetic is not a talent of the jar. A calculator is on the peg.',
      },
      {
        loop: 2,
        caption: 'Decides to use the calculator instead of stamping a guessed number.',
      },
      {
        loop: 3,
        caption: 'The slip names the tool and the exact expression.',
        slip: 'calculator("17 * 24")',
        message: {
          role: 'assistant',
          text: 'I will use the calculator.',
          toolCall: 'calculator("17 * 24")',
        },
      },
      {
        loop: 4,
        caption: 'The tool’s raw result lands on the desk. 408 is now something it can read.',
        printout: '{\n  "result": 408\n}',
        message: { role: 'tool', text: '{"result": 408}' },
      },
      {
        loop: 2,
        caption: 'It reads 408 off the printout and writes the reply. It did not do the math itself.',
      },
      {
        loop: 0,
        caption: 'Letter to the outbox. The product was never inside the jar.',
        letter: 'Dear Traveler,\n17 × 24 is 408.\n~ Agent',
        message: { role: 'assistant', text: '17 × 24 is 408.' },
      },
    ],
  },
  {
    id: 'note',
    label: 'The note on the desk',
    request: 'What should I ship, and where?',
    deskNote: 'Order #124\nShip the wool scarf to Kyoto.',
    hasTool: false,
    prelude: [
      SYSTEM,
      { role: 'user', text: 'What should I ship, and where?' },
    ],
    beats: [
      {
        loop: 1,
        caption: 'Reads the desk, including the handwritten order that was already lying there.',
      },
      {
        loop: 2,
        caption: 'No tool. The answer is on the paper. Tools are only for what is not on the desk.',
      },
      {
        loop: 0,
        caption: 'It copies the order into a letter. If that note were missing, it could not know.',
        letter: 'Dear Traveler,\nShip the wool scarf to Kyoto.\nThat is order #124.\n~ Agent',
        message: {
          role: 'assistant',
          text: 'Ship the wool scarf to Kyoto. That is order #124.',
        },
      },
    ],
  },
  {
    id: 'book',
    label: 'Book a table',
    request: 'Book a table for two tonight at Ichigo.',
    hasTool: false,
    prelude: [SYSTEM, { role: 'user', text: 'Book a table for two tonight at Ichigo.' }],
    beats: [
      {
        loop: 1,
        caption: 'Reads the desk. Tools in reach: search the web, and a calculator. No reservations book.',
      },
      {
        loop: 2,
        caption: 'It does not invent a booking tool, and it does not pretend the table is reserved.',
      },
      {
        loop: 0,
        caption: 'The honest letter: it can only do what the desk allows.',
        letter:
          'Dear Traveler,\nI can’t book a table. Nothing on the desk can make a reservation.\nI can search the web or do arithmetic, and that is all.\n~ Agent',
        message: {
          role: 'assistant',
          text: 'I can’t book a table. Nothing on the desk can make a reservation. I can search the web or do arithmetic, and that is all.',
        },
      },
    ],
  },
]

export function messagesThrough(scenario: AgentScenario, beatIndex: number): AgentMessage[] {
  const extra = scenario.beats.slice(0, beatIndex + 1).flatMap((beat) => (beat.message ? [beat.message] : []))
  return [...scenario.prelude, ...extra]
}
