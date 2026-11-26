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

export type FactoryText = {
  stop: {
    vagueSpec: string
    vaguePlan: string
    noTestsBuild: string
    noTestsVerify: string
    riskyPlan: string
    riskyRelease: string
    sandbox: string
    fallback: string
  }
  pass: {
    vagueSpecOff: string
    vaguePlanOpen: string
    riskyPlanOpen: string
    noTestsOff: string
    verifyOffDefect: string
    releaseNoTests: string
    releaseSandbox: string
    releaseVague: string
    triage: string
    spec: string
    planYes: string
    planNo: string
    build: string
    verifyYes: string
    verifyNo: string
    ship: string
    releaseYes: string
    releaseNo: string
  }
  escape: string
  clean: string
  learn: {
    testContract: string
    verifyTests: string
    verifySandbox: string
    specContract: string
    planFromVague: string
    planFromRisk: string
    releaseGate: string
    specEarlier: string
    planEarlier: string
    testEarlier: string
    hold: string
  }
}

export type BatchKind = {
  defect: Defect | null
  titles: string[]
  clean: string
  escape: string
}

function fill(template: string, vars: Record<string, string>): string {
  return template.replace(/\{(\w+)\}/g, (_, key: string) => vars[key] ?? '')
}

function stopText(ticket: Ticket, station: StationId, defect: Defect, text: FactoryText): string {
  const vars = { id: ticket.id, title: ticket.title, station, escape: ticket.escape, clean: ticket.clean }
  if (defect === 'vague_spec' && station === 'spec') return fill(text.stop.vagueSpec, vars)
  if (defect === 'vague_spec' && station === 'plan') return fill(text.stop.vaguePlan, vars)
  if (defect === 'no_tests' && station === 'build') return fill(text.stop.noTestsBuild, vars)
  if (defect === 'no_tests' && station === 'verify') return fill(text.stop.noTestsVerify, vars)
  if (defect === 'risky_plan' && station === 'plan') return fill(text.stop.riskyPlan, vars)
  if (defect === 'risky_plan' && station === 'release') return fill(text.stop.riskyRelease, vars)
  if (defect === 'sandbox_fail' && station === 'verify') return fill(text.stop.sandbox, vars)
  return fill(text.stop.fallback, vars)
}

function passText(ticket: Ticket, station: StationId, blueprint: Blueprint, text: FactoryText): string {
  const defects = ticket.defects
  const vars = { id: ticket.id, title: ticket.title, station, escape: ticket.escape, clean: ticket.clean }
  const say = (template: string) => fill(template, vars)
  if (station === 'spec' && defects.includes('vague_spec') && !blueprint.specContract) return say(text.pass.vagueSpecOff)
  if (station === 'plan' && defects.includes('vague_spec') && !blueprint.planGate) return say(text.pass.vaguePlanOpen)
  if (station === 'plan' && defects.includes('risky_plan') && !blueprint.planGate) return say(text.pass.riskyPlanOpen)
  if (station === 'build' && defects.includes('no_tests') && !blueprint.testContract) return say(text.pass.noTestsOff)
  if (station === 'verify' && !blueprint.verify && (defects.includes('no_tests') || defects.includes('sandbox_fail'))) {
    return say(text.pass.verifyOffDefect)
  }
  if (station === 'release' && defects.includes('no_tests') && !blueprint.testContract && !blueprint.verify) {
    return say(text.pass.releaseNoTests)
  }
  if (station === 'release' && defects.includes('sandbox_fail') && !blueprint.verify) return say(text.pass.releaseSandbox)
  if (station === 'release' && defects.includes('vague_spec')) return say(text.pass.releaseVague)
  if (station === 'triage') return say(text.pass.triage)
  if (station === 'spec') return say(text.pass.spec)
  if (station === 'plan') return say(blueprint.planGate ? text.pass.planYes : text.pass.planNo)
  if (station === 'build') return say(text.pass.build)
  if (station === 'verify') return say(blueprint.verify ? text.pass.verifyYes : text.pass.verifyNo)
  if (station === 'ship') return say(text.pass.ship)
  return say(blueprint.releaseGate ? text.pass.releaseYes : text.pass.releaseNo)
}

export function storyboard(
  tickets: Ticket[],
  blueprint: Blueprint,
  text: FactoryText,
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
          text: stopText(ticket, station.id, hit.defect, text),
        })
        results.push({
          id: ticket.id,
          title: ticket.title,
          outcome: 'caught',
          station: station.id,
          defect: hit.defect,
          blurb: stopText(ticket, station.id, hit.defect, text),
        })
        stopped = true
        break
      }
      frames.push({
        ticketId: ticket.id,
        title: ticket.title,
        station: station.id,
        event: 'pass',
        text: passText(ticket, station.id, blueprint, text),
      })
    }
    if (stopped) continue
    if (ticket.defects.length > 0) {
      frames.push({
        ticketId: ticket.id,
        title: ticket.title,
        station: 'production',
        event: 'escape',
        text: fill(text.escape, { id: ticket.id, title: ticket.title, escape: ticket.escape, clean: ticket.clean, station: 'production' }),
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
        text: fill(text.clean, { id: ticket.id, title: ticket.title, escape: ticket.escape, clean: ticket.clean, station: 'production' }),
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
  notesCopy: FactoryText['learn'],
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
      enable('testContract', notesCopy.testContract)
      enable('verify', notesCopy.verifyTests)
    }
    if (result.outcome === 'escaped' && result.defect === 'sandbox_fail') {
      enable('verify', notesCopy.verifySandbox)
    }
    if (result.outcome === 'escaped' && result.defect === 'vague_spec') {
      enable('specContract', notesCopy.specContract)
      enable('planGate', notesCopy.planFromVague)
    }
    if (result.outcome === 'escaped' && result.defect === 'risky_plan') {
      enable('planGate', notesCopy.planFromRisk)
      enable('releaseGate', notesCopy.releaseGate)
    }
    if (result.outcome === 'caught' && result.defect === 'vague_spec' && result.station === 'plan') {
      enable('specContract', notesCopy.specEarlier)
    }
    if (result.outcome === 'caught' && result.defect === 'risky_plan' && result.station === 'release') {
      enable('planGate', notesCopy.planEarlier)
    }
    if (result.outcome === 'caught' && result.defect === 'no_tests' && result.station === 'verify') {
      enable('testContract', notesCopy.testEarlier)
    }
  }

  if (notes.length === 0) {
    notes.push(notesCopy.hold)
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

/** A new batch every seed. Always one clean ticket and one of each defect, so the lesson can fire. */
export function makeBatch(seed: number, kinds: BatchKind[]): Ticket[] {
  const rand = mulberry32(seed)
  const picked = kinds.map((kind) => ({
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
