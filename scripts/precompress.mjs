import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { brotliCompressSync, constants, gzipSync } from 'node:zlib'

const dir = process.argv[2]
if (!dir) throw new Error('Expected a build directory')

// Compress once at release time, not on the first request from each device.
const html = readFileSync(join(dir, 'index.html'), 'utf8')
const entry = new Set([...html.matchAll(/(?:src|href)="\/(assets\/[^"]+\.js)"/g)].map(m => m[1]))
const size = { raw: 0, gzip: 0, brotli: 0 }

for (const name of readdirSync(dir, { recursive: true })) {
  if (!/\.(?:html|css|js|svg)$/.test(name)) continue
  const path = join(dir, name)
  const data = readFileSync(path)
  const gzip = gzipSync(data, { level: 9 })
  const brotli = brotliCompressSync(data, {
    params: { [constants.BROTLI_PARAM_QUALITY]: 8 },
  })
  if (gzip.length < data.length) writeFileSync(`${path}.gz`, gzip)
  if (brotli.length < data.length) writeFileSync(`${path}.br`, brotli)
  if (entry.has(name.replaceAll('\\', '/'))) {
    size.raw += data.length
    size.gzip += Math.min(data.length, gzip.length)
    size.brotli += Math.min(data.length, brotli.length)
  }
}
console.log(`Initial JavaScript (${entry.size} files, bytes):`, size)
