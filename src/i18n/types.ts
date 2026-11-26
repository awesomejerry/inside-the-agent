import type { AgentScenario } from '../logic/agent.ts'
import type { BatchKind, FactoryText } from '../logic/factory.ts'
import type { HarnessCopy } from '../logic/harness.ts'
import type { LevelTour } from '../content/tour.ts'
import type { PromptScript } from '../logic/llm.ts'

export type Locale = 'en' | 'zh-TW'

export type Catalog = {
  meta: { title: string; description: string }
  switcher: { label: string; en: string; zh: string }
  title: {
    eyebrow: string
    h1: string
    lede: string
    start: string
    fine: string
    layers: [string, string, string, string]
    layerSubs: [string, string, string, string]
  }
  chrome: {
    levels: string
    keys: string
    back: string
    zoomIn: string
    next: string
    zoomOut: string
    finish: string
    whole: string
    learned: string
    step: string
  }
  hud: [string, string, string, string]
  tour: { l1: LevelTour; l2: LevelTour; l3: LevelTour; l4: LevelTour }
  prompts: PromptScript[]
  llm: {
    system: string
    user: string
    assistant: string
    stamped: string
    odds: string
    favorite: string
    tape: string
    chart: string
    plaque1: string
    plaque2: string
    onTape: string
    peek: string
    stamp: string
    rest: string
    reset: string
    prompt: string
    temperature: string
  }
  temp: { calm: string; cool: string; even: string; warm: string; wild: string }
  scenarios: AgentScenario[]
  agent: {
    loops: [string, string, string, string]
    roles: { system: string; user: string; assistant: string; tool: string }
    idle: string
    letter: string
    question: string
    skipped: string
    tray: string
    printer: string
    tube: string
    step: string
    play: string
    replay: string
    reset: string
    deskScreen: string
  }
  harness: HarnessCopy & {
    presets: [string, string, string, string]
    parts: Record<'rules' | 'skills' | 'memory' | 'tools' | 'approval' | 'budget' | 'context', { title: string; body: string }>
    request: string
    motto: string
    signRules: string
    signRulesOff: string
    skills: string
    signMemory: string
    signMemoryOff: string
    toolsOn: string
    toolsOff: string
    budget: string
    approval: string
    approvalOut: string
    stampOn: string
    stampOff: string
    trayOn: string
    trayOff: string
    toggles: [string, string, string, string, string]
    replay: string
  }
  factory: {
    text: FactoryText
    kinds: BatchKind[]
    shorts: [string, string, string, string, string, string, string]
    labels: [string, string, string, string, string, string, string]
    whoHuman: string
    whoAgent: string
    customers: string
    five: string
    blueprint: string
    seed: string
    switches: [string, string, string, string, string]
    toggles: [string, string, string, string, string]
    run: string
    again: string
    finish: string
    learn: string
    fresh: string
    shipped: string
    stopped: string
    escaped: string
    leak: string
    held: string
    lessons: string
    lineStopped: string
    batchDone: string
    onLine: string
    stations: string
    person: string
    stale: string
  }
  ending: {
    eyebrow: string
    h1: string
    lede: string
    nest: [string, string, string, string]
    layers: { title: string; body: string }[]
    again: string
    title: string
    fine: string
  }
  sr: { l1: string; l2: string; l3: string; l4: string }
  levelNames: [string, string, string, string]
}
