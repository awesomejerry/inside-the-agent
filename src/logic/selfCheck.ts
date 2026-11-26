import { messagesThrough } from './agent.ts'
import { learnFrom, OLD_LINE, makeBatch, storyboard, TICKETS, tally } from './factory.ts'
import { explainHarness, PRESETS } from './harness.ts'
import { favoritePath } from './llm.ts'
import { en } from '../i18n/en.ts'
import { adjustTemperature, joinTape, sampleToken } from './temperature.ts'
import { contains, viewRect } from '../world/layout.ts'

function assert(condition: unknown, message: string): asserts condition {
  if (!condition) throw new Error(message)
}

const japan = en.prompts[0]
const atOne = adjustTemperature(japan.nodes[japan.start].candidates, 1)
assert(Math.abs(atOne[0].p - 0.91) < 1e-9, 'temperature 1 keeps Tokyo at 91%')
const calm = adjustTemperature(japan.nodes[japan.start].candidates, 0.25)
const wild = adjustTemperature(japan.nodes[japan.start].candidates, 3)
assert(calm[0].p > 0.98, 'calm temperature almost always picks Tokyo')
assert(wild[0].p < calm[0].p - 0.2, 'wild temperature flattens Tokyo')
assert(Math.abs(wild.reduce((sum, candidate) => sum + candidate.p, 0) - 1) < 1e-9, 'probs sum to 1')

const draws = Array.from({ length: 40 }, () => sampleToken(calm, () => 0.5))
assert(draws.every((token) => token === 'Tokyo'), 'a fixed mid roll on a sharp distribution is Tokyo')
assert(joinTape('The capital is', ['Tokyo', '.']).includes('Tokyo.'), 'punctuation sticks to the word')
assert(
  joinTape(japan.prefix, favoritePath(japan)) === 'The capital is Tokyo. It is beautiful.',
  'favorite path is a real sentence',
)
const nest1 = viewRect(1)
const nest2 = viewRect(2)
const nest3 = viewRect(3)
const nest4 = viewRect(4)
assert(contains(nest4, nest3) && contains(nest3, nest2) && contains(nest2, nest1), 'rooms nest: jar inside desk inside office inside factory')
assert(nest1.w < nest2.w && nest2.w < nest3.w && nest3.w < nest4.w, 'each zoom-out shows a larger room')
const batchA = makeBatch(11, en.factory.kinds)
const batchB = makeBatch(11, en.factory.kinds)
const batchC = makeBatch(99, en.factory.kinds)
assert(JSON.stringify(batchA) === JSON.stringify(batchB), 'a seed rebuilds the same batch')
assert(JSON.stringify(batchA) !== JSON.stringify(batchC), 'a new seed changes the batch')
assert(batchA.length === 5, 'a batch has five tickets')
const defects = batchA.flatMap((ticket) => ticket.defects)
assert(defects.includes('no_tests') && defects.includes('vague_spec') && defects.includes('risky_plan') && defects.includes('sandbox_fail'), 'every batch can teach every check')
const generated = storyboard(batchA, OLD_LINE, en.factory.text)
assert(tally(generated.results).escaped > 0, 'the old line lets a generated batch leak')
assert(
  tally(storyboard(batchA, learnFrom(generated.results, OLD_LINE, en.factory.text.learn).next, en.factory.text).results).escaped === 0,
  'learn then rerun stops the same batch',
)

const weather = en.scenarios[0]
const seen = messagesThrough(weather, weather.beats.length - 1)
assert(seen.some((message) => message.toolCall?.includes('search_web')), 'weather run writes a tool call')
assert(seen.some((message) => message.role === 'tool'), 'tool result is a message')
assert(seen.at(-1)?.role === 'assistant' && seen.at(-1)?.text.includes('17'), 'final answer uses the tool result')
assert(!en.scenarios[2].hasTool, 'the desk-note request needs no tool')
assert(!en.scenarios[3].beats.some((beat) => beat.slip), 'booking does not invent a tool')

const cozy = explainHarness(PRESETS[0].state, en.harness)
assert(cozy.tone === 'blocked', 'cozy room cannot ship')
const forget = explainHarness(PRESETS[1].state, en.harness)
assert(forget.tone === 'held', 'forgetful tray is stopped by approval')
const risky = explainHarness(PRESETS[2].state, en.harness)
assert(risky.tone === 'shipped', 'no approval and an open tool ships')
const locked = explainHarness(PRESETS[3].state, en.harness)
assert(locked.tone === 'blocked', 'a locked tool blocks even a careless room')

const rulesOnly = explainHarness({
  strictRules: true,
  memory: false,
  approval: false,
  dangerUnlocked: true,
  context: 'tight',
}, en.harness)
assert(rulesOnly.tone === 'safe', 'a standing rule still on the tape makes the brain ask')

const first = storyboard(TICKETS, OLD_LINE, en.factory.text)
const firstTally = tally(first.results)
assert(firstTally.clean === 1, 'one clean ticket on the old line')
assert(firstTally.escaped === 2, 'missing tests and the sandbox bug escape the old line')
assert(firstTally.caught === 2, 'vague spec and risky plan stop at the plan gate')
assert(
  first.results.find((result) => result.id === 'T-16')?.station === 'plan',
  'vague spec caught at plan',
)
assert(
  first.results.find((result) => result.id === 'T-15')?.outcome === 'escaped',
  'export escapes without contracts or verify',
)

const learned = learnFrom(first.results, OLD_LINE, en.factory.text.learn)
assert(learned.next.specContract && learned.next.testContract && learned.next.verify, 'learn turns the missing checks on')
const second = storyboard(TICKETS, learned.next, en.factory.text)
const secondTally = tally(second.results)
assert(secondTally.escaped === 0, 'rerun lets nothing escape')
assert(second.results.find((result) => result.id === 'T-16')?.station === 'spec', 'vague spec now stops at spec')
assert(second.results.find((result) => result.id === 'T-18')?.station === 'verify', 'sandbox bug stops at verify')
assert(second.results.find((result) => result.id === 'T-15')?.station === 'build', 'missing tests stop at build')

const openLine = {
  specContract: false,
  testContract: false,
  verify: false,
  planGate: false,
  releaseGate: false,
}
const wideOpen = storyboard(TICKETS, openLine, en.factory.text)
assert(tally(wideOpen.results).escaped === 4, 'with every check off, four defects escape')
const repaired = learnFrom(wideOpen.results, openLine, en.factory.text.learn)
assert(tally(storyboard(TICKETS, repaired.next, en.factory.text).results).escaped === 0, 'learn repairs a fully open line')

console.log('self-check ok')
