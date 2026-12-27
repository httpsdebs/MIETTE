// A opção [visual] também inclui no log uma prancha JPEG por grupo de capturas públicas.
// Os arquivos originais permanecem no artefato do Playwright.
import sharp from 'sharp'
import { existsSync } from 'node:fs'
const mobile = [
  'cena-0',
  'cena-60',
  'cena-100',
  'embalagens',
  'montagem',
  'ballet',
  'jardin',
  'cartao',
]
for (const [name, shots, columns, w, h] of [
  ['mobile', mobile.map((id) => '390-' + id), 4, 260, 563],
  [
    'desktop',
    ['cena-0', 'cena-100', 'montagem', 'ballet'].map((id) => '1440-' + id),
    2,
    562,
    351,
  ],
  [
    'layout',
    ['320-cena-0', '430-cena-0', '768-cena-0', '844-cena-0'],
    4,
    230,
    418,
  ],
]) {
  const layers = []
  for (const [i, id] of shots.entries()) {
    const file = 'docs/navegador/' + id + '.png'
    if (!existsSync(file)) continue
    layers.push({
      input: await sharp(file)
        .resize(w, h, { fit: 'contain', background: '#492e29' })
        .png()
        .toBuffer(),
      left: (i % columns) * w,
      top: Math.floor(i / columns) * h,
    })
  }
  if (!layers.length) continue
  const bytes = await sharp({
    create: {
      width: w * columns,
      height: h * Math.ceil(shots.length / columns),
      channels: 3,
      background: '#492e29',
    },
  })
    .composite(layers)
    .jpeg({ quality: 72 })
    .toBuffer()
  await sharp(bytes).toFile('docs/navegador/' + name + '.jpg')
  console.log('::group::' + name + ' • JPEG base64')
  for (const block of bytes.toString('base64').match(/.{1,3000}/g))
    console.log('MIETTE-' + name + ' ' + block)
  console.log('::endgroup::')
}
