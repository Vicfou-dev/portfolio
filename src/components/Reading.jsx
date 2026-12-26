import { localized } from '../site'
import { Link, useOutletContext } from 'react-router'
import Header from './Header'

export function Reading({ children }) {
  const { fr } = useOutletContext()
  return (
    <>
      <Header />
      <main className="journal">
        {children}
        <div className="signature">
          <a href={localized('/about', fr)}>Victor Morel · COO, PowerX</a>
          <a href={localized('/', fr) + '#contact'}>
            {fr ? 'Me contacter' : 'Get in touch'} ↗
          </a>
        </div>
      </main>
    </>
  )
}

export function Byline({ article }) {
  const { fr } = useOutletContext()
  const date = new Intl.DateTimeFormat(fr ? 'fr-FR' : 'en-US', {
    dateStyle: 'long',
    timeZone: 'UTC',
  }).format(new Date(article.date))
  return (
    <span className="byline">
      <time dateTime={article.date}>{date}</time> · {article.readTime}{' '}
      {fr ? 'de lecture' : 'read'}
    </span>
  )
}

export function ArticleList({ items }) {
  const { fr } = useOutletContext()
  return (
    <div className="articles">
      {items.map((a) => (
        <Link key={a.slug} to={localized('/blog/' + a.slug, fr)}>
          <Byline article={a} />
          <div lang="en">
            <h2>{a.title}</h2>
            <p>{a.description}</p>
          </div>
          <span aria-hidden="true">↗</span>
        </Link>
      ))}
    </div>
  )
}
