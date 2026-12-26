import { localized } from '../site'
import { Link, useLoaderData, useOutletContext } from 'react-router'
import { articles } from '../data/articles'
import { Reading, ArticleList } from '../components/Reading'

export const handle = {
  metadata: (fr) => [
    fr
      ? 'Blog de Victor Morel — Produits et IA vocale'
      : 'Victor Morel’s blog — Products and voice AI',
    fr
      ? 'Articles sur le développement de produits, l’IA vocale et la montée en charge.'
      : 'Notes on building products, voice AI and scaling software.',
  ],
}

export function loader() {
  return articles
    .map(({ slug, title, description, date, readTime }) => ({
      slug,
      title,
      description,
      date,
      readTime,
    }))
    .sort((a, b) => b.date.localeCompare(a.date))
}

export default function Blog() {
  const items = useLoaderData()
  const { fr } = useOutletContext()
  return (
    <Reading>
      <div className="mast">
        <h1>Blog</h1>
        <p>
          {fr
            ? 'Développement de produits, IA vocale et montée en charge. Articles en anglais.'
            : 'Notes on building products, voice AI and scaling software.'}
        </p>
        <Link className="jump" to={localized('/case/yomimanga', fr)}>
          {fr ? 'Étude de cas' : 'Case study'} · yomimanga ↗
        </Link>
      </div>
      <ArticleList items={items} />
      <div className="links">
        <Link className="jump" to={localized('/about', fr)}>
          {fr ? 'À propos de Victor Morel' : 'About Victor Morel'} ↗
        </Link>
        <a className="jump" href="/rss.xml">
          RSS ↗
        </a>
      </div>
    </Reading>
  )
}
