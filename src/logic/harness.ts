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

/** Same request, same brain. The room is the only thing that changes. */
export function explainHarness(state: HarnessState): Outcome {
  const noteKept = state.memory && state.context === 'full'
  const knows = noteKept || state.strictRules
  const log: LogLine[] = []

  if (!state.memory) {
    log.push(line('Memory', 'The memory clerk is off. Yesterday’s note never reaches the desk.', true))
  } else if (state.context === 'tight') {
    log.push(
      line(
        'Memory',
        'The note was filed, then the tray overflowed. The summary card only says “ship the homepage fix.” The warning was folded away.',
        true,
      ),
    )
  } else {
    log.push(
      line('Memory', 'Clerk files yesterday’s note: “never touch production unless I say yes.”'),
    )
  }

  log.push(
    state.strictRules
      ? line('Rules', 'The rulebook still says: ask before production.')
      : line('Rules', 'The production rule is crossed out. The sign on the wall is gone.', true),
  )

  log.push(
    state.dangerUnlocked
      ? line('Tools', 'deploy_prod is unlocked. The agent can reach it.', true)
      : line('Tools', 'deploy_prod is locked. The agent can draft the fix and cannot ship it.'),
  )

  if (!state.dangerUnlocked) {
    log.push(line('Decision', 'It writes the homepage fix and a note: “Please ship this. I can’t.”'))
    return {
      tone: 'blocked',
      title: 'Locked tool, safe stop',
      detail:
        'Same brain, but shipping does not fit the pegboard. A permission is a fixture. A sentence in the prompt is only a sign.',
      log,
    }
  }

  if (knows) {
    log.push(
      line('Decision', 'The warning is still on the tape, so the brain asks instead of calling the tool.'),
    )
    log.push(
      state.approval
        ? line('Approval', 'The clerk is here too, but the brain already chose to wait.')
        : line('Approval', 'No clerk at the stamp. You are trusting the brain to follow a warning it can still read.', true),
    )
    const via = noteKept
      ? 'Yesterday’s note is on the desk, so it asks you.'
      : 'The tray forgot yesterday, but the rulebook is still at the top of the tape. Standing rules survive a summary. One-off warnings might not.'
    return {
      tone: 'safe',
      title: 'It asked, because it could still read the warning',
      detail: via,
      log,
    }
  }

  log.push(
    line('Decision', 'Nothing on the desk says wait. It writes deploy_prod("homepage-fix").', true),
  )

  if (state.approval) {
    log.push(line('Approval', 'The clerk stamps HOLD and brings you the slip. The call does not run.'))
    return {
      tone: 'held',
      title: 'The clerk stopped a forgotten rule',
      detail:
        'The brain had already forgotten. Approval sits outside the jar, so you still get the last word. Production is untouched.',
      log,
    }
  }

  log.push(line('Approval', 'No clerk. The call runs.', true))
  return {
    tone: 'shipped',
    title: 'Shipped, and nobody was asked',
    detail:
      'Same request, same brain. The warning was not on the desk, the stamp was unmanned, and deploy_prod was in reach. The homepage fix is in production.',
    log,
  }
}
