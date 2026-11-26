import { STAGE_H, STAGE_W } from '../stage.ts'

export type Rect = { x: number; y: number; w: number; h: number }
export type Cam = { cx: number; cy: number; zoom: number }
export type LevelId = 1 | 2 | 3 | 4

/** Each room is designed at the stage size, then nested with a uniform scale. */
export const ROOM = { w: STAGE_W, h: STAGE_H }

/**
 * Slots are where the inner room sits in the outer room's own coordinates.
 * Heights are width-scale times ROOM.h so every nested room keeps 1120×640
 * and the camera never letterboxes.
 */
export const headSlot = { x: 400, y: 96, w: 320, h: (320 / ROOM.w) * ROOM.h }
export const deskSlot = { x: 300, y: 78, w: 520, h: (520 / ROOM.w) * ROOM.h }
export const buildSlot = { x: 378, y: 132, w: 196, h: (196 / ROOM.w) * ROOM.h }

const scaleHead = headSlot.w / ROOM.w
const scaleDesk = deskSlot.w / ROOM.w
const scaleBuild = buildSlot.w / ROOM.w

/** Rectangle of a room in factory (level 4) coordinates. */
export function viewRect(level: LevelId): Rect {
  if (level === 4) return { x: 0, y: 0, w: ROOM.w, h: ROOM.h }
  if (level === 3) {
    return { x: buildSlot.x, y: buildSlot.y, w: ROOM.w * scaleBuild, h: ROOM.h * scaleBuild }
  }
  if (level === 2) {
    return {
      x: buildSlot.x + deskSlot.x * scaleBuild,
      y: buildSlot.y + deskSlot.y * scaleBuild,
      w: ROOM.w * scaleBuild * scaleDesk,
      h: ROOM.h * scaleBuild * scaleDesk,
    }
  }
  return {
    x: buildSlot.x + deskSlot.x * scaleBuild + headSlot.x * scaleBuild * scaleDesk,
    y: buildSlot.y + deskSlot.y * scaleBuild + headSlot.y * scaleBuild * scaleDesk,
    w: ROOM.w * scaleBuild * scaleDesk * scaleHead,
    h: ROOM.h * scaleBuild * scaleDesk * scaleHead,
  }
}

export function contains(outer: Rect, inner: Rect): boolean {
  const eps = 0.6
  return (
    inner.x >= outer.x - eps &&
    inner.y >= outer.y - eps &&
    inner.x + inner.w <= outer.x + outer.w + eps &&
    inner.y + inner.h <= outer.y + outer.h + eps
  )
}

export function camForRect(rect: Rect): Cam {
  // A hair tighter than the slot so the next room cannot peek past the frame.
  const zoom = Math.min(STAGE_W / rect.w, STAGE_H / rect.h) * 1.012
  return {
    cx: rect.x + rect.w / 2,
    cy: rect.y + rect.h / 2,
    zoom,
  }
}

export function camStyle(cam: Cam): { transform: string } {
  const tx = STAGE_W / 2 - cam.cx * cam.zoom
  const ty = STAGE_H / 2 - cam.cy * cam.zoom
  return { transform: `translate(${tx}px, ${ty}px) scale(${cam.zoom})` }
}

export const LEVEL_CAMS: Cam[] = [1, 2, 3, 4].map((level) => camForRect(viewRect(level as LevelId)))
