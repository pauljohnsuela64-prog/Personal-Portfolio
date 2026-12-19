import { smooth } from './scenes'
import { seedField } from './field'

// A small, deterministic night-side texture. Draw once near the horizon.
// The CSS atmosphere and planet remain intact without a canvas context.
function paintSurface(canvas: HTMLCanvasElement, quality: number) {
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  canvas.width = Math.round(1800 * quality)
  canvas.height = 190
  for (const point of seedField(Math.round(4200 * quality), 861)) {
    const x = point.x * canvas.width
    const band = Math.sin(point.x * 75 + point.y * 9) + Math.sin(point.x * 210 - point.y * 24)
    if (band < .2) continue
    const y = (point.y ** 2 * .78 + Math.abs(.5 - point.x) ** 2 * 3.2) * canvas.height
    ctx.globalAlpha = (.12 + point.light * .82) * (1 - point.y * .55)
    ctx.fillStyle = point.depth > .4 ? '#ffd68b' : '#b99cba'
    ctx.fillRect(x, y, 1 + point.light * 3, 1)
  }
}

export function createClosingMotion() {
  const milestones = Array.from(document.querySelectorAll<HTMLElement>('[data-milestone]'),
    node => ({ node, top: 0, value: '' }))
  const sunrise = document.querySelector<HTMLElement>('.sunrise')
  const disc = sunrise?.querySelector<HTMLElement>('.solar-disc')
  const halo = sunrise?.querySelector<HTMLElement>('.solar-halo')
  const surface = sunrise?.querySelector('canvas')
  let horizonTop = 0
  let lastRise = ''
  let painted = false

  return {
    measure(scroll: number) {
      for (const item of milestones) {
        item.top = item.node.getBoundingClientRect().top + scroll
      }
      if (sunrise) horizonTop = sunrise.getBoundingClientRect().top + scroll
    },
    draw(scroll: number, height: number, quality: number) {
      const bottom = scroll + height
      for (const item of milestones) {
        const p = smooth((bottom - item.top) / Math.min(270, height * .36))
        const value = p.toFixed(3)
        if (value === item.value) continue
        item.value = value
        item.node.style.setProperty('--lit', value)
      }
      if (!disc || !halo) return
      if (!painted && surface && bottom > horizonTop - 180) {
        painted = true
        paintSurface(surface, quality)
      }
      const rise = smooth((bottom - horizonTop) / Math.min(320, height * .36))
      const value = rise.toFixed(3)
      if (value === lastRise) return
      lastRise = value
      disc.style.transform = `translateY(${(1 - rise) ** 2 * 100}%)`
      halo.style.opacity = String(.35 + .65 * rise)
    },
    reset() {
      for (const item of milestones) item.node.style.removeProperty('--lit')
      disc?.style.removeProperty('transform')
      halo?.style.removeProperty('opacity')
    },
  }
}
