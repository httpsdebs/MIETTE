import './scene.css'
import { silk } from './silk'
import { asset, flavors, photo, emit, reduced } from './shared'

type Pose = [number, number, number, number, number]
const clamp = (n: number) => Math.min(1, Math.max(0, n))
function ease(x: number, a: number, b: number) {
  const t = clamp((x - a) / (b - a))
  return t * t * (3 - 2 * t)
}
const mix = (a: number, b: number, t: number) => a + (b - a) * t
const compact = (w: number, h: number) => w < 0.99 * h
export const morning = (p: number) => ({
  zoom: ease(p, 0, 0.22),
  slide: ease(p, 0.045, 0.32),
  gather: ease(p, 0.12, 0.245),
})
// Cada partícula tem uma profundidade e um instante de desprendimento fixos.
export function fragment(i: number, open: number, [x, y, d]: Pose): Pose {
  const angle = i * 2.399963
  const z = Math.cos(i * 4.79)
  const age = clamp((open - (i % 5) * 0.032) / (0.78 + (i % 3) * 0.04))
  const radius = 0.52 + (i % 4) * 0.06 + 0.037 * z
  const g = 0.39 + 0.13 * (i % 3)
  const size =
    (i % 6 === 0 ? 0.092 : i % 5 === 0 ? 0.067 : 0.019 + (i % 3) * 0.011) *
    d *
    (1 + 0.23 * z)
  return [
    x + d * Math.cos(angle) * radius * age,
    y + d * ((Math.sin(angle) * radius - g + 0.04) * age + g * age * age),
    size,
    (i % 2 ? -1 : 1) * (90 + i * 13) * age,
    ease(age, 0.04, 0.43),
  ]
}
// Durante a troca de vista as duas cascas só aparecem dentro do contorno do doce.
export function openingMask(p: number, [x, y, d]: Pose) {
  const t = ease(p, 0.448, 0.54)
  const angle = Math.PI / 15
  const slope = Math.tan(angle)
  const offset = (0.5 - 1.19 * ease(p, 0.446, 0.507)) * (84 / 170 + slope) * d
  const seam = y + offset + slope * x
  return {
    x,
    y,
    rx: d * (0.485 + 0.25 * t),
    ry: d * (0.145 + 0.49 * t),
    seam,
    slope,
    stop: seam * Math.cos(angle),
    softness: d * 0.065,
  }
}
// Coordenadas no centro das peças. A unidade inicial é um pixel da prancha desktop.
export function frame(
  p: number,
  w: number,
  h: number,
  header: number,
  open = ease(p, 0.45, 0.75),
): Record<string, Pose> {
  const mobile = compact(w, h)
  const room = h - header
  const { zoom, slide } = morning(p),
    lift = ease(p, 0.19, 0.33),
    approach = ease(p, 0.28, 0.48)
  const fade = 1 - ease(p, 0.29, 0.44)
  const unit = mobile
    ? Math.min(w / 334, room / 618)
    : Math.min(room / 412, w / 685)
  const scale = unit * (1 + 0.23 * zoom)
  const cx = w * (mobile ? 0.5 : 0.65) - zoom * w * (mobile ? 0 : 0.07)
  const cy =
    (mobile ? header + room * 0.554 : h - unit * 215) - zoom * room * 0.04
  const x = mix(cx, w * (mobile ? 0.49 : 0.322), approach)
  const y =
    mix(cy, header + room * (mobile ? 0.535 : 0.5), approach) -
    Math.sin(approach * Math.PI) * room * 0.08
  const d = mix(
    132 * scale,
    Math.min(w * (mobile ? 0.65 : 0.305), room * (mobile ? 0.335 : 0.61)),
    approach,
  )
  const reveal = ease(p, 0.441, 0.45)
  const spring = Math.sin(open * Math.PI)
  const release = ease(open, 0.13, 0.41)
  const settle = 0.024 * Math.sin(12 * (open - 0.13)) * release * (1 - open)
  const tension = 0.066 * Math.sin(Math.PI * ease(open, 0, 0.48))
  return {
    base: [cx + 4 * scale, cy + 104 * scale, 328 * scale, 0, fade],
    crown: [
      cx - (5 + lift * 28) * scale,
      cy - (86 + lift * 235) * scale,
      134 * scale,
      -14 * lift,
      1 - ease(p, 0.23, 0.325),
    ],
    bow: [
      cx - (mobile ? 192 : 264) * scale - slide * w * 0.72,
      (mobile ? cy + 165 * unit : h - 51 * unit) +
        Math.sin(slide * Math.PI) * unit * 25,
      500 * unit,
      -slide * 12,
      1 - ease(p, 0.13, 0.3),
    ],
    heart: [x, y, d, 0, 1 - ease(p, 0.452, 0.509)],
    lid: [
      x - d * 0.035 * open,
      y - d * (0.026 + 0.353 * open + 0.042 * spring),
      d,
      9 * (1 - open),
      reveal,
    ],
    foot: [
      x - d * 0.07 * open,
      y + d * (0.057 + 0.432 * open),
      d,
      -24 * (1 - open),
      reveal,
    ],
    cream: [
      x + d * 0.048 * open,
      y + d * (0.022 + 0.061 * open - tension + settle),
      d * (0.59 + 0.36 * open),
      -9 * (1 - open) + settle * 70,
      reveal * ease(open, 0, 0.27),
    ],
  }
}
const path = (name: string) => asset('scene-' + name + '.webp')
const image = (name: string, priority = 'low') =>
  `<img alt="" draggable="false" class="mi-${name}" fetchpriority="${priority}" src="${path(name)}">`
const button = '<button class="mi-build" type="button">Monte sua caixa</button>'
// Curvas de cor para manter as altas luzes e a textura da amêndoa em cada sabor.
const ramps = [
  ['390c12', '83182b', 'c4504b', 'ed8b80', 'ffd0b6', 'fff8ed'],
  [],
  ['723205', 'b26a0a', 'e19b16', 'fac436', 'ffe594', 'fffbed'],
  ['180a07', '39180d', '5a2919', '83482c', 'b87851', 'f4d6b4'],
  ['29121e', '5a283a', '8f4e61', 'ba7a8d', 'e2acac', 'ffe8de'],
  ['66320a', 'a6652c', 'cc8f53', 'e2b085', 'fbddb2', 'fffbec'],
]
const filters = ramps
  .map((r, i) =>
    r.length
      ? '<filter id="mi-shade-' +
        i +
        '" color-interpolation-filters="sRGB"><feColorMatrix type="saturate" values="0"/><feComponentTransfer>' +
        ['R', 'G', 'B']
          .map(
            (c, j) =>
              '<feFunc' +
              c +
              ' type="table" tableValues="' +
              r
                .map((s) =>
                  (parseInt(s.slice(j * 2, j * 2 + 2), 16) / 255).toFixed(3),
                )
                .join(' ') +
              '"/>',
          )
          .join('') +
        '</feComponentTransfer></filter>'
      : '',
  )
  .join('')
const parts = ['base', 'bow', 'heart', 'crown', 'cream', 'foot', 'lid']
export function initScene(root: HTMLElement) {
  root.innerHTML = `<div class="mi-stage">
 <svg aria-hidden="true" style="position:absolute" width="0" height="0"><defs>${filters}</defs></svg>
 <div class="mi-cover">
 <div class="mi-sun">${image('light', 'high')}</div>
 <div class="mi-table" style="background-image:url('${path('table')}')"></div>
 <div class="mi-curtain">${image('lace', 'high')}</div>
 <div class="mi-shadow"></div>
 ${image('base', 'high')}
 <div class="mi-bow"><img class="mi-silk" alt="" draggable="false" src="${path('bow')}"><canvas aria-hidden="true" width="500" height="122" hidden></canvas></div>
 ${image('heart', 'high')}${image('crown', 'high')}
 <div class="mi-intro"><h1>Um pequeno<br>luxo para<br>todos os dias.</h1>${button}</div>
 </div>
 <div class="mi-garden" role="region" aria-label="Galeria de sabores">
 <div class="mi-bg">${image('light')}${image('jasmine')}${image('flower')}<div class="mi-accents"></div></div>
 <div class="mi-food">${parts
   .slice(4)
   .map((k) => image(k))
   .join('')}
 ${Array.from({ length: 30 }, (_, i) => image(i % 6 === 0 ? 'nut' : i % 5 === 0 ? 'chip' : 'crumb')).join('')}</div>
 <div class="mi-controls">
 <div class="mi-title"><h2 aria-live="polite"></h2>${button}</div>
 ${['anterior', 'seguinte'].map((name) => `<button type="button" class="mi-arrow" aria-label="Sabor ${name}"><svg viewBox="0 0 20 26" width="18" height="22" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M15 2 5 13 15 24"/></svg></button>`).join('')}
 <div class="mi-strip">${flavors.map((f, i) => `<button type="button" aria-label="${f.name}"><img alt="" loading="lazy" src="${photo(i)}"></button>`).join('')}</div>
 </div></div></div>`
  const cache = new Map<string, HTMLElement>()
  function get(name: string) {
    if (!cache.has(name))
      cache.set(name, root.querySelector<HTMLElement>('.mi-' + name)!)
    return cache.get(name)!
  }
  const stage = get('stage'),
    controls = get('controls'),
    intro = get('intro')
  const pieces = Object.fromEntries(parts.map((k) => [k, get(k)]))
  const crumbs = Array.from(
    get('food').querySelectorAll<HTMLElement>('img'),
  ).slice(3)
  const toggles = Array.from(get('strip').querySelectorAll('button'))
  const title = get('title').querySelector('h2')!
  let current = 1,
    goal = 1,
    start = 0,
    initial = 1,
    openness = 1,
    progress = 0,
    theme = false
  const lean = navigator.hardwareConcurrency <= 4
  const ribbon = silk(root, lean)
  let w = 0,
    h = 0,
    header = 0,
    distance = 0,
    raf = 0,
    visible = true,
    still = reduced()
  function flavor(index: number) {
    current = index
    const f = flavors[index]
    const [first, ...rest] = f.title.split(' ')
    title.innerHTML = first + '<br>' + rest.join(' ')
    get('garden').dataset.taste = f.id
    get('garden').style.setProperty('--wash', f.light)
    get('garden').style.setProperty(
      '--ink',
      index === 1 ? 'var(--green)' : 'var(--ganache)',
    )
    get('food').style.filter =
      index === 1 ? 'none' : 'url(#mi-shade-' + index + ')'
    pieces.cream.style.filter = [
      'saturate(1.35) brightness(.84)',
      'none',
      'brightness(1.13)',
      'brightness(.71)',
      'brightness(.77)',
      'brightness(1.15)',
    ][index]
    const decorations = [
      ['berry'],
      [],
      ['zest'],
      ['cacao'],
      ['lavender', 'blue'],
      ['vanilla'],
    ]
    get('accents').innerHTML = decorations[index]
      .map((name) => image(name))
      .join('')
    const accent = ['berry', 'nut', 'zest', 'cacao', 'blue', 'chip'][index]
    for (let j = 0; j < crumbs.length; j += 6) {
      const file = path(accent)
      if (crumbs[j].getAttribute('src') !== file)
        crumbs[j].setAttribute('src', file)
    }
    toggles.forEach((button, i) =>
      button.setAttribute('aria-pressed', String(index === i)),
    )
  }
  function schedule() {
    if (!raf && visible) raf = requestAnimationFrame(render)
  }
  function select(i: number) {
    goal = (i + 6) % 6
    if (still) {
      flavor(goal)
      start = 0
      openness = 1
    } else {
      initial = openness
      start = performance.now()
    }
    schedule()
  }
  function measure() {
    still = reduced()
    w = stage.clientWidth
    h = get('cover').clientHeight
    header = parseFloat(getComputedStyle(get('shadow')).top) || 66
    distance = Math.max(1, root.offsetHeight - h)
    stage.classList.toggle('mi-small', compact(w, h))
    stage.style.setProperty('--room', h - header + 'px')
    schedule()
  }
  function pose(el: HTMLElement, [x, y, width, angle, opacity]: Pose) {
    el.style.opacity = String(opacity)
    if (opacity === 0) return
    el.style.transform = `translate3d(${x}px,${y}px,0) translate(-50%,-50%) rotate(${angle}deg) scale(${width / 256})`
  }
  function render(now: number) {
    raf = 0
    const rect = root.getBoundingClientRect()
    progress = still ? 1 : clamp(-rect.top / distance)
    if (progress < 0.745 && (current !== 1 || start)) {
      goal = 1
      start = 0
      openness = 1
      flavor(1)
    }
    if (start) {
      const t = clamp((now - start) / 580)
      if (t >= 0.43 && goal !== current) flavor(goal)
      openness = t < 0.43 ? initial * (1 - ease(t, 0, 0.43)) : ease(t, 0.43, 1)
      if (t < 1 && !still) schedule()
      else {
        start = 0
        openness = 1
      }
    }
    const p = progress,
      garden = ease(p, 0.12, 0.4)
    const { zoom, slide, gather } = morning(still ? 0 : p)
    ribbon(visible && !still && p < 0.3, slide)
    const headerGreen =
      current === 1 &&
      (still ? rect.top + h < header : p > 0.335 && rect.bottom > header)
    if (headerGreen !== theme) {
      theme = headerGreen
      emit('theme', theme)
    }
    const open = ease(p, 0.45, 0.75) * openness
    const poses = frame(p, w, h, header, open)
    if (still) {
      const tower = frame(0, w, h, header)
      for (const key of parts.slice(0, 4)) poses[key] = tower[key]
    }
    for (const key of parts) pose(pieces[key], poses[key])
    // Reduz o contraste no instante em que as duas cascas se fecham.
    get('food').style.opacity = String(start ? 0.72 + 0.28 * openness : 1)
    // O detalhe lateral se dissolve em faixa sobre os pés já separados.
    const edge = ease(p, 0.446, 0.507)
    const mask = openingMask(p, poses.heart)
    get('food').style.clipPath =
      p < 0.54
        ? 'ellipse(' +
          mask.rx +
          'px ' +
          mask.ry +
          'px at ' +
          mask.x +
          'px ' +
          mask.y +
          'px)'
        : 'none'
    get('food').style.maskImage =
      p >= 0.441 && p < 0.507
        ? 'linear-gradient(168deg,transparent ' +
          (mask.stop - mask.softness) +
          'px,#000 ' +
          mask.stop +
          'px)'
        : ''
    if (!still && edge > 0 && edge < 1) {
      pieces.heart.style.opacity = '1'
      pieces.heart.style.maskImage = `linear-gradient(168deg,#000 ${100 - edge * 119}%,transparent ${119 - edge * 119}%)`
    } else pieces.heart.style.maskImage = ''
    crumbs.forEach((el, i) => {
      if (lean && i >= 15) {
        el.hidden = true
        return
      }
      pose(el, fragment(i, open, poses.heart))
    })
    title.style.opacity = String(0.14 + 0.86 * ease(openness, 0, 0.75))
    title.style.transform = 'translateY(' + (1 - openness) * 8 + 'px)'
    get('accents').style.opacity = String(ease(openness, 0, 0.65))
    get('bg').style.opacity = String(garden)
    get('bg').style.clipPath =
      still || lean || p >= 0.4
        ? 'none'
        : `ellipse(${garden * 160}% ${garden * 134}% at 3% 103%)`
    intro.style.opacity = String(still ? 1 : 1 - ease(p, 0, 0.19))
    intro.style.transform = `translateY(${still ? 0 : -ease(p, 0, 0.2) * 34}px)`
    intro.inert = !still && p > 0.17
    controls.style.opacity = String(ease(p, 0.735, 0.895))
    controls.inert = p < 0.8
    get('shadow').style.opacity = String(
      still ? 0 : Math.sin(Math.PI * ease(p, 0, 0.33)) * 0.36,
    )
    get('shadow').style.transform =
      'translateX(' +
      (-47 + gather * 108) +
      'vw) rotate(' +
      (-16 + gather * 21) +
      'deg)'
    const curtain = get('curtain')
    curtain.style.transform = `rotate(${Math.sin(slide * Math.PI) * 0.8}deg) translateX(${slide * 8}px)`
    get('sun').style.transform =
      `translate3d(${-zoom * 8}px,${slide * 5}px,0) scale(${1 + zoom * 0.035})`
    get('cover').style.setProperty(
      '--silk-lift',
      `${Math.sin(slide * Math.PI) * 5}px`,
    )
    get('cover').style.setProperty('--gather', String(gather))
  }
  flavor(1)
  const ac = new AbortController(),
    opts = { signal: ac.signal }
  root
    .querySelectorAll('.mi-build')
    .forEach((el) => el.addEventListener('click', () => emit('build')))
  root
    .querySelectorAll('.mi-arrow')
    .forEach((el, i) =>
      el.addEventListener('click', () => select(goal + (i ? 1 : -1))),
    )
  toggles.forEach((el, i) => (el.onclick = () => select(i)))
  window.addEventListener(
    'miette:flavor',
    (event) => {
      const index = (event as CustomEvent<number>).detail
      if (!flavors[index]) return
      window.scrollTo({
        top:
          window.scrollY +
          root.getBoundingClientRect().top +
          (still ? h : distance),
        behavior: 'instant',
      })
      visible = true
      select(index)
      cancelAnimationFrame(raf)
      render(performance.now())
    },
    opts,
  )
  window.addEventListener(
    'keydown',
    (event) => {
      if (
        event.defaultPrevented ||
        event.altKey ||
        event.ctrlKey ||
        event.metaKey ||
        document.activeElement?.matches(
          'input, textarea, select, [contenteditable]',
        ) ||
        !['ArrowLeft', 'ArrowRight'].includes(event.key) ||
        controls.inert ||
        root.closest('[inert]') ||
        document.querySelector('dialog[open]')
      )
        return
      const box = controls.getBoundingClientRect()
      if (box.bottom < h * 0.5 || box.top > h * 0.5) return
      event.preventDefault()
      select(goal + (event.key === 'ArrowLeft' ? -1 : 1))
    },
    opts,
  )
  let touch: Touch | undefined
  stage.ontouchstart = (event) => {
    touch = event.touches[0]
  }
  stage.ontouchend = (event) => {
    if (!touch || controls.inert) return
    const dx = event.changedTouches[0].clientX - touch.clientX
    if (
      Math.abs(dx) > 46 &&
      Math.abs(dx) >
        Math.abs(event.changedTouches[0].clientY - touch.clientY) * 1.5
    )
      select(goal + Math.sign(-dx))
    touch = undefined
  }
  stage.onpointermove = (event) => {
    if (still || lean || event.pointerType !== 'mouse') return
    stage.style.setProperty('--drift', (event.clientX / w - 0.5) * 12 + 'px')
  }
  stage.onpointerleave = () => stage.style.setProperty('--drift', '0px')
  stage.ontouchcancel = () => {
    touch = undefined
  }
  const resize = new ResizeObserver(measure)
  resize.observe(stage)
  const observer = new IntersectionObserver((entries) => {
    visible = entries[0].isIntersecting
    stage.classList.toggle('mi-paused', !visible || lean)
    if (visible) schedule()
    else {
      ribbon(false)
      if (theme) {
        theme = false
        emit('theme', false)
      }
    }
  })
  observer.observe(root)
  window.addEventListener('scroll', schedule, { ...opts, passive: true })
  window.addEventListener('resize', measure, opts)
  matchMedia('(prefers-reduced-motion: reduce)').addEventListener(
    'change',
    measure,
    opts,
  )
  document.fonts.ready.then(() => {
    if (!ac.signal.aborted) measure()
  })
  measure()
  cancelAnimationFrame(raf)
  render(performance.now())
  return () => {
    ac.abort()
    ribbon(false)
    resize.disconnect()
    observer.disconnect()
    cancelAnimationFrame(raf)
    root.replaceChildren()
  }
}
