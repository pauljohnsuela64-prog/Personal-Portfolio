import { smooth } from './scenes'

// Geometry follows scroll directly so reversing never waits for a timeline.
export function createAtlasMotion() {
  const figures = Array.from(document.querySelectorAll<SVGSVGElement>('.sky svg'), svg => ({
    svg, line: svg.querySelector('polyline')!,
    top: 0, bottom: 0, transform: '', opacity: '',
  }))
  return {
    measure(scroll: number) {
      for (const figure of figures) {
        // Measure the fixed hit area, independent of the animated SVG transform.
        const bounds = figure.svg.parentElement!.getBoundingClientRect()
        figure.top = bounds.top + scroll
        figure.bottom = bounds.bottom + scroll
      }
    },
    draw(progress: number, time: number, x: number, y: number, quality: number,
      scroll: number, height: number, mobile: boolean) {
      figures.forEach((figure, i) => {
        // Include room for glow and orbital travel. Time and scroll are absolute,
        // so a returning figure resumes at exactly the current phase.
        if (mobile && (figure.top > scroll + height + 64 || figure.bottom < scroll - 64)) return
        const { svg, line } = figure
        const reveal = smooth((progress - i * .045) / .74)
        const angle = time * .38 + i * 2.4
        const depth = mobile ? 0 : 4 + i % 3 * 4
        const dx = depth * x + Math.cos(angle) * 3
        const dy = depth * y + Math.sin(angle) * 4 + (1 - reveal) * 35
        // On phones, assemble prepainted layers without rerasterizing all the stars.
        const scale = mobile ? .68 + .32 * reveal : 1
        const transform = `translate3d(${dx.toFixed(1)}px,${dy.toFixed(1)}px,0) scale(${scale})`
        const light = quality < .6 ? 1 : .9 + .07 * Math.sin(angle * 7) + .03 * Math.cos(angle * 13)
        const opacity = (.3 + reveal * .7 * light).toFixed(2)
        if (transform !== figure.transform) {
          svg.style.transform = transform
          figure.transform = transform
        }
        if (opacity !== figure.opacity) {
          svg.style.opacity = opacity
          figure.opacity = opacity
        }
        const dash = mobile ? '0' : String(1 - reveal)
        if (line.style.strokeDashoffset !== dash) line.style.strokeDashoffset = dash
      })
    },
    reset() {
      for (const { svg, line } of figures) {
        for (const node of [svg, line]) node.removeAttribute('style')
      }
    },
  }
}
