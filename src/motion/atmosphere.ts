import { clamp, type MotionFrame } from './scenes'

function smooth(t: number) {
  const x = clamp(t)
  return x * x * (3 - 2 * x)
}

// Keep the approved exit curve. The two full-screen passes never overlap.
export function atmosphere({ active, width, progress }: Pick<MotionFrame, 'active' | 'width' | 'progress'>) {
  if (active === 'home') {
    const phone = width <= 700
    return {
      horizon: 1 - smooth(phone ? (progress - .5) / .17 : (progress - .58) / .32),
      nebula: smooth(phone ? (progress - .7) / .3 : (progress - .91) / .09),
    }
  }
  return { horizon: 0, nebula: active === 'about' ? 1 - smooth((progress - .25) / .75) : 0 }
}

export function drawGas(ctx: CanvasRenderingContext2D, frame: MotionFrame) {
  const { nebula } = atmosphere(frame)
  if (!nebula) return
  const { width, height, elapsed, pointer, progress, active } = frame
  const phone = width <= 700
  const travel = active === 'about' ? progress : progress - 1
  ctx.save()
  ctx.translate(width * .73 + pointer.x * 10, height * ((phone ? .39 : .36) - travel * .22) + pointer.y * 8)
  ctx.rotate(-.49)
  ctx.scale(Math.min(width * .7, height * .52), height * (phone ? .145 : .23))
  ctx.globalCompositeOperation = 'lighter'
  for (let i = 0; i < 44; i++) {
    const u = i / 43
    const x = u * 2 - 1
    const y = .23 * Math.sin(i * 2.4 + elapsed * .16) + .2 * Math.sin(x * 6)
    const r = .17 + .4 * (Math.cos(i * 4.1) * .5 + .5)
    const gas = ctx.createRadialGradient(x, y, 0, x, y, r)
    gas.addColorStop(0, i % 8 === 0 ? '#ffc79a' : i % 3 ? '#814afa' : '#338aff')
    gas.addColorStop(1, 'transparent')
    ctx.globalAlpha = nebula * (.08 + .18 * (1 - x * x))
    ctx.fillStyle = gas
    ctx.fillRect(x - r, y - r, 2 * r, 2 * r)
  }
  ctx.restore()
}
