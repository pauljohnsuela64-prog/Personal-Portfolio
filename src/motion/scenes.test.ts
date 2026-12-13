import { expect, it } from 'vitest'
import { locateScene } from './scenes'

const starts = [0, 400, 900, 1500, 3000, 3800]

it('maps unequal sections and reverse jumps to normalized scene progress', () => {
  expect(locateScene(starts, 1200, 4000)).toMatchObject({
    active: 'skills', next: 'projects', progress: .5, mix: 0, pageProgress: .3,
  })
  expect(locateScene(starts, 350, 4000)).toMatchObject({ active: 'home', mix: .5 })
  expect(locateScene(starts, 400, 4000)).toMatchObject({ active: 'about', progress: 0 })
})

it('clamps overscroll and handles the last anchor at the bottom', () => {
  expect(locateScene(starts, -100, 3800).progress).toBe(0)
  expect(locateScene(starts, 3900, 3800)).toMatchObject({
    active: 'contact', next: 'contact', progress: 1, pageProgress: 1,
  })
})
