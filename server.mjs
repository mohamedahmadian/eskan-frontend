import { existsSync, realpathSync } from 'node:fs'
import { createServer } from 'node:http'
import { createProxyServer } from 'http-proxy-3'
import sirv from 'sirv'

// Resolve once so switching the release symlink cannot mix files mid-request.
const current = realpathSync('.production/current')
const options = {
  gzip: true,
  brotli: true,
  etag: true,
  setHeaders(res, pathname) {
    res.setHeader('Cache-Control', pathname.startsWith('/assets/')
      ? 'public, max-age=31536000, immutable'
      : 'no-cache')
  },
}
const serve = sirv(current, { ...options, single: true, ignores: [/^\/assets\//] })
const previous = existsSync('.production/previous')
  ? sirv(realpathSync('.production/previous'), options)
  : null
const api = createProxyServer({ target: 'http://127.0.0.1:5000', changeOrigin: true })

createServer((req, res) => {
  if (/^\/api(?:[/?]|$)/.test(req.url)) {
    api.web(req, res, () => {
      if (res.headersSent) return res.destroy()
      res.writeHead(502).end()
    })
    return
  }
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.writeHead(405, { Allow: 'GET, HEAD' }).end()
    return
  }
  serve(req, res, () => {
    // Tabs opened before the last release may still request its lazy chunks.
    if (previous && req.url.startsWith('/assets/')) return previous(req, res)
    res.writeHead(404).end()
  })
}).listen(5173, '127.0.0.1')
