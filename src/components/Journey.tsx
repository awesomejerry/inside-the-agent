import { useEffect, useState } from 'react'
import type { AnimationEvent } from 'react'
import { TOUR } from '../content/tour.ts'
import { Level1 } from '../levels/Level1.tsx'
import { Level2 } from '../levels/Level2.tsx'
import { Level3 } from '../levels/Level3.tsx'
import { Level4 } from '../levels/Level4.tsx'
import { NEST_ORIGIN } from '../stage.ts'
import { FitStage } from './FitStage.tsx'

type Motion = 'pull' | 'push' | null

function SceneAt({
  level,
  spot,
  dockEl,
}: {
  level: number
  spot?: string
  dockEl: HTMLElement | null
}) {
  if (level === 1) return <Level1 spot={spot} dockEl={dockEl} />
  if (level === 2) return <Level2 spot={spot} dockEl={dockEl} />
  if (level === 3) return <Level3 spot={spot} dockEl={dockEl} />
  return <Level4 spot={spot} dockEl={dockEl} />
}

export function Journey({ onTitle, onEnding }: { onTitle: () => void; onEnding: () => void }) {
  const [level, setLevel] = useState(1)
  const [step, setStep] = useState(0)
  const [motion, setMotion] = useState<Motion>(null)
  const [overlay, setOverlay] = useState<number | null>(null)
  const [dockEl, setDockEl] = useState<HTMLDivElement | null>(null)

  const tour = TOUR[level]
  const caption = tour.steps[step] ?? tour.steps[0]
  const last = step >= tour.steps.length - 1

  function finishMotion(event: AnimationEvent<HTMLDivElement>) {
    if (event.target !== event.currentTarget) return
    if (event.animationName !== 'camera-pull' && event.animationName !== 'camera-push') return
    setMotion(null)
    setOverlay(null)
  }

  function zoomOut() {
    if (motion) return
    if (level >= 4) {
      onEnding()
      return
    }
    setOverlay(level)
    setMotion('pull')
    setLevel(level + 1)
    setStep(0)
  }

  function zoomIn() {
    if (motion || level <= 1) return
    setOverlay(level)
    setMotion('push')
    setLevel(level - 1)
    setStep(0)
  }

  function jump(next: number) {
    if (motion || next === level) return
    setOverlay(null)
    setMotion(null)
    setLevel(next)
    setStep(0)
  }

  function back() {
    if (motion) return
    if (step > 0) setStep(step - 1)
    else zoomIn()
  }

  function next() {
    if (motion) return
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
      } else if (event.key === 'z' || event.key === 'Z') {
        event.preventDefault()
        zoomOut()
      } else if (event.key >= '1' && event.key <= '4') {
        jump(Number(event.key))
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  const nextLabel = !last ? 'Next' : level < 4 ? 'Zoom out' : 'The whole picture'
  const zoomLabel = level < 4 ? 'Zoom out' : 'Finish'
  const origin =
    motion === 'push' && overlay != null ? NEST_ORIGIN[overlay] : NEST_ORIGIN[level]

  return (
    <div className="journey" data-testid="screen-level" data-level={level}>
      <header className="topbar">
        <button type="button" className="text-btn" onClick={onTitle}>
          Inside the Agent
        </button>
        <nav className="dots" aria-label="Levels">
          {[1, 2, 3, 4].map((number) => (
            <button
              key={number}
              type="button"
              className={number === level ? 'dot is-on' : 'dot'}
              aria-current={number === level ? 'step' : undefined}
              onClick={() => jump(number)}
            >
              {number} {TOUR[number].title}
            </button>
          ))}
        </nav>
        <p className="keys">Arrows step · Z zooms out · 1–4 jump</p>
      </header>

      <div className="stage-wrap">
        <FitStage>
          <div className={`stage-stack${motion ? ' is-moving' : ''}`}>
            <div
              className={`layer main${motion === 'pull' ? ' pull' : ''}`}
              style={motion === 'pull' ? { transformOrigin: origin } : undefined}
              onAnimationEnd={motion === 'pull' ? finishMotion : undefined}
            >
              <SceneAt level={level} spot={motion ? undefined : caption.spot} dockEl={dockEl} />
            </div>
            {overlay != null && (
              <div
                className={`layer top ${motion === 'push' ? 'push-in' : 'fade-away'}`}
                style={motion === 'push' ? { transformOrigin: origin } : undefined}
                onAnimationEnd={motion === 'push' ? finishMotion : undefined}
              >
                <SceneAt level={overlay} dockEl={null} />
              </div>
            )}
          </div>
        </FitStage>
      </div>

      <div className="dock-shell">
        <div className="dock-root" ref={setDockEl} />
      </div>

      <div className="caption-wrap">
        <div className="caption">
          <div>
            <p className="caption-kicker">
              {tour.kicker} · {tour.title}
              <span>
                {' '}
                · step {step + 1} of {tour.steps.length}
              </span>
            </p>
            <p className="caption-text" data-testid="caption" aria-live="polite">
              {caption.text}
            </p>
          </div>
          <div className="caption-actions">
            <button type="button" className="wood-btn" onClick={back} disabled={motion !== null || (step === 0 && level === 1)}>
              {step === 0 && level > 1 ? 'Zoom in' : 'Back'}
            </button>
            <button type="button" className="wood-btn primary" data-testid="next" onClick={next} disabled={motion !== null}>
              {nextLabel}
            </button>
            <button type="button" className="wood-btn" data-testid="zoom-out" onClick={zoomOut} disabled={motion !== null}>
              {zoomLabel}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
