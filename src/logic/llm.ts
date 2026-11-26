import type { Candidate } from './temperature.ts'
import { favoriteToken } from './temperature.ts'

export type WordNode = {
  candidates: Candidate[]
  /** One next node for every token, or a map when the next row depends on the word. */
  go?: string | Record<string, string>
}

export type PromptScript = {
  id: string
  label: string
  user: string
  prefix: string
  rareNote: string
  start: string
  glue: 'space' | 'tight'
  nodes: Record<string, WordNode>
}

export const SYSTEM_LINE = 'You are a helpful assistant.'

function node(candidates: Candidate[], go?: string | Record<string, string>): WordNode {
  return { candidates, go }
}

export const PROMPTS: PromptScript[] = [
  {
    id: 'japan',
    label: 'Capital of Japan',
    user: 'What is the capital of Japan?',
    prefix: 'The capital is',
    rareNote: 'That word was on the list, so it can be stamped. The jar does not check a map.',
    glue: 'space',
    start: 'city',
    nodes: {
      city: node(
        [
          { token: 'Tokyo', p: 0.91 },
          { token: 'Kyoto', p: 0.06 },
          { token: 'Osaka', p: 0.03 },
        ],
        'punct',
      ),
      punct: node(
        [
          { token: '.', p: 0.84 },
          { token: '!', p: 0.11 },
          { token: ',', p: 0.05 },
        ],
        { '.': 'follow', '!': 'follow', ',': 'where' },
      ),
      follow: node(
        [
          { token: 'It', p: 0.72 },
          { token: 'This', p: 0.18 },
          { token: 'That', p: 0.1 },
        ],
        'verb',
      ),
      verb: node(
        [
          { token: 'is', p: 0.78 },
          { token: 'sits', p: 0.14 },
          { token: 'lies', p: 0.08 },
        ],
        'adj',
      ),
      adj: node(
        [
          { token: 'beautiful', p: 0.52 },
          { token: 'large', p: 0.28 },
          { token: 'old', p: 0.2 },
        ],
        'end',
      ),
      where: node(
        [
          { token: 'in', p: 0.86 },
          { token: 'on', p: 0.14 },
        ],
        'place',
      ),
      place: node(
        [
          { token: 'Honshu', p: 0.74 },
          { token: 'Japan', p: 0.26 },
        ],
        'end',
      ),
      end: node(
        [
          { token: '.', p: 0.9 },
          { token: '!', p: 0.1 },
        ],
      ),
    },
  },
  {
    id: 'color',
    label: 'A primary color',
    user: 'Name a primary color.',
    prefix: 'A primary color is',
    rareNote: 'Blue and yellow were always on the list. Temperature only changes how often they win.',
    glue: 'space',
    start: 'color',
    nodes: {
      color: node(
        [
          { token: 'red', p: 0.46 },
          { token: 'blue', p: 0.33 },
          { token: 'yellow', p: 0.21 },
        ],
        'punct',
      ),
      punct: node(
        [
          { token: '.', p: 0.8 },
          { token: '!', p: 0.14 },
          { token: ',', p: 0.06 },
        ],
        { '.': 'follow', '!': 'follow', ',': 'follow' },
      ),
      follow: node(
        [
          { token: 'It', p: 0.64 },
          { token: 'Color', p: 0.22 },
          { token: 'Paint', p: 0.14 },
        ],
        'verb',
      ),
      verb: node(
        [
          { token: 'is', p: 0.7 },
          { token: 'looks', p: 0.2 },
          { token: 'feels', p: 0.1 },
        ],
        'adj',
      ),
      adj: node(
        [
          { token: 'pure', p: 0.5 },
          { token: 'warm', p: 0.32 },
          { token: 'bold', p: 0.18 },
        ],
        'end',
      ),
      end: node([
        { token: '.', p: 0.88 },
        { token: '!', p: 0.12 },
      ]),
    },
  },
  {
    id: 'sum',
    label: 'Two plus two',
    user: 'What is 2 + 2?',
    prefix: '2 + 2 =',
    rareNote: '5 and 22 are on the list, so a hot jar can stamp them. A jar is not a calculator.',
    glue: 'space',
    start: 'num',
    nodes: {
      num: node(
        [
          { token: '4', p: 0.93 },
          { token: '5', p: 0.05 },
          { token: '22', p: 0.02 },
        ],
        'end',
      ),
      end: node([
        { token: '.', p: 0.88 },
        { token: '!', p: 0.08 },
        { token: ',', p: 0.04 },
      ]),
    },
  },
  {
    id: 'hello',
    label: 'Say hello',
    user: 'Say hello in one word.',
    prefix: '',
    rareNote: 'Hi and Hey are less common here, not forbidden. Sampling is a roll on a fixed list.',
    glue: 'space',
    start: 'hi',
    nodes: {
      hi: node(
        [
          { token: 'Hello', p: 0.74 },
          { token: 'Hi', p: 0.18 },
          { token: 'Hey', p: 0.08 },
        ],
        'end',
      ),
      end: node([
        { token: '!', p: 0.7 },
        { token: '.', p: 0.22 },
        { token: ',', p: 0.08 },
      ]),
    },
  },
]

export function nextNodeId(node: WordNode, token: string): string | null {
  if (!node.go) return null
  if (typeof node.go === 'string') return node.go
  return node.go[token] ?? null
}

/** Walk the favorite at every row. This is the sentence temperature 0 would write. */
export function favoritePath(prompt: PromptScript): string[] {
  const tokens: string[] = []
  let id: string | null = prompt.start
  const guard = new Set<string>()
  while (id && !guard.has(id)) {
    guard.add(id)
    const row = prompt.nodes[id]
    const best = favoriteToken(row.candidates)
    tokens.push(best)
    id = nextNodeId(row, best)
  }
  return tokens
}
