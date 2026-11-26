export type Candidate = {
  token: string
  p: number
}

/**
 * Temperature on a distribution we already have as probabilities.
 * Dividing logits by T is the same as raising each probability to 1/T
 * and normalizing. T = 1 leaves the scripted odds alone. Lower T
 * sharpens the favorite. Higher T lets long shots through.
 */
export function adjustTemperature(candidates: Candidate[], temperature: number): Candidate[] {
  const t = Math.min(3, Math.max(0.25, temperature))
  const weights = candidates.map((candidate) => Math.pow(Math.max(candidate.p, 1e-12), 1 / t))
  const sum = weights.reduce((total, weight) => total + weight, 0)
  return candidates.map((candidate, index) => ({
    token: candidate.token,
    p: weights[index] / sum,
  }))
}

export function favoriteToken(candidates: Candidate[]): string {
  return candidates.reduce((best, candidate) => (candidate.p > best.p ? candidate : best)).token
}

export function sampleToken(candidates: Candidate[], rand: () => number = Math.random): string {
  let cursor = rand()
  for (const candidate of candidates) {
    cursor -= candidate.p
    if (cursor <= 0) return candidate.token
  }
  return candidates[candidates.length - 1]?.token ?? ''
}

export function temperatureWord(temperature: number): string {
  if (temperature < 0.5) return 'calm'
  if (temperature < 0.85) return 'cool'
  if (temperature < 1.15) return 'even'
  if (temperature < 1.8) return 'warm'
  return 'wild'
}

export function formatPct(probability: number): string {
  const percent = probability * 100
  if (percent > 0 && percent < 0.5) return '<1%'
  return `${Math.round(percent)}%`
}

/** Glue stamped tokens onto the assistant prefix. Punctuation stays tight. */
export function joinTape(prefix: string, tokens: string[], glue: 'space' | 'tight' = 'space'): string {
  let text = prefix
  for (const token of tokens) {
    const punctuation = /^[.,!?…。！，、]/.test(token)
    if (!text) text = token
    else if (punctuation || glue === 'tight') text += token
    else text += ` ${token}`
  }
  return text
}
