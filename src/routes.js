import { route } from '@react-router/dev/routes'

export default [
  route('fr?', 'routes/home.jsx'),
  route('fr?/about', 'routes/about.jsx'),
  route('fr?/case/yomimanga', 'routes/case.yomimanga.jsx'),
  route('fr?/blog', 'routes/blog._index.jsx'),
  route('fr?/blog/:slug', 'routes/blog.$slug.jsx'),
  route('*', 'routes/not-found.jsx'),
]
