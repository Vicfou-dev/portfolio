import { createRequestHandler } from 'react-router'
import * as build from '../build/server/index.js'

// Workers Static Assets serves matching files before invoking this handler.
const handler = createRequestHandler(build, 'production')
export default { fetch: (request) => handler(request) }
