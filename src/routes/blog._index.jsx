import { Link, useLoaderData, useOutletContext } from 'react-router'
import { articles } from '../data/articles'
import { Reading, ArticleList } from '../components/Reading'

export const handle = {
  metadata: (fr) => [
    'Blog — Victor Morel',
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
        <Link className="jump" to="/case/yomimanga">
          {fr ? 'Étude de cas' : 'Case study'} · yomimanga ↗
        </Link>
      </div>
      <ArticleList items={items} />
    </Reading>
  )
}
