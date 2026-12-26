import { renderToReadableStream } from 'react-dom/server.browser'
import { ServerRouter } from 'react-router'

export default async function handleRequest(request, status, headers, context) {
  const stream = await renderToReadableStream(
    <ServerRouter context={context} url={request.url} />,
    { signal: request.signal },
  )
  headers.set('Content-Type', 'text/html; charset=utf-8')
  headers.set('Cache-Control', 'private, no-cache')
  headers.append('Vary', 'Cookie')
  return new Response(stream, { headers, status })
}
