import { chromium } from 'playwright'
import assert from 'node:assert/strict'
const browser = await chromium.launch({
  channel: process.env.CHROME_CHANNEL || 'chrome',
})
const url = 'http://127.0.0.1:8942'
try {
  for (const width of [390, 1440])
    for (const javaScriptEnabled of [false, true]) {
      const p = await browser.newPage({
        javaScriptEnabled,
        viewport: { width, height: width === 390 ? 844 : 900 },
        isMobile: width === 390,
        hasTouch: width === 390,
        reducedMotion: 'reduce',
      })
      p.setDefaultTimeout(8000)
      for (const fr of [false, true]) {
        const root = fr ? '/fr' : ''
        for (const path of ['/', '/about']) {
          const res = await p.goto(
            url + (path === '/' ? root || '/' : root + path),
          )
          assert.equal(res.status(), 200)
          const links = p.locator('a[href^="https://wa.me/"]')
          assert.equal(await links.count(), 2)
          for (const link of await links.all()) {
            const href = new URL(await link.getAttribute('href'))
            assert.equal(href.pathname, '/33631439810')
            assert.equal(
              href.searchParams.get('text'),
              fr
                ? 'Bonjour Victor, je viens de victor-morel.com.'
                : 'Hi Victor, I found you on victor-morel.com.',
            )
            assert.equal(await link.getAttribute('target'), '_blank')
            assert.equal(await link.getAttribute('rel'), 'noopener')
            assert.match(
              await link.getAttribute('aria-label'),
              /Victor.*WhatsApp/,
            )
          }
          assert(!/33631439810/.test(await p.locator('body').innerText()))
          assert(
            !/33631439810/.test(
              await p
                .locator('script[type="application/ld+json"]')
                .textContent(),
            ),
          )
          const action = p.locator('header .whatsapp')
          const bounds = await action.boundingBox()
          assert(bounds.y > 0 && bounds.y < 110)
          if (path === '/' && javaScriptEnabled) {
            await p.evaluate(() => scrollTo(0, document.body.scrollHeight))
            await p.waitForSelector('#contact.current')
            await p.waitForSelector('#sky.live,#sky.still')
            assert((await action.boundingBox()).y < 110)
            await p.screenshot({
              path: '.wrangler/contact-' + width + (fr ? 'fr' : 'en') + '.jpg',
            })
            await p.evaluate(() =>
              Object.defineProperty(navigator, 'clipboard', {
                value: { writeText: async (s) => (window.copied = s) },
              }),
            )
            await p.click('#contact .email-copy button')
            assert.equal(
              await p.evaluate(() => window.copied),
              'victormorel.pro@gmail.com',
            )
          }
        }
      }
      console.log(width, javaScriptEnabled, 'EN/FR OK')
      await p.close()
    }
} finally {
  await browser.close()
}
