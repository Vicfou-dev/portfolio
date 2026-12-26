import { localized } from '../site'
import { Link, redirect, useLoaderData, useOutletContext } from 'react-router'
import { articles, getArticle } from '../data/articles'
import { Reading, Byline, ArticleList } from '../components/Reading'

// Withdrawn articles. Their old links lead to the blog.
const withdrawn = ['product-engineering-2026']

export function loader({ params }) {
  if (withdrawn.includes(params.slug)) return redirect('/blog', 301)
  const article = getArticle(params.slug)
  if (!article) throw new Response('Not Found', { status: 404 })
  const others = articles
    .filter((a) => a !== article)
    .slice(0, 2)
    .map(({ slug, title, description, date, readTime }) => ({
      slug,
      title,
      description,
      date,
      readTime,
    }))
  return { article, others }
}

export default function Post() {
  const { article, others } = useLoaderData()
  const { fr } = useOutletContext()
  return (
    <Reading>
      <div className="story">
        <Link className="jump" to={localized('/blog', fr)}>
          ← {fr ? 'Tous les articles' : 'All articles'}
        </Link>
        <h1 lang="en">{article.title}</h1>
        <p className="lead" lang="en">
          {article.description}
        </p>
        <div className="credits">
          <Link to={localized('/about', fr)}>Victor Morel</Link> ·{' '}
          <Byline article={article} />
        </div>
        <article
          lang="en"
          className="body-copy"
          dangerouslySetInnerHTML={{ __html: article.content }}
        />
        <p lang="en" className="tags">
          {article.tags.join(' · ')}
        </p>
      </div>
      <h2 className="more">{fr ? 'À lire aussi' : 'More articles'}</h2>
      <ArticleList items={others} />
    </Reading>
  )
}
