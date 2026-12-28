import './scene.css'
import { preparationMarkup, renderPreparation, preparationTimeline } from './preparation'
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
  const { zoom } = morning(p),
    approach = ease(p, 0.28, 0.48)
  const unit = mobile
    ? Math.min(w / 334, room / 618)
    : Math.min(room / 412, w / 685)
  const scale = unit * (1 + 0.23 * zoom)
  const cx = w * (mobile ? 0.5 : 0.65) - zoom * w * (mobile ? 0 : 0.07)
  const cy =
    header + room * (mobile ? 0.53 : 0.405) - zoom * room * 0.04
  const x = mix(cx, w * (mobile ? 0.49 : 0.322), approach)
  const y =
    mix(cy, header + room * (mobile ? 0.535 : 0.5), approach) -
    Math.sin(approach * Math.PI) * room * 0.08
  // Reserva espaço para o texto, o pedestal inteiro e o CTA em telas baixas.
  const stackD = Math.min(126 * scale, room * (mobile ? 0.164 : 0.233) * (1 + 0.1 * zoom))
  const d = mix(
    stackD,
    Math.min(w * (mobile ? 0.78 : 0.34), room * (mobile ? 0.37 : 0.50)),
    approach,
  )
  const reveal = ease(p, 0.434, 0.47)
  const separated = ease(open, 0, 0.24)
  const spring = Math.sin(open * Math.PI)
  return {
    // O doce individual só aparece ao deixar a preparação, evitando fantasmas
    // sobre a foto editorial. A trajetória da descoberta continua intacta.
    heart: [x, y, d, 0, ease(p,.402,.435) * (1 - reveal)],
    assembled: [x, y, d, 0, reveal * (1 - separated)],
    lid: [
      x - d * 0.017 * open,
      y - d * (0.174 + 0.34 * open + 0.012 * spring),
      d,
      -8 * open,
      reveal * separated,
    ],
    foot: [
      x + d * 0.014 * open,
      y + d * (0.12 + 0.11 * open),
      d,
      1.1 * open,
      reveal * separated,
    ],
  }
}
// A capa mantém o enquadramento original; o próximo plano entra inteiro,
// com o deslocamento vertical da página, sem aumentar a foto.
export function editorialOpening(raw: number, still = false) {
  const p = still ? 0 : clamp(raw)
  return {
    alpha: p < .29 ? 1 : 0,
    offset: -preparationTimeline(p).entrance * 100,
  }
}
const path = (name: string) => asset('scene-' + name + '.webp')
const image = (name: string, priority = 'low', src = path(name)) =>
  `<img alt="" draggable="false" class="mi-${name}" fetchpriority="${priority}" src="${src}">`
const button = '<button class="mi-build" type="button">Monte sua caixa</button>'
// Camadas individuais de cada sabor, sem depender de filtros SVG no WebKit.
const flavorPath = (layer: string, index: number) =>
  layer === 'crumb' || layer === 'chip'
    ? path(layer + (index === 1 ? '' : '-' + flavors[index].id))
    : asset((layer === 'assembled' ? 'editorial-' : 'atelier-') + flavors[index].id + '-' + (layer === 'assembled' ? 'whole' : layer) + '.webp')
const macroPath = (index: number) => asset('atelier-' + flavors[index].id + '.webp')
const movingFood = ['assembled','foot','lid']
const foodLayers = [...movingFood,'crumb','chip']
const parts = ['heart',...movingFood]
export function initScene(root: HTMLElement) {
  root.innerHTML = `<div class="mi-stage">
 <div class="mi-cover">
 <div class="mi-editorial">${image('editorial-image','high',asset('atelier-editorial.webp'))}</div>
 <div class="mi-header-measure" aria-hidden="true"></div>
 <div class="mi-intro"><h1>Um pequeno<br>luxo para<br>todos os dias.</h1>${button}</div>
 </div>
 ${preparationMarkup()}
 <div class="mi-garden" role="region" aria-label="Galeria de sabores">
 <div class="mi-bg">${image('light')}${image('jasmine')}${image('flower')}<div class="mi-accents"></div></div>
 ${image('heart','low',flavorPath('assembled',1))}
 <div class="mi-food"><div class="mi-food-ground"></div>${movingFood
   .map((k) => image(k,'low',flavorPath(k,1)))
   .join('')}
 ${Array.from({ length: 18 }, (_, i) => image(i % 6 === 0 ? 'nut' : i % 5 === 0 ? 'chip' : 'crumb')).join('')}</div>
 <div class="mi-macro"><img class="mi-macro-image" alt="" draggable="false" fetchpriority="low" src="${macroPath(1)}"></div>
 <div class="mi-controls">
 <div class="mi-title"><h2 aria-live="polite"></h2><p class="mi-tasting"></p>${button}</div>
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
  ).slice(movingFood.length)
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
    get('tasting').textContent = f.text
    const macro = get('macro-image')
    const macroFile = macroPath(index)
    if (macro.getAttribute('src') !== macroFile) macro.setAttribute('src', macroFile)
    get('garden').dataset.taste = f.id
    get('garden').style.setProperty('--wash', f.light)
    get('garden').style.setProperty(
      '--ink',
      index === 1 ? 'var(--green)' : 'var(--ganache)',
    )
    for (const layer of movingFood) {
      const file = flavorPath(layer, index)
      if (pieces[layer].getAttribute('src') !== file)
        pieces[layer].setAttribute('src', file)
    }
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
    crumbs.forEach((crumb, j) => {
      // Ingredientes inteiros mantêm sua cor própria; farelos e lascas
      // acompanham a cor do doce, inclusive sem suporte a filtros CSS.
      const file = j % 6 === 0
        ? (index === 5 ? flavorPath('chip', index) : path(accent))
        : flavorPath(j % 5 === 0 ? 'chip' : 'crumb', index)
      if (crumb.getAttribute('src') !== file) crumb.setAttribute('src', file)
    })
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
    header = parseFloat(getComputedStyle(get('header-measure')).top) || 66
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
    const raw = still ? 1 : clamp(-rect.top / distance)
    const story = renderPreparation(get('prep'),raw,still)
    progress = still ? 1 : story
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
      garden = still ? 1 : ease(p, .38, .435)
    const opening = editorialOpening(raw, still)
    const cover = get('cover')
    cover.style.opacity = String(opening.alpha)
    cover.style.transform = `translate3d(0,${opening.offset}%,0)`
    cover.inert = !still && raw > .255
    get('editorial-image').style.transform = 'none'
    const headerGreen =
      current === 1 &&
      (still ? rect.top + h < header : p > 0.335 && rect.bottom > header)
    if (headerGreen !== theme) {
      theme = headerGreen
      emit('theme', theme)
    }
    const open = ease(p, 0.45, 0.75) * openness
    const poses = frame(p, w, h, header, open)
    for (const key of parts) pose(pieces[key], poses[key])
    const [footX,footY,footW,,footOpacity] = poses.foot
    pose(get('food-ground'),[footX + footW*.035,footY+footW*.329,footW*.87,0,footOpacity*.82])
    // Reduz o contraste no instante em que as duas cascas se fecham.
    // Fotografia final: uma tomada macro completa, não camadas de ingredientes.
    // O corte é após a abertura, e volta ao movimento quando se troca de sabor.
    const macro = still ? 1 : ease(p, 0.755, 0.91) * ease(openness, 0.76, 1)
    get('macro').style.opacity = String(macro)
    get('macro-image').style.transform = `scale(${1.025 + (1-macro)*0.045})`
    get('food').style.opacity = String((start ? 0.72 + 0.28 * openness : 1) * (1-macro))
    // A vista montada usa a fotografia própria do pistache da coleção.
    // A troca para as peças reais não precisa de máscara que corte o alimento.
    crumbs.forEach((el, i) => {
      if (i >= (lean ? 5 : 8)) {
        el.hidden = true
        return
      }
      const crumb = fragment(i, open, poses.heart)
      crumb[2] *= 0.38
      crumb[4] *= 0.62
      pose(el, crumb)
    })
    title.style.opacity = String(0.14 + 0.86 * ease(openness, 0, 0.75))
    title.style.transform = 'translateY(' + (1 - openness) * 8 + 'px)'
    get('accents').style.opacity = String(ease(openness, 0, 0.65))
    get('bg').style.opacity = String(garden)
    get('bg').style.clipPath = 'none'
    intro.style.opacity = '1'
    intro.style.transform = 'none'
    intro.inert = !still && raw > .255
    controls.style.opacity = String(ease(p, 0.735, 0.895))
    controls.inert = p < 0.8
  }
  // Pré-carregar a pequena coleção de camadas para a troca no instante
  // em que a casquinha fecha. O HTML independente já contém todos os bytes.
  if (typeof Image !== 'undefined') {
    for (let i = 0; i < flavors.length; i++) {
      if (i === 1) continue
      const macro = new Image()
      macro.fetchPriority = 'low'
      macro.src = macroPath(i)
      for (const layer of foodLayers) {
        const img = new Image()
        img.fetchPriority = 'low'
        img.src = flavorPath(layer, i)
      }
    }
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
          (still ? h + get('prep').clientHeight : distance),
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
    resize.disconnect()
    observer.disconnect()
    cancelAnimationFrame(raf)
    root.replaceChildren()
  }
}
