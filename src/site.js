export const origin = 'https://victor-morel.com'

export function localized(path, fr) {
  if (!fr) return path
  return path === '/' ? '/fr' : '/fr' + path
}

export function locale(pathname) {
  const path = pathname.toLowerCase().replace(/\/+$/, '') || '/'
  const fr = /^\/fr(?:\/|$)/.test(path)
  return { fr, lang: fr ? 'fr' : 'en', path: fr ? path.slice(3) || '/' : path }
}
