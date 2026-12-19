import { useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react'
import { startMotion } from '../motion/controller'

const preference = '(prefers-reduced-motion: reduce)'

function subscribeToMotion(change: () => void) {
  const query = window.matchMedia(preference)
  query.addEventListener('change', change)
  return () => query.removeEventListener('change', change)
}

function readPaused() {
  if (typeof window === 'undefined') return false
  try { return window.localStorage.getItem('cosmos.motion') === 'off' }
  catch { return false }
}

export function useActiveSection() {
  const host = useRef<HTMLDivElement>(null)
  const [activeId, setActiveId] = useState('home')
  // The build and the first hydration render agree on a motion-free page.
  const reduced = useSyncExternalStore(subscribeToMotion, () => window.matchMedia(preference).matches, () => true)
  const [paused, setPaused] = useState(readPaused)
  const disabled = reduced || paused

  useLayoutEffect(() => {
    if (!host.current) return
    const root = document.documentElement
    // Hydration starts with a reduced-motion snapshot. Keep the actual layout
    // stable until React subscribes, including on a restored deep link.
    const off = paused || window.matchMedia(preference).matches
    // Avoid measuring and starting a controller for the temporary server
    // snapshot. React immediately subscribes to the browser preference.
    if (off !== disabled) return
    const hero = scrollY > 0 ? document.getElementById('home') : null
    const bottom = hero?.getBoundingClientRect().bottom
    root.toggleAttribute('data-motion-off', off)
    root.toggleAttribute('data-motion-on', !off)
    if (hero && bottom !== undefined) {
      const shift = hero.getBoundingClientRect().bottom - bottom
      if (shift) window.scrollBy({ top: shift, behavior: 'instant' })
    }
    return startMotion(host.current, disabled, setActiveId)
  }, [disabled, paused])

  useLayoutEffect(() => () => {
    document.documentElement.removeAttribute('data-motion-off')
    document.documentElement.removeAttribute('data-motion-on')
  }, [])

  function toggleMotion() {
    setPaused(!paused)
    try { localStorage.setItem('cosmos.motion', paused ? 'on' : 'off') }
    catch { /* The current session still honors the control. */ }
  }

  return { activeId, host, disabled, reduced, toggleMotion }
}
