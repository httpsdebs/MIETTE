// Composição CPU. Reutiliza o movimento, os vetores e os recortes da loja.
// Projeção sem giro lateral, papel e sombras aproximados. Não renderiza HTML.
import sharp from 'sharp'
import { build } from 'esbuild'
import { mkdir } from 'node:fs/promises'
const bundle = await build({
  stdin: {
    contents:
      "export {pose} from './src/box-pose';export {template} from './src/box-view'",
    resolveDir: process.cwd(),
  },
  define: { 'import.meta.env.BASE_URL': "'/'" },
  bundle: true,
  format: 'esm',
  write: false,
})
const { pose, template } = await import(
  'data:text/javascript;base64,' +
    Buffer.from(bundle.outputFiles[0].contents).toString('base64')
)
const markup = template()
const vector = (name) =>
  markup
    .match(
      new RegExp('<svg[^>]*class="mb-' + name + '"[^>]*>([\\s\\S]*?)</svg>'),
    )[1]
    .replaceAll('currentColor', '#e69a93')
    .replaceAll('href=', 'xlink:href=')
const w = 324,
  h = Math.round(((w * 0.941) / 3) * 1.09 * 2 + w * 0.0525),
  W = 442,
  H = 396
const svg = (contents, width = w, height = h) =>
  Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${width}" height="${height}">${contents}</svg>`,
  )
const art = (n) => 'public/art/' + n
const cache = new Map()
async function image(n, x, y, width, height) {
  if (!cache.has(n))
    cache.set(
      n,
      (await sharp(art(n), { density: 144 }).png().toBuffer()).toString(
        'base64',
      ),
    )
  return `<image xlink:href="data:image/png;base64,${cache.get(n)}" x="${x}" y="${y}" width="${width}" height="${height}"/>`
}
const mesa = await sharp(art('mesa.webp'))
  .resize(W, H)
  .ensureAlpha()
  .raw()
  .toBuffer()
const paper = (j) =>
  `<defs><pattern id="stripes" width="26" height="8" patternUnits="userSpaceOnUse"><rect width="26" height="8" fill="#f8ddc7"/><rect width="13" height="8" fill="#e4afa0"/></pattern><linearGradient id="garden" x2="1" y2=".7"><stop stop-color="#999867"/><stop offset="1" stop-color="#6a703f"/></linearGradient></defs><rect width="${w}" height="${h}" stroke="${j ? '#6d7149' : '#d69783'}" stroke-width="6" fill="url(#${j ? 'garden' : 'stripes'})"/>`
async function tray(j) {
  let content = `<rect width="${w}" height="${h}" fill="#94654d" stroke="${j ? '#989861' : '#d4997b'}" stroke-width="12"/>`
  for (let i = 0; i < 6; i++) {
    const x = 59 + (i % 3) * 104,
      y = 63 + Math.floor(i / 3) * 113
    content += `<g transform="translate(${x} ${y})"><ellipse rx="50" ry="53" fill="#d3a788"/>`
    for (let k = 0; k < 40; k++)
      content += `<path transform="rotate(${k * 9})" d="M0 -50L4 -49L0 0Z" fill="#f8ddc0"/>`
    content +=
      '</g>' + (await image('slot-' + i + '.webp', x - 54, y - 59, 108, 118))
  }
  return svg(content)
}
async function cover(j, a) {
  let content = paper(j)
  if (a.hinge > 90)
    content +=
      '<g transform="translate(0 -207) scale(1 2.65)">' +
      (await image('mimi.webp', 123, 77, 78, 78)) +
      '</g>'
  else if (j) {
    content +=
      `<g transform="scale(1.08)">${vector('flora')}</g><rect x="81" y="93" width="162" height="48" fill="#f4d891"/>` +
      (await image('logo.svg', 94, 98, 136, 38))
    content += `<g opacity="${a.card}" transform="translate(147 ${192 - 25 * (1 - a.card)}) rotate(${-10 * a.card} 76 27)"><rect width="155" height="54" fill="#fff3df"/><rect width="6" height="54" fill="#e69a93"/>${await image('mimi.webp', 9, 6, 42, 42)}<text x="54" y="32" fill="#492e29" font-size="13" font-style="italic">Com carinho</text></g>`
  } else {
    content += `<defs><linearGradient id="r"><stop stop-color="#b8766f"/><stop offset=".64" stop-color="#f9bcad"/><stop offset="1" stop-color="#da9081"/></linearGradient></defs><rect x="25" y="89" width="162" height="60" rx="39" ry="30" fill="#fff0d7" stroke="#b48b4a" stroke-width="2"/>${await image('logo.svg', 41, 100, 130, 38)}<rect x="230" y="3" width="26" height="${h - 6}" fill="url(#r)"/>`
    content += `<g transform="translate(243 80) scale(${a.bow * 0.66}) translate(-90 -43)">${vector('bow')}</g><g opacity="${Math.min(1, 4 * a.bow)}"><path d="M243 80Q${258 + 13 * a.tug} ${119 - 22 * a.tug} 280 114" stroke="#d48986" fill="none" stroke-width="3"/><g transform="translate(${254 + 8 * a.tug} 113) rotate(${-22 - 10 * a.tug} 22 25)"><rect width="44" height="50" fill="#fff4dd"/><g transform="translate(44 0) scale(-1 1)">${await image('mimi.webp', 2, 5, 40, 40)}</g></g></g>`
  }
  return svg(content, w, h + 28)
}
// Projeta cada linha da textura com a perspectiva CSS de 3300 px.
async function frame(j, t) {
  const a = pose(t, j),
    rad = Math.PI / 180,
    tilt = a.tilt * rad,
    hinge = a.hinge * rad
  const dst = Buffer.from(mesa)
  function project(y, z = 0) {
    const k = 3300 / (3300 - y * Math.sin(tilt) - z * Math.cos(tilt))
    return {
      y:
        H / 2 +
        (a.offset * h) / 100 +
        (y * Math.cos(tilt) - z * Math.sin(tilt)) * k,
      k: k * a.scale,
    }
  }
  async function plane(texture, map, flip = false) {
    const { data, info } = await sharp(texture)
      .ensureAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true })
    for (let row = 0; row < info.height; row++) {
      const p = map(row),
        q = map(row + 1)
      for (
        let y = Math.max(0, Math.round(Math.min(p.y, q.y)));
        y < Math.min(H, Math.round(Math.max(p.y, q.y)));
        y++
      )
        for (let x = 0; x < W; x++) {
          const u = Math.floor((x - W / 2) / p.k + w / 2)
          if (u < 0 || u >= w) continue
          const s = ((flip ? info.height - 1 - row : row) * w + u) * 4,
            d = (y * W + x) * 4
          for (let i = 0; i < 3; i++)
            dst[d + i] += Math.round(
              ((data[s + i] - dst[d + i]) * data[s + 3]) / 255,
            )
        }
    }
  }
  const trayY = (y) => project((y - h / 2 + (h * a.drawer) / 100) * a.scale)
  const base = trayY(h)
  const shadow = await sharp(
    svg(
      `<rect x="${W / 2 - (w * a.scale) / 2 + 6}" y="${trayY(0).y + 23}" width="${w * a.scale}" height="${base.y - trayY(0).y}" fill="#502819" opacity=".48"/>`,
      W,
      H,
    ),
  )
    .blur(13)
    .raw()
    .toBuffer()
  for (let i = 0; i < dst.length; i += 4)
    for (let k = 0; k < 3; k++)
      dst[i + k] += Math.round(
        ((shadow[i + k] - dst[i + k]) * shadow[i + 3]) / 255,
      )
  await plane(
    svg(
      paper(j) + '<rect width="324" height="39" fill="#3e2012" opacity=".38"/>',
      w,
      39,
    ),
    (r) => project((h / 2) * a.scale, -r),
  )
  await plane(await tray(j), trayY)
  if (j)
    await plane(
      svg('<rect x="139" width="46" height="30" fill="#f3c04e"/>', w, 30),
      (y) => trayY(h + y),
    )
  await plane(
    await cover(j, a),
    (r) =>
      project(
        (Math.cos(hinge) * r - h / 2 + (h * a.sleeve) / 100) * a.scale,
        Math.sin(hinge) * r + 2,
      ),
    a.hinge > 90,
  )
  return sharp(dst, { raw: { width: W, height: H, channels: 4 } })
    .png()
    .toBuffer()
}
const stages = [0, 0.29, 0.77, 1],
  width = W * 4,
  height = H * 2 + 105,
  tiles = []
for (const j of [0, 1])
  for (const [i, t] of stages.entries())
    tiles.push({ input: await frame(!!j, t), left: i * W, top: 66 + j * H })
const title = svg(
  `<text x="26" y="42" font-family="serif" font-size="28" fill="#492e29">MIETTE   ·   Ballet e Jardin</text><text x="${width - 30}" y="41" text-anchor="end" font-family="sans-serif" font-size="18" fill="#492e29">Composição CPU com geometria e arte da loja · Sem captura de navegador</text>${['Aberta', 'Fechamento', 'Fita e cartão', 'Pronta'].map((s, i) => `<text x="${W * (i + 0.5)}" y="${height - 12}" text-anchor="middle" font-family="serif" font-size="20" fill="#492e29">${s}</text>`).join('')}`,
  width,
  height,
)
await mkdir('docs/provas', { recursive: true })
await sharp({ create: { width, height, channels: 3, background: '#faf6ef' } })
  .composite([{ input: title }, ...tiles])
  .jpeg({ quality: 93 })
  .toFile('docs/provas/caixa.jpg')
