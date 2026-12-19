// A failed optimization must leave the original image and controls usable.
export function observeApproach(node: Element, rootMargin: string, prepare: () => void) {
  if (typeof IntersectionObserver === 'undefined') return
  let observer: IntersectionObserver | undefined
  try {
    observer = new IntersectionObserver(entries => {
      if (!entries.some(entry => entry.isIntersecting)) return
      observer?.disconnect()
      prepare()
    }, { rootMargin })
    observer.observe(node)
    return () => observer?.disconnect()
  } catch {
    observer?.disconnect()
  }
}
