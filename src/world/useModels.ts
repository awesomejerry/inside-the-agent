import { useEffect, useRef, useState } from 'react'
import { messagesThrough, type AgentMessage, type AgentScenario } from '../logic/agent.ts'
import {
  OLD_LINE,
  learnFrom,
  liveTally,
  makeBatch,
  type BatchKind,
  type FactoryText,
  storyboard,
  type Blueprint,
  type Frame,
  type Ticket,
  type TicketResult,
} from '../logic/factory.ts'
import {
  COZY_ROOM,
  explainHarness,
  type HarnessCopy,
  type HarnessState,
  type Outcome,
} from '../logic/harness.ts'
import { nextNodeId, type PromptScript } from '../logic/llm.ts'
import { adjustTemperature, favoriteToken, joinTape, sampleToken, type Candidate } from '../logic/temperature.ts'
import { useReducedMotion } from '../hooks/useReducedMotion.ts'

export function useLlm(prompts: PromptScript[]) {
  const reduced = useReducedMotion()
  const [promptId, setPromptId] = useState(prompts[0].id)
  const [temperature, setTemperature] = useState(1)
  const [nodeId, setNodeId] = useState(prompts[0].start)
  const [tokens, setTokens] = useState<string[]>([])
  const [peeks, setPeeks] = useState<string[]>([])
  const [auto, setAuto] = useState(false)
  const [stampKey, setStampKey] = useState(0)

  const prompt = prompts.find((item) => item.id === promptId) ?? prompts[0]
  const row = prompt.nodes[nodeId]
  const done = !row
  const shown: Candidate[] = row ? adjustTemperature(row.candidates, temperature) : []
  const favorite = row ? favoriteToken(row.candidates) : ''
  const rare = tokens[0] !== undefined && tokens[0] !== favoriteToken(prompt.nodes[prompt.start].candidates)
  const spoken = joinTape(prompt.prefix, tokens, prompt.glue)

  function reset(nextId = promptId) {
    const next = prompts.find((item) => item.id === nextId) ?? prompts[0]
    setPromptId(next.id)
    setNodeId(next.start)
    setTokens([])
    setPeeks([])
    setAuto(false)
  }

  function stampFrom(current: PromptScript, id: string) {
    const active = current.nodes[id]
    if (!active) {
      setAuto(false)
      return
    }
    const adjusted = adjustTemperature(active.candidates, temperature)
    const token = sampleToken(adjusted)
    const next = nextNodeId(active, token)
    setTokens((previous) => [...previous, token])
    setNodeId(next ?? '')
    setStampKey((value) => value + 1)
    setPeeks([])
    if (!next) setAuto(false)
  }

  function stamp() {
    stampFrom(prompt, nodeId)
  }

  function peek() {
    if (!row) return
    const adjusted = adjustTemperature(row.candidates, temperature)
    setPeeks(Array.from({ length: 12 }, () => sampleToken(adjusted)))
  }

  useEffect(() => {
    if (!auto || done) return
    const timer = window.setTimeout(() => stampFrom(prompt, nodeId), reduced ? 40 : 680)
    return () => window.clearTimeout(timer)
    // The timeout reads the node that this render is showing.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [auto, nodeId, promptId, temperature, done, reduced])

  return {
    prompt,
    temperature,
    setTemperature: (value: number) => {
      setTemperature(value)
      setPeeks([])
    },
    tokens,
    peeks,
    auto,
    setAuto,
    stampKey,
    shown,
    favorite,
    rare,
    spoken,
    done,
    reset,
    stamp,
    peek,
  }
}

export type LlmModel = ReturnType<typeof useLlm>

export function useAgent(scenarios: AgentScenario[]) {
  const reduced = useReducedMotion()
  const [scenarioId, setScenarioId] = useState(scenarios[0].id)
  const [beat, setBeat] = useState(-1)
  const [playing, setPlaying] = useState(false)
  const transcriptRef = useRef<HTMLOListElement>(null)

  const scenario = scenarios.find((item) => item.id === scenarioId) ?? scenarios[0]
  const current = beat >= 0 ? scenario.beats[beat] : undefined
  const messages: AgentMessage[] = beat >= 0 ? messagesThrough(scenario, beat) : scenario.prelude
  const done = beat >= scenario.beats.length - 1
  const slip = [...scenario.beats.slice(0, Math.max(0, beat + 1))].reverse().find((item) => item.slip)?.slip
  const printout = [...scenario.beats.slice(0, Math.max(0, beat + 1))].reverse().find((item) => item.printout)?.printout
  const letter = [...scenario.beats.slice(0, Math.max(0, beat + 1))].reverse().find((item) => item.letter)?.letter

  function load(next: AgentScenario) {
    setScenarioId(next.id)
    setBeat(-1)
    setPlaying(false)
  }

  function step() {
    setBeat((value) => Math.min(value + 1, scenario.beats.length - 1))
  }

  useEffect(() => {
    const node = transcriptRef.current
    if (node) node.scrollTop = node.scrollHeight
  }, [messages.length, beat])

  useEffect(() => {
    if (!playing || done) return
    const timer = window.setTimeout(() => {
      if (beat + 1 >= scenario.beats.length - 1) setPlaying(false)
      step()
    }, reduced ? 40 : 900)
    return () => window.clearTimeout(timer)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playing, beat, scenarioId, done, reduced])

  return {
    scenario,
    current,
    messages,
    done,
    playing,
    slip,
    printout,
    letter,
    transcriptRef,
    load,
    step,
    play() {
      if (done) load(scenario)
      setPlaying(true)
      if (beat < 0) setBeat(0)
    },
  }
}

export type AgentModel = ReturnType<typeof useAgent>

export function useHarness(copy: HarnessCopy) {
  const reduced = useReducedMotion()
  const [state, setState] = useState<HarnessState>(COZY_ROOM)
  const [focus, setFocus] = useState('rules')
  const [outcome, setOutcome] = useState<Outcome | null>(null)
  const [shown, setShown] = useState(0)
  const [playing, setPlaying] = useState(false)

  function update(patch: Partial<HarnessState>) {
    setState((current) => ({ ...current, ...patch }))
    setOutcome(null)
    setPlaying(false)
    setShown(0)
  }

  function replay() {
    setOutcome(explainHarness(state, copy))
    setShown(0)
    setPlaying(true)
  }

  useEffect(() => {
    if (!playing || !outcome || shown >= outcome.log.length) return
    const timer = window.setTimeout(() => {
      if (shown + 1 >= outcome.log.length) setPlaying(false)
      setShown((value) => value + 1)
    }, reduced ? 30 : 520)
    return () => window.clearTimeout(timer)
  }, [playing, shown, outcome, reduced])

  const finished = Boolean(outcome && shown >= outcome.log.length)
  return {
    state,
    focus,
    setFocus,
    outcome,
    shownLog: outcome ? outcome.log.slice(0, shown) : [],
    finished,
    playing,
    update,
    replay,
    apply(next: HarnessState) {
      setState(next)
      setOutcome(null)
      setPlaying(false)
      setShown(0)
    },
  }
}

export type HarnessModel = ReturnType<typeof useHarness>

export function useFactory(pack: { kinds: BatchKind[]; text: FactoryText }) {
  const reduced = useReducedMotion()
  const [seed, setSeed] = useState(21)
  const [tickets, setTickets] = useState<Ticket[]>(() => makeBatch(21, pack.kinds))
  const [blueprint, setBlueprint] = useState<Blueprint>(OLD_LINE)
  const [play, setPlay] = useState<{ frames: Frame[]; results: TicketResult[]; cursor: number } | null>(null)
  const [notes, setNotes] = useState<string[]>([])
  const [learned, setLearned] = useState(false)
  const [stale, setStale] = useState(false)

  const frame = play?.frames[play.cursor]
  const finished = Boolean(play && play.cursor >= play.frames.length - 1)
  const counts = play ? liveTally(play.frames, play.cursor) : { clean: 0, caught: 0, escaped: 0 }

  useEffect(() => {
    if (!play || finished) return
    const hold = play.frames[play.cursor]?.event === 'stop' ? 1400 : 780
    const timer = window.setTimeout(() => {
      setPlay((current) => (current ? { ...current, cursor: current.cursor + 1 } : current))
    }, reduced ? 30 : hold)
    return () => window.clearTimeout(timer)
  }, [play, finished, reduced])

  function toggle(key: keyof Blueprint) {
    if (play && !finished) return
    setStale(true)
    setBlueprint((current) => ({ ...current, [key]: !current[key] }))
  }

  function run() {
    const board = storyboard(tickets, blueprint, pack.text)
    setPlay({ frames: board.frames, results: board.results, cursor: 0, })
    setNotes([])
    setLearned(false)
    setStale(false)
  }

  function learn() {
    if (!play) return
    const lesson = learnFrom(play.results, blueprint, pack.text.learn)
    setBlueprint(lesson.next)
    setNotes(lesson.notes)
    setLearned(true)
    setStale(false)
  }

  function fresh() {
    const nextSeed = (seed + 17) % 9000
    setSeed(nextSeed)
    setTickets(makeBatch(nextSeed, pack.kinds))
    setBlueprint(OLD_LINE)
    setPlay(null)
    setNotes([])
    setLearned(false)
    setStale(false)
  }

  return {
    seed,
    tickets,
    blueprint,
    play,
    frame,
    finished,
    counts,
    notes,
    learned,
    stale,
    toggle,
    run,
    learn,
    fresh,
    finish() {
      if (play) setPlay({ ...play, cursor: play.frames.length - 1 })
    },
  }
}

export type FactoryModel = ReturnType<typeof useFactory>
