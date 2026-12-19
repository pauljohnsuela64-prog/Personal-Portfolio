import { createClosingMotion } from './closing'
import { createAtlasMotion } from './atlas'
import { clamp, locateScene, scenes, type Renderer } from './scenes'
import { createRenderer } from './renderer'

// The browser shares the driver across contexts for the lifetime of the document.
let driverReady = false

export function startMotion(host: HTMLElement, reduced: boolean, onScene: (id: string) => void) {
  const atlas = createAtlasMotion()
  const closing = createClosingMotion()
  const sections = scenes.map(scene => document.getElementById(scene.id))
  const skillsIndex = scenes.findIndex(scene => scene.id === 'skills')
  const projectIndex = scenes.findIndex(scene => scene.id === 'projects')
  const stage = document.querySelector<HTMLElement>('#project-results')
  const header = document.querySelector('header')
  const heading = document.getElementById('home-heading')
  const surname = heading?.querySelector('em')
  const events = new AbortController()
  const signal = events.signal
  let stageTransform = ''
  let frame = 0
  let previous = 0
  let drawn = 0
  let elapsed = 0
  let lastScroll = window.scrollY
  let velocity = 0
  let active = ''
  let destination = ''
  let keyboardArrival = false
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
  let startup: Worker | undefined
  function releaseStartup() {
    startup?.terminate()
    startup = undefined
  }
  function ready() {
    if (signal.aborted) return
    driverReady = true
    releaseStartup()
    schedule()
  }
  let yieldToControls = false

  function measure() {
    const padding = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0
    const offset = Math.max((header?.getBoundingClientRect().height ?? 88) + 24, padding) + 2
    end = Math.max(0, document.documentElement.scrollHeight - innerHeight)
    starts = sections.map((section, index) => {
      if (!section || !index) return 0
      const top = section.getBoundingClientRect().top + scrollY - offset
      return index === sections.length - 1 && end > 0 ? Math.min(top, end) : top
    })
    atlas.measure(scrollY)
    closing.measure(scrollY)
    dirty = false
  }

  function update(now: number) {
    frame = 0
    const needsLayout = dirty
    if (needsLayout) measure()
    const gap = previous ? now - previous : 0
    const delta = Math.min(gap || 16, 50) / 1000
    previous = now
    elapsed += delta
    // Snapshot viewport geometry before any DOM writes in this frame.
    const scroll = scrollY
    const width = innerWidth
    const height = innerHeight
    const scene = locateScene(starts, scroll, end, height)
    const changed = scene.active !== active
    if (scene.active === destination) destination = ''
    if (changed) {
      active = scene.active
      if (!destination) onScene(active)
      host.dataset.scene = active
    }
    if (reduced) return
    // Give interactive controls the next paint before submitting more full-screen GPU work.
    if (yieldToControls) {
      yieldToControls = false
      schedule()
      return
    }
    // Let the identity and controls paint before allocating a graphics context.
    if (firstPaint) {
      firstPaint = false
      if (!driverReady && typeof OffscreenCanvas !== 'undefined' && typeof Worker !== 'undefined' &&
          typeof WebGL2RenderingContext !== 'undefined') {
        try {
          startup = new Worker(new URL('./prepare.worker.ts', import.meta.url), { type: 'module' })
          startup.onmessage = startup.onerror = ready
        } catch { /* The main renderer also handles browsers without workers. */ }
      }
      previous = 0
      schedule()
      return
    }
    if (!startup) renderer ??= createRenderer(host, schedule)

    // During the mobile crossfade, intermittent late frames also signal pressure.
    const phone = width <= 700
    const crossing = phone && (scene.active === 'home' || scene.active === 'about' || scene.active === 'skills')
    slow = gap > 25 ? slow + 1 : crossing ? Math.max(0, slow - .25) : 0
    fast = gap > 0 && gap < 19 ? fast + 1 : 0
    if (slow >= (crossing ? 4 : 8) || fast >= 120) {
      quality = clamp(quality + (fast >= 120 ? .1 : -.2), .5, width < 700 ? .8 : 1)
      slow = fast = 0
    }
    const ease = 1 - Math.exp(-delta * 8)
    pointer.x += (target.x - pointer.x) * ease
    pointer.y += (target.y - pointer.y) * ease
    const travel = (scroll - lastScroll) / (height * Math.max(delta, .016))
    // Reverse trails with the gesture, without carrying momentum the wrong way.
    if (travel * velocity < 0) velocity = 0
    velocity += (clamp(travel, -1, 1) - velocity) * ease
    lastScroll = scroll
    const moving = Math.abs(velocity) + Math.abs(target.x - pointer.x) + Math.abs(target.y - pointer.y) > .002
    if (host.dataset.renderer === 'static') return
    schedule()
    // Keep input and scene tracking at display cadence. Avoid queuing full-screen
    // passes faster than 60 Hz on phones or 90 Hz elsewhere.
    const idle = scene.active === 'about' ? 32 : 50
    const atlasVisible = scene.active === 'skills' || (scene.active === 'about' && starts[skillsIndex] - scroll < height)
    const cadence = phone ? (quality <= .6 ? 20 : 16) : 11
    const interval = moving ? cadence : scene.active === 'home' ? 20 : idle
    if (drawn && now - drawn < interval && !needsLayout && !changed) return
    if (heading && surname && scene.active === 'home') {
      const p = scene.progress
      const pose = `translateY(${-p * 12}px) scale(${1 - p * .08})`
      const offset = `translateX(${p * 36 + pointer.x * 4}px)`
      if (heading.style.transform !== pose) heading.style.transform = pose
      if (surname.style.transform !== offset) surname.style.transform = offset
    }
    if (atlasVisible) {
      const formation = 1 - (starts[skillsIndex] - scroll) / height
      atlas.draw(formation, elapsed, pointer.x, pointer.y, quality, scroll, height, width <= 700)
    }
    if (stage && (scene.active === 'projects' || scene.active === 'skills')) {
      const entry = clamp((starts[projectIndex] - scroll) / height)
      const drift = width > 700 && quality >= .6 ? pointer.x * 6 : 0
      // Release the full slide layer once a phone finishes the transition.
      const transform = width <= 700 && entry === 0
        ? ''
        : `translate3d(${drift.toFixed(1)}px,${(entry * entry * Math.min(64, height * .07)).toFixed(1)}px,0)`
      if (transform !== stageTransform) {
        stage.style.transform = transform
        stageTransform = transform
      }
    }
    if (scene.active === 'projects' || scene.active === 'experience' || scene.active === 'contact') {
      closing.draw(scroll, height, quality)
    }
    drawn = now
    renderer?.render({
      ...scene, width, height, dpr: devicePixelRatio,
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
  // A busy frame can delay scroll events mid-flight. Keep the requested link
  // selected until its scene arrives or the user takes over scrolling.
  function resumeTracking() {
    if (!destination) return
    destination = ''
    if (active) onScene(active)
  }

  document.addEventListener('click', event => {
    if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
    const link = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>('a[href^="#"]') : null
    if (!link || link.target || link.hasAttribute('download')) return
    const id = link.hash.slice(1)
    if (!scenes.some(scene => scene.id === id)) return
    keyboardArrival = event.detail === 0
    destination = id
    onScene(id)
    schedule()
  }, { signal })

  // Focusing a sticky link can start a scroll that finishes short of the
  // subsequent keyboard fragment navigation. Resume once, only while owned.
  document.addEventListener('scrollend', () => {
    if (!destination || !keyboardArrival || location.hash !== '#' + destination) return
    const targetSection = document.getElementById(destination)
    if (!targetSection || document.activeElement !== targetSection) return
    keyboardArrival = false
    if (dirty) measure()
    if (locateScene(starts, scrollY, end, innerHeight).active !== destination) {
      targetSection.scrollIntoView({ block: 'start' })
    }
  }, { signal })
  window.addEventListener('wheel', resumeTracking, { passive: true, signal })
  window.addEventListener('touchmove', resumeTracking, { passive: true, signal })
  window.addEventListener('pointerdown', event => {
    if (event.clientX >= document.documentElement.clientWidth || event.button === 1) resumeTracking()
  }, { passive: true, signal })
  window.addEventListener('keydown', event => {
    if (['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' '].includes(event.key)) resumeTracking()
  }, { signal })
  window.addEventListener('scroll', () => {
    if (scrollY === lastScroll || !observer) dirty = true
    schedule()
  }, { passive: true, signal })
  window.addEventListener('resize', refresh, { signal })
  window.addEventListener('hashchange', () => {
    // Back/Forward can supersede a click without wheel, touch or key input.
    if (destination && location.hash !== '#' + destination) resumeTracking()
    refresh()
  }, { signal })
  window.addEventListener('pageshow', refresh, { signal })
  if (!reduced) {
    const prioritizeControls = () => { yieldToControls = true }
    for (const controls of [header, document.querySelector('.sky'), sections[projectIndex]]) {
      controls?.addEventListener('pointerdown', prioritizeControls, { passive: true, signal })
      controls?.addEventListener('click', prioritizeControls, { signal })
    }
    window.addEventListener('pointermove', event => {
      if (event.pointerType === 'touch') return
      target.x = clamp(event.clientX / innerWidth * 2 - 1, -1, 1)
      target.y = clamp(event.clientY / innerHeight * 2 - 1, -1, 1)
      schedule()
    }, { passive: true, signal })
    window.addEventListener('blur', resetPointer, { signal })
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
    heading?.style.removeProperty('transform')
    surname?.style.removeProperty('transform')
    events.abort()
    releaseStartup()
    observer?.disconnect()
    cancelAnimationFrame(frame)
    stage?.style.removeProperty('transform')
    closing.reset()
    atlas.reset()
    renderer?.dispose()
    delete host.dataset.scene
  }
}
