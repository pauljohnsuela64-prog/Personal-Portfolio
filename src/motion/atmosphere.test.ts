import { expect, it } from 'vitest'
import { atmosphere } from './atmosphere'

it('crosses a dark gap with mutually exclusive shaders in either direction', () => {
  for (const width of [390, 1440]) {
    const at = (progress: number) => atmosphere({ active: 'home', width, progress })
    const gap = width === 390 ? .7 : .91
    expect(at(0)).toEqual({ horizon: 1, nebula: 0 })
    expect(at(gap)).toEqual({ horizon: 0, nebula: 0 })
    expect(at((gap + 1) / 2).nebula).toBeGreaterThan(0)
    expect(at(1)).toEqual(atmosphere({ active: 'about', width, progress: 0 }))
    expect(at(1).nebula).toBe(1)
    for (let i = 100; i >= 0; i--) {
      const { horizon, nebula } = at(i / 100)
      expect(horizon * nebula).toBe(0)
    }
    expect(atmosphere({ active: 'about', width, progress: 1 }).nebula).toBe(0)
    expect(atmosphere({ active: 'skills', width, progress: 0 }).nebula).toBe(0)
  }
})
