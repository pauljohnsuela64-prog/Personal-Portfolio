import { useEffect, useRef, useState } from 'react'
import { observeApproach } from './observeApproach'
import { skillGroups } from '../content/skills'

// Each trail visits the stars in drawing order. Repeated indices branch the trail.
const charts = [
  { stars: [[9,66],[26,42],[42,49],[57,18],[69,55],[91,32],[76,83]], trail: [0,1,2,3,4,2,4,5,4,6] },
  { stars: [[15,38],[36,65],[58,49],[77,19],[87,47],[66,79]], trail: [0,1,2,3,4,5,2] },
  { stars: [[8,40],[31,55],[46,20],[64,39],[52,68],[77,78],[92,53],[34,88]], trail: [0,1,2,3,4,1,7,4,5,6] },
  { stars: [[8,65],[28,23],[44,51],[62,42],[80,12],[91,31],[72,75]], trail: [0,1,2,3,4,5,3,6,2] },
  { stars: [[12,20],[23,53],[44,72],[65,42],[80,64],[92,22]], trail: [0,1,2,3,4,5,3] },
  { stars: [[11,72],[33,56],[40,22],[55,47],[79,35],[89,68]], trail: [0,1,2,3,1,3,4,5] },
]

function Figure({ index }: { index: number }) {
  const { stars, trail } = charts[index]
  return (
    <svg aria-hidden="true" viewBox="0 0 100 100">
      <defs>
        <radialGradient id={`light-${index}`}>
          <stop stopColor="#fff9cd" />
          <stop offset=".1" stopColor="#ffbe58" stopOpacity=".7" />
          <stop offset="1" stopColor="#ff9518" stopOpacity="0" />
        </radialGradient>
      </defs>
      <polyline points={trail.map(i => stars[i].join(',')).join(' ')} pathLength="1" />
      {stars.map(([x, y], i) => (
        <g key={i} transform={`translate(${x} ${y}) scale(${i === 2 ? 1.28 : i % 2 ? .76 : .48})`}>
          <circle r="15" fill={`url(#light-${index})`} />
          <path d="M0 -12 L.8 -1 9 0 .8 1 0 12 -.8 1 -9 0 -.8 -1Z" />
          <circle r="1.45" />
          {i === 2 && <circle className="sight" r="8" />}
        </g>
      ))}
    </svg>
  )
}

const markIds: Record<string, string> = {
  HTML: 'html5', CSS: 'css3', Vite: 'vitejs', ChatGPT: 'openai', 'OpenAI Codex': 'codex-color',
  'AI-assisted project development': 'assisted', 'Local AI integration with Ollama': 'ollama',
  'AI automation': 'automation', 'Cloud computing': 'cloud',
}

// Keep SVGs available immediately. Rasterize once on approach, away from
// both the opening GPU work and the first Frameworks selection.
function useFrameworkPreviews() {
  const section = useRef<HTMLElement>(null)
  useEffect(() => {
    const node = section.current
    if (!node) return
    const events = new AbortController()
    const prepare = () => {
      node.querySelectorAll('.framework-mark').forEach(mark => {
        const source = mark.querySelector('img')!
        const canvas = mark.querySelector('canvas')!
        const paint = () => {
          const ctx = canvas.getContext('2d', { willReadFrequently: true })
          if (!ctx || !source.naturalWidth) return
          canvas.height = Math.round(canvas.width * source.naturalHeight / source.naturalWidth)
          ctx.drawImage(source, 0, 0, canvas.width, canvas.height)
          source.hidden = true
          canvas.hidden = false
        }
        if (source.complete) paint()
        else source.addEventListener('load', paint, { once: true, signal: events.signal })
      })
    }
    const disconnect = observeApproach(node, '600px 0px', prepare)
    if (!disconnect) prepare()
    return () => {
      disconnect?.()
      events.abort()
    }
  }, [])
  return section
}

function FrameworkMark({ id }: { id: string }) {
  return (
    <span className="framework-mark" data-mark={id} aria-hidden="true">
      <img src={`/skills/${id}.svg`} fetchPriority="low" alt="" />
      <canvas hidden width={id === 'phaser' ? 256 : 128} />
    </span>
  )
}

function SkillMark({ name, framework }: { name: string; framework: boolean }) {
  const id = markIds[name] ?? name.toLowerCase()
  if (framework) return <FrameworkMark id={id} />
  return (
    <svg aria-hidden="true" width="32" height="32" data-mark={id}>
      <use href={`/skills/marks.svg#${id}`} />
    </svg>
  )
}

// Selection only changes the surrounding button and panel. Reuse the static artwork.
const figures = skillGroups.map((_, index) => <Figure key={index} index={index} />)
const entries = skillGroups.map(group => (
  <ul key={group.name} className={group.name === 'AI-Assisted Development' ? 'ai-tools' : undefined}>
    {group.items.map(item => <li key={item}><SkillMark name={item} framework={group.name === 'Frameworks'} />{item}</li>)}
  </ul>
))

export function Skills() {
  const section = useFrameworkPreviews()
  const [selected, select] = useState(0)
  const [preview, show] = useState<number | null>(null)
  const current = preview ?? selected
  return (
    <section ref={section} id="skills" className="atlas" aria-labelledby="skills-heading" tabIndex={-1}>
      <div className="atlas-title">
        <p>03 &nbsp; / &nbsp; Stellar atlas</p>
        <h2 id="skills-heading">Technical <em>Skills</em></h2>
      </div>
      <div className="sky" role="group" aria-label="Explore skill groups">
        {skillGroups.map(({ name }, i) => (
          <button key={name} type="button"
            data-lit={current === i} aria-pressed={selected === i} aria-controls="skill-details"
            onPointerEnter={event => { if (event.pointerType === 'mouse') show(i) }}
            onPointerLeave={event => { if (event.pointerType === 'mouse') show(null) }}
            // A tap also fires focus before click. Reserve focus previews for keyboard navigation.
            onFocus={event => { if (event.currentTarget.matches(':focus-visible')) show(i) }}
            onBlur={() => show(null)}
            onClick={() => {
              select(i)
              show(null)
              if (window.innerWidth <= 900 && window.innerHeight < 740) {
                document.getElementById('skill-details')?.scrollIntoView({ block: 'nearest' })
              }
            }}
            onKeyDown={event => {
              const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key]
              if (!step) return
              event.preventDefault()
              const buttons = event.currentTarget.parentElement!.querySelectorAll('button')
              buttons[(i + step + buttons.length) % buttons.length].focus()
            }}>
            {figures[i]}
            <span>{name}</span>
          </button>
        ))}
      </div>
      <div id="skill-details" aria-live="polite" aria-atomic="true">
        {skillGroups.map((group, i) => (
          <div key={group.name} className={current === i ? 'in-view' : ''}>
            <small>FIG. 0{i + 1} &nbsp; / &nbsp; 06</small>
            <h3>{group.name}</h3>
            <p>{group.context}</p>
            {entries[i]}
          </div>
        ))}
      </div>
      <p className="atlas-note">Project-based exposure through AI-assisted development, not proficiency ratings.
        These technologies reflect the projects I am learning from.</p>
    </section>
  )
}
