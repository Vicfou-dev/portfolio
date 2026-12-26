import {
  Links,
  Outlet,
  Scripts,
  ScrollRestoration,
  useLoaderData,
  useMatches,
  useRouteError,
  isRouteErrorResponse,
} from 'react-router'
import { useState } from 'react'
import './index.css'
import './reading.css'

const origin = 'https://victor-morel.com'
const image = origin + '/og-image.png'
const person = {
  '@type': 'Person',
  '@id': origin + '/#victor',
  name: 'Victor Morel',
  jobTitle: 'COO',
  worksFor: {
    '@type': 'Organization',
    name: 'PowerX',
    url: 'https://www.powerx.one',
  },
  homeLocation: { '@type': 'City', name: 'Paris' },
  nationality: 'French',
  url: origin + '/',
  sameAs: [
    'https://github.com/Vicfou-dev',
    'https://www.linkedin.com/in/victor-morel-pro',
  ],
}

export function loader({ request }) {
  return /(?:^|;\s*)vm-lang=fr(?:;|$)/.test(request.headers.get('Cookie') || '')
    ? 'fr'
    : 'en'
}

function Metadata({ lang, route }) {
  const fr = lang === 'fr'
  const url = origin + route.pathname
  const article = route.data?.article
  const isArticle = article || route.pathname === '/case/yomimanga'
  const [title, description] = article
    ? [article.title + ' | Victor Morel', article.description]
    : (route.handle?.metadata(fr) ??
      (fr
        ? [
            'Victor Morel — COO de PowerX · Paris',
            'Victor Morel, COO de PowerX à Paris. Co-fondateur et ex-CTO de Talkr.ai, startup française d’IA vocale.',
          ]
        : [
            'Victor Morel — COO at PowerX · Paris',
            'Victor Morel, COO at PowerX in Paris. Co-founder and former CTO at Talkr.ai, a French voice AI startup.',
          ]))
  const graph = [person]
  if (isArticle)
    graph.push({
      '@type': 'Article',
      url,
      image,
      headline: article?.title || title,
      description,
      datePublished: article?.date,
      keywords: article?.tags,
      inLanguage: article ? 'en' : lang,
      author: { '@id': person['@id'] },
    })
  return (
    <>
      <title>{title}</title>
      <meta name="description" content={description} />
      <meta name="author" content="Victor Morel" />
      <link rel="canonical" href={url} />
      <meta property="og:site_name" content="Victor Morel — COO, PowerX" />
      <meta property="og:type" content={isArticle ? 'article' : 'website'} />
      <meta property="og:url" content={url} />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:image" content={image} />
      <meta property="og:image:width" content="1200" />
      <meta property="og:image:height" content="630" />
      <meta property="og:image:alt" content="Victor Morel, COO, PowerX" />
      {article && (
        <meta property="article:published_time" content={article.date} />
      )}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={title} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={image} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@graph': graph,
          }).replaceAll('<', '\\u003c'),
        }}
      />
    </>
  )
}

export default function Root() {
  const initial = useLoaderData()
  const [lang, setLang] = useState(initial)
  const route = useMatches().at(-1)
  function choose(value) {
    document.cookie =
      'vm-lang=' + value + '; Path=/; Max-Age=31536000; SameSite=Lax'
    setLang(value)
  }
  return (
    <html lang={lang} className={route.pathname === '/' ? 'flight' : 'reading'}>
      <head>
        <meta charSet="utf-8" />
        <meta
          name="viewport"
          content="width=device-width, initial-scale=1, viewport-fit=cover"
        />
        <meta name="theme-color" content="#f6f5f1" />
        <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
        <link rel="apple-touch-icon" href="/icon-512.png" />
        <link rel="manifest" href="/manifest.webmanifest" />
        <link
          rel="preload"
          href="/dm-sans-600.woff2"
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
        <Metadata lang={lang} route={route} />
        <Links />
      </head>
      <body>
        <Outlet context={{ lang, choose, fr: lang === 'fr' }} />
        {route.pathname !== '/' && <ScrollRestoration />}
        <Scripts />
      </body>
    </html>
  )
}

export function ErrorBoundary() {
  const error = useRouteError()
  const title =
    isRouteErrorResponse(error) && error.status === 404
      ? 'Page not found'
      : 'Something went wrong'
  return (
    <html lang="en">
      <head>
        <title>{title}</title>
        <meta name="robots" content="noindex" />
        <Links />
      </head>
      <body>
        <main className="journal">
          <h1>{title}</h1>
          <a href="/">Victor Morel</a> · <a href="/blog">Blog</a>
        </main>
        <Scripts />
      </body>
    </html>
  )
}
