// A publicação nativa por branch lê index.html na raiz. O workflow usa dist/.
import {
  readFileSync,
  writeFileSync,
  mkdirSync,
  copyFileSync,
  readdirSync,
  rmSync,
} from 'node:fs'
import assert from 'node:assert/strict'
import { resolve } from 'node:path'
const base = '/MIETTE/'
const html = readFileSync('dist/index.html', 'utf8')
const root = html
  .replace(
    '<html lang="pt-BR">',
    '<html lang="pt-BR" data-art="/MIETTE/public/art/">',
  )
  .replaceAll('"/MIETTE/art/', '"/MIETTE/public/art/')
const files = readdirSync('dist/assets')
mkdirSync('assets', { recursive: true })
for (const old of readdirSync('assets')) {
  if (/^index-[\w-]+\.(css|js)$/.test(old) && !files.includes(old))
    rmSync('assets/' + old)
}
for (const file of files) copyFileSync('dist/assets/' + file, 'assets/' + file)
writeFileSync('index.html', root)
for (const [dir, text, art] of [
  ['dist', html, 'art'],
  ['.', root, 'public/art'],
]) {
  for (const [, url] of text.matchAll(/(?:src|href)="([^"#]+)"/g)) {
    assert(url.startsWith(base), url)
    assert(readFileSync(resolve(dir, url.slice(base.length))).length > 0, url)
  }
  const entries = readdirSync('public/art')
  for (const f of entries)
    assert.deepEqual(
      readFileSync(dir + '/' + art + '/' + f),
      readFileSync('public/art/' + f),
    )
  console.log(
    dir,
    entries.length,
    'arquivos de arte e caminhos do HTML verificados',
  )
}
for (const file of files.filter((f) => f.endsWith('.css'))) {
  const css = readFileSync('dist/assets/' + file, 'utf8')
  for (const [, url] of css.matchAll(/url\(["']?([^)"']+)/g))
    assert(url.startsWith('data:') || url.startsWith('#'), url.slice(0, 80))
}
assert(
  files.some(
    (f) =>
      f.endsWith('.js') &&
      readFileSync('dist/assets/' + f, 'utf8').includes('/MIETTE/'),
  ),
)
