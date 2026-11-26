type Tint = 'gold' | 'lilac'

const BRAIN: Record<Tint, { fill: string; shade: string; fold: string }> = {
  gold: { fill: '#f6c43e', shade: '#e39a22', fold: '#c47d16' },
  lilac: { fill: '#f0c4ef', shade: '#d592d4', fold: '#b86cb8' },
}

export function GlassBrain({ tint = 'gold' }: { tint?: Tint }) {
  const color = BRAIN[tint]
  return (
    <g>
      <g className="twinkles" fill="#fff8d0">
        <polygon points="18,46 22,54 30,56 22,59 18,68 14,59 6,56 14,54" />
        <polygon points="176,28 179,34 186,36 179,38 176,45 173,38 166,36 173,34" />
        <polygon points="168,78 170,83 176,84 170,86 168,92 166,86 160,84 166,83" />
      </g>
      <rect x="36" y="22" width="128" height="16" rx="5" fill="#d9d0c2" stroke="#6d6458" strokeWidth="3" />
      <rect x="28" y="34" width="144" height="18" rx="5" fill="#f4ecdf" stroke="#6d6458" strokeWidth="3" />
      <rect x="40" y="48" width="120" height="132" rx="22" fill="rgba(214, 238, 242, 0.42)" stroke="#f7fdff" strokeWidth="5" />
      <rect x="48" y="58" width="16" height="104" rx="8" fill="rgba(255,255,255,0.45)" />
      <ellipse cx="100" cy="112" rx="46" ry="40" fill={color.fill} />
      <ellipse cx="100" cy="124" rx="34" ry="26" fill={color.shade} opacity="0.85" />
      <path d="M62 104 C78 84 92 120 110 96 C122 78 136 108 146 92" stroke={color.fold} strokeWidth="4" fill="none" strokeLinecap="round" />
      <path d="M68 132 C88 146 112 122 140 140" stroke={color.fold} strokeWidth="4" fill="none" strokeLinecap="round" />
      <ellipse className="blink-eye" cx="84" cy="112" rx="5" ry="6.5" fill="#3a2a1a" />
      <ellipse className="blink-eye" cx="116" cy="112" rx="5" ry="6.5" fill="#3a2a1a" />
      <circle cx="86" cy="110" r="1.6" fill="#fff" />
      <circle cx="118" cy="110" r="1.6" fill="#fff" />
      <path d="M88 128 Q100 140 112 128" stroke="#3a2a1a" strokeWidth="3" fill="none" strokeLinecap="round" />
      <ellipse cx="72" cy="124" rx="7" ry="3.5" fill="#f3a0b0" opacity="0.85" />
      <ellipse cx="128" cy="124" rx="7" ry="3.5" fill="#f3a0b0" opacity="0.85" />
    </g>
  )
}

export function Pedestal() {
  return (
    <g>
      <path d="M46 176 C28 168 18 150 30 132" stroke="#3f7a3a" strokeWidth="4" fill="none" />
      <circle cx="28" cy="128" r="8" fill="#7fbf58" />
      <circle cx="40" cy="146" r="6" fill="#5f9a40" />
      <path d="M154 178 C176 166 186 148 170 130" stroke="#3f7a3a" strokeWidth="4" fill="none" />
      <circle cx="172" cy="126" r="8" fill="#7fbf58" />
      <ellipse cx="100" cy="214" rx="78" ry="14" fill="#5c3a22" />
      <rect x="30" y="186" width="140" height="28" rx="4" fill="#8d5a32" />
      <rect x="38" y="176" width="124" height="16" rx="3" fill="#c48a4e" />
      <rect x="46" y="194" width="108" height="6" fill="#6e4428" opacity="0.35" />
    </g>
  )
}

export function Jar({ tint = 'gold', className }: { tint?: Tint; className?: string }) {
  return (
    <svg viewBox="0 0 200 230" className={className} aria-hidden="true">
      <GlassBrain tint={tint} />
      <Pedestal />
    </svg>
  )
}

export function Robot({ tint = 'lilac' }: { tint?: Tint }) {
  return (
    <svg viewBox="0 0 240 300" aria-hidden="true">
      <ellipse cx="120" cy="286" rx="70" ry="10" fill="rgba(40,24,12,0.25)" />
      <g transform="translate(28,0) scale(0.92)">
        <GlassBrain tint={tint} />
      </g>
      <rect x="92" y="168" width="56" height="16" rx="4" fill="#8b969c" stroke="#4d585e" strokeWidth="3" />
      <rect x="58" y="182" width="124" height="92" rx="16" fill="#d5dde2" stroke="#5c6a72" strokeWidth="4" />
      <rect x="70" y="194" width="100" height="58" rx="8" fill="#c5ced4" />
      <rect x="92" y="204" width="56" height="40" rx="6" fill="#24342c" />
      <path
        d="M120 234 C120 234 104 222 104 212 C104 205 109 201 115 201 C118 201 120 204 120 207 C120 204 122 201 125 201 C131 201 136 205 136 212 C136 222 120 234 120 234Z"
        fill="#7ddea0"
      />
      <rect x="18" y="196" width="42" height="16" rx="8" fill="#c5ced4" stroke="#5c6a72" strokeWidth="3" />
      <rect x="180" y="196" width="42" height="16" rx="8" fill="#c5ced4" stroke="#5c6a72" strokeWidth="3" />
      <rect x="8" y="190" width="18" height="22" rx="4" fill="#e7d3a4" stroke="#5c6a72" strokeWidth="3" />
      <rect x="74" y="268" width="28" height="14" rx="3" fill="#8b969c" />
      <rect x="138" y="268" width="28" height="14" rx="3" fill="#8b969c" />
    </svg>
  )
}

type WorkerProps = {
  shirt: string
  hair?: string
  hat?: 'cap' | 'beret' | 'none'
  glasses?: boolean
  hold?: 'book' | 'stamp' | 'papers' | 'none'
  facing?: 'front' | 'back'
}

export function Worker({
  shirt,
  hair = '#6b3e26',
  hat = 'none',
  glasses = false,
  hold = 'none',
  facing = 'front',
}: WorkerProps) {
  const skin = '#f3c7a2'
  return (
    <svg viewBox="0 0 90 120" aria-hidden="true">
      <ellipse cx="45" cy="114" rx="26" ry="5" fill="rgba(40,24,12,0.2)" />
      <rect x="30" y="78" width="12" height="28" rx="2" fill="#3e4654" />
      <rect x="48" y="78" width="12" height="28" rx="2" fill="#3e4654" />
      <rect x="26" y="102" width="18" height="7" rx="2" fill="#2a2118" />
      <rect x="46" y="102" width="18" height="7" rx="2" fill="#2a2118" />
      <rect x="24" y="50" width="42" height="34" rx="8" fill={shirt} stroke="#3a2a1a" strokeWidth="2" />
      {facing === 'front' ? (
        <>
          <circle cx="45" cy="34" r="16" fill={skin} />
          <path d="M30 34 Q32 16 45 16 Q58 16 60 34 Q52 22 45 22 Q38 22 30 34" fill={hair} />
          <circle cx="39" cy="34" r="2" fill="#2a2118" />
          <circle cx="51" cy="34" r="2" fill="#2a2118" />
          <path d="M40 42 Q45 47 50 42" stroke="#2a2118" strokeWidth="1.6" fill="none" />
          {glasses && (
            <g fill="none" stroke="#2a2118" strokeWidth="1.6">
              <circle cx="39" cy="34" r="5" />
              <circle cx="51" cy="34" r="5" />
              <path d="M44 34 H46" />
            </g>
          )}
          {hat === 'cap' && <path d="M28 24 H62 L58 16 H34 Z" fill="#6b442c" stroke="#3a2a1a" strokeWidth="2" />}
          {hat === 'beret' && <ellipse cx="48" cy="18" rx="16" ry="8" fill="#8d4a3a" />}
        </>
      ) : (
        <>
          <circle cx="45" cy="32" r="16" fill={hair} />
          <rect x="32" y="40" width="26" height="10" fill={skin} />
        </>
      )}
      <rect x="12" y="56" width="14" height="8" rx="3" fill={skin} />
      <rect x="64" y="56" width="14" height="8" rx="3" fill={skin} />
      {hold === 'book' && <rect x="60" y="48" width="16" height="20" rx="2" fill="#4d6d9a" stroke="#2a2118" strokeWidth="2" />}
      {hold === 'stamp' && (
        <g>
          <rect x="66" y="40" width="12" height="16" rx="2" fill="#b9483c" />
          <rect x="64" y="54" width="16" height="6" fill="#6b3e26" />
        </g>
      )}
      {hold === 'papers' && (
        <g>
          <rect x="62" y="46" width="18" height="22" fill="#fff6df" stroke="#3a2a1a" strokeWidth="2" />
          <rect x="66" y="40" width="16" height="20" fill="#f3e6c4" stroke="#3a2a1a" strokeWidth="2" />
        </g>
      )}
    </svg>
  )
}

export function Engineer() {
  return <Worker shirt="#6ea356" hair="#5a341c" hat="none" facing="back" />
}

export function Plant({ pot = '#c46a4a' }: { pot?: string }) {
  return (
    <svg viewBox="0 0 70 90" aria-hidden="true">
      <rect x="22" y="58" width="26" height="24" rx="3" fill={pot} stroke="#3a2a1a" strokeWidth="2" />
      <rect x="18" y="54" width="34" height="8" rx="2" fill="#e7d3a4" stroke="#3a2a1a" strokeWidth="2" />
      <path d="M35 58 C35 40 18 36 20 22" stroke="#3f7a3a" strokeWidth="3" fill="none" />
      <ellipse cx="18" cy="20" rx="12" ry="7" fill="#7fbf58" transform="rotate(-30 18 20)" />
      <ellipse cx="40" cy="28" rx="14" ry="8" fill="#5f9a40" transform="rotate(20 40 28)" />
      <ellipse cx="48" cy="16" rx="10" ry="6" fill="#8fd06a" transform="rotate(-10 48 16)" />
      <circle cx="52" cy="12" r="4" fill="#f2a0b8" />
    </svg>
  )
}

export function Flower({ color = '#f2a0b8' }: { color?: string }) {
  return (
    <svg viewBox="0 0 36 36" aria-hidden="true">
      <circle cx="10" cy="14" r="6" fill={color} />
      <circle cx="22" cy="10" r="6" fill={color} />
      <circle cx="26" cy="22" r="6" fill={color} />
      <circle cx="14" cy="24" r="6" fill={color} />
      <circle cx="18" cy="17" r="5" fill="#f6d56a" />
    </svg>
  )
}

export function Garland() {
  return (
    <svg className="garland" viewBox="0 0 1120 86" aria-hidden="true">
      <path d="M40 50 C 80 20 120 70 160 36" stroke="#3f7a3a" strokeWidth="5" fill="none" />
      <path d="M960 36 C 1000 70 1040 20 1080 50" stroke="#3f7a3a" strokeWidth="5" fill="none" />
      <g transform="translate(18,8) scale(1.3)">
        <Flower />
      </g>
      <g transform="translate(1060,8) scale(1.3)">
        <Flower color="#f0b45a" />
      </g>
      <g transform="translate(70,28) scale(0.8)">
        <Flower color="#f7c1d0" />
      </g>
      <g transform="translate(1008,28) scale(0.8)">
        <Flower color="#f7c1d0" />
      </g>
    </svg>
  )
}

export function Bookshelf() {
  const spines = ['#c45a4a', '#3d6b8a', '#d7a441', '#6ea356', '#8d4a6a', '#d07a3a', '#4d6a4a', '#b9483c']
  return (
    <div className="bookshelf" aria-hidden="true">
      <div className="shelf-row">
        {spines.slice(0, 5).map((color, index) => (
          <span key={color} className="spine" style={{ background: color, height: 46 + (index % 3) * 8 }} />
        ))}
      </div>
      <div className="shelf-board" />
      <div className="shelf-row">
        {spines.slice(3).map((color, index) => (
          <span key={color} className="spine" style={{ background: color, height: 40 + (index % 2) * 10 }} />
        ))}
      </div>
      <div className="shelf-board" />
    </div>
  )
}

export function Pegboard({ unlocked }: { unlocked: boolean }) {
  const tools = [
    { name: 'search', locked: false },
    { name: 'calc', locked: false },
    { name: 'edit', locked: false },
    { name: 'deploy', locked: !unlocked },
  ]
  return (
    <div className="pegboard" aria-hidden="true">
      {tools.map((tool) => (
        <div key={tool.name} className={`peg-tool${tool.locked ? ' is-locked' : ''}`}>
          <span className="peg-icon">{tool.name === 'deploy' ? '!' : '•'}</span>
          {tool.locked && <span className="padlock">lock</span>}
        </div>
      ))}
    </div>
  )
}

export function Gauge({ level }: { level: number }) {
  const angle = -70 + level * 140
  return (
    <svg viewBox="0 0 100 78" aria-hidden="true">
      <path d="M10 62 A 40 40 0 0 1 90 62" fill="none" stroke="#e7d3a4" strokeWidth="10" strokeLinecap="round" />
      <path d="M14 60 A 36 36 0 0 1 48 24" fill="none" stroke="#6ea356" strokeWidth="8" strokeLinecap="round" />
      <path d="M52 22 A 36 36 0 0 1 78 40" fill="none" stroke="#e2b33a" strokeWidth="8" />
      <path d="M80 44 A 36 36 0 0 1 88 60" fill="none" stroke="#c45a4a" strokeWidth="8" strokeLinecap="round" />
      <line
        x1="50"
        y1="62"
        x2="50"
        y2="30"
        stroke="#3a2a1a"
        strokeWidth="3"
        strokeLinecap="round"
        transform={`rotate(${angle} 50 62)`}
      />
      <circle cx="50" cy="62" r="5" fill="#3a2a1a" />
    </svg>
  )
}

export function Pie({
  parts,
}: {
  parts: { token: string; p: number; color: string }[]
}) {
  const radius = 68
  const slices = parts
    .reduce<Array<{ token: string; p: number; color: string; start: number; sweep: number }>>(
      (list, part) => {
        const start = list.length === 0 ? -Math.PI / 2 : list[list.length - 1].start + list[list.length - 1].sweep
        const sweep = Math.max(part.p, 0.0001) * Math.PI * 2
        list.push({ ...part, start, sweep })
        return list
      },
      [],
    )
    .map((part) => {
    const start = part.start
    const sweep = part.sweep
    const large = sweep > Math.PI ? 1 : 0
    const x1 = Math.cos(start) * radius
    const y1 = Math.sin(start) * radius
    const x2 = Math.cos(start + sweep) * radius
    const y2 = Math.sin(start + sweep) * radius
    const mid = start + sweep / 2
    return {
      ...part,
      d: `M 0 0 L ${x1.toFixed(2)} ${y1.toFixed(2)} A ${radius} ${radius} 0 ${large} 1 ${x2.toFixed(2)} ${y2.toFixed(2)} Z`,
      lx: Math.cos(mid) * radius * 0.62,
      ly: Math.sin(mid) * radius * 0.62,
    }
  })
  return (
    <svg viewBox="-96 -96 192 192" className="pie" aria-hidden="true">
      <circle r="68" fill="#fff6df" />
      {slices.map((slice) => (
        <path key={slice.token} d={slice.d} fill={slice.color} />
      ))}
      <circle r="68" fill="none" stroke="#3a2a1a" strokeWidth="4" />
      <circle r="8" fill="#fff6df" stroke="#3a2a1a" strokeWidth="3" />
    </svg>
  )
}

export function MiniOffice() {
  return (
    <svg viewBox="0 0 120 78" aria-hidden="true" className="mini-office">
      <rect x="2" y="2" width="116" height="74" rx="4" fill="#c4a574" stroke="#5c3a22" strokeWidth="3" />
      <rect x="8" y="8" width="104" height="46" fill="#d7c4a4" />
      <rect x="8" y="54" width="104" height="16" fill="#a56b3c" />
      <rect x="14" y="14" width="22" height="16" fill="#fff6df" stroke="#5c3a22" strokeWidth="1.5" />
      <g transform="translate(38,10) scale(0.28)">
        <GlassBrain tint="lilac" />
      </g>
      <rect x="78" y="36" width="26" height="14" fill="#8d5a32" />
      <rect x="16" y="40" width="18" height="12" fill="#8aa0b4" />
    </svg>
  )
}
