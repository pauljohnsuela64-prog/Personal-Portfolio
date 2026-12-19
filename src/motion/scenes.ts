import { sectionNames } from '../content/navigation'

export const scenes = sectionNames.map(name => ({
  id: name.toLowerCase(),
  label: name,
}))

export function clamp(value: number, min = 0, max = 1) {
  return Math.max(min, Math.min(max, value))
}

export function smooth(t: number) {
  const x = clamp(t)
  return x * x * (3 - 2 * x)
}

export function locateScene(starts: number[], scroll: number, end: number, height = 0) {
  let index = 0
  while (index + 1 < starts.length && scroll >= starts[index + 1]) index++
  if (scroll > 0 && scroll >= end - 2) index = starts.length - 1
  const start = starts[index]
  const stop = starts[index + 1] ?? end
  const progress = stop <= start ? 1 : clamp((scroll - start) / (stop - start))
  // Keep the colour handoff within the visible approach on tall phone sections.
  const approach = height ? Math.min((stop - start) * .5, height * .55) : (stop - start) * .25
  return {
    active: scenes[index].id,
    next: (scenes[index + 1] ?? scenes[index]).id,
    progress,
    mix: approach > 0 ? clamp(1 - (stop - scroll) / approach) : 1,
    pageProgress: clamp(scroll / Math.max(1, end)),
  }
}

export type MotionFrame = ReturnType<typeof locateScene> & {
  width: number
  height: number
  dpr: number
  quality: number
  reducedMotion: boolean
  delta: number
  elapsed: number
  velocity: number
  pointer: { x: number; y: number }
}

export interface Renderer {
  render(frame: MotionFrame): void
  dispose(): void
}
