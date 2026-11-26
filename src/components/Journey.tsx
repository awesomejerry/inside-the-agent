import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent, type WheelEvent } from 'react'
import { createPortal } from 'react-dom'
import { LangToggle } from '../i18n/LangToggle.tsx'
import { useI18n } from '../i18n/context.tsx'
import { useReducedMotion } from '../hooks/useReducedMotion.ts'
import { FitStage } from './FitStage.tsx'
import { AgentDock, FactoryDock, HarnessDock, LlmDock } from '../world/docks.tsx'
import { LEVEL_CAMS, camStyle, type Cam } from '../world/layout.ts'
import { useAgent, useFactory, useHarness, useLlm } from '../world/useModels.ts'
import { World } from '../world/World.tsx'

function nearestLevel(zoom: number): number {
  let best = 1
  let bestDistance = Number.POSITIVE_INFINITY
  LEVEL_CAMS.forEach((cam, index) => {
    const distance = Math.abs(Math.log(cam.zoom) - Math.log(zoom))
    if (distance < bestDistance) {
      bestDistance = distance
      best = index + 1
    }
  })
  return best
}

function mix(from: Cam, to: Cam, t: number): Cam {
  const zoom = from.zoom * Math.pow(to.zoom / from.zoom, t)
  return {
    cx: from.cx + (to.cx - from.cx) * t,
    cy: from.cy + (to.cy - from.cy) * t,
    zoom,
  }
}

export function Journey({ onTitle, onEnding }: { onTitle: () => void; onEnding: () => void }) {
  const { m } = useI18n()
  const reduced = useReducedMotion()
  const llm = useLlm(m.prompts)
  const agent = useAgent(m.scenarios)
  const harness = useHarness(m.harness)
  const factory = useFactory(m.factory)
  const [level, setLevel] = useState(1)
  const [step, setStep] = useState(0)
  const [cam, setCam] = useState<Cam>(LEVEL_CAMS[0])
  const [dockEl, setDockEl] = useState<HTMLDivElement | null>(null)
  const [flying, setFlying] = useState(false)
  const camRef = useRef(cam)
  const levelRef = useRef(level)
  const flyRef = useRef(0)
  const snapRef = useRef(0)
  const pointers = useRef(new Map<number, { x: number; y: number }>())
  const pinch = useRef<{ dist: number; zoom: number } | null>(null)
  camRef.current = cam
  levelRef.current = level

  const tour = m.tour[(`l${level}` as 'l1' | 'l2' | 'l3' | 'l4')]
  const caption = tour.steps[step] ?? tour.steps[0]
  const last = step >= tour.steps.length - 1
  const loopName = ['', ...m.agent.loops]
  const agentLive = level === 2 && agent.current
  const factoryLive = level === 4 && factory.play && !factory.stale

  function flyTo(next: number, onDone?: () => void) {
    window.clearTimeout(snapRef.current)
    cancelAnimationFrame(flyRef.current)
    const from = camRef.current
    const to = LEVEL_CAMS[next - 1]
    if (reduced) {
      camRef.current = to
      setCam(to)
      onDone?.()
      return
    }
    setFlying(true)
    const started = performance.now()
    const duration = 1450
    const frame = (now: number) => {
      const t = Math.min(1, (now - started) / duration)
      const eased = t < 0.5 ? 4 * t * t * t : 1 - ((-2 * t + 2) ** 3) / 2
      const current = mix(from, to, eased)
      camRef.current = current
      setCam(current)
      if (t < 1) flyRef.current = requestAnimationFrame(frame)
      else {
        setFlying(false)
        onDone?.()
      }
    }
    flyRef.current = requestAnimationFrame(frame)
  }

  function arrive(next: number) {
    flyTo(next, () => {
      if (next !== levelRef.current) {
        setLevel(next)
        setStep(0)
      }
    })
  }

  function zoomOut() {
    if (flying) return
    if (level >= 4) onEnding()
    else arrive(level + 1)
  }

  function zoomIn() {
    if (flying || level <= 1) return
    arrive(level - 1)
  }

  function jump(next: number) {
    if (flying || next === level) return
    arrive(next)
  }

  function nudge(factor: number) {
    cancelAnimationFrame(flyRef.current)
    setFlying(false)
    const minZoom = LEVEL_CAMS[3].zoom
    const maxZoom = LEVEL_CAMS[0].zoom
    const current = camRef.current
    const zoom = Math.min(maxZoom, Math.max(minZoom, current.zoom * factor))
    const next = { ...current, zoom }
    camRef.current = next
    setCam(next)
    window.clearTimeout(snapRef.current)
    snapRef.current = window.setTimeout(() => arrive(nearestLevel(camRef.current.zoom)), 180)
  }

  function back() {
    if (flying) return
    if (step > 0) setStep(step - 1)
    else zoomIn()
  }

  function next() {
    if (flying) return
    if (!last) setStep(step + 1)
    else if (level < 4) zoomOut()
    else onEnding()
  }

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.repeat) return
      const target = event.target
      if (target instanceof HTMLElement) {
        const tag = target.tagName
        if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA') return
      }
      if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
        event.preventDefault()
        next()
      } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
        event.preventDefault()
        back()
      } else if (event.key === 'z' || event.key === 'Z' || event.key === '-' || event.key === '_') {
        event.preventDefault()
        zoomOut()
      } else if (event.key === '+' || event.key === '=' ) {
        event.preventDefault()
        zoomIn()
      } else if (event.key >= '1' && event.key <= '4') {
        jump(Number(event.key))
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  useEffect(() => () => {
    cancelAnimationFrame(flyRef.current)
    window.clearTimeout(snapRef.current)
  }, [])

  function onWheel(event: WheelEvent) {
    event.preventDefault()
    if (reduced) {
      if (event.deltaY > 0) zoomOut()
      else zoomIn()
      return
    }
    nudge(Math.exp(-event.deltaY * 0.0014))
  }

  function onPointerDown(event: ReactPointerEvent<HTMLDivElement>) {
    pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY })
    if (pointers.current.size === 2) {
      const [a, b] = [...pointers.current.values()]
      pinch.current = { dist: Math.hypot(a.x - b.x, a.y - b.y), zoom: camRef.current.zoom }
    }
  }

  function onPointerMove(event: ReactPointerEvent<HTMLDivElement>) {
    if (!pointers.current.has(event.pointerId)) return
    pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY })
    if (pointers.current.size === 2 && pinch.current) {
      const [a, b] = [...pointers.current.values()]
      const dist = Math.hypot(a.x - b.x, a.y - b.y)
      const factor = dist / Math.max(1, pinch.current.dist)
      const minZoom = LEVEL_CAMS[3].zoom
      const maxZoom = LEVEL_CAMS[0].zoom
      const zoom = Math.min(maxZoom, Math.max(minZoom, pinch.current.zoom * factor))
      const nextCam = { ...camRef.current, zoom }
      camRef.current = nextCam
      setCam(nextCam)
    }
  }

  function onPointerUp(event: ReactPointerEvent<HTMLDivElement>) {
    pointers.current.delete(event.pointerId)
    if (pointers.current.size < 2 && pinch.current) {
      pinch.current = null
      if (!reduced) arrive(nearestLevel(camRef.current.zoom))
    }
  }

  const nextLabel = !last ? m.chrome.next : level < 4 ? m.chrome.zoomOut : m.chrome.whole
  const spot = flying ? undefined : caption.spot

  const dock =
    level === 1 ? (
      <LlmDock model={llm} lit={spot === 'controls'} />
    ) : level === 2 ? (
      <AgentDock model={agent} />
    ) : level === 3 ? (
      <HarnessDock model={harness} lit={spot === 'controls'} />
    ) : (
      <FactoryDock model={factory} lit={spot === 'blueprint' || spot === 'controls'} />
    )

  return (
    <div className="journey" data-testid="screen-level" data-level={level}>
      <header className="topbar">
        <button type="button" className="text-btn" onClick={onTitle}>
          {m.meta.title}
        </button>
        <nav className="dots" aria-label={m.chrome.levels}>
          {[1, 2, 3, 4].map((number) => (
            <button
              key={number}
              type="button"
              className={number === level ? 'dot is-on' : 'dot'}
              aria-current={number === level ? 'step' : undefined}
              onClick={() => jump(number)}
            >
              {number} {m.levelNames[number - 1]}
            </button>
          ))}
        </nav>
        <LangToggle />
        <p className="keys">{m.chrome.keys}</p>
      </header>

      <div className="stage-wrap">
        <FitStage>
          <div
            className="gesture-layer"
            onWheel={onWheel}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={onPointerUp}
          >
            <World camStyle={camStyle(cam)} level={level} spot={spot} llm={llm} agent={agent} harness={harness} factory={factory} />
          </div>
        </FitStage>
      </div>

      <div className="dock-shell">
        <div className="dock-root" ref={setDockEl} />
      </div>
      {dockEl ? createPortal(dock, dockEl) : null}

      <div className="caption-wrap">
        <div className="caption">
          <div>
            <p className="caption-kicker">
              {factoryLive
                ? factory.finished
                  ? `${tour.kicker} · ${m.factory.batchDone} · ${factory.counts.clean} ${m.factory.shipped} · ${factory.counts.escaped} ${m.factory.escaped}`
                  : factory.frame?.event === 'stop'
                    ? `${tour.kicker} · ${m.factory.lineStopped} · ${factory.frame.ticketId}`
                    : `${tour.kicker} · ${m.factory.onLine} · ${factory.frame?.ticketId ?? ''} · ${factory.frame?.station ?? ''}`
                : agentLive
                  ? `${tour.kicker} · ${loopName[agent.current?.loop ?? 0] ?? tour.title} · ${m.chrome.step} ${agent.current?.loop ?? 1} / 4`
                  : `${tour.kicker} · ${tour.title} · ${m.chrome.step} ${step + 1} / ${tour.steps.length}`}
            </p>
            <p className="caption-text" data-testid="caption" aria-live="polite">
              {factoryLive && factory.frame && !factory.finished
                ? factory.frame.text
                : agentLive
                  ? agent.current?.caption
                  : caption.text}
            </p>
            {last && <p className="takeaway">{m.chrome.learned} {tour.takeaway}</p>}
          </div>
          <div className="caption-actions">
            <button type="button" className="wood-btn" onClick={back} disabled={flying || (step === 0 && level === 1)}>
              {step === 0 && level > 1 ? m.chrome.zoomIn : m.chrome.back}
            </button>
            <button type="button" className="wood-btn primary" data-testid="next" onClick={next} disabled={flying}>
              {nextLabel}
            </button>
            <button type="button" className="wood-btn" data-testid="zoom-out" onClick={zoomOut} disabled={flying}>
              {level < 4 ? m.chrome.zoomOut : m.chrome.finish}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
