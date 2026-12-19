import { clamp, type MotionFrame } from './scenes'

// The same prefix survives quality changes and graphics context loss.
export function seedField(count: number, seed = 0xc05a05) {
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
  return Array.from({ length: count }, (_, i) => {
    const dust = i % 6 === 0
    const x = random()
    const y = dust
      ? .73 - .46 * x + .09 * Math.sin(x * 9) + (random() + random() - 1) * .27
      : random()
    const depth = dust ? .42 : [.15, .34, .15, .65, 1][i % 6 - 1]
    return { x, y, depth, dust, phase: random() * 6.28, light: random() ** 3 }
  })
}

const tones: Record<string, number[]> = {
  home: [.65, .68, 1], about: [.55, .4, 1], skills: [.32, .76, 1],
  projects: [.72, .55, 1], experience: [1, .59, .39], contact: [.52, .69, 1],
}

export function environment({ active, next, mix }: MotionFrame) {
  const t = mix * mix * (3 - 2 * mix)
  return tones[active].map((a, i) => a + (tones[next][i] - a) * t)
}

export function trail(depth: number, velocity: number) {
  return depth ** 3 * velocity * 24
}

function wrap(position: number) {
  return position - Math.floor(position)
}

// Packed CSS coordinates, diameter, signed trail, opacity, dust flag.
export const stride = 6
export function createField() {
  const particles = seedField(1500)
  const data = new Float32Array(particles.length * stride)
  function countFor({ width, height, quality }: MotionFrame) {
    return Math.min(particles.length, Math.round((280 + width * height / 1150) * quality))
  }
  function update(frame: MotionFrame) {
    const { width, height, pointer, pageProgress, velocity, elapsed } = frame
    const count = countFor(frame)
    const span = Math.min(width, height)
    const offsetX = pointer.x * 22
    const offsetY = pointer.y * 16 - pageProgress * span * .88
    const dustTime = elapsed * .09
    const starTime = elapsed * .42
    for (let i = 0; i < count; i++) {
      const { x, y, depth, phase, light, dust } = particles[i]
      const index = i * stride
      const wave = Math.sin(phase + (dust ? dustTime : starTime))
      const dx = (offsetX + wave * (dust ? 18 : 4)) * depth
      const dy = offsetY * depth
      const px = dust ? x * width + dx : wrap(x + dx / width) * width
      data[index] = px
      data[index + 1] = dust ? y * height + dy + wave * 9 : wrap(y + dy / height) * height
      data[index + 2] = dust ? span * (.14 + .24 * light) : 1.4 + depth + light * 3.8
      data[index + 3] = dust ? 0 : trail(depth, velocity)
      const mask = .36 + .64 * clamp(px / width * 2 - .48)
      data[index + 4] = mask * (dust ? .025 : (.25 + .75 * light) * (.9 + .1 * wave))
      data[index + 5] = Number(dust)
    }
    return count
  }
  return { data, countFor, update }
}
