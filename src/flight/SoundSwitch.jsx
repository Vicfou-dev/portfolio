import { useEffect, useRef, useState } from 'react'

const key = 'vm-air'

export default function SoundSwitch({ sound, fr }) {
  const [on, setOn] = useState(false)
  const [failed, setFailed] = useState(false)
  const control = useRef()

  useEffect(() => {
    let wanted = false,
      enabled = false,
      disposed = false,
      leaving = false
    let context, engine, suspend
    try {
      wanted = localStorage.getItem(key) === 'on'
    } catch {}
    const controller = new AbortController()
    const options = { signal: controller.signal, capture: true }
    const reduce = matchMedia('(prefers-reduced-motion: reduce)')

    function sync() {
      if (!engine) return
      const audible = enabled && !document.hidden && !leaving
      if (audible && sound.engine) return
      clearTimeout(suspend)
      if (audible) {
        sound.engine = engine
        context.resume().catch(error)
        engine.start(sound.progress)
      } else {
        sound.engine = null
        const duration = leaving || document.hidden ? 0.022 : 0.27
        engine.fade(0, duration)
        suspend = setTimeout(
          () => {
            if (!sound.engine && !disposed) context.suspend().catch(() => {})
          },
          duration * 1000 + 60,
        )
      }
    }

    function error() {
      if (disposed) return
      enabled = wanted = false
      sound.engine = engine = null
      context?.close().catch(() => {})
      context = null
      setOn(false)
      setFailed(true)
    }

    async function enable() {
      if (enabled || disposed || leaving || document.hidden) return
      enabled = true
      setOn(true)
      setFailed(false)
      try {
        // Unlock synchronously in the trusted event, before either module loads.
        if (!context) {
          const audio = (context = new AudioContext({
            latencyHint: 'interactive',
          }))
          const [, module] = await Promise.all([
            audio.resume(),
            import('./sound'),
          ])
          if (disposed || audio !== context) return
          engine = await module.createAir(audio)
          if (disposed || audio !== context) return
          if (!enabled || leaving || document.hidden) {
            await audio.suspend()
            return
          }
        } else await context.resume()
        sync()
      } catch {
        error()
      }
    }

    function gesture(e) {
      if (
        !e.isTrusted ||
        e.target.closest?.('#sound, .whatsapp') ||
        e.repeat ||
        e.metaKey ||
        e.altKey ||
        e.ctrlKey
      )
        return
      if (wanted && !enabled) enable()
    }
    function action(e) {
      if (
        e.isTrusted &&
        !reduce.matches &&
        e.target.closest('#advance, #nav a, .role a, .next, .brand, #toggle')
      )
        sound.engine?.rustle()
    }
    control.current = {
      toggle() {
        wanted = !enabled
        try {
          localStorage.setItem(key, wanted ? 'on' : 'off')
        } catch {}
        if (wanted) enable()
        else {
          enabled = false
          setOn(false)
          sync()
        }
      },
    }
    for (const type of ['pointerup', 'touchend', 'keydown', 'click'])
      document.addEventListener(type, gesture, options)
    document.addEventListener('click', action, options)
    document.addEventListener('visibilitychange', sync, options)
    window.addEventListener(
      'pagehide',
      () => {
        leaving = true
        sync()
      },
      options,
    )
    window.addEventListener(
      'pageshow',
      () => {
        leaving = false
        sync()
      },
      options,
    )
    return () => {
      disposed = true
      controller.abort()
      clearTimeout(suspend)
      sound.engine = null
      engine?.fade(0, 0.025)
      if (context) setTimeout(() => context.close().catch(() => {}), 60)
    }
  }, [sound])
  const label = failed
    ? fr
      ? 'Son indisponible'
      : 'Sound unavailable'
    : on
      ? fr
        ? 'Couper le son'
        : 'Sound off'
      : fr
        ? 'Activer le son'
        : 'Sound on'
  return (
    <button
      id="sound"
      type="button"
      aria-pressed={on}
      aria-label={label}
      title={label}
      onClick={() => control.current.toggle()}
    >
      <svg
        viewBox="0 0 30 22"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.65"
        strokeLinecap="round"
        aria-hidden="true"
      >
        <path d="M2 10v2 M6.3 7v8 M10.6 4v14 M19.4 6v10 M23.7 8v6 M28 10v2" />
        <path stroke="var(--red)" d="M15 1.8v18.4" />
      </svg>
      {!on && <span>{label}</span>}
    </button>
  )
}
