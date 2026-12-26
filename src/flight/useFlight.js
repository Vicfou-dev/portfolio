import { useEffect, useState } from 'react'

const clamp = (t) => Math.max(0, Math.min(1, t))
const smooth = (t) => t * t * (3 - 2 * t)

export function useFlight() {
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
    let position = scrollY,
      first = position,
      second = position
    let destination = position,
      movingUntil = 0,
      navigation,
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
    function reset(y) {
      first = second = position = destination = y
    }
    // Exact step response of three cascaded low-pass filters. The weights
    // are positive and sum to one, even on a late or high-refresh frame.
    function approach(target, dt) {
      if ((target - destination) * (destination - position) < 0)
        first = second = position
      destination = target
      const u = dt / 37
      const decay = Math.exp(-u)
      const a = first - target,
        b = second - target
      position = target + decay * (position - target + u * b + 0.5 * u * u * a)
      second = target + decay * (b + u * a)
      first = target + decay * a
      if (Math.abs(target - position) < 0.02) reset(target)
    }
    function paint(p) {
      const index = Math.round(p)
      if (current < 0) main.classList.add('staged')
      if (current !== index) {
        if (current >= 0) chapters[current].classList.remove('current')
        chapters[index].classList.add('current')
        setActive(index)
        current = index
      }
      const distance = Math.abs(p - index)
      const fade = reduce.matches ? 0 : clamp((distance - 0.2) / 0.255)
      const visible = fade < 1 ? index : -1
      if (displayed !== visible) {
        if (displayed >= 0) {
          stages[displayed].style.opacity = ''
          stages[displayed].style.transform = ''
        }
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
      const dt = previous ? Math.max(0, Math.min(50, now - previous)) : 16.67
      previous = now
      const old = position
      // Only explicit anchor clicks drive scrollTo. Wheel, touch and keyboard
      // input always belong to the browser.
      if (navigation) {
        const { from, index, start, duration } = navigation
        const t = reduce.matches ? 1 : clamp((now - start) / duration)
        reset(from + (stops[index] - from) * smooth(t))
        window.scrollTo(0, position)
        if (t === 1) {
          navigation = null
          chapters[index].focus({ preventScroll: true })
        }
      } else {
        const y = Math.max(0, Math.min(scrollY, stops[last]))
        if (reduce.matches || current < 0) reset(y)
        else if (y !== position) approach(y, dt)
      }
      const changed = dirty || old !== position
      if (changed) movingUntil = now + 300
      let n = 0
      while (n < last - 1 && position >= stops[n + 1]) n++
      const p = n + clamp((position - stops[n]) / (stops[n + 1] - stops[n]))
      if (changed) paint(p)
      const animate = draw?.(now, p, now < movingUntil, changed)
      dirty = false
      if (animate || navigation || position !== destination) request()
      else previous = 0
    }

    function interrupt() {
      navigation = null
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
      const distance = Math.abs(stops[index] - position)
      navigation = {
        from: position,
        index,
        start: performance.now(),
        duration: Math.min(1450, 350 + distance * 0.22),
      }
      request()
    }
    function focus(e) {
      const section = e.target.closest('.chapter')
      if (!section || section === e.target || section === chapters[displayed])
        return
      interrupt()
      reset(stops[chapters.indexOf(section)])
      window.scrollTo(0, position)
      dirty = true
      request()
    }
    function refresh() {
      dirty = true
      request()
    }
    const layout = new ResizeObserver(measure)
    chapters.forEach((c) => layout.observe(c))
    window.addEventListener('scroll', request, passive)
    for (const type of [
      'wheel',
      'touchstart',
      'pointerdown',
      'keydown',
      'popstate',
    ])
      window.addEventListener(type, interrupt, passive)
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
  }, [])
  return active
}
