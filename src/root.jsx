import {
  Links,
  Outlet,
  Scripts,
  ScrollRestoration,
  useLocation,
  useMatches,
  useRouteError,
  isRouteErrorResponse,
} from 'react-router'
import { origin, locale, localized } from './site'
import { image, structured } from './structured'
import './index.css'
import './reading.css'

function Artwork({ lang }) {
  const alt =
    lang === 'fr'
      ? 'Victor Morel, COO, PowerX — un oiseau en papier vermillon déploie ses ailes sur fond encre.'
      : 'Victor Morel, COO, PowerX — a vermilion paper bird spreads its wings against an ink-black background.'
  return (
    <>
      <meta name="theme-color" content="#f6f5f1" />
      <link
        rel="icon"
        type="image/x-icon"
        href="/favicon.ico"
        sizes="16x16 32x32 48x48"
      />
      <link rel="icon" type="image/png" href="/icon-192.png" sizes="192x192" />
      <link rel="icon" type="image/svg+xml" href="/favicon.svg" sizes="any" />
      <link
        rel="apple-touch-icon"
        href="/apple-touch-icon.png"
        sizes="180x180"
      />
      <link rel="manifest" href="/manifest.webmanifest" />
      <link
        rel="preload"
        href="/dm-sans-600.woff2"
        as="font"
        type="font/woff2"
        crossOrigin="anonymous"
      />
      <link
        rel="preload"
        href="/dm-sans.woff2"
        as="font"
        type="font/woff2"
        crossOrigin="anonymous"
      />
      <link
        rel="alternate"
        type="application/rss+xml"
        title="Victor Morel — Blog"
        href="/rss.xml"
      />
      <meta property="og:image" content={image} />
      <meta property="og:image:type" content="image/jpeg" />
      <meta property="og:image:width" content="1200" />
      <meta property="og:image:height" content="630" />
      <meta property="og:image:alt" content={alt} />
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:image" content={image} />
      <meta name="twitter:image:alt" content={alt} />
    </>
  )
}

function Metadata({ lang, route, path }) {
  const fr = lang === 'fr'
  const article = route.data?.article
  // Posts have translated navigation but only one editorial language.
  const url = origin + localized(path, fr && !article)
  const isArticle = article || path === '/case/yomimanga'
  const [title, description] = article
    ? [
        article.title + (fr ? ' | Blog de Victor Morel' : ' | Victor Morel'),
        (fr ? 'Article en anglais. ' : '') + article.description,
      ]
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
  return (
    <>
      <title>{title}</title>
      <meta name="description" content={description} />
      <meta name="author" content="Victor Morel" />
      <link rel="canonical" href={url} />
      {!article && (
        <>
          <link rel="alternate" hrefLang="en" href={origin + path} />
          <link
            rel="alternate"
            hrefLang="fr"
            href={origin + localized(path, true)}
          />
          <link rel="alternate" hrefLang="x-default" href={origin + path} />
        </>
      )}
      <meta property="og:locale" content={fr && !article ? 'fr_FR' : 'en_US'} />
      <meta property="og:site_name" content="Victor Morel — COO, PowerX" />
      <meta property="og:type" content={isArticle ? 'article' : 'website'} />
      <meta property="og:url" content={url} />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      {article && (
        <meta property="article:published_time" content={article.date} />
      )}
      <meta name="twitter:title" content={title} />
      <meta name="twitter:description" content={description} />
      <Artwork lang={lang} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: structured({ path, fr, url, title, description, article }),
        }}
      />
    </>
  )
}

export default function Root() {
  const route = useMatches().at(-1)
  const context = locale(useLocation().pathname)
  const { lang, path } = context
  return (
    <html lang={lang} className={path === '/' ? 'flight' : 'reading'}>
      <head>
        <meta charSet="utf-8" />
        <meta
          name="viewport"
          content="width=device-width, initial-scale=1, viewport-fit=cover"
        />
        <Metadata lang={lang} route={route} path={path} />
        <Links />
      </head>
      <body>
        <Outlet context={context} />
        {path !== '/' && <ScrollRestoration />}
        <Scripts />
      </body>
    </html>
  )
}

export function ErrorBoundary() {
  const error = useRouteError()
  const { lang, fr } = locale(useLocation().pathname)
  const title =
    isRouteErrorResponse(error) && error.status === 404
      ? fr
        ? 'Page introuvable'
        : 'Page not found'
      : fr
        ? 'Une erreur est survenue'
        : 'Something went wrong'
  return (
    <html lang={lang} className="reading">
      <head>
        <meta charSet="utf-8" />
        <meta
          name="viewport"
          content="width=device-width, initial-scale=1, viewport-fit=cover"
        />
        <title>{title}</title>
        <meta property="og:title" content={title} />
        <meta name="twitter:title" content={title} />
        <Artwork lang={lang} />
        <meta name="robots" content="noindex" />
        <Links />
      </head>
      <body>
        <main className="journal">
          <div className="mast error-page">
            <h1>{title}</h1>
            <div className="links">
              <a className="jump" href={localized('/', fr)}>
                Victor Morel
              </a>{' '}
              ·{' '}
              <a className="jump" href={localized('/blog', fr)}>
                Blog
              </a>
            </div>
          </div>
        </main>
        <Scripts />
      </body>
    </html>
  )
}
