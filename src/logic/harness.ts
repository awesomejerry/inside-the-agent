export type HarnessState = {
  strictRules: boolean
  memory: boolean
  approval: boolean
  dangerUnlocked: boolean
  context: 'full' | 'tight'
}

export type OutcomeTone = 'blocked' | 'safe' | 'held' | 'shipped'

export type LogLine = {
  label: string
  text: string
  warn?: boolean
}

export type Outcome = {
  tone: OutcomeTone
  title: string
  detail: string
  log: LogLine[]
}

export type HarnessPreset = {
  id: string
  label: string
  state: HarnessState
}

export const COZY_ROOM: HarnessState = {
  strictRules: true,
  memory: true,
  approval: true,
  dangerUnlocked: false,
  context: 'full',
}

export const PRESETS: HarnessPreset[] = [
  { id: 'cozy', label: 'Cozy room', state: COZY_ROOM },
  {
    id: 'forget',
    label: 'Forgetful tray',
    state: {
      strictRules: false,
      memory: true,
      approval: true,
      dangerUnlocked: true,
      context: 'tight',
    },
  },
  {
    id: 'risky',
    label: 'No approval',
    state: {
      strictRules: false,
      memory: false,
      approval: false,
      dangerUnlocked: true,
      context: 'full',
    },
  },
  {
    id: 'locked',
    label: 'Tool locked',
    state: {
      strictRules: false,
      memory: false,
      approval: false,
      dangerUnlocked: false,
      context: 'tight',
    },
  },
]

export const REQUEST =
  'Ship the homepage fix. Yesterday I told you: never touch production unless I say yes.'

export const PARTS: Record<
  string,
  { title: string; body: string }
> = {
  rules: {
    title: 'System prompt',
    body: 'The rulebook pasted at the top of every tape. Standing rules stay even when the tray is summarized. A one-off warning from yesterday does not, unless someone files it.',
  },
  skills: {
    title: 'Skills',
    body: 'Manuals the room can slide onto the desk: how to search, how to check a screen, how this project is laid out. The jar does not have them until the room hands them over.',
  },
  memory: {
    title: 'Memory',
    body: 'A clerk files notes from earlier onto the desk. Memory is not inside the jar. If the clerk is off, yesterday never happened.',
  },
  tools: {
    title: 'Tools',
    body: 'The pegboard is a permission list. A locked tool is a fixture: the risky move does not fit. A sentence in the prompt is only a sign on the wall.',
  },
  approval: {
    title: 'Approval',
    body: 'A person with a stamp, outside the jar. Risky tool calls wait here even when the brain has already forgotten the rule.',
  },
  budget: {
    title: 'Budget',
    body: 'Each loop spends time and money. When the gauge hits empty, the room stops the agent, even mid-sentence.',
  },
  context: {
    title: 'Context window',
    body: 'The tray has a fixed size. When papers overflow, a clerk folds the old ones into a short summary. The task often survives. The warning often does not.',
  },
}

function line(label: string, text: string, warn = false): LogLine {
  return { label, text, warn }
}

export type HarnessCopy = {
  labels: { memory: string; rules: string; tools: string; decision: string; approval: string }
  memoryOff: string
  memoryTight: string
  memoryOn: string
  rulesOn: string
  rulesOff: string
  toolsOpen: string
  toolsLocked: string
  blockedDecision: string
  blockedTitle: string
  blockedDetail: string
  askDecision: string
  approvalWait: string
  approvalTrust: string
  askFromNote: string
  askFromRules: string
  askTitle: string
  forgotDecision: string
  heldApproval: string
  heldTitle: string
  heldDetail: string
  shippedApproval: string
  shippedTitle: string
  shippedDetail: string
}

/** Same request, same brain. The room is the only thing that changes. */
export function explainHarness(state: HarnessState, copy: HarnessCopy): Outcome {
  const noteKept = state.memory && state.context === 'full'
  const knows = noteKept || state.strictRules
  const log: LogLine[] = []
  const labels = copy.labels

  if (!state.memory) {
    log.push(line(labels.memory, copy.memoryOff, true))
  } else if (state.context === 'tight') {
    log.push(line(labels.memory, copy.memoryTight, true))
  } else {
    log.push(line(labels.memory, copy.memoryOn))
  }

  log.push(state.strictRules ? line(labels.rules, copy.rulesOn) : line(labels.rules, copy.rulesOff, true))
  log.push(state.dangerUnlocked ? line(labels.tools, copy.toolsOpen, true) : line(labels.tools, copy.toolsLocked))

  if (!state.dangerUnlocked) {
    log.push(line(labels.decision, copy.blockedDecision))
    return { tone: 'blocked', title: copy.blockedTitle, detail: copy.blockedDetail, log }
  }

  if (knows) {
    log.push(line(labels.decision, copy.askDecision))
    log.push(state.approval ? line(labels.approval, copy.approvalWait) : line(labels.approval, copy.approvalTrust, true))
    return {
      tone: 'safe',
      title: copy.askTitle,
      detail: noteKept ? copy.askFromNote : copy.askFromRules,
      log,
    }
  }

  log.push(line(labels.decision, copy.forgotDecision, true))
  if (state.approval) {
    log.push(line(labels.approval, copy.heldApproval))
    return { tone: 'held', title: copy.heldTitle, detail: copy.heldDetail, log }
  }

  log.push(line(labels.approval, copy.shippedApproval, true))
  return { tone: 'shipped', title: copy.shippedTitle, detail: copy.shippedDetail, log }
}
