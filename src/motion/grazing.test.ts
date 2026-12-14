import { expect, it } from 'vitest'
import study from '../../docs/cosmos/phase-01/grazing/angles.js?raw'
import shader from './grazing.glsl?raw'

it('ships the approved fragment with the portrait-free Grazing angle', () => {
  const approved = study.split('`')[1].replace('${inclined}', 'false')
  expect(shader.replaceAll('\r', '')).toBe(approved.replaceAll('\r', ''))
})
