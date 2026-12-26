// Match unknown URLs so the root loader still supplies the visitor's language.
export function loader() {
  throw new Response('Not Found', { status: 404 })
}

export default function NotFound() {
  return null
}
