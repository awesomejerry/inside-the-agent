export type Defect = 'vague_spec' | 'no_tests' | 'risky_plan' | 'sandbox_fail'

export type StationId = 'triage' | 'spec' | 'plan' | 'build' | 'verify' | 'ship' | 'release'

export type Blueprint = {
  specContract: boolean
  testContract: boolean
  verify: boolean
  planGate: boolean
  releaseGate: boolean
}

export type Ticket = {
  id: string
  title: string
  defects: Defect[]
  escape: string
  clean: string
}

export type FrameEvent = 'pass' | 'stop' | 'ship' | 'escape'

export type Frame = {
  ticketId: string
  title: string
  station: StationId | 'production'
  event: FrameEvent
  text: string
}

export type TicketResult = {
  id: string
  title: string
  outcome: 'clean' | 'caught' | 'escaped'
  station?: StationId
  defect?: Defect
  blurb: string
}

export const STATIONS: { id: StationId; label: string; who: 'agent' | 'human'; blurb: string }[] = [
  { id: 'triage', label: 'Triage', who: 'agent', blurb: 'Sorts the request.' },
  { id: 'spec', label: 'Spec', who: 'agent', blurb: 'Writes what done means.' },
  { id: 'plan', label: 'Approve plan', who: 'human', blurb: 'A person, before code.' },
  { id: 'build', label: 'Build', who: 'agent', blurb: 'The office you just left.' },
  { id: 'verify', label: 'Verify', who: 'agent', blurb: 'A sandbox like production.' },
  { id: 'ship', label: 'Ship', who: 'agent', blurb: 'Packages the release.' },
  { id: 'release', label: 'Release', who: 'human', blurb: 'A person, last look.' },
]

export const OLD_LINE: Blueprint = {
  specContract: false,
  testContract: false,
  verify: false,
  planGate: true,
  releaseGate: true,
}

export const TICKETS: Ticket[] = [
  {
    id: 'T-14',
    title: 'Fix the typo on About',
    defects: [],
    clean: 'Tiny, clear, and checked. It ships.',
    escape: 'This one had no defect.',
  },
  {
    id: 'T-15',
    title: 'Add an export button',
    defects: ['no_tests'],
    clean: 'Export ships with tests.',
    escape: 'Export shipped with no tests. It fails on a real customer file.',
  },
  {
    id: 'T-16',
    title: 'Revamp onboarding',
    defects: ['vague_spec'],
    clean: 'Onboarding ships against a spec someone could check.',
    escape: 'No acceptance criteria, and nobody held the plan. The agent invented an onboarding nobody asked for.',
  },
  {
    id: 'T-17',
    title: 'Drop the legacy user table',
    defects: ['risky_plan'],
    clean: 'The table stays until a person approves a one-way change.',
    escape: 'Both gates were open. Tests passed. The legacy user table is gone.',
  },
  {
    id: 'T-18',
    title: 'Speed up search',
    defects: ['sandbox_fail'],
    clean: 'Search stays correct on the real index.',
    escape: 'Unit tests stayed green. Verify was off, so nobody booted a production-like sandbox. Search is wrong in production.',
  },
]

const STATION_INDEX: Record<StationId, number> = {
  triage: 0,
  spec: 1,
  plan: 2,
  build: 3,
  verify: 4,
  ship: 5,
  release: 6,
}

export function catchStation(defect: Defect, blueprint: Blueprint): StationId | null {
  switch (defect) {
    case 'vague_spec':
      if (blueprint.specContract) return 'spec'
      if (blueprint.planGate) return 'plan'
      return null
    case 'no_tests':
      if (blueprint.testContract) return 'build'
      if (blueprint.verify) return 'verify'
      return null
    case 'risky_plan':
      if (blueprint.planGate) return 'plan'
      if (blueprint.releaseGate) return 'release'
      return null
    case 'sandbox_fail':
      if (blueprint.verify) return 'verify'
      return null
  }
}

export function earliestCatch(
  defects: Defect[],
  blueprint: Blueprint,
): { station: StationId; defect: Defect } | null {
  let best: { station: StationId; defect: Defect } | null = null
  for (const defect of defects) {
    const station = catchStation(defect, blueprint)
    if (!station) continue
    if (!best || STATION_INDEX[station] < STATION_INDEX[best.station]) {
      best = { station, defect }
    }
  }
  return best
}

function stopText(ticket: Ticket, station: StationId, defect: Defect): string {
  if (defect === 'vague_spec' && station === 'spec') {
    return `${ticket.id} stops at Spec. Contract: a spec needs acceptance criteria, or the next agent has nothing to aim at.`
  }
  if (defect === 'vague_spec' && station === 'plan') {
    return `${ticket.id} stops at Approve plan. A person reads a vague spec and asks what done means.`
  }
  if (defect === 'no_tests' && station === 'build') {
    return `${ticket.id} stops at Build. Contract: the change has no test evidence, so it does not leave the station.`
  }
  if (defect === 'no_tests' && station === 'verify') {
    return `${ticket.id} stops at Verify. The sandbox runs the export against a real file, and it breaks. Line stopped.`
  }
  if (defect === 'risky_plan' && station === 'plan') {
    return `${ticket.id} stops at Approve plan. Dropping a user table is a one-way door. A person says no before any code.`
  }
  if (defect === 'risky_plan' && station === 'release') {
    return `${ticket.id} stops at Release, late. The migration was built and it “works.” A person still refuses to drop the table.`
  }
  if (defect === 'sandbox_fail' && station === 'verify') {
    return `${ticket.id} stops at Verify. Unit tests stayed green. The prod-like sandbox, with the real index, caught a broken query.`
  }
  return `${ticket.id} stops at ${station}.`
}

function passText(ticket: Ticket, station: StationId, blueprint: Blueprint): string {
  const defects = ticket.defects
  if (station === 'spec' && defects.includes('vague_spec') && !blueprint.specContract) {
    return `${ticket.id} Spec contract is off. A vague spec moves on.`
  }
  if (station === 'plan' && defects.includes('vague_spec') && !blueprint.planGate) {
    return `${ticket.id} Plan gate is open. Nobody asks what done means.`
  }
  if (station === 'plan' && defects.includes('risky_plan') && !blueprint.planGate) {
    return `${ticket.id} Plan gate is open. A one-way migration is waved through.`
  }
  if (station === 'build' && defects.includes('no_tests') && !blueprint.testContract) {
    return `${ticket.id} Build contract is off. The change leaves with no test evidence.`
  }
  if (
    station === 'verify' &&
    !blueprint.verify &&
    (defects.includes('no_tests') || defects.includes('sandbox_fail'))
  ) {
    return `${ticket.id} Verify is off. The sandbox never boots.`
  }
  if (station === 'release' && defects.includes('no_tests') && !blueprint.testContract && !blueprint.verify) {
    return `${ticket.id} Release is a judgment gate, not a test suite. Missing tests slip past the person.`
  }
  if (station === 'release' && defects.includes('sandbox_fail') && !blueprint.verify) {
    return `${ticket.id} Release sees a quiet report. The sandbox never ran, and a person does not re-run it.`
  }
  if (station === 'release' && defects.includes('vague_spec')) {
    return `${ticket.id} Release looks at a finished change. The vague spec is no longer obvious, and it passes.`
  }

  if (station === 'triage') return `${ticket.id} Triage labels “${ticket.title}” and sends it on.`
  if (station === 'spec') return `${ticket.id} Spec is clear enough to hand off.`
  if (station === 'plan') {
    return blueprint.planGate
      ? `${ticket.id} A person approves the plan.`
      : `${ticket.id} Plan gate is open. No person reads this plan.`
  }
  if (station === 'build') return `${ticket.id} Build lands the change.`
  if (station === 'verify') {
    return blueprint.verify
      ? `${ticket.id} The prod-like sandbox passes.`
      : `${ticket.id} Verify is off. Nothing is run in a sandbox.`
  }
  if (station === 'ship') return `${ticket.id} Ship writes the notes and rolls the crate forward.`
  return blueprint.releaseGate
    ? `${ticket.id} A person approves the release.`
    : `${ticket.id} Release gate is open. The crate is free to roll.`
}

export function storyboard(
  tickets: Ticket[],
  blueprint: Blueprint,
): { frames: Frame[]; results: TicketResult[] } {
  const frames: Frame[] = []
  const results: TicketResult[] = []

  for (const ticket of tickets) {
    const hit = earliestCatch(ticket.defects, blueprint)
    let stopped = false
    for (const station of STATIONS) {
      if (hit && hit.station === station.id) {
        frames.push({
          ticketId: ticket.id,
          title: ticket.title,
          station: station.id,
          event: 'stop',
          text: stopText(ticket, station.id, hit.defect),
        })
        results.push({
          id: ticket.id,
          title: ticket.title,
          outcome: 'caught',
          station: station.id,
          defect: hit.defect,
          blurb: stopText(ticket, station.id, hit.defect),
        })
        stopped = true
        break
      }
      frames.push({
        ticketId: ticket.id,
        title: ticket.title,
        station: station.id,
        event: 'pass',
        text: passText(ticket, station.id, blueprint),
      })
    }
    if (stopped) continue
    if (ticket.defects.length > 0) {
      frames.push({
        ticketId: ticket.id,
        title: ticket.title,
        station: 'production',
        event: 'escape',
        text: `${ticket.id} reached production. ${ticket.escape}`,
      })
      results.push({
        id: ticket.id,
        title: ticket.title,
        outcome: 'escaped',
        defect: ticket.defects[0],
        blurb: ticket.escape,
      })
    } else {
      frames.push({
        ticketId: ticket.id,
        title: ticket.title,
        station: 'production',
        event: 'ship',
        text: `${ticket.id} ships. ${ticket.clean}`,
      })
      results.push({
        id: ticket.id,
        title: ticket.title,
        outcome: 'clean',
        blurb: ticket.clean,
      })
    }
  }

  return { frames, results }
}

export function learnFrom(
  results: TicketResult[],
  blueprint: Blueprint,
): { next: Blueprint; notes: string[] } {
  const next: Blueprint = { ...blueprint }
  const notes: string[] = []
  const enable = (key: keyof Blueprint, note: string) => {
    if (!next[key]) {
      next[key] = true
      notes.push(note)
    }
  }

  for (const result of results) {
    if (result.outcome === 'escaped' && result.defect === 'no_tests') {
      enable('testContract', 'Build contract: a change must bring test evidence, or it does not leave the station.')
      enable('verify', 'Verify stays on: boot a production-like sandbox for every change.')
    }
    if (result.outcome === 'escaped' && result.defect === 'sandbox_fail') {
      enable(
        'verify',
        'Verify on: unit tests stayed green. Only a prod-like sandbox caught the broken search.',
      )
    }
    if (result.outcome === 'escaped' && result.defect === 'vague_spec') {
      enable('specContract', 'Spec contract: acceptance criteria are required before the plan can move.')
      enable('planGate', 'Plan gate: a person approves the plan before anyone writes code.')
    }
    if (result.outcome === 'escaped' && result.defect === 'risky_plan') {
      enable('planGate', 'Plan gate: a person approves one-way changes, like dropping a table, before Build.')
      enable('releaseGate', 'Release gate stays shut for expensive mistakes.')
    }
    if (result.outcome === 'caught' && result.defect === 'vague_spec' && result.station === 'plan') {
      enable(
        'specContract',
        'Move the check earlier: require acceptance criteria at Spec, so a vague spec stops even when the plan gate is busy.',
      )
    }
    if (result.outcome === 'caught' && result.defect === 'risky_plan' && result.station === 'release') {
      enable('planGate', 'Move the check earlier: approve destructive plans before Build, not after the code exists.')
    }
    if (result.outcome === 'caught' && result.defect === 'no_tests' && result.station === 'verify') {
      enable('testContract', 'Ask for test evidence at Build, so Verify is not the first time tests are mentioned.')
    }
  }

  if (notes.length === 0) {
    notes.push('No escapes, and nothing was caught only at the last minute. The blueprint holds. Keep these checks.')
  }
  return { next, notes }
}

export function tally(results: TicketResult[]): { clean: number; caught: number; escaped: number } {
  return {
    clean: results.filter((result) => result.outcome === 'clean').length,
    caught: results.filter((result) => result.outcome === 'caught').length,
    escaped: results.filter((result) => result.outcome === 'escaped').length,
  }
}

export function liveTally(frames: Frame[], cursor: number): { clean: number; caught: number; escaped: number } {
  const counts = { clean: 0, caught: 0, escaped: 0 }
  for (let index = 0; index <= cursor && index < frames.length; index += 1) {
    const event = frames[index].event
    if (event === 'ship') counts.clean += 1
    else if (event === 'stop') counts.caught += 1
    else if (event === 'escape') counts.escaped += 1
  }
  return counts
}

function mulberry32(seed: number): () => number {
  let state = seed >>> 0
  return () => {
    state = (state + 0x6d2b79f5) >>> 0
    let t = Math.imul(state ^ (state >>> 15), 1 | state)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const BATCH_KINDS: { defect: Defect | null; titles: string[]; clean: string; escape: string }[] = [
  {
    defect: null,
    titles: ['Fix the typo on About', 'Update the footer year', 'Rename Cancel to Close'],
    clean: 'Small, clear, and already checked. It ships.',
    escape: 'This one had no defect.',
  },
  {
    defect: 'no_tests',
    titles: ['Add an export button', 'Add a copy-link button', 'Add a dark-mode toggle'],
    clean: 'The change ships with tests.',
    escape: 'It shipped with no tests and fails on a real customer file.',
  },
  {
    defect: 'vague_spec',
    titles: ['Revamp onboarding', 'Refresh the homepage', 'Make search feel modern'],
    clean: 'It ships against a spec someone could check.',
    escape: 'No acceptance criteria. The agent invented a version nobody asked for.',
  },
  {
    defect: 'risky_plan',
    titles: ['Drop the legacy user table', 'Rewrite stored passwords', 'Delete inactive accounts'],
    clean: 'A person stops the one-way change before it ships.',
    escape: 'Both gates were open. The dangerous change is now in production.',
  },
  {
    defect: 'sandbox_fail',
    titles: ['Speed up search', 'Cache the product list', 'Shrink the image uploads'],
    clean: 'The prod-like sandbox keeps the real behavior.',
    escape: 'Unit tests stayed green. The sandbox was off, so production is wrong.',
  },
]

/** A new batch every seed. Always one clean ticket and one of each defect, so the lesson can fire. */
export function makeBatch(seed: number): Ticket[] {
  const rand = mulberry32(seed)
  const picked = BATCH_KINDS.map((kind) => ({
    title: kind.titles[Math.floor(rand() * kind.titles.length)] ?? kind.titles[0],
    defects: kind.defect ? [kind.defect] : [],
    clean: kind.clean,
    escape: kind.escape,
  }))
  for (let index = picked.length - 1; index > 0; index -= 1) {
    const swap = Math.floor(rand() * (index + 1))
    const current = picked[index]
    picked[index] = picked[swap]
    picked[swap] = current
  }
  return picked.map((ticket, index) => ({
    id: `T-${14 + index}`,
    title: ticket.title,
    defects: ticket.defects as Defect[],
    clean: ticket.clean,
    escape: ticket.escape,
  }))
}

export function sameBlueprint(a: Blueprint, b: Blueprint): boolean {
  return (
    a.specContract === b.specContract &&
    a.testContract === b.testContract &&
    a.verify === b.verify &&
    a.planGate === b.planGate &&
    a.releaseGate === b.releaseGate
  )
}
