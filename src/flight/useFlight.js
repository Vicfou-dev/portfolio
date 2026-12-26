import { createFlight } from './motion'
import { useEffect, useState } from 'react'

const clamp = (t) => Math.max(0, Math.min(1, t))
const smooth = (t) => t * t * (3 - 2 * t)

export function useFlight(sound) {
  const [active, setActive] = useState(0)
  useEffect(() => {
    const main = document.querySelector('main')
    const chapters = Array.from(main.querySelectorAll('.chapter'))
    const stages = chapters.map((section) => section.firstElementChild)
    const direction = chapters.map((c) =>
      c.classList.contains('right') ? 1 : -1,
    )
    const sky = document.getElementById('sky')
    const reduce = matchMedia('(prefers-reduced-motion: reduce)')
    const controller = new AbortController()
    const { signal } = controller
    const passive = { passive: true, signal }
    const last = chapters.length - 1
    let stops,
      draw,
      frame = 0,
      previous = 0,
      current = -1,
      displayed = -1
    const flight = createFlight()
    let selected = -1,
      movingUntil = 0,
      dirty = true
    function request() {
      if (!frame && !signal.aborted) frame = requestAnimationFrame(tick)
    }
    // Only the document anchors participate in layout. The mobile
    // toolbar can resize the viewport without moving any of them.
    function measure() {
      const offsets = chapters.map((section) => section.offsetTop)
      if (stops && offsets.every((y, i) => y === stops[i])) return
      stops = offsets
      refresh()
    }
    function paint(p) {
      const index = Math.round(p)
      if (current < 0) main.classList.add('staged')
      if (current !== index) {
        if (current >= 0) chapters[current].classList.remove('current')
        chapters[index].classList.add('current')
        current = index
      }
      const distance = Math.abs(p - index)
      const fade = reduce.matches
        ? 0
        : Math.max(
            clamp((distance - 0.26) / 0.125),
            clamp(flight.weight / 0.24),
          )
      const visible = fade < 1 ? index : -1
      if (displayed !== visible) {
        if (displayed >= 0) {
          stages[displayed].style.opacity = ''
          stages[displayed].style.transform = ''
          stages[displayed].classList.remove('readable')
        }
        if (visible >= 0) stages[visible].classList.add('readable')
        displayed = visible
      }
      if (visible >= 0) {
        const style = stages[index].style
        const opacity = String(1 - smooth(fade))
        const transform = fade
          ? 'translate3d(' + direction[index] * 12 * fade * fade + 'px,0,0)'
          : ''
        if (style.opacity !== opacity) style.opacity = opacity
        if (style.transform !== transform) style.transform = transform
      }
      if (!sky.classList.contains('live')) {
        sky.style.opacity = String(1 - 0.81 * clamp(p * 2))
      }
    }
    function tick(now) {
      frame = 0
      if (document.hidden) return
      const dt = previous ? Math.max(0, Math.min(100, now - previous)) : 16.67
      previous = now
      const y = Math.max(0, Math.min(scrollY, stops[last]))
      let n = 0
      while (n < last - 1 && y >= stops[n + 1]) n++
      const target = n + clamp((y - stops[n]) / (stops[n + 1] - stops[n]))
      if (selected !== Math.round(target)) {
        selected = Math.round(target)
        setActive(selected)
      }
      const old = flight.position,
        wasDirect = flight.direct
      flight.advance(target, dt * 0.001, reduce.matches)
      const p = flight.position
      const changed = dirty || old !== p || flight.direct || wasDirect
      if (old !== p || flight.direct) movingUntil = now + 300
      if (changed) {
        paint(flight.base)
        sound.progress = p
      }
      const animate = draw?.(now, p, now < movingUntil, changed, flight)
      sound.engine?.frame(now, p, reduce.matches)
      dirty = false
      if (animate || flight.direct || p !== target) request()
      else previous = 0
    }

    function click(e) {
      if (
        e.defaultPrevented ||
        e.button ||
        e.metaKey ||
        e.ctrlKey ||
        e.shiftKey ||
        e.altKey
      )
        return
      const link = e.target.closest('a[href^="#"]')
      if (!link) return
      const index = chapters.findIndex((c) => '#' + c.id === link.hash)
      if (index < 0) return
      e.preventDefault()
      if (location.hash !== link.hash)
        history.pushState(history.state, '', link.hash)
      window.scrollTo(0, stops[index])
      chapters[index].focus({ preventScroll: true })
      request()
    }
    function focus(e) {
      const section = e.target.closest('.chapter')
      if (!section || section === e.target || section === chapters[displayed])
        return
      window.scrollTo(0, stops[chapters.indexOf(section)])
      dirty = true
      request()
    }
    function refresh() {
      dirty = true
      request()
    }
    const layout = new ResizeObserver(measure)
    chapters.forEach((c) => layout.observe(c))
    window.addEventListener('resize', measure, passive)
    window.addEventListener('scroll', request, passive)
    document.addEventListener('visibilitychange', refresh, { signal })
    document.addEventListener('click', click, { signal })
    document.addEventListener('focusin', focus, { signal })
    reduce.addEventListener('change', refresh, { signal })
    measure()
    import('./scene')
      .then(async ({ startFlight }) => {
        if (signal.aborted) return
        draw = await startFlight(
          sky.querySelector('canvas'),
          chapters,
          reduce,
          signal,
          refresh,
          sound,
        )
        if (signal.aborted) return
        if (!draw) sky.classList.add('still')
        else sky.style.opacity = ''
        refresh()
      })
      .catch((error) => console.warn('Using still image', error))
    return () => {
      controller.abort()
      cancelAnimationFrame(frame)
      layout.disconnect()
      main.classList.remove('staged')
    }
  }, [sound])
  return active
}
