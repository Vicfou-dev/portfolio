import { chromium } from 'playwright'
import { mkdirSync, readdirSync, writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'

// Use the actual production scene for the control signals. A tiny drawing
// buffer keeps the GPU cost low while preserving the desktop flight path.
const files = readdirSync('build/client/assets')
const chunk = (name) =>
  '/assets/' + files.find((f) => f.startsWith(name + '-') && f.endsWith('.js'))
const folder = '.wrangler/son/'
mkdirSync(folder, { recursive: true })
const browser = await chromium.launch({
  channel: process.env.CHROME_CHANNEL || 'chrome',
  args: ['--use-angle=metal', '--enable-gpu'],
})
try {
  const page = await browser.newPage({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 0.025,
  })
  page.on('pageerror', (e) => console.error(e.message))
  const url = 'http://127.0.0.1:8942/'
  // Load just the server markup, leaving the scene clock under test control.
  await page.route(url, async (route) => {
    const res = await route.fetch()
    await route.fulfill({
      response: res,
      body: (await res.text()).replace(
        /<script\b[^>]*>[\s\S]*?<\/script>/gi,
        '',
      ),
    })
  })
  await page.goto(url)
  const schedule = await page.evaluate(
    async ([scene, sound]) => {
      const { createAir } = await import(sound)
      const { startFlight } = await import(scene)
      const rate = 48000
      const ctx = new OfflineAudioContext(2, rate * 60, rate)
      const engine = await createAir(ctx, 172981)
      const chapters = [...document.querySelectorAll('.chapter')]
      const controller = new AbortController()
      const draw = await startFlight(
        document.querySelector('#sky canvas'),
        chapters,
        { matches: false },
        controller.signal,
        () => {},
        { engine },
      )
      if (!draw) throw Error('WebGL required for flight automation')
      const stamps = [0, 5.4, 10.4, 16, 21.3, 27, 32.7, 38.2, 43.8, 49.6, 55.2]
      const length = [1.52, 1.31, 1.72, 1.5, 1.58, 1.4, 1.7, 1.34, 1.46, 1.72]
      engine.start(0)
      let part = 0
      for (let i = 0; i < 1800; i++) {
        const t = i / 30
        if (t >= stamps[part + 1]) {
          if ([0, 1, 5, 8].includes(part)) engine.rustle(t)
          part++
        }
        const x = Math.max(
          0,
          Math.min(1, (t - stamps[part]) / (length[part - 1] || 1)),
        )
        const p = part === 0 ? 0 : part - 1 + x * x * (3 - 2 * x)
        draw(1000 * t, p, x < 1, true)
        engine.frame(1000 * t, p, false, t)
      }
      engine.fade(0, 0.95, 59.05)
      controller.abort()
      const result = await ctx.startRendering()
      const out = new Int16Array(result.length * 2)
      let peak = 0,
        energy = 0
      const seconds = new Float64Array(60)
      for (let ch = 0; ch < 2; ch++) {
        const channel = result.getChannelData(ch)
        for (let i = 0; i < channel.length; i++) {
          const v = channel[i]
          peak = Math.max(peak, Math.abs(v))
          energy += v * v
          seconds[Math.floor(i / rate)] += v * v
          out[i * 2 + ch] = Math.round(v * 32767)
        }
      }
      window.wavBytes = new Uint8Array(out.buffer)
      // Catch an early fade or a dropout anywhere between the two ramps.
      for (const [i, sum] of seconds.entries()) {
        const rms = Math.sqrt(sum / (rate * 2))
        if (rms < 0.004 || rms > 0.028)
          throw Error('Unexpected level at ' + i + 's: ' + rms)
      }
      return {
        rate,
        peak,
        rms: Math.sqrt(energy / out.length),
        chapters: chapters.map((n, i) => ({
          id: n.id,
          start: stamps[i],
          arrival: stamps[i] + (length[i - 1] || 0),
          end: stamps[i + 1] || 60,
        })),
      }
    },
    [chunk('scene'), chunk('sound')],
  )
  console.log(schedule)
  assert.equal(schedule.chapters.length, 11)
  assert(schedule.peak < 0.5 && schedule.rms > 0.002)
  const size = schedule.rate * 4 * 60
  const wave = Buffer.alloc(44 + size)
  wave.write('RIFF')
  wave.writeUInt32LE(size + 36, 4)
  wave.write('WAVEfmt ', 8)
  wave.writeUInt32LE(16, 16)
  wave.writeUInt16LE(1, 20)
  wave.writeUInt16LE(2, 22)
  wave.writeUInt32LE(schedule.rate, 24)
  wave.writeUInt32LE(schedule.rate * 4, 28)
  wave.writeUInt16LE(4, 32)
  wave.writeUInt16LE(16, 34)
  wave.write('data', 36)
  wave.writeUInt32LE(size, 40)
  for (let start = 0; start < size; start += 524288) {
    const data = await page.evaluate((start) => {
      let s = ''
      for (let i = start; i < start + 524288; i += 16384)
        s += String.fromCharCode(...wavBytes.subarray(i, i + 16384))
      return btoa(s)
    }, start)
    Buffer.from(data, 'base64').copy(wave, start + 44)
  }
  writeFileSync(folder + 'vol-de-tete.wav', wave)
  writeFileSync(folder + 'timing.json', JSON.stringify(schedule, null, 2))
} finally {
  await browser.close()
}
