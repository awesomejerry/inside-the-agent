import type { CSSProperties } from 'react'
import { ROOM, buildSlot, deskSlot, headSlot } from './layout.ts'
import { DeskRoom, FactoryRoom, JarRoom, OfficeRoom } from './rooms.tsx'
import { useI18n } from '../i18n/context.tsx'
import type { AgentModel, FactoryModel, HarnessModel, LlmModel } from './useModels.ts'

export function World({
  camStyle,
  level,
  spot,
  llm,
  agent,
  harness,
  factory,
}: {
  camStyle: CSSProperties
  level: number
  spot?: string
  llm: LlmModel
  agent: AgentModel
  harness: HarnessModel
  factory: FactoryModel
}) {
  const { m } = useI18n()
  const headZoom = headSlot.w / ROOM.w
  const deskZoom = deskSlot.w / ROOM.w
  const buildZoom = buildSlot.w / ROOM.w
  return (
    <div className="stage-board" data-level={level}>
      <p className="sr-only" role="status">
        {level === 1 ? m.sr.l1 : level === 2 ? m.sr.l2 : level === 3 ? `${m.sr.l3} ${m.harness.parts[harness.focus as keyof typeof m.harness.parts]?.body ?? ''}` : m.sr.l4}
      </p>
      <div className="hud-title" aria-hidden="true">
        {m.hud[level - 1]}
      </div>
      <div className={`camera ${level === 4 ? '' : ''}`} style={camStyle}>
        <div className="room l4" data-testid="level-4">
          <FactoryRoom model={factory} spot={level === 4 ? spot : undefined} />
          <div className="nest" style={slotStyle(buildSlot)} data-testid="level-3">
            <div className="zoom-room" style={zoomStyle(buildZoom)}>
              <OfficeRoom model={harness} spot={level === 3 ? spot : undefined} />
              <div className="nest desk-nest" style={slotStyle(deskSlot)} data-testid="level-2">
                <div className="zoom-room" style={zoomStyle(deskZoom)}>
                  <DeskRoom model={agent} spot={level === 2 ? spot : undefined} />
                  <div className="nest head-nest" style={slotStyle(headSlot)} data-testid="level-1">
                    <div className="zoom-room" style={zoomStyle(headZoom)}>
                      <JarRoom model={llm} spot={level === 1 ? spot : undefined} />
                    </div>
                  </div>
                  <div className="glass-rim" style={slotStyle(headSlot)} aria-hidden="true" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function slotStyle(slot: { x: number; y: number; w: number; h: number }): CSSProperties {
  return { left: slot.x, top: slot.y, width: slot.w, height: slot.h }
}

function zoomStyle(zoom: number): CSSProperties {
  return {
    width: ROOM.w,
    height: ROOM.h,
    transform: `scale(${zoom})`,
    transformOrigin: 'top left',
  }
}
