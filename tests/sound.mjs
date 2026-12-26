import { chromium } from 'playwright'
import { mkdirSync } from 'node:fs'
import assert from 'node:assert/strict'
import { observeAir, audible, quiet } from './air-probe.mjs'
const url = 'http://127.0.0.1:8942'
const folder = '.wrangler/son/'
mkdirSync(folder, { recursive: true })
const browser = await chromium.launch({
  channel: process.env.CHROME_CHANNEL || 'chrome',
  args: ['--use-angle=metal', '--enable-gpu'],
})
try {
  for (const [w, path] of [
    [390, '/fr'],
    [1440, '/'],
  ]) {
    const p = await browser.newPage({
      viewport: { width: w, height: w === 390 ? 844 : 900 },
      isMobile: w === 390,
      hasTouch: w === 390,
    })
    p.setDefaultTimeout(10000)
    const resources = [],
      errors = []
    p.on('pageerror', (e) => errors.push(e.message))
    p.on('request', (r) => {
      if (/(paper-air\.js|\/sound-.*\.js)/.test(r.url()))
        resources.push(r.url())
    })
    await p.addInitScript(observeAir)
    const load = async () => {
      resources.length = 0
      const response = await p.goto(url + path)
      assert(
        (await response.text()).includes(
          w === 390 ? 'Activer le son' : 'Sound on',
        ),
      )
      await p.waitForSelector('#sky.live, #sky.still')
      await p.waitForTimeout(350)
      assert.equal(resources.length, 0)
      assert(await p.evaluate(() => air === null))
    }
    const snap = (name) =>
      p.screenshot({ path: folder + name + w + '.jpg', quality: 87 })
    await load()
    await p.click('#advance')
    await p.waitForSelector('#powerx.current')
    assert.equal(resources.length, 0)
    await p.click('.brand')
    await p.waitForTimeout(1200)
    await snap('off')
    await p.focus('#sound')
    await p.keyboard.press('Enter')
    await audible(p)
    await snap('on')
    assert.equal(await p.evaluate(() => localStorage.getItem('vm-air')), 'on')
    await p.hover('#advance')
    assert.equal(await p.evaluate(() => air.params.get('touch').value), 0)
    await p.click('#advance')
    await p.waitForFunction(() => air.params.get('rush').value > 0.1)
    await p.waitForSelector('#powerx.current')
    await p.waitForFunction(() => air.params.get('chapter').value > 0.99)
    await p.evaluate(() => {
      window.tabVisibility = (value) => {
        Object.defineProperty(document, 'hidden', { configurable: true, value })
        document.dispatchEvent(new Event('visibilitychange'))
      }
      tabVisibility(true)
    })
    await quiet(p)
    await p.evaluate(() => tabVisibility(false))
    await audible(p)
    await p.click('.languages a[lang=' + (w === 390 ? 'en' : 'fr') + ']')
    await p.waitForSelector('html[lang=' + (w === 390 ? 'en' : 'fr') + ']')
    await audible(p)
    await load()
    await p.click('#advance')
    await audible(p)
    await p.emulateMedia({ reducedMotion: 'reduce' })
    await p.click('#advance')
    await p.waitForTimeout(1000)
    assert(
      await p.evaluate(() =>
        ['wing', 'flock', 'fold', 'lift', 'rush', 'touch', 'pan'].every(
          (k) => Math.abs(air.params.get(k).value) < 0.0001,
        ),
      ),
    )
    await audible(p)
    await p.evaluate(() => scrollTo(0, document.body.scrollHeight))
    await p.waitForSelector('#contact.current')
    resources.length = 0
    await p.click('#contact a[href$="/blog"]')
    await p.waitForSelector('.journal')
    await p.keyboard.press('Tab')
    assert.equal(await p.locator('#sound').count(), 0)
    assert.equal(resources.length, 0)
    assert(await p.evaluate(() => air === null))
    await load()
    await p.click('#sound')
    await audible(p)
    await p.click('#sound')
    await quiet(p)
    assert.equal(await p.evaluate(() => localStorage.getItem('vm-air')), 'off')
    await load()
    await p.keyboard.press('Tab')
    assert.equal(resources.length, 0)
    assert.deepEqual(errors, [])
    console.log(
      w,
      'OK silent first load / gesture / motion / visibility / language / saved setting / reduced motion / blog / opt out',
    )
    await p.close()
  }
} finally {
  await browser.close()
}
