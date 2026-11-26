import type { Candidate } from './temperature.ts'

export type TokenStep = {
  candidates: Candidate[]
}

export type PromptScript = {
  id: string
  label: string
  user: string
  /** Words already written on the assistant side before sampling starts. */
  prefix: string
  steps: TokenStep[]
  rareNote: string
}

export const SYSTEM_LINE = 'You are a helpful assistant.'

export const PROMPTS: PromptScript[] = [
  {
    id: 'japan',
    label: 'Capital of Japan',
    user: 'What is the capital of Japan?',
    prefix: 'The capital is',
    rareNote:
      'That was not the favorite. The jar does not check a map. If a word is on the list, it can be stamped.',
    steps: [
      {
        candidates: [
          { token: 'Tokyo', p: 0.91 },
          { token: 'Kyoto', p: 0.06 },
          { token: 'Osaka', p: 0.03 },
        ],
      },
      {
        candidates: [
          { token: '.', p: 0.84 },
          { token: '!', p: 0.11 },
          { token: ',', p: 0.05 },
        ],
      },
      {
        candidates: [
          { token: 'It', p: 0.62 },
          { token: 'The', p: 0.24 },
          { token: 'Japan', p: 0.14 },
        ],
      },
      {
        candidates: [
          { token: 'is', p: 0.72 },
          { token: 'has', p: 0.18 },
          { token: 'was', p: 0.1 },
        ],
      },
      {
        candidates: [
          { token: 'beautiful', p: 0.55 },
          { token: 'large', p: 0.28 },
          { token: 'ancient', p: 0.17 },
        ],
      },
      {
        candidates: [
          { token: '.', p: 0.9 },
          { token: '!', p: 0.07 },
          { token: '...', p: 0.03 },
        ],
      },
    ],
  },
  {
    id: 'color',
    label: 'A primary color',
    user: 'Name a primary color.',
    prefix: 'A primary color is',
    rareNote: 'Blue and yellow were always on the list. Temperature only changes how often they get picked.',
    steps: [
      {
        candidates: [
          { token: 'red', p: 0.46 },
          { token: 'blue', p: 0.33 },
          { token: 'yellow', p: 0.21 },
        ],
      },
      {
        candidates: [
          { token: '.', p: 0.8 },
          { token: '!', p: 0.14 },
          { token: ',', p: 0.06 },
        ],
      },
      {
        candidates: [
          { token: 'It', p: 0.58 },
          { token: 'Color', p: 0.24 },
          { token: 'That', p: 0.18 },
        ],
      },
      {
        candidates: [
          { token: 'is', p: 0.64 },
          { token: 'looks', p: 0.22 },
          { token: 'feels', p: 0.14 },
        ],
      },
      {
        candidates: [
          { token: 'pure', p: 0.48 },
          { token: 'warm', p: 0.32 },
          { token: 'loud', p: 0.2 },
        ],
      },
      {
        candidates: [
          { token: '.', p: 0.86 },
          { token: '!', p: 0.1 },
          { token: '...', p: 0.04 },
        ],
      },
    ],
  },
  {
    id: 'sum',
    label: 'Two plus two',
    user: 'What is 2 + 2?',
    prefix: '2 + 2 =',
    rareNote:
      '5 and 22 were on the list, so they can be stamped. A jar is not a calculator. The next room has one.',
    steps: [
      {
        candidates: [
          { token: '4', p: 0.93 },
          { token: '5', p: 0.05 },
          { token: '22', p: 0.02 },
        ],
      },
      {
        candidates: [
          { token: '.', p: 0.88 },
          { token: '!', p: 0.08 },
          { token: ',', p: 0.04 },
        ],
      },
    ],
  },
  {
    id: 'hello',
    label: 'Say hello',
    user: 'Say hello in one word.',
    prefix: '',
    rareNote: 'Hi and Hey are less common here, not forbidden. Sampling is a roll, not a lookup.',
    steps: [
      {
        candidates: [
          { token: 'Hello', p: 0.74 },
          { token: 'Hi', p: 0.18 },
          { token: 'Hey', p: 0.08 },
        ],
      },
      {
        candidates: [
          { token: '!', p: 0.7 },
          { token: '.', p: 0.22 },
          { token: ',', p: 0.08 },
        ],
      },
    ],
  },
]

export function favoriteToken(candidates: Candidate[]): string {
  return candidates.reduce((best, candidate) => (candidate.p > best.p ? candidate : best)).token
}
