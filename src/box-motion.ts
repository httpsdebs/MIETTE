import { pose } from './box-pose'
import { asset, reduced } from './shared'
export function slotImage(i: number) {
  return asset('slot-' + i + '.webp')
}

export function travel(i: number, from: DOMRect, to: HTMLElement) {
  const end = to.getBoundingClientRect()
  if (
    reduced() ||
    !from.width ||
    !end.width ||
    from.bottom < 0 ||
    from.top > innerHeight ||
    end.bottom < 0 ||
    end.top > innerHeight
  )
    return
  const img = new Image()
  img.src = slotImage(i)
  img.className = 'mb-flight'
  img.alt = ''
  document.body.append(img)
  const x = from.left + from.width / 2,
    y = from.top + from.height / 2
  const dx = end.left + end.width / 2 - x,
    dy = end.top + end.height / 2 - y
  const size = Math.min(from.width, from.height)
  const scale = Math.min(end.width, end.height) / size
  Object.assign(img.style, {
    left: x - size / 2 + 'px',
    top: y - size / 2 + 'px',
    width: size + 'px',
    height: size + 'px',
  })
  const move = (x: number, y: number, s: number) =>
    `translate(${x}px,${y}px) scale(${s})`
  // The real slot is already committed. Never hide it to play a cosmetic flight:
  // a cancelled touch gesture, backgrounded tab or unsupported animation must
  // not make the selected item disappear.
  if (typeof img.animate !== 'function') {
    img.remove()
    return
  }
  let flight: Animation
  try {
    flight = img.animate(
      [
        { transform: move(0, 0, 1), opacity: 1 },
        {
          transform: move(dx * 0.52, dy * 0.5 - 46, (1 + scale) * 0.59),
          offset: 0.5,
          opacity: 1,
        },
        { transform: move(dx, dy, scale * 0.96), opacity: 0.75, offset: 0.9 },
        { transform: move(dx, dy, scale), opacity: 0 },
      ],
      { duration: 420, easing: 'ease-in-out' },
    )
  } catch {
    img.remove()
    return
  }
  const timeout = window.setTimeout(stop, 650)
  function stop() {
    img.remove()
    window.clearTimeout(timeout)
    window.removeEventListener('scroll', cancel)
  }
  function cancel() {
    try {
      flight.cancel()
    } finally {
      stop()
    }
  }
  window.addEventListener('scroll', cancel, { once: true })
  flight.onfinish = flight.oncancel = stop
}
export function gestures(
  root: HTMLElement,
  closed: () => boolean,
  turn: (degrees: number) => void,
  drop: (from: HTMLElement, to: HTMLElement | null) => void,
) {
  let pointer = -1,
    start: HTMLElement | null = null,
    x = 0,
    y = 0,
    ghost: HTMLImageElement | null = null,
    drag = false,
    block = false
  root.addEventListener('pointerdown', (e) => {
    if (!e.isPrimary || e.button !== 0 || start) return
    block = false
    const target = e.target as HTMLElement
    start = target.closest(
      closed() ? '.mb-scene' : '[data-slot]:has(img),[data-thumb] img',
    )
    if (!start) return
    x = e.clientX
    y = e.clientY
    pointer = e.pointerId
    start.setPointerCapture(e.pointerId)
  })
  root.addEventListener('pointermove', (e) => {
    if (!start || pointer !== e.pointerId) return
    if (!drag && Math.hypot(x - e.clientX, y - e.clientY) < 6) return
    drag = true
    start.classList.add(closed() ? 'mb-grabbing' : 'mb-lifting')
    if (closed()) {
      turn((e.clientX - x) * 0.85)
      x = e.clientX
      return
    }
    if (!ghost) {
      ghost = new Image()
      ghost.className = 'mb-flight'
      ghost.src = (
        start.querySelector('img') || (start as HTMLImageElement)
      ).src
      ghost.alt = ''
      ;(start.closest('dialog') || document.body).append(ghost)
    }
    ghost.style.transform = `translate(${e.clientX - 35}px,${e.clientY - 35}px)`
  })
  function finish(e: PointerEvent) {
    if (!start || pointer !== e.pointerId) return
    if (drag) {
      block = true
      if (!closed() && e.type === 'pointerup')
        drop(
          start,
          document.elementFromPoint(e.clientX, e.clientY) as HTMLElement | null,
        )
    }
    start.classList.remove('mb-lifting', 'mb-grabbing')
    start = null
    drag = false
    ghost?.remove()
    ghost = null
  }
  root.addEventListener('pointerup', finish)
  root.addEventListener('pointercancel', finish)
  root.addEventListener('lostpointercapture', finish)
  root.addEventListener(
    'click',
    (e) => {
      if (block && e.detail) {
        e.preventDefault()
        e.stopImmediatePropagation()
      }
      block = false
    },
    true,
  )
}

export function mechanism(scene: HTMLElement) {
  let frame = 0,
    progress = 0
  const rotate = scene.querySelector<HTMLElement>('.mb-rotate')!
  const tray = scene.querySelector<HTMLElement>('.mb-tray')!
  const lid = scene.querySelector<HTMLElement>('.mb-lid')!
  const bow = scene.querySelector<HTMLElement>('.mb-bow')!
  const tag = scene.querySelector<HTMLElement>('.mb-tag')!
  const card = scene.querySelector<HTMLElement>('.mb-invite')!
  const cord = scene.querySelector<SVGPathElement>('.mb-cord path')!
  return (close: boolean, jardin: boolean, replay = false) => {
    cancelAnimationFrame(frame)
    scene.dataset.open = 'false'
    const start = replay ? 0.58 : progress
    const end = close ? 1 : 0
    const duration = reduced() ? 0 : Math.abs(end - start) * 1250
    const then = performance.now()
    function draw(now: number) {
      const p = duration ? Math.min(1, Math.max(0, (now - then) / duration)) : 1
      progress = start + (end - start) * p
      const a = pose(progress, jardin)
      rotate.style.transform =
        'translateY(' +
        a.offset +
        '%) rotateX(' +
        a.tilt +
        'deg) rotateZ(var(--turn)) scale(' +
        a.scale +
        ')'
      tray.style.transform = 'translateY(' + a.drawer + '%)'
      lid.style.transform =
        'translate3d(0,' + a.sleeve + '%,2px) rotateX(' + a.hinge + 'deg)'
      bow.style.transform = 'scale(' + a.bow + ')'
      tag.style.transform =
        'translate(' +
        (-24 + 24 * a.bow + 19 * a.tug) +
        '%,' +
        9 * a.tug +
        '%) rotate(' +
        (-22 - 10 * a.tug) +
        'deg)'
      tag.style.opacity = String(Math.min(1, a.bow * 4))
      cord.setAttribute(
        'd',
        `M90 43 Q${110 + 17 * a.tug} ${103 - 39 * a.tug} ${146 + 10 * a.tug} ${91 + 6 * a.tug}`,
      )
      cord.style.opacity = tag.style.opacity
      card.style.opacity = String(a.card)
      card.style.transform =
        'translateY(' +
        -45 * (1 - a.card) +
        '%) rotate(' +
        -10 * a.card +
        'deg)'
      if (p < 1) frame = requestAnimationFrame(draw)
      else scene.dataset.open = String(!close)
    }
    draw(then)
  }
}
