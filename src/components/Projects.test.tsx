import { fireEvent, render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Projects } from './Projects'
import { Skills } from './Skills'

describe('project showcase', () => {
  it('shows all eight projects with honest context and accessible filters', () => {
    render(<Projects />)
    expect(screen.getAllByRole('article')).toHaveLength(8)
    expect(screen.getByRole('status')).toHaveTextContent('01 / 08')
    expect(screen.getByRole('combobox')).toHaveValue('All')
    for (const name of ['Company Operations ERP', 'Driver Audit Management System', 'IT Asset Management System', 'IT Help Desk Ticketing System', 'PolPol AI', 'BiteMenu', 'Fortress Defense', 'Monster Hatchery']) {
      expect(screen.getByRole('heading', { name, level: 3 })).toBeVisible()
    }
    expect(screen.getByText(/developed with AI assistance/i)).toBeVisible()
    expect(screen.queryByRole('button', { name: /IT Support/ })).not.toBeInTheDocument()
  })

  it('wraps and keeps keyboard focus on the control', () => {
    render(<Projects />)
    const previous = screen.getByRole('button', { name: 'Previous project' })
    previous.focus()
    fireEvent.click(previous)
    expect(screen.getByRole('status')).toHaveTextContent('08 / 08 Monster Hatchery')
    fireEvent.keyDown(previous, { key: 'ArrowRight' })
    expect(previous).toHaveFocus()
    expect(screen.getByRole('status')).toHaveTextContent('01 / 08 Company Operations ERP')
  })

  it.each([
    ['Business Systems', 2, 'Company Operations ERP'],
    ['IT Management', 2, 'IT Asset Management System'],
    ['AI Applications', 1, 'PolPol AI'],
    ['Web Applications', 1, 'BiteMenu'],
    ['Games', 2, 'Fortress Defense'],
  ])('filters to %s and resets', (name, count, project) => {
    render(<Projects />)
    const filter = screen.getByRole('combobox')
    fireEvent.change(filter, { target: { value: name } })
    expect(screen.getAllByRole('article')).toHaveLength(count)
    expect(screen.getByRole('status')).toHaveTextContent('01 / 0' + count + ' ' + project)
    fireEvent.change(filter, { target: { value: 'All' } })
    expect(screen.getAllByRole('article')).toHaveLength(8)
  })
  it('omits private source links and exposes only verified public destinations', () => {
    render(<Projects />)
    const card = screen.getByRole('article', { name: 'PolPol AI' })
    expect(within(card).getByText('Private repository')).toBeVisible()
    expect(within(card).queryByRole('link')).not.toBeInTheDocument()
    expect(screen.queryByRole('link', { name: /PolPol AI/ })).not.toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Live demo for BiteMenu' })).toHaveAttribute('href', 'https://pauljohnsuela64-prog.github.io/BiteMenu/')
    expect(screen.getByRole('link', { name: 'Live demo for Fortress Defense' })).toHaveAttribute('href', 'https://fortress-defense-phi.vercel.app')
    expect(screen.getAllByRole('link', { name: /View GitHub source for/ })).toHaveLength(7)
  })

  it('uses labeled visual fallbacks for failed screenshots', () => {
    render(<Projects />)
    const missing = screen.getByRole('article', { name: 'BiteMenu' })
    expect(within(missing).getByRole('img')).toHaveAttribute('loading', 'lazy')
    const image = screen.getByRole('img', { name: 'Company Operations ERP dashboard' })
    expect(image).toHaveAttribute('loading', 'lazy')
    fireEvent.error(image)
    expect(within(screen.getByRole('article', { name: 'Company Operations ERP' })).getByText('Preview unavailable')).toBeVisible()
  })
})

it('groups project-based technology exposure without proficiency ratings', () => {
  render(<Skills />)
  for (const name of ['Programming', 'Databases', 'Frameworks', 'Development Tools', 'AI-Assisted Development', 'Currently Learning']) {
    expect(screen.getByRole('heading', { name, level: 3 })).toBeVisible()
  }
  expect(screen.getByText('AI automation')).toBeVisible()
  expect(screen.getByText('Cloud computing')).toBeVisible()
  expect(screen.getByText(/not proficiency ratings/i)).toBeVisible()
  expect(screen.queryByRole('heading', { name: 'IT Support' })).not.toBeInTheDocument()
})
