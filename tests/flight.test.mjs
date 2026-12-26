import test from 'node:test'
import assert from 'node:assert/strict'
import { createFlight } from '../src/flight/motion.js'

for (const fps of [30, 60, 120]) {
  const dt = 1 / fps
  for (const start of [0, 10])
    for (const gesture of [0, 0.7]) {
      test(
        'Full flight ' + fps + ' Hz from ' + start + ' gesture ' + gesture,
        () => {
          const f = createFlight()
          f.advance(start, dt)
          let speed = 0,
            last = start
          const end = 10 - start,
            sign = start === 0 ? 1 : -1
          for (let i = 1; i < fps * 3; i++) {
            const t = i * dt
            f.advance(start + sign * 10 * Math.min(1, t / gesture), dt)
            const v = (sign * (f.position - last)) / dt
            assert(v >= 0 && v <= 9.201)
            assert(Math.abs(v - speed) / dt < 36)
            assert([start, end].includes(Math.round(f.base)))
            last = f.position
            speed = v
            if (f.position === end && !f.direct) {
              assert(t - gesture >= 1.18 && t - gesture <= 1.6)
              return
            }
          }
          assert.fail('Did not settle')
        },
      )
    }
  test('Reversal and retargeting at ' + fps + ' Hz', () => {
    const f = createFlight()
    f.advance(0, dt)
    for (let i = 0; i < fps * 3; i++) {
      const t = i * dt
      f.advance(t < 0.43 ? 10 : t < 0.9 ? 0 : 7, dt)
      assert(f.position >= 0 && f.position <= 10)
      assert([0, 7].includes(Math.round(f.base)))
    }
    assert.equal(f.position, 7)
    assert(!f.direct)
    f.advance(2, dt, true)
    assert.equal(f.base, 2)
  })
}

test('A delayed frame keeps the same trajectory and skips the same titles', () => {
  const flight = createFlight()
  flight.advance(0, 0)
  let t = 0, last = 0
  while (t < 1.6) {
    const dt = t > 0.46 && t < 0.52 ? 0.08 : 1 / 60
    t += dt
    flight.advance(10, dt)
    assert(flight.position >= last && flight.position - last <= 9.201 * dt)
    assert([0, 10].includes(Math.round(flight.base)))
    last = flight.position
  }
  assert.equal(flight.base, 10)
  assert(!flight.direct)
})
