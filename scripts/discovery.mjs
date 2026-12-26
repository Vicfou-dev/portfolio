import { writeFile } from 'node:fs/promises'
import { articles } from '../src/data/articles.js'
import { origin, localized } from '../src/site.js'

const xml = (value) =>
  value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
const posts = [...articles].sort((a, b) => b.date.localeCompare(a.date))
const permalink = (post) => origin + '/blog/' + post.slug

// Editorial dates, never build timestamps. Bump only for substantial changes.
const pages = [
  ['/', '2026-12-26'],
  ['/about', '2026-12-26'],
  ['/blog', '2026-12-26'],
  ['/case/yomimanga', '2026-12-26'],
]

const entries = pages.flatMap(([path, date]) => {
  const en = origin + path
  const fr = origin + localized(path, true)
  return [en, fr].map(
    (url) => `  <url>
    <loc>${url}</loc>
    <lastmod>${path === '/blog' && posts[0]?.date > date ? posts[0].date : date}</lastmod>
    <xhtml:link rel="alternate" hreflang="en" href="${en}" />
    <xhtml:link rel="alternate" hreflang="fr" href="${fr}" />
    <xhtml:link rel="alternate" hreflang="x-default" href="${en}" />
  </url>`,
  )
})
for (const post of posts) {
  entries.push(`  <url>
    <loc>${permalink(post)}</loc>
    <lastmod>${post.updated || post.date}</lastmod>
  </url>`)
}

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${entries.join('\n')}
</urlset>
`

const items = posts.map(
  (post) => `    <item>
      <title>${xml(post.title)}</title>
      <link>${permalink(post)}</link>
      <guid>${permalink(post)}</guid>
      <pubDate>${new Date(post.date).toUTCString()}</pubDate>
      <description>${xml(post.description)}</description>
    </item>`,
)
const rss = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>Victor Morel — Blog</title>
    <link>${origin}/blog</link>
    <atom:link href="${origin}/rss.xml" rel="self" type="application/rss+xml" />
    <description>Notes on building products, voice AI and scaling software.</description>
    <language>en</language>
${items.join('\n')}
  </channel>
</rss>
`

await writeFile(new URL('../public/sitemap.xml', import.meta.url), sitemap)
await writeFile(new URL('../public/rss.xml', import.meta.url), rss)
