import { clamp, locateScene, scenes, type Renderer } from './scenes'
import { createRenderer } from './renderer'

export function startMotion(host: HTMLElement, reduced: boolean, onScene: (id: string) => void) {
  const sections = scenes.map(scene => document.getElementById(scene.id))
  const header = document.querySelector('header')
  const events = new AbortController()
  const signal = events.signal
  let frame = 0
  let previous = 0
  let drawn = 0
  let elapsed = 0
  let lastScroll = window.scrollY
  let velocity = 0
  let active = ''
  let quality = window.innerWidth < 700 ? .8 : 1
  let slow = 0
  let fast = 0
  let starts: number[] = []
  let end = 0
  let dirty = true
  const pointer = { x: 0, y: 0 }
  const target = { x: 0, y: 0 }

  function schedule() {
    if (!frame && !document.hidden) frame = requestAnimationFrame(update)
  }
  let renderer: Renderer | undefined
  let firstPaint = true

  function measure() {
    const padding = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0
    const offset = Math.max((header?.getBoundingClientRect().height ?? 88) + 24, padding) + 2
    end = Math.max(0, document.documentElement.scrollHeight - innerHeight)
    starts = sections.map((section, index) => {
      if (!section || !index) return 0
      const top = section.getBoundingClientRect().top + scrollY - offset
      return index === sections.length - 1 && end > 0 ? Math.min(top, end) : top
    })
    dirty = false
  }

  function update(now: number) {
    frame = 0
    if (dirty) measure()
    const gap = previous ? now - previous : 0
    const delta = Math.min(gap || 16, 50) / 1000
    previous = now
    elapsed += delta
    const scene = locateScene(starts, scrollY, end)
    if (scene.active !== active) {
      active = scene.active
      onScene(active)
      host.dataset.scene = active
    }
    if (reduced) return
    // Let the identity and controls paint before allocating a graphics context.
    if (firstPaint) {
      firstPaint = false
      previous = 0
      schedule()
      return
    }
    renderer ??= createRenderer(host, schedule)

    // Count sustained pressure only while frames are consecutive.
    slow = gap > 25 ? slow + 1 : 0
    fast = gap > 0 && gap < 19 ? fast + 1 : 0
    if (slow >= 8 || fast >= 120) {
      quality = clamp(quality + (slow ? -.2 : .1), .5, innerWidth < 700 ? .8 : 1)
      slow = fast = 0
    }
    const ease = 1 - Math.exp(-delta * 10)
    pointer.x += (target.x - pointer.x) * ease
    pointer.y += (target.y - pointer.y) * ease
    const travel = (scrollY - lastScroll) / (innerHeight * Math.max(delta, .016))
    velocity += (clamp(travel, -1, 1) - velocity) * ease
    lastScroll = scrollY
    const moving = Math.abs(velocity) + Math.abs(target.x - pointer.x) + Math.abs(target.y - pointer.y) > .002
    if (host.dataset.renderer === 'static') return
    schedule()
    // Subtle idle drift needs fewer draws than direct manipulation.
    if (!moving && now - drawn < 50 && drawn) return
    drawn = now
    renderer.render({
      ...scene, width: innerWidth, height: innerHeight, dpr: devicePixelRatio,
      delta, elapsed, velocity, pointer, quality, reducedMotion: reduced,
    })
  }

  function refresh() {
    dirty = true
    schedule()
  }
  function resetPointer() {
    target.x = target.y = 0
    schedule()
  }
  window.addEventListener('scroll', () => {
    if (scrollY === lastScroll || !observer) dirty = true
    schedule()
  }, { passive: true, signal })
  window.addEventListener('resize', refresh, { signal })
  window.addEventListener('hashchange', refresh, { signal })
  window.addEventListener('pageshow', refresh, { signal })
  if (!reduced) {
    window.addEventListener('pointermove', event => {
      target.x = clamp(event.clientX / innerWidth * 2 - 1, -1, 1)
      target.y = clamp(event.clientY / innerHeight * 2 - 1, -1, 1)
      schedule()
    }, { passive: true, signal })
    document.addEventListener('pointerleave', resetPointer, { signal })
    window.addEventListener('pointercancel', resetPointer, { signal })
    window.addEventListener('pointerup', event => {
      if (event.pointerType === 'touch') resetPointer()
    }, { signal })
  }
  document.addEventListener('visibilitychange', () => {
    cancelAnimationFrame(frame)
    frame = previous = drawn = velocity = 0
    lastScroll = scrollY
    refresh()
  }, { signal })
  const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(refresh)
  for (const node of [...sections, header]) if (node) observer?.observe(node)
  refresh()
  return () => {
    events.abort()
    observer?.disconnect()
    cancelAnimationFrame(frame)
    renderer?.dispose()
    delete host.dataset.scene
  }
}
