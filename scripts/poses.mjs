// Simulação de camadas em CPU. Não inicia navegador, não avalia CSS, hit testing ou FPS.
import sharp from 'sharp'
import { transformSync } from 'esbuild'
import { readFileSync, mkdirSync } from 'node:fs'

mkdirSync('docs/provas', { recursive: true })
const source = readFileSync('src/scene.ts', 'utf8')
const geometry = source.slice(
  source.indexOf('type Pose'),
  source.indexOf('const path'),
)
const { code } = transformSync(geometry + '\nexport {ease,compact,clamp}', {
  loader: 'ts',
  format: 'esm',
})
const { frame, ease, compact, clamp, fragment, openingMask } = await import(
  'data:text/javascript;base64,' + Buffer.from(code).toString('base64')
)
const assets = {}
for (const name of [
  'base',
  'crown',
  'bow',
  'heart',
  'lid',
  'foot',
  'cream',
  'nut',
  'chip',
  'crumb',
  'jasmine',
  'flower',
  'table',
  'light',
  'lace',
]) {
  const { data, info } = await sharp('public/art/scene-' + name + '.webp')
    .png()
    .toBuffer({ resolveWithObject: true })
  assets[name] = {
    href: 'data:image/png;base64,' + data.toString('base64'),
    ratio: info.height / info.width,
  }
}
const svg = (w, h, inner) =>
  Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${w}" height="${h}">${inner}</svg>`,
  )
const image = (name, x, y, w, h = w * assets[name].ratio, opacity = 1) =>
  `<image xlink:href="${assets[name].href}" x="${x}" y="${y}" width="${w}" height="${h}" opacity="${opacity}" preserveAspectRatio="none"/>`
function plate(w, h, p, caption = false) {
  const header =
    w <= 720
      ? Math.max(58, Math.min(78, h * 0.086))
      : Math.max(66, Math.min(98, w * 0.07))
  const mobile = compact(w, h),
    room = h - header,
    garden = ease(p, 0.12, 0.4),
    open = ease(p, 0.45, 0.75)
  const poses = frame(p, w, h, header)
  const edge = ease(p, 0.446, 0.507)
  function piece(name, [x, y, d, angle, opacity] = poses[name]) {
    if (!opacity) return ''
    const height = d * assets[name].ratio
    const masked = name === 'heart' && edge > 0 && edge < 1
    return `<g transform="translate(${x} ${y}) rotate(${angle})" ${masked ? 'mask="url(#edge)"' : ''}>${image(name, -d / 2, -height / 2, d, height, masked ? 1 : opacity)}</g>`
  }
  const lace = mobile ? 0.32 * w : Math.min(0.21 * w, h * 0.48)
  const table = mobile ? 0.27 * room : Math.min(0.12 * w, 0.2 * room)
  const jasmine = mobile ? 0.37 * w : Math.min(0.24 * w, 0.46 * h)
  const flower = mobile ? 0.34 * w : Math.min(0.2 * w, 0.42 * h)
  const tile = table / assets.table.ratio
  const bg = (id, cx, cy, a, b, c) =>
    `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="78%"><stop stop-color="${a}"/><stop offset=".58" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></radialGradient>`
  const mask = openingMask(p, poses.heart)
  const seam = mask.seam - mask.softness / 2
  const defs = `<defs>
 <clipPath id="under"><polygon points="0,${seam} ${w},${seam - mask.slope * w} ${w},${h} 0,${h}"/></clipPath>
 <clipPath id="food"><ellipse cx="${mask.x}" cy="${mask.y}" rx="${mask.rx}" ry="${mask.ry}"/></clipPath>
 ${bg('wall', '.37', '.47', '#f9e3d3', '#e1c3b1', '#b28a71')}
 ${bg('garden', '.63', '.53', '#e6e9ce', '#d5dbad', '#899268')}
 <linearGradient id="fade" x1="0" x2=".21" y1="0" y2="1"><stop offset="${clamp(1 - edge * 1.19)}" stop-color="white"/><stop offset="${clamp(1.19 - edge * 1.19)}" stop-color="black"/></linearGradient>
 <mask id="edge"><rect x="${-poses.heart[2] / 2}" y="${-poses.heart[2] * 0.25}" width="${poses.heart[2]}" height="${poses.heart[2] * 0.5}" fill="url(#fade)"/></mask>
 <clipPath id="reveal"><ellipse cx="${0.03 * w}" cy="${h * 1.03}" rx="${garden * 1.6 * w}" ry="${garden * 1.34 * h}"/></clipPath>
 </defs>`
  const backdrop = (id) =>
    `<rect width="${w}" height="${h}" fill="url(#${id})"/>${image('light', 0, 0, w, h, id === 'wall' ? 0.76 : 0.62)}`
  const cover =
    garden === 1
      ? ''
      : backdrop('wall') +
        Array.from({ length: Math.ceil(w / tile) }, (_, i) =>
          image('table', i * tile, h - table, tile),
        ).join('') +
        image(
          'lace',
          w - lace + w * (mobile ? 0.03 : 0.01),
          mobile ? 0 : -0.05 * h,
          lace,
          h * (mobile ? 0.81 : 1.07),
        ) +
        piece('base') +
        piece('bow')
  const gardenLayer =
    garden === 0
      ? ''
      : `<g opacity="${garden}" ${garden < 1 ? 'clip-path="url(#reveal)"' : ''}>${backdrop('garden')}${image('jasmine', -0.01 * w, header - 2, jasmine)}${image('flower', -0.01 * w, h * (mobile ? 0.91 : 1.02) - flower * assets.flower.ratio, flower)}</g>`
  const [x, y, d] = poses.heart
  const particles = []
  for (let i = 0; i < 30 && open > 0; i++) {
    particles.push(
      piece(
        i % 6 === 0 ? 'nut' : i % 5 === 0 ? 'chip' : 'crumb',
        fragment(i, open, poses.heart),
      ),
    )
  }
  const bar = caption ? 34 : 0
  const label = caption
    ? 'MIETTE   ·   SIMULAÇÃO CPU   ·   ' + Math.round(p * 100) + '%'
    : Math.round(p * 100) + '%'
  return sharp(
    svg(
      w,
      h + bar,
      defs +
        cover +
        gardenLayer +
        (p < 0.54 ? '<g clip-path="url(#food)">' : '<g>') +
        (p >= 0.441 && p < 0.507 ? '<g clip-path="url(#under)">' : '<g>') +
        ['cream', 'foot', 'lid'].map((name) => piece(name)).join('') +
        particles.join('') +
        '</g></g>' +
        piece('heart') +
        piece('crown') +
        `<rect y="${h}" width="${w}" height="${bar}" fill="#492e29"/><text x="${caption ? w / 2 : 16}" y="${caption ? h + 23 : header * 0.66}" font-size="${caption ? 14 : Math.max(16, header * 0.34)}" fill="${caption ? 'white' : '#492e29'}" font-family="Lato" text-anchor="${caption ? 'middle' : 'start'}">${label}</text>`,
    ),
  )
    .png()
    .toBuffer()
}
const steps = [0, 0.2, 0.45, 0.6, 1]
for (const [w, h] of [
  [320, 568],
  [390, 844],
  [430, 932],
  [768, 1024],
  [1440, 900],
]) {
  const gap = 5,
    width = 5 * w + 4 * gap,
    bar = Math.round(Math.max(46, 0.07 * w)),
    height = h + bar
  const caption = `MIETTE    /    ${w} × ${h} px    /    Simulação de composição em CPU com Sharp    ·    Sem navegador, interface e tipografia do site`
  const strip = svg(
    width,
    height,
    `<rect width="${width}" height="${height}" fill="#492e29"/><text x="16" y="${bar * 0.65}" fill="#faf6ef" font-size="${bar * 0.38}" font-family="Lato">${caption}</text>`,
  )
  const layers = []
  for (const [i, p] of steps.entries())
    layers.push({ input: await plate(w, h, p), left: i * (w + gap), top: bar })
  await sharp(strip)
    .composite(layers)
    .jpeg({ quality: 92 })
    .toFile('docs/provas/' + w + '.jpg')
  console.log(w, 'ok')
}
const frames = []
const n = 40
for (let i = 0; i <= n; i++) frames.push(await plate(390, 844, i / n, true))
const sequence = frames.concat(frames.slice(1, -1).reverse())
const target = 'docs/provas/ida-volta.webp'
await sharp(sequence, { join: { animated: true } })
  .webp({
    quality: 81,
    loop: 0,
    delay: sequence.map((_, i) => (i % n === 0 ? 700 : 72)),
  })
  .toFile(target)
const info = await sharp(target, { animated: true }).metadata()
if (info.pages !== 2 * n) throw Error('Número de quadros diverge de ' + 2 * n)
console.log(info.pages, 'quadros,', info.width, '×', info.pageHeight)
