import { memo, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { observeApproach } from './observeApproach'
import { projects, projectCategories, type Project } from '../content/projects'
import { ButtonLink } from './Button'
import '../styles/showcase.css'

const number = (n: number) => String(n).padStart(2, '0')

// Selection only changes the article. Keep its image, links and copy stable.
const ProjectContent = memo(function ProjectContent({ project }: { project: Project }) {
  const [failed, setFailed] = useState(false)
  const shot = project.screenshot
  const heading = 'title-' + project.id
  return (
    <>
      <div className="project-title">
        <p className="project-label">{project.category}</p>
        <h3 id={heading} tabIndex={-1}>{project.name}</h3>
      </div>
      <figure>
        <div className="project-screen">
          {shot && !failed ?
            <img src={import.meta.env.BASE_URL + shot.src} alt={shot.alt} loading="lazy"
              decoding="async" onError={() => setFailed(true)} /> :
            <p>Preview unavailable</p>}
        </div>
        {shot && !failed && <figcaption>{shot.caption}</figcaption>}
      </figure>
      <div className="project-copy">
        <p>{project.description}</p>
        <ul className="project-features">
          {project.features.map(item => <li key={item}>{item}</li>)}
        </ul>
        <ul className="technology-list" aria-label={project.name + ' technologies'}>
          {project.technologies.map(item => <li key={item}>{item}</li>)}
        </ul>
        <div className="project-actions">
          {project.visibility === 'public' ?
            <ButtonLink variant="secondary" href={project.repositoryUrl} aria-label={'View GitHub source for ' + project.name}>View GitHub</ButtonLink> :
            <span className="private-label">Private repository</span>}
          {project.demoUrl && <ButtonLink href={project.demoUrl} aria-label={'Live demo for ' + project.name}>Live demo ↗</ButtonLink>}
        </div>
        <p className="project-limit">{project.limitation}</p>
      </div>
    </>
  )
})

export function Projects() {
  const [category, setCategory] = useState<string>('All')
  const [id, setId] = useState(projects[0].id)
  const touch = useRef<{ x: number; y: number } | null>(null)
  const visible = projects.filter(project => category === 'All' || project.category === category)
  const index = Math.max(0, visible.findIndex(project => project.id === id))
  const current = visible[index]
  const stage = useRef<HTMLDivElement>(null)

  const focusSlide = useRef(false)
  useLayoutEffect(() => {
    if (!focusSlide.current) return
    focusSlide.current = false
    stage.current?.querySelector<HTMLElement>('[data-active=true] h3')?.focus()
  }, [current])

  // Keep image decoding out of startup and the click handler. Only prepare
  // adjacent slides when the project stage approaches the viewport.
  useEffect(() => {
    const node = stage.current
    if (!node) return
    const slides = node.children
    if (slides.length < 2 || typeof HTMLImageElement.prototype.decode !== 'function') return
    return observeApproach(node, '100% 0px', () => {
      for (const step of new Set([1, slides.length - 1])) {
        const image = slides[(index + step) % slides.length].querySelector('img')
        if (!image) continue
        image.loading = 'eager'
        void image.decode().catch(() => {}) // The slide handles load failures.
      }
    })
  }, [category, index])
  useEffect(() => {
    function restore() {
      const slug = new URLSearchParams(location.search).get('project')
      setCategory('All')
      setId(projects.find(project => project.id === slug)?.id ?? projects[0].id)
    }
    restore()
    window.addEventListener('popstate', restore)
    return () => window.removeEventListener('popstate', restore)
  }, [])

  function select(project: Project) {
    setId(project.id)
    const url = new URL(location.href)
    url.searchParams.set('project', project.id)
    url.hash = 'projects'
    history.replaceState(history.state, '', url)
  }
  function move(step: number) {
    select(visible[(index + step + visible.length) % visible.length])
  }

  return (
    <section id="projects" className="portfolio-section showcase" aria-labelledby="projects-label" tabIndex={-1}
      onKeyDown={event => {
        if (event.target instanceof HTMLSelectElement || event.altKey || event.ctrlKey || event.metaKey) return
        if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
          event.preventDefault()
          focusSlide.current = visible.length > 1 && !!stage.current?.contains(document.activeElement)
          move(event.key === 'ArrowLeft' ? -1 : 1)
        }
      }}>
      <div className="project-mast">
        <div>
          <p className="project-label">Selected <span id="projects-label">Projects</span></p>
          <h2 id="projects-heading">Exploring <em>my work.</em></h2>
        </div>
        <p>Explore my projects one at a time, from business tools to interactive games.</p>
      </div>
      <div ref={stage} id="project-results"
        onTouchStart={({ touches }) => {
          touch.current = touches.length === 1 ? { x: touches[0].clientX, y: touches[0].clientY } : null
        }}
        onTouchCancel={() => { touch.current = null }}
        onTouchEnd={({ changedTouches }) => {
          const start = touch.current
          touch.current = null
          if (!start || visible.length < 2) return
          const dx = changedTouches[0].clientX - start.x
          const dy = changedTouches[0].clientY - start.y
          if (Math.abs(dx) > Math.max(48, Math.abs(dy) * 1.6)) move(dx < 0 ? 1 : -1)
        }}>
        {visible.map(project => (
          <article key={project.id} className="project-slide" data-active={project === current}
            aria-labelledby={'title-' + project.id}>
            <ProjectContent project={project} />
          </article>
        ))}
      </div>
      <div className="project-controls">
        <button aria-label="Previous project" disabled={visible.length === 1} onClick={() => move(-1)}><span aria-hidden="true">←</span> Previous</button>
        <span role="status" aria-atomic="true"><strong>{number(index + 1)}</strong> / {number(visible.length)}<span className="sr-only"> {current.name}</span></span>
        <div className="project-stops">
          {visible.map(project => <button key={project.id} aria-label={'Show ' + project.name}
            aria-pressed={current === project} onClick={() => select(project)} />)}
        </div>
        <button aria-label="Next project" disabled={visible.length === 1} onClick={() => move(1)}>Next project <span aria-hidden="true">→</span></button>
      </div>
      <div className="project-footer">
        <select aria-label="Filter projects by category" value={category} onChange={event => {
          const value = event.target.value
          setCategory(value)
          select(projects.find(project => value === 'All' || project.category === value)!)
        }}>
          {projectCategories.map(item => <option key={item} value={item}>{item === 'All' ? 'All projects' : item}</option>)}
        </select>
        <p className="project-note">Projects developed with AI assistance while exploring software development.
        Technologies describe project use, not independent proficiency. Features and screenshots reflect inspected source and documentation.</p>
      </div>
    </section>
  )
}
