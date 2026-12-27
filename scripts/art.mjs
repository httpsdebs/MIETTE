// Somente fragmentos de produto e texturas das duas pranchas fornecidas.
import sharp from 'sharp'
const dest = 'public/art/'
const source = (name) => 'referencias/MIETTE-' + name + '.png'
const desktop = source('desktop'),
  mobile = source('mobile')
const rect = (left, top, width, height) => ({ left, top, width, height })
const save = (img, name) =>
  img
    .webp({ quality: 96, smartSubsample: true, alphaQuality: 100 })
    .toFile(dest + name + '.webp')
const panel = async (src, where, w) =>
  sharp(src).extract(where).resize(w).png().toBuffer()
const mask = (input, w, h, path) =>
  sharp(input).composite([
    {
      input: Buffer.from(
        `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><path d="${path}Z"/></svg>`,
      ),
      blend: 'dest-in',
    },
  ])
const line = await panel(desktop, rect(10, 900, 868, 127), 1215)
const paths = [
  'M33 75 Q38 35 112 33 C170 33 204 48 206 76 Q214 83 203 96 Q211 105 206 111 Q215 118 208 132 C207 181 35 179 32 133 Q28 109 37 108 Q34 101 40 97 Q27 94 33 75',
  'M236 79 Q241 56 261 50 L262 46 269 44 276 45 281 41 287 43 292 39 300 40 303 36 311 37 316 31 324 34 326 38 333 38 341 35 346 36 351 35 359 43 366 42 372 45 376 42 381 51 Q400 58 403 79 Q410 88 399 102 Q405 108 401 114 Q407 125 400 140 C393 177 239 177 234 136 Q228 111 238 108 Q232 102 236 99 Q229 87 236 79',
  'M430 84 Q431 56 476 47 L485 42 495 40 499 34 504 37 494 29 501 25 511 32 534 34 548 44 559 46 566 52 Q593 58 596 84 Q605 92 594 105 Q605 117 598 126 C602 179 431 181 429 135 Q425 113 433 108 Q423 97 430 84',
  'M626 82 Q626 60 663 50 L657 44 668 45 673 39 691 43 699 38 692 31 714 37 730 30 736 34 746 36 750 46 Q795 57 796 85 Q804 96 794 103 Q802 110 795 115 Q802 121 796 136 C792 177 631 180 625 136 Q620 112 629 109 Q621 101 626 82',
  'M823 82 Q826 48 884 39 C884 5 930 4 932 38 Q983 42 990 81 Q997 92 985 103 Q997 108 992 128 C991 178 827 181 822 133 Q816 117 824 106 Q816 96 823 82',
  'M1020 81 C1022 22 1178 14 1187 75 Q1194 88 1183 99 Q1194 107 1187 119 C1192 182 1028 181 1019 136 Q1013 115 1023 106 Q1013 94 1020 81',
]
const names = [
  'framboesa',
  'pistache',
  'limao',
  'chocolate',
  'mirtilo',
  'baunilha',
]
for (let i = 0; i < 6; i++) {
  const img = await mask(line, 1215, 178, paths[i]).png().toBuffer()
  await save(
    sharp(img).extract(rect([21, 222, 417, 613, 809, 1006][i], 0, 198, 178)),
    names[i],
  )
}
const slots = [
  [
    'M36 165 Q36 47 84 28 L105 18 125 26 130 37 153 37 163 19 183 22 Q241 27 242 169 Q241 308 196 328 H81 Q35 318 36 165',
    19,
  ],
  [
    'M285 161 Q289 27 332 25 L344 25 355 16 379 15 391 32 404 31 418 17 449 27 Q494 41 493 171 Q497 319 451 329 H332 Q290 322 285 161',
    268,
  ],
  [
    'M27 160 Q30 6 100 11 L116 8 135 21 158 20 176 9 Q252 7 249 153 Q250 307 196 322 H98 Q27 319 27 160',
    18,
  ],
  [
    'M281 161 Q283 12 350 12 L370 7 386 17 399 17 422 10 Q500 8 500 160 Q500 316 432 322 H353 Q280 320 281 161',
    268,
  ],
]
for (let i = 0; i < 6; i++) {
  const j = [0, 1, 2, 0, 0, 3][i],
    [p, x] = slots[j]
  const crop = await panel(mobile, rect(1212, j < 2 ? 292 : 409, 183, 114), 549)
  const img = await mask(crop, 549, 342, p).png().toBuffer()
  const out = sharp(img).extract(rect(x, 0, 244, 342))
  if (i === 3) out.modulate({ brightness: 0.65, hue: 22, saturation: 0.66 })
  if (i === 4) out.modulate({ brightness: 0.9, hue: -40, saturation: 0.47 })
  await save(out, 'slot-' + i)
}
const mimi = await panel(mobile, rect(150, 844, 128, 106), 384)
await save(
  mask(
    mimi,
    384,
    318,
    'M46 267 Q34 183 116 154 Q153 146 150 121 L148 108 Q96 103 62 67 Q52 44 102 59 L151 86 Q119 54 100 29 Q103 14 138 39 L178 81 Q215 76 235 102 L231 121 Q295 123 303 160 Q306 216 246 167 C277 193 248 251 310 235 Q348 232 364 254 L353 269 Q347 229 311 249 C248 267 256 201 244 184 Q224 166 223 136 L210 148 Q225 189 187 225 L202 282 Q227 291 219 300 L187 300 Q175 298 171 267 L160 244 Q156 271 127 281 Q173 278 175 300 L77 298 59 289 Q37 306 18 279 Q16 253 46 267 M233 132 C246 166 293 186 294 162 Q285 131 233 132 M149 92 L102 65 162 95',
  ),
  'mimi',
)
await save(sharp(desktop).extract(rect(19, 1142, 424, 258)), 'ballet')
await save(sharp(desktop).extract(rect(450, 1142, 419, 258)), 'jardin')
// Papel de fundo obtido da renda sob o estojo, sem a embalagem.
const lace = await panel(mobile, rect(1159, 543, 369, 44), 738)
const repeats = []
for (let i = 0; i < 8; i++)
  repeats.push({
    input: i % 2 ? await sharp(lace).flip().toBuffer() : lace,
    left: 0,
    top: i * 88,
  })
await save(
  sharp({
    create: { width: 738, height: 704, channels: 3, background: '#faefe1' },
  }).composite(repeats),
  'mesa',
)
