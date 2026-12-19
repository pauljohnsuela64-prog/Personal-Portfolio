import { act, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import App from '../App'

let queued: FrameRequestCallback[]
let tops: Record<string, number>

beforeEach(() => {
  queued = []
  tops = { home: 0, about: 900, skills: 1800, projects: 2700, experience: 3600, contact: 4500 }
  vi.stubGlobal('matchMedia', vi.fn(() => ({ matches: false, addEventListener: vi.fn(), removeEventListener: vi.fn() })))
  vi.spyOn(window, 'requestAnimationFrame').mockImplementation((callback) => { queued.push(callback); return queued.length })
  vi.spyOn(window, 'cancelAnimationFrame').mockImplementation(() => {})
  vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (this: HTMLElement) {
    return new DOMRect(0, tops[this.id] ?? 0, 1000, this.tagName === 'HEADER' ? 88 : 800)
  })
})
afterEach(() => {
  document.documentElement.style.removeProperty('scroll-padding-top')
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})
const flush = () => act(() => { queued.splice(0).forEach((callback) => callback(0)) })

it('updates accessible desktop and mobile active links when the visible section changes', () => {
  render(<App />)
  flush()
  const primary = screen.getByRole('navigation', { name: 'Primary' })
  expect(within(primary).getByRole('link', { name: 'Home' })).toHaveAttribute('aria-current', 'location')
  tops.home = -800
  tops.about = 100
  fireEvent.scroll(window)
  flush()
  expect(within(primary).getByRole('link', { name: 'About' })).toHaveAttribute('aria-current', 'location')
  expect(within(primary).getByRole('link', { name: 'Home' })).not.toHaveAttribute('aria-current')
  fireEvent.click(screen.getByRole('button', { name: 'Menu' }))
  expect(within(screen.getByRole('navigation', { name: 'Mobile' })).getByRole('link', { name: 'About' })).toHaveAttribute('aria-current', 'location')
})

it('refreshes active state for direct hash navigation and viewport changes', () => {
  render(<App />)
  flush()
  tops = { home: -4000, about: -3000, skills: -2000, projects: -1000, experience: -500, contact: 95 }
  fireEvent(window, new HashChangeEvent('hashchange'))
  flush()
  const primary = screen.getByRole('navigation', { name: 'Primary' })
  expect(within(primary).getByRole('link', { name: 'Contact' })).toHaveAttribute('aria-current', 'location')
  tops.contact = 900
  tops.experience = 90
  fireEvent.resize(window)
  flush()
  expect(within(primary).getByRole('link', { name: 'Experience' })).toHaveAttribute('aria-current', 'location')
})

it('marks Contact at the page bottom even when the final section is short', () => {
  vi.stubGlobal('scrollY', 5200)
  vi.stubGlobal('innerHeight', 800)
  vi.spyOn(document.documentElement, 'scrollHeight', 'get').mockReturnValue(6000)
  render(<App />)
  flush()
  expect(within(screen.getByRole('navigation', { name: 'Primary' })).getByRole('link', { name: 'Contact' })).toHaveAttribute('aria-current', 'location')
})

it('uses the actual anchor padding when identifying a hash destination', () => {
  document.documentElement.style.scrollPaddingTop = '140px'
  tops = { home: -4000, about: -3000, skills: -2000, projects: -1000, experience: -500, contact: 140 }
  render(<App />)
  flush()
  expect(within(screen.getByRole('navigation', { name: 'Primary' })).getByRole('link', { name: 'Contact' })).toHaveAttribute('aria-current', 'location')
})

it('selects the destination immediately and lets manual scrolling interrupt it', () => {
  render(<App />)
  flush()
  const primary = within(screen.getByRole('navigation', { name: 'Primary' }))
  const projects = primary.getByRole('link', { name: 'Projects' })
  const about = primary.getByRole('link', { name: 'About' })
  fireEvent.click(projects)
  expect(projects).toHaveAttribute('aria-current', 'location')
  tops.about = 100
  fireEvent.scroll(window)
  flush()
  expect(projects).toHaveAttribute('aria-current', 'location')
  expect(about).not.toHaveAttribute('aria-current')
  fireEvent.wheel(window, { deltaY: -100 })
  expect(about).toHaveAttribute('aria-current', 'location')

  fireEvent.click(projects)
  fireEvent.keyDown(window, { key: 'PageUp' })
  expect(about).toHaveAttribute('aria-current', 'location')
  fireEvent.click(projects)
  fireEvent.touchMove(window)
  expect(about).toHaveAttribute('aria-current', 'location')
})

it('keeps the latest anchor across a long frame and resumes tracking on arrival', () => {
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
  try {
    render(<App />)
    flush()
    const nav = within(screen.getByRole('navigation', { name: 'Primary' }))
    const contact = nav.getByRole('link', { name: 'Contact' })
    const experience = nav.getByRole('link', { name: 'Experience' })
    fireEvent.click(experience)
    fireEvent.click(contact)
    expect(contact).toHaveAttribute('aria-current', 'location')

    tops = { home: -4000, about: -3000, skills: -2000, projects: -1000, experience: 90, contact: 900 }
    fireEvent.scroll(window)
    flush()
    act(() => vi.advanceTimersByTime(350))
    expect(contact).toHaveAttribute('aria-current', 'location')
    expect(experience).not.toHaveAttribute('aria-current')

    tops.contact = 90
    fireEvent.scroll(window)
    flush()
    tops.contact = 900
    fireEvent.scroll(window)
    flush()
    expect(experience).toHaveAttribute('aria-current', 'location')
  } finally {
    vi.useRealTimers()
  }
})

it('releases a pending selection if history restores a different fragment', () => {
  render(<App />)
  flush()
  const nav = within(screen.getByRole('navigation', { name: 'Primary' }))
  fireEvent.click(nav.getByRole('link', { name: 'Contact' }))
  tops.about = 90
  fireEvent.scroll(window)
  flush()
  const original = location.href
  try {
    history.replaceState(null, '', '#about')
    fireEvent(window, new HashChangeEvent('hashchange'))
    flush()
    expect(nav.getByRole('link', { name: 'About' })).toHaveAttribute('aria-current', 'location')
  } finally {
    history.replaceState(null, '', original)
  }
})

it.each(['missed', 'interrupted', 'arrived'])('handles a %s keyboard landing on Home', outcome => {
  tops.about = 100
  render(<App />)
  flush()
  const nav = within(screen.getByRole('navigation', { name: 'Primary' }))
  const home = document.getElementById('home')!
  const original = location.href
  const scroll = vi.fn()
  home.scrollIntoView = scroll
  try {
    fireEvent.click(nav.getByRole('link', { name: 'Home' }), { detail: 0 })
    history.replaceState(null, '', '#home')
    home.focus()
    if (outcome === 'interrupted') fireEvent.wheel(window)
    if (outcome === 'arrived') {
      tops.about = 900
      fireEvent.scroll(window)
    }
    flush()
    fireEvent(document, new Event('scrollend'))
    fireEvent(document, new Event('scrollend'))
    expect(scroll).toHaveBeenCalledTimes(outcome === 'missed' ? 1 : 0)
  } finally {
    history.replaceState(null, '', original)
  }
})
