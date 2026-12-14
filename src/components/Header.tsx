import { useCallback, useEffect, useRef } from 'react'
import { Button } from './Button'
import { Container } from './Container'
import { sectionNames } from '../content/navigation'
import { useActiveSection } from '../hooks/useActiveSection'

export function Header() {
  const menu = useRef<HTMLElement>(null)
  const header = useRef<HTMLElement>(null)
  const toggle = useRef<HTMLButtonElement>(null)
  const { activeId, host, disabled, reduced, toggleMotion } = useActiveSection()

  // This disclosure owns its DOM state. Leave both link trees untouched on tap.
  function isOpen() {
    return toggle.current?.getAttribute('aria-expanded') === 'true'
  }

  const setOpen = useCallback((open: boolean) => {
    if (!menu.current || !toggle.current || isOpen() === open) return
    menu.current.toggleAttribute('inert', !open)
    menu.current.setAttribute('aria-hidden', String(!open))
    toggle.current.setAttribute('aria-expanded', String(open))
  }, [])

  useEffect(() => {
    const desktop = window.matchMedia('(min-width: 64rem)')
    const close = () => {
      if (!desktop.matches) return
      const active = document.activeElement
      if (active === toggle.current || header.current?.querySelector('.mobile-navigation')?.contains(active)) {
        const href = active instanceof HTMLAnchorElement ? active.getAttribute('href') : '#home'
        header.current?.querySelector<HTMLAnchorElement>(`.desktop-navigation a[href="${href}"]`)?.focus()
      }
      setOpen(false)
    }
    desktop.addEventListener('change', close)
    return () => desktop.removeEventListener('change', close)
  }, [setOpen])

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape' && isOpen()) {
        setOpen(false)
        toggle.current?.focus()
      }
    }
    function onPointerDown(event: PointerEvent) {
      if (!header.current?.contains(event.target as Node)) setOpen(false)
    }
    document.addEventListener('keydown', onKeyDown)
    document.addEventListener('pointerdown', onPointerDown)
    return () => {
      document.removeEventListener('keydown', onKeyDown)
      document.removeEventListener('pointerdown', onPointerDown)
    }
  }, [setOpen])

  function navigate(id: string) {
    setOpen(false)
    document.getElementById(id)?.focus({ preventScroll: true })
  }

  const links = sectionNames.map((name) => (
    <li key={name}>
      <a href={`#${name.toLowerCase()}`} aria-current={activeId === name.toLowerCase() ? 'location' : undefined}
        onClick={() => navigate(name.toLowerCase())}><span>{name}</span></a>
    </li>
  ))

  return (
    <>
      <div className="cosmos-field" aria-hidden="true" ref={host} />
      <header className="site-header" ref={header} onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false)
      }}>
        <Container className="header-inner">
          <a className="brand" href="#home" onClick={() => navigate('home')} aria-label="COSMOS home">
            COSMOS
          </a>
          <nav className="desktop-navigation" aria-label="Primary"><ul>{links}</ul></nav>
          <button className="motion-toggle" aria-pressed={!disabled}
            disabled={reduced} onClick={toggleMotion} title={reduced ? 'Reduced motion enabled by your system' : undefined}>
            Motion {disabled ? 'off' : 'on'}
          </button>
          <Button variant="secondary" className="menu-toggle" ref={toggle}
            aria-expanded="false" aria-controls="mobile-navigation" onClick={() => setOpen(!isOpen())}>
            Menu <span aria-hidden="true" />
          </Button>
          <nav id="mobile-navigation" className="mobile-navigation" aria-label="Mobile" ref={menu} aria-hidden="true" inert>
            <ul>{links}</ul>
          </nav>
        </Container>
      </header>
    </>
  )
}
