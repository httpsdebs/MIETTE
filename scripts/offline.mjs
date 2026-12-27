import {
  readFileSync as read,
  readdirSync,
  mkdirSync,
  writeFileSync,
} from 'node:fs'
import assert from 'node:assert/strict'
const art = {}
for (const file of readdirSync('dist/art')) {
  const mime = file.endsWith('.svg') ? 'image/svg+xml' : 'image/webp'
  art[file] = 'data:' + mime + ';base64,' + read('dist/art/' + file, 'base64')
}
const load = (name) => read('dist/' + name.replace(/^\/MIETTE\//, ''), 'utf8')
let html = load('index.html')
const main = load(html.match(/<script [^>]*src="([^"]+)"/)[1]).replaceAll(
  'import.meta.url',
  'document.baseURI',
)
const style = load(html.match(/<link rel="stylesheet" [^>]*href="([^"]+)"/)[1])
new Function(main)
assert(!/url\(["']?(?:\.|\/|https?:)/.test(style))
html = html
  .replace(/<script [^>]*><\/script>/, '')
  .replace(/<link rel="stylesheet"[^>]+>/, () => '<style>' + style + '</style>')
  .replace(/<link rel="preload"[^>]+>/g, '')
  .replace(/"\/MIETTE\/art\/([^"]+)"/g, (_, k) => {
    assert(art[k])
    return '"' + art[k] + '"'
  })
  .replace(
    '</body>',
    () =>
      '<script>globalThis.mietteAssets=' +
      JSON.stringify(art) +
      '</script>\n<script type="module">' +
      main.replace(/<\/script/gi, '<\\/script') +
      '</script></body>',
  )
assert(
  !/<(?:link|img|script)\b[^>]+(?:href|src)="(?!data:)/.test(
    html.split('<script>')[0],
  ),
)
mkdirSync('entrega', { recursive: true })
writeFileSync('entrega/MIETTE.html', html)
console.log(
  'MIETTE.html •',
  Object.keys(art).length,
  'recursos incorporados •',
  Buffer.byteLength(html),
  'bytes',
)
const tour = load('../scripts/tour.js')
new Function(tour)
writeFileSync(
  'entrega/MIETTE-percurso.html',
  html.replace(
    '</body>',
    () => '<script type="module">' + tour + '</script></body>',
  ),
)
