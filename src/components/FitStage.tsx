import { useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { STAGE_H, STAGE_W } from '../stage.ts'

export function FitStage({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  const [scale, setScale] = useState(1)

  useLayoutEffect(() => {
    const element = ref.current
    if (!element) return
    const update = () => {
      const rect = element.getBoundingClientRect()
      const next = Math.min(rect.width / STAGE_W, rect.height / STAGE_H)
      setScale(Number.isFinite(next) && next > 0 ? next : 1)
    }
    update()
    const observer = new ResizeObserver(update)
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  return (
    <div className="fit-stage" ref={ref}>
      <div className="fit-sizer" style={{ width: STAGE_W * scale, height: STAGE_H * scale }}>
        <div
          className="fit-inner"
          style={{ width: STAGE_W, height: STAGE_H, transform: `scale(${scale})` }}
        >
          {children}
        </div>
      </div>
    </div>
  )
}
