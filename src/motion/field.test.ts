import { expect, it } from 'vitest'
import { createField, environment, seedField, stride, trail } from './field'
import { locateScene } from './scenes'

const frame = {
  ...locateScene([0, 500], 0, 500), pointer: { x: 0, y: 0 }, width: 900, height: 600,
  dpr: 1, delta: .016, elapsed: 0, velocity: 0, quality: 1, reducedMotion: false,
}

it('preserves seeded layers across quality changes and reverse scroll', () => {
  expect(seedField(20)).toEqual(seedField(40).slice(0, 20))
  const field = createField()
  const count = field.update(frame)
  const before = field.data.slice()
  expect(field.update({ ...frame, quality: .5 })).toBeLessThan(count)
  field.update({ ...frame, pageProgress: .7, pointer: { x: 1, y: 1 } })
  expect(field.data[1]).not.toEqual(before[1])
  field.update(frame)
  expect(field.data.slice(0, count * stride)).toEqual(before.slice(0, count * stride))
})

it('stretches foreground particles with signed velocity and settles at rest', () => {
  expect(trail(1, 0)).toBe(0)
  expect(trail(1, -.5)).toBe(-trail(1, .5))
  expect(trail(.15, 1)).toBeLessThan(trail(1, 1) / 10)
})

it('joins scene colors continuously', () => {
  environment({ ...frame, mix: 1 }).forEach((channel, i) =>
    expect(channel).toBeCloseTo(environment({ ...frame, active: 'about' })[i]))
})
