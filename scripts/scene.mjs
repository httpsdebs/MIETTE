// Recortes manuais das pranchas conceituais fornecidas. Coordenadas em pixels da fonte.
import sharp from 'sharp'
const desktop = 'referencias/MIETTE-desktop.png',
  mobile = 'referencias/MIETTE-mobile.png'
const file = (name) => 'public/art/scene-' + name + '.webp'
async function cut(name, source, left, top, width, height, d = '') {
  const item = sharp(source).extract({ left, top, width, height })
  if (d)
    item.composite([
      {
        input: Buffer.from(
          `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="${left} ${top} ${width} ${height}"><path d="${d}Z"/></svg>`,
        ),
        blend: 'dest-in',
      },
    ])
  await item.webp({ quality: 94, smartSubsample: true }).toFile(file(name))
}
await cut(
  'crown',
  mobile,
  116,
  274,
  170,
  215,
  `M172 331 Q161 324 167 306 L167 301 171 298 172 293 177 289 183 282 189 281 Q199 271 211 283 L217 287 221 292 224 303 224 315 Q258 312 266 327 L271 335 Q276 346 270 346 L275 352 273 357 Q282 359 276 368 Q286 387 247 396 Q276 397 276 412 Q283 421 275 426 L279 436 Q286 440 283 445 Q291 466 239 475 L160 486 Q136 490 137 475 Q130 470 136 463 Q130 458 133 450 Q125 449 130 441 Q123 425 159 415 Q139 417 138 405 Q129 401 136 393 L130 383 Q123 381 128 371 Q119 352 172 331`,
)
await cut(
  'heart',
  mobile,
  116,
  473,
  170,
  84,
  `M121 526 Q111 515 125 505 Q117 499 137 494 L148 489 162 488 181 484 240 475 Q276 474 275 490 Q282 494 277 502 L279 506 Q285 511 280 518 Q282 531 252 536 L155 554 Q126 558 126 545 Q119 542 124 534 L119 532`,
)
await cut(
  'base',
  desktop,
  408,
  265,
  328,
  188,
  `M541 281 L616 266 Q648 264 650 277 Q657 281 651 288 L654 298 Q657 302 652 307 C714 305 732 314 734 329 Q684 377 617 375 Q606 404 654 424 Q684 445 578 450 Q486 448 485 431 Q541 410 530 375 Q451 377 411 332 Q408 304 535 305 Q529 299 535 294 Q529 287 541 281`,
)
await cut(
  'bow',
  desktop,
  58,
  356,
  500,
  106,
  `M60 461 Q165 390 241 419 L264 425 C291 409 303 350 385 358 Q435 377 445 400 Q449 397 458 400 C468 383 521 365 529 384 L536 410 Q537 422 500 428 L554 462 481 462 Q452 445 449 423 Q422 466 273 445 Q215 454 166 451 Q114 449 60 461 M306 432 Q332 426 347 426 Q380 390 417 405 Q401 385 400 378 C351 361 345 419 306 432`,
)
await cut(
  'lace',
  desktop,
  716,
  65,
  171,
  395,
  `M718 0 L887 0 887 456 Q844 421 825 372 L824 357 814 353 816 344 804 337 801 317 779 303 771 279 773 246 765 218 748 186 743 146 731 122 725 77`,
)
const table = await sharp(desktop)
  .extract({ left: 0, top: 385, width: 112, height: 48 })
  .png()
  .toBuffer()
await sharp(table)
  .extend({ right: 112, extendWith: 'mirror' })
  .webp({ quality: 93 })
  .toFile(file('table'))
await cut(
  'lid',
  mobile,
  425,
  334,
  258,
  152,
  `M445 478 C417 460 425 424 451 399 L479 374 489 369 501 366 508 361 517 362 522 353 534 354 541 349 560 347 583 340 Q652 327 675 372 L674 379 680 386 677 396 680 398 671 404 668 412 659 416 643 420 631 425 613 432 600 431 583 439 564 442 550 448 533 453 512 461 490 472 471 480 454 483`,
)
await cut(
  'cream',
  mobile,
  456,
  450,
  246,
  167,
  `M461 569 Q456 561 470 547 Q465 527 506 511 L528 496 541 483 548 465 558 460 571 462 587 456 617 467 632 480 646 486 653 498 Q664 500 664 505 Q718 535 687 575 Q686 594 676 601 L671 611 Q664 618 650 608 Q628 620 616 608 L603 609 Q587 621 569 604 Q542 598 527 605 Q509 608 506 599 Q484 605 480 583 Q468 581 461 569`,
)
await cut(
  'foot',
  mobile,
  425,
  579,
  259,
  125,
  `M431 601 L434 587 444 583 462 590 474 589 499 601 516 609 538 616 557 617 574 624 602 627 621 638 644 639 656 644 670 644 676 655 682 656 677 667 671 670 Q652 714 553 694 Q443 671 429 623 Q425 610 431 601`,
)
await cut(
  'nut',
  mobile,
  693,
  416,
  31,
  36,
  'M696 450 L698 424 712 419 Q737 422 696 450',
)
await cut(
  'chip',
  mobile,
  655,
  441,
  34,
  40,
  'M684 478 Q650 462 661 445 Q674 442 686 468',
)
await cut(
  'crumb',
  mobile,
  546,
  305,
  23,
  25,
  'M551 327 L549 309 557 309 565 318',
)
await cut(
  'jasmine',
  mobile,
  390,
  82,
  210,
  240,
  'M390 82 H564 L598 114 Q579 120 554 111 L541 115 Q550 142 524 144 Q512 136 524 112 L512 103 493 89 450 88 Q480 132 480 156 L439 126 430 137 Q441 145 436 167 Q478 159 470 177 L453 191 Q484 213 461 220 L432 200 Q435 220 426 224 L451 259 431 236 424 265 415 278 405 302 393 316 390 311',
)
await cut(
  'flower',
  mobile,
  390,
  640,
  158,
  149,
  'M390 645 Q452 623 404 701 L417 712 Q399 659 446 694 Q492 668 475 719 Q512 739 499 755 L468 751 Q512 776 522 789 H390',
)
await cut(
  'berry',
  desktop,
  528,
  63,
  54,
  47,
  'M536 109 Q525 95 536 81 L542 71 553 65 565 67 576 79 579 97',
)
await cut(
  'blue',
  desktop,
  639,
  907,
  37,
  31,
  'M641 928 Q643 905 663 910 Q677 914 675 931 L668 936 650 936',
)
// Substitui a ponta da fita visível no pé pela porcelana do lado oposto.
const reflected = await sharp(file('base')).flop().png().toBuffer()
const porcelain = await sharp(reflected)
  .extract({ left: 70, top: 111, width: 94, height: 77 })
  .png()
  .toBuffer()
const clean = await sharp(file('base'))
  .composite([
    {
      input: Buffer.from(
        '<svg width="94" height="77"><rect width="94" height="77"/></svg>',
      ),
      left: 70,
      top: 111,
      blend: 'dest-out',
    },
    { input: porcelain, left: 70, top: 111 },
  ])
  .webp({ quality: 96 })
  .toBuffer()
await (await import('node:fs/promises')).writeFile(file('base'), clean)
// Luz projetada. A largura das faixas varia e suas bordas se dissolvem.
const shadow = await sharp(desktop)
  .extract({ left: 386, top: 67, width: 115, height: 236 })
  .removeAlpha()
  .raw()
  .toBuffer()
const w = 824,
  h = 390,
  pixels = Buffer.alloc(w * h * 4)
for (let y = 0; y < h; y++)
  for (let x = 0; x < w; x++) {
    const pos = (x + Math.sin(y * 0.014) * 7 + 20) / 228
    const u = pos % 1,
      v = (y / 410 + 0.24 * Math.sin(Math.floor(pos) * 4) + 1) % 1
    const luma =
      shadow[(Math.floor(v * 235) * 115 + Math.floor(u * 114)) * 3 + 1]
    const alpha = Math.min(1, u * 6, (1 - u) * 6, v * 7, (1 - v) * 7)
    const index = (y * w + x) * 4
    pixels.set(
      [255, 251, 228, Math.max(0, Math.min(220, (luma - 192) * 4)) * alpha],
      index,
    )
  }
await sharp(pixels, { raw: { width: w, height: h, channels: 4 } })
  .blur(2)
  .webp({ quality: 87 })
  .toFile(file('light'))
// Aquarelas vetoriais complementares para as variações sem fotografia própria.
async function motif(name, body) {
  const svg = `<svg width="420" height="420" viewBox="0 0 210 210" xmlns="http://www.w3.org/2000/svg">
 <defs>
 <radialGradient id="petal" cx="45%" cy="100%" r="85%"><stop stop-color="#c8923b"/><stop offset=".42" stop-color="#ffe5a3"/><stop offset=".91" stop-color="#fffcdf"/><stop offset="1" stop-color="#ead8b6"/></radialGradient>
 <linearGradient id="pod" x2=".85" y2=".16"><stop stop-color="#22120c"/><stop offset=".46" stop-color="#784a32"/><stop offset=".7" stop-color="#331815"/><stop offset="1" stop-color="#582f1d"/></linearGradient>
 <linearGradient id="peel" x2=".2" y2="1"><stop stop-color="#ffe475"/><stop offset=".25" stop-color="#c07a02"/><stop offset=".73" stop-color="#fff4a2"/><stop offset="1" stop-color="#d59918"/></linearGradient>
 <radialGradient id="purple"><stop stop-color="#c7adc9"/><stop offset="1" stop-color="#644372"/></radialGradient>
 </defs>${body}</svg>`
  await sharp(Buffer.from(svg)).webp({ quality: 90 }).toFile(file(name))
}
await motif(
  'vanilla',
  `<g stroke-linecap="round">
 <path d="M12 210 Q82 102 160 76 Q175 71 179 84 M-3 198 Q50 92 167 48" fill="none" stroke="#422215" stroke-width="9"/>
 <path d="M14 210 Q82 102 160 76 M-2 198 Q50 92 167 48" fill="none" stroke="#935731" stroke-width="1.7"/>
 <g transform="translate(55 115) rotate(20)">
 ${[0, 124, 236, 293, 57].map((a) => `<path transform="rotate(${a})" fill="url(#petal)" d="M0 0 C-23 -25 -41 -49 -2 -62 Q25 -48 0 0"/>`).join('')}
 <path fill="url(#petal)" d="M-5 -7 Q-42 16 -19 30 Q-12 40 0 33 Q13 41 23 21 Q18 2 4 -4Z"/>
 <path d="M-13 15 Q0 -23 14 15 Q-3 3 -13 15" fill="#c58b1c"/></g></g>`,
)
await motif(
  'cacao',
  Array.from(
    { length: 4 },
    (_, i) =>
      `<g transform="translate(${24 + i * 36} ${156 - Math.sin(i * 1.4) * 36}) rotate(${-30 + i * 32})"><path d="M0 -45 C-37 -41 -38 32 0 42 C35 31 31 -38 0 -45" fill="url(#pod)"/><path d="M0 -45 Q-17 -4 0 42 Q-7 0 0 -45" fill="#1e0d09"/></g>`,
  ).join(''),
)
await motif(
  'zest',
  `<g fill="none" stroke="url(#peel)"><path d="M-22 200 C129 116 26 58 14 118 S123 152 134 71 Q132 47 97 70 Q64 114 178 90" stroke-width="12"/><path d="M3 151 Q97 174 114 101 T62 87 Q21 136 158 126" stroke-width="5"/></g>`,
)
await motif(
  'lavender',
  Array.from(
    { length: 4 },
    (_, i) =>
      `<g transform="translate(6 213) rotate(${10 + i * 13}) scale(${1 - i * 0.06})"><path d="M0 0 Q-15 -125 0 -200" stroke="#68724c" stroke-width="3" fill="none"/>${Array.from({ length: 18 }, (_, j) => `<ellipse cx="${-7 + j * 0.24 + (j % 2 ? 4 : -4)}" cy="${-102 - j * 5}" rx="5" ry="10" fill="url(#purple)" transform="rotate(${j % 2 ? 32 : -32} -4 ${-102 - j * 5})"/>`).join('')}</g>`,
  ).join(''),
)
