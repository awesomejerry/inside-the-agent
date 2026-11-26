import { en } from './en.ts'
import { zhTW } from './zh-TW.ts'

function isStringMap(value: unknown): boolean {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false
  const entries = Object.values(value)
  return entries.length > 0 && entries.every((item) => typeof item === 'string' && item.trim() !== '')
}

function shape(value: unknown): unknown {
  if (isStringMap(value)) return 'string-map'
  if (Array.isArray(value)) return value.map(shape)
  if (value && typeof value === 'object') {
    const out: Record<string, unknown> = {}
    for (const key of Object.keys(value).sort()) out[key] = shape((value as Record<string, unknown>)[key])
    return out
  }
  if (typeof value === 'string' && value.trim() === '') return 'EMPTY'
  return typeof value
}

const left = JSON.stringify(shape(en))
const right = JSON.stringify(shape(zhTW))
if (left !== right) {
  const a = JSON.parse(left) as unknown
  const b = JSON.parse(right) as unknown
  const diffs: string[] = []
  function walk(x: unknown, y: unknown, path: string) {
    if (diffs.length > 12) return
    const xs = JSON.stringify(x)
    const ys = JSON.stringify(y)
    if (xs === ys) return
    if (Array.isArray(x) && Array.isArray(y)) {
      if (x.length !== y.length) diffs.push(`${path} length ${x.length} vs ${y.length}`)
      const n = Math.max(x.length, y.length)
      for (let i = 0; i < n; i += 1) walk(x[i], y[i], `${path}[${i}]`)
      return
    }
    if (x && y && typeof x === 'object' && typeof y === 'object' && !Array.isArray(x) && !Array.isArray(y)) {
      const keys = new Set([...Object.keys(x as object), ...Object.keys(y as object)])
      for (const key of keys) {
        walk((x as Record<string, unknown>)[key], (y as Record<string, unknown>)[key], path ? `${path}.${key}` : key)
      }
      return
    }
    diffs.push(`${path}: ${xs} vs ${ys}`)
  }
  walk(a, b, '')
  console.error(diffs.join('\n'))
  throw new Error('en and zh-TW catalogs do not match')
}

console.log('locale check ok')
