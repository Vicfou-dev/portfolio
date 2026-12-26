import { useEffect, useState } from 'react'

const clamp = (t) => Math.max(0, Math.min(1, t))

export function useFlight() {
  const [active, setActive] = useState(0)
  useEffect(() => {
    const chapters = Array.from(document.querySelectorAll('.chapter'))
    const sky = document.getElementById('sky')
    const reduce = matchMedia('(prefers-reduced-motion: reduce)')
    const controller = new AbortController()
    const { signal } = controller
    const direction = chapters.map((c) =>
      c.classList.contains('right') ? 1 : -1,
    )
    let stops, progress, updateScene, current
    function scroll() {
      const pos = Math.max(0, scrollY)
      let n = 0
      while (n < stops.length - 2 && pos >= stops[n + 1]) n++
      progress = n + clamp((pos - stops[n]) / (stops[n + 1] - stops[n]))
      const index = Math.round(progress)
      if (index !== current) {
        current = index
        setActive(index)
      }
      sky.style.setProperty('--still', 1 - 0.81 * clamp(progress * 2))
      chapters.forEach((section, j) => {
        const t = clamp((Math.abs(progress - j) - 0.129) / 0.227)
        const opacity = reduce.matches
          ? Number(index === j)
          : 1 - t * t * (3 - 2 * t)
        if (!opacity && section.style.opacity === '0') return
        section.style.opacity = opacity
        section.style.setProperty('--drift', direction[j] * t * t * 18 + 'px')
        section.style.setProperty('--follow', (j - progress) * t * 30 + 'px')
        section.style.pointerEvents = opacity > 0.45 ? 'auto' : 'none'
        const shift =
          Math.max(-innerHeight, Math.min(pos - stops[j], innerHeight)) *
          (reduce.matches ? 1 : j === 0 ? 0.968 : 0.86)
        section.style.setProperty('--offset', shift + 'px')
      })
      updateScene?.(progress)
    }
    function measure() {
      stops = chapters.map((c) => c.offsetTop)
      scroll()
    }
    const layout = new ResizeObserver(measure)
    chapters.forEach((c) => layout.observe(c))
    window.addEventListener('scroll', scroll, { passive: true, signal })
    window.addEventListener('resize', measure, { signal })
    reduce.addEventListener('change', scroll, { signal })
    window.addEventListener(
      'focusin',
      (event) => {
        const target = event.target.closest('.chapter')
        if (target && target !== chapters[current])
          target.scrollIntoView({ behavior: 'instant' })
      },
      { signal },
    )
    measure()
    // Navigation and the still image are independent of the optional WebGL chunk.
    import('./scene')
      .then(({ startFlight }) => {
        if (signal.aborted) return
        updateScene = startFlight(
          sky.querySelector('canvas'),
          chapters,
          reduce,
          signal,
        )
        if (!updateScene) sky.classList.add('still')
        updateScene?.(progress)
      })
      .catch((error) => console.warn('Using still image', error))
    return () => {
      controller.abort()
      layout.disconnect()
    }
  }, [])
  return active
}
