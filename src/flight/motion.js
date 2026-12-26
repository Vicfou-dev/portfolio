const clamp = (x) => Math.max(0, Math.min(1, x))
const ease = (x) => x * x * (3 - 2 * x)

// The scrollbar is always native. Distances and rates here are in chapters
// and seconds, independent of the CSS distance between anchors.
export function createFlight() {
  let speed = 0,
    previous,
    quiet = 0,
    altitude = 0,
    landing = false,
    range = 0
  const flight = {
    position: 0,
    base: 0,
    weight: 0,
    age: 0,
    direct: false,
    advance,
  }

  function advance(goal, dt, still) {
    if (previous === undefined || still) {
      speed = altitude = flight.weight = 0
      flight.direct = false
      previous = flight.position = flight.base = goal
      return
    }
    const gap = Math.abs(goal - flight.position)
    // Release the formation when native momentum becomes a reading pace.
    quiet = Math.abs(previous - goal) <= dt * 1.1 ? quiet + dt : 0
    previous = goal
    if (!flight.direct && gap > 1.04) {
      flight.direct = true
      flight.age = range = 0
      landing = false
    }

    // Integrate with bounded substeps. Brake before the destination, then
    // enter a critically damped tail. Keep velocity through reversals.
    const steps = Math.ceil(dt * 240)
    const h = dt / steps
    const max = flight.direct ? 9.2 : 2.55
    const limit = flight.direct ? 32 : 18
    for (let i = 0; i < steps; i++) {
      const error = goal - flight.position
      const d = Math.abs(error)
      const rate = flight.direct ? 34 : 23
      const v = Math.min(max, Math.sqrt(2 * limit * d) * 0.91)
      const acceleration = rate * rate * error - 2 * rate * speed
      const delta = Math.max(-limit * h, Math.min(limit * h, acceleration * h))
      const next = speed + delta
      speed = Math.max(
        speed - limit * h,
        Math.min(speed + limit * h, Math.max(-v, Math.min(v, next))),
      )
      const step = speed * h
      if (
        (d < 0.00085 && Math.abs(speed) < 0.038) ||
        (step * error > 0 && Math.abs(step) >= d)
      ) {
        flight.position = goal
        speed = 0
        break
      }
      flight.position += step
    }

    if (flight.direct) {
      flight.age += dt
      range = Math.max(range, gap)
      if (landing && Math.abs(goal - flight.base) > 0.28) landing = false
      if (
        !landing &&
        altitude === 1 &&
        quiet > Math.min(0.54, range * 0.14) &&
        gap < 4.8
      ) {
        landing = true
        flight.base = goal
      }
      if (landing) {
        // Rejoin normal tracking only when the filtered position has
        // caught the landing shot, including at high refresh rates.
        const settle =
          ease(clamp((0.38 - altitude) / 0.34)) * ease(clamp(1 - gap / 0.2))
        const next =
          flight.base + (goal - flight.base) * (1 - Math.exp(-dt * 14))
        flight.base = next + (flight.position - next) * settle
      }
      altitude = clamp(altitude + dt * (landing ? -1 / 0.69 : 1 / 0.51))
      flight.weight = ease(altitude)
      if (altitude === 0) flight.direct = false
    }
    if (!flight.direct) flight.base = flight.position
  }
  return flight
}
