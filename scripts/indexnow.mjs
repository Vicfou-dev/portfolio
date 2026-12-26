// Manual post-publication step only. Never import this script from the build.
import { readFile, readdir } from 'node:fs/promises'
import { origin } from '../src/site.js'

const root = new URL('../public/', import.meta.url)
const keys = (await readdir(root)).filter((file) =>
  /^[a-f0-9]{32}\.txt$/.test(file),
)
if (keys.length !== 1) throw new Error('Expected one IndexNow key file')
const key = keys[0].slice(0, -4)
const keyLocation = origin + '/' + keys[0]
const sitemap = await readFile(new URL('sitemap.xml', root), 'utf8')
const urlList = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(
  (match) => match[1],
)
if (!urlList.length || urlList.some((url) => new URL(url).origin !== origin)) {
  throw new Error('Check the canonical URLs in public/sitemap.xml')
}
const proof = await fetch(keyLocation, { redirect: 'error' })
if (!proof.ok || (await proof.text()).trim() !== key) {
  throw new Error('Publish the matching key before submitting URLs')
}
const response = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify({
    host: new URL(origin).host,
    key,
    keyLocation,
    urlList,
  }),
})
if (!response.ok)
  throw new Error(
    `IndexNow returned ${response.status}: ${await response.text()}`,
  )
console.log(
  `IndexNow received ${urlList.length} URLs (HTTP ${response.status})`,
)
