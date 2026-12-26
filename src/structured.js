import { origin, localized } from './site'

export const image = origin + '/og-coo.jpg'
const victor = { '@id': origin + '/#victor' }
const site = { '@id': origin + '/#website' }

export function structured({ path, fr, url, title, description, article }) {
  const language = fr && !article ? 'fr' : 'en'
  const profile = path === '/' || path === '/about'
  const blog = path === '/blog'
  const post = article || path === '/case/yomimanga'
  const person = {
    '@type': 'Person',
    ...victor,
    name: 'Victor Morel',
    url: origin + '/about',
    jobTitle: 'COO',
    worksFor: {
      '@type': 'Organization',
      name: 'PowerX',
      url: 'https://www.powerx.one/',
    },
    alumniOf: { '@type': 'EducationalOrganization', name: 'EPSI' },
    homeLocation: { '@type': 'City', name: 'Paris' },
    nationality: { '@type': 'Country', name: 'France' },
    knowsLanguage: ['fr', 'en'],
    sameAs: [
      'https://www.linkedin.com/in/victor-morel-pro',
      'https://github.com/Vicfou-dev',
    ],
  }
  const page = {
    '@type': profile ? 'ProfilePage' : blog ? 'CollectionPage' : 'WebPage',
    '@id': url + '#page',
    url,
    name: title,
    description,
    inLanguage: language,
    isPartOf: site,
    mainEntity: profile
      ? victor
      : post
        ? { '@id': url + '#article' }
        : undefined,
  }
  const graph = [
    person,
    {
      '@type': 'WebSite',
      ...site,
      url: origin + '/',
      name: 'Victor Morel',
      inLanguage: ['en', 'fr'],
      publisher: victor,
    },
    page,
  ]
  if (post) {
    graph.push({
      '@type': 'Article',
      '@id': url + '#article',
      url,
      image,
      headline: article?.title || 'yomimanga',
      description,
      datePublished: article?.date,
      keywords: article?.tags,
      inLanguage: language,
      author: victor,
      mainEntityOfPage: { '@id': page['@id'] },
    })
  }
  if (blog || article) {
    const french = language === 'fr'
    const trail = [
      ['Victor Morel', origin + localized('/', french)],
      ['Blog', origin + localized('/blog', french)],
    ]
    if (article) trail.push([article.title, url])
    page.breadcrumb = { '@id': url + '#breadcrumb' }
    graph.push({
      '@type': 'BreadcrumbList',
      ...page.breadcrumb,
      itemListElement: trail.map(([name, item], i) => ({
        '@type': 'ListItem',
        position: i + 1,
        name,
        item,
      })),
    })
  }
  return JSON.stringify({
    '@context': 'https://schema.org',
    '@graph': graph,
  }).replaceAll('<', '\\u003c')
}
