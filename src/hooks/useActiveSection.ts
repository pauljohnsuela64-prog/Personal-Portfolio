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
    root.toggleAttribute('data-motion-off', disabled)
    const stop = startMotion(host.current, disabled, setActiveId)
    return () => {
      stop()
      root.removeAttribute('data-motion-off')
    }
  }, [disabled])

  function toggleMotion() {
    setPaused(!paused)
    try { localStorage.setItem('cosmos.motion', paused ? 'on' : 'off') }
    catch { /* The current session still honors the control. */ }
  }

  return { activeId, host, disabled, reduced, toggleMotion }
}
