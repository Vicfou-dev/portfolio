// Only this adapter touches the animation loop. The audio thread runs the
// filters and interpolates gestures, including between slow display frames.
export async function createAir(context, seed) {
  await context.audioWorklet.addModule('/paper-air.js')
  const node = new AudioWorkletNode(context, 'paper-air', {
    numberOfInputs: 0,
    numberOfOutputs: 1,
    outputChannelCount: [2],
    processorOptions: { seed },
  })
  const master = context.createGain()
  master.gain.value = 0
  // +10 dB. The mix peaks near -21 dBFS and was too quiet on phone speakers.
  const volume = context.createGain()
  volume.gain.value = 3.16
  node.connect(master).connect(volume).connect(context.destination)
  const param = Object.fromEntries(node.parameters)
  const previous = {}
  function set(name, value, t) {
    if (previous[name] === value) return
    previous[name] = value
    param[name].setValueAtTime(value, t)
  }
  let from = 0,
    to = 0,
    start = -1,
    end = 0
  function fade(level, duration, at = context.currentTime) {
    // Anchor each new ramp explicitly. In particular, an offline scheduled
    // fade-out must not start at the end of the opening ramp.
    const gain = master.gain
    const current =
      at >= end ? to : from + ((to - from) * (at - start)) / (end - start)
    if (gain.cancelAndHoldAtTime) gain.cancelAndHoldAtTime(at)
    else gain.cancelScheduledValues(at)
    gain.setValueAtTime(current, at)
    gain.linearRampToValueAtTime(level, at + duration)
    from = current
    to = level
    start = at
    end = at + duration
  }
  let last,
    position,
    elapsed,
    pan,
    wing,
    flock = 0,
    reduced,
    lastTouch = -1
  function reset() {
    elapsed = 3
    pan = wing = flock = 0
  }
  return {
    fade,
    start(p) {
      reset()
      last = undefined
      position = p
      const t = context.currentTime
      set('chapter', p, t)
      for (const name of ['pan', 'wing', 'flock', 'fold', 'lift'])
        set(name, 0, t)
      for (const name of ['rush', 'touch']) {
        param[name].cancelScheduledValues(t)
        param[name].setValueAtTime(0, t)
      }
      fade(1, 0.72, t)
    },
    bird(i, x, phase, power, size, age) {
      // The broad downstroke crosses maximum velocity near phase π.
      const drive = Math.max(0, -Math.cos(phase))
      const pressure = drive * drive * power
      if (!i) {
        elapsed = age
        pan = Math.max(-0.38, Math.min(0.38, (x - 0.5) * 1.18))
        wing = age < 1.1 ? 0 : pressure * 9 * Math.min(1, 0.46 + size * 4)
      } else if (x > 0 && x < 1) flock += pressure * Math.min(2, size * 62)
    },
    frame(now, p, still, t = context.currentTime) {
      if (
        !still &&
        last !== undefined &&
        still === reduced &&
        now - last < 26
      ) {
        flock = 0
        return
      }
      const dt = now - last
      const speed =
        still || !dt || dt > 250 ? 0 : (Math.abs(p - position) * 1000) / dt
      if (speed || reduced !== still || position !== p) {
        // A decaying impulse stops by itself when there are no WebGL frames.
        param.rush.setValueAtTime(Math.min(1, Math.sqrt(speed * 0.58)), t)
        param.rush.setTargetAtTime(0, t, 0.16)
      }
      reduced = still
      set('chapter', p, t)
      set('pan', still ? 0 : pan, t)
      set('wing', still ? 0 : wing, t)
      set('flock', still ? 0 : Math.min(1, flock * 1.9), t)
      const a = elapsed
      const fold =
        a > 0.06 && a < 1.4
          ? Math.sin(((a - 0.06) * Math.PI) / 1.34) *
            (0.62 + 0.38 * Math.sin(a * 15))
          : 0
      const lift =
        a > 0.86 && a < 2.5 ? Math.sin(((a - 0.86) * Math.PI) / 1.64) ** 2 : 0
      set('fold', still ? 0 : fold, t)
      set('lift', still ? 0 : lift, t)
      position = p
      last = now
      reset()
    },
    rustle(t = context.currentTime) {
      if (t - lastTouch < 0.18) return
      lastTouch = t
      param.touch.setValueAtTime(1, t)
      param.touch.setTargetAtTime(0, t, 0.035)
    },
  }
}
