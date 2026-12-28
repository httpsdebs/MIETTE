import './box.css'
import { asset, flavors, prices, money, reduced } from './shared'
import {
  createBox,
  occupied,
  add,
  remove,
  resize,
  swap,
  validFlavor,
} from './box-state'
import { gestures, travel, slotImage, mechanism } from './box-motion'
import { initBag } from './box-bag'
import { template } from './box-view'

export function initBox(root: HTMLElement) {
  root.innerHTML = template()
  const q = (selector: string) => root.querySelector<HTMLElement>(selector)!
  const all = (selector: string) => root.querySelectorAll<HTMLElement>(selector)
  const stage = q('.mb-build'),
    scene = q('.mb-scene'),
    grid = q('.mb-grid'),
    zoom = q('.mb-zoom') as HTMLDialogElement
  const input = q('textarea') as HTMLTextAreaElement
  const slot = (i: number) => q(`[data-slot="${i}"]`)
  const thumb = (i: number) => q(`[data-thumb="${i}"] img`)
  let box = createBox(),
    closed = false,
    angle = 0,
    selected = -1,
    pending = 0
  const animateBox = mechanism(scene)
  const bag = initBag((b) => {
    box = b ?? createBox()
    pending = 0
    selected = -1
    input.value = box.note
    preview()
    show(false)
    go(b ? stage : root)
  })
  function go(el: HTMLElement) {
    const heading = el === stage ? stage : el.querySelector('h2')!
    heading.tabIndex = -1
    heading.focus({ preventScroll: true })
    el.scrollIntoView({ behavior: reduced() ? 'instant' : 'smooth' })
  }
  function preview() {
    all('.mb-card span,.mb-invite span').forEach(
      (s) => (s.textContent = box.note || 'Com carinho, MIETTE'),
    )
  }
  input.oninput = () => {
    box.note = input.value
    preview()
  }
  let rotationFrame = 0,
    renderedAngle = 0
  function turn(delta: number, button = false) {
    cancelAnimationFrame(rotationFrame)
    const from = renderedAngle
    angle = button ? angle + delta : renderedAngle + delta
    const begin = performance.now()
    function draw(now: number) {
      const progress =
        button && !reduced() ? Math.min(1, Math.max(0, (now - begin) / 195)) : 1
      renderedAngle = from + (angle - from) * (1 - (1 - progress) ** 3)
      scene.style.setProperty('--turn', renderedAngle + 'deg')
      if (progress < 1) rotationFrame = requestAnimationFrame(draw)
    }
    draw(begin)
  }
  function show(value: boolean, replay = false) {
    closed = value
    renderedAngle = 0
    turn(0)
    selected = -1
    stage.setAttribute(
      'aria-label',
      closed ? 'Sua caixa pronta' : 'Monte sua caixa',
    )
    stage.classList.toggle('mb-closed', closed)
    q('.mb-form').hidden = closed
    grid.inert = closed
    animateBox(closed, !!box.wrap, replay)
    q('.mb-actions').innerHTML = closed
      ? '<button aria-label="Girar para a esquerda" class="mb-turn-left">↶</button> Arraste para girar <button aria-label="Girar para a direita" class="mb-turn-right">↷</button>'
      : '<button class="mb-enlarge">Ampliar grade ⤢</button>'
    update()
  }
  function update(message = '') {
    const count = occupied(box).length,
      n = box.slots.length
    if (pending && count <= pending) {
      resize(box, pending)
      pending = 0
      return update()
    }
    const missing = n - count,
      extra = count - pending
    stage.classList.toggle('mb-jardin', !!box.wrap)
    stage.dataset.n = zoom.dataset.n = String(n)
    stage.style.setProperty(
      '--ribbon',
      ['#e69a93', '#edc467', '#a2b38a'][box.ribbon],
    )
    all('[data-size],[data-wrap],[data-ribbon]').forEach((el) => {
      el.setAttribute(
        'aria-pressed',
        String(
          el.dataset.size
            ? Number(el.dataset.size) === n
            : el.dataset.wrap
              ? Number(el.dataset.wrap) === box.wrap
              : Number(el.dataset.ribbon) === box.ribbon,
        ),
      )
    })
    q('.mb-count').textContent = count + ' de ' + n + ' · ' + money(prices[n])
    q('.mb-sticky-count').textContent = q('.mb-count').textContent
    q('.mb-progress').innerHTML = box.slots
      .map((_, i) => `<i class="${i < count ? 'filled' : ''}"></i>`)
      .join('')
    const warning = pending
      ? `Retire ${extra} ${extra === 1 ? 'macaron' : 'macarons'} para reduzir para ${pending}.`
      : ''
    const hint =
      selected !== -1
        ? 'Toque no destino para mover ou trocar.'
        : missing
          ? missing === 1
            ? 'Falta 1 macaron.'
            : `Faltam ${missing} macarons.`
          : 'Caixa completa!'
    q('.mb-hint').textContent = message || warning || hint
    if (selected !== -1 && box.slots[selected] !== -1)
      q('.mb-hint').innerHTML +=
        '<button class="mb-take">Retirar ' +
        flavors[box.slots[selected]].name +
        '</button>'
    if (pending)
      q('.mb-hint').innerHTML +=
        ' <button class="mb-cancel">Cancelar redução</button>'
    q('.mb-zoom p').textContent =
      selected !== -1 ? hint : 'Toque em um macaron e depois no destino.'
    if (grid.children.length !== n)
      grid.innerHTML = box.slots
        .map((_, i) => `<button data-slot="${i}"></button>`)
        .join('')
    box.slots.forEach((f, i) => {
      const b = slot(i)
      b.setAttribute(
        'aria-label',
        `Espaço ${i + 1}, ${flavors[f]?.name ?? 'vazio'}`,
      )
      b.setAttribute('aria-pressed', String(selected === i))
      if (b.dataset.f !== String(f)) {
        b.dataset.f = String(f)
        b.innerHTML =
          f < 0 ? '' : `<img draggable="false" alt="" src="${slotImage(f)}">`
      }
    })
    all('.mb-row').forEach((row, i) => {
      const qty = box.slots.filter((v) => v === i).length
      row.querySelector('span')!.textContent = String(qty)
      row.querySelector<HTMLButtonElement>('[data-minus]')!.disabled = !qty
      row.querySelector<HTMLButtonElement>('[data-plus]')!.disabled =
        !missing || !!pending
    })
    q('.mb-bottom').innerHTML = closed
      ? `<button class="mb-main mb-save">${bag.isEditing() ? 'Salvar alterações' : 'Adicionar à sacola'}</button><button class="mb-reopen">Reabrir caixa</button>`
      : `${missing || pending ? '' : '<button class="mb-main mb-view">Ver caixa</button>'}<button class="mb-change">Trocar tamanho ou embalagem</button>`
  }
  function insert(
    i: number,
    pos = selected !== -1 && box.slots[selected] === -1
      ? selected
      : box.slots.indexOf(-1),
    fly = true,
  ) {
    if (pending || !add(box, i, pos))
      return update(
        pending
          ? ''
          : pos < 0
            ? 'Caixa cheia. Retire um macaron para trocar.'
            : 'Escolha uma vaga livre.',
      )
    selected = -1
    update()
    if (fly)
      travel(
        i,
        thumb(i).getBoundingClientRect(),
        slot(pos).querySelector('img')!,
      )
  }
  function take(pos: number, fly = true) {
    const i = box.slots[pos],
      start = slot(pos)?.querySelector('img')?.getBoundingClientRect()
    if (!remove(box, pos)) return
    selected = -1
    update()
    if (start && fly) travel(i, start, thumb(i))
  }
  function move(a: number, b: number) {
    swap(box, a, b)
    selected = -1
    update()
  }
  gestures(
    root,
    () => closed,
    turn,
    (from, to) => {
      const pos = Number(to?.closest<HTMLElement>('[data-slot]')?.dataset.slot)
      if (from.dataset.slot !== undefined) {
        if (!isNaN(pos)) move(Number(from.dataset.slot), pos)
        else if (to?.closest('.mb-form,.mb-actions'))
          take(Number(from.dataset.slot), false)
      } else if (!isNaN(pos))
        insert(
          Number(from.closest<HTMLElement>('button')?.dataset.thumb),
          pos,
          false,
        )
    },
  )
  zoom.onclose = () => {
    q('.mb-art').prepend(scene)
    selected = -1
    update()
    q('.mb-enlarge').focus({ preventScroll: true })
  }
  root.onclick = (e) => {
    const b = (e.target as HTMLElement).closest('button')
    if (!b) return
    const d = b.dataset
    if (d.wrap !== undefined) {
      box.wrap = Number(d.wrap)
      show(false, true)
    }
    if (d.size) {
      selected = -1
      pending = resize(box, Number(d.size)) ? 0 : Number(d.size)
      show(false)
      if (pending) go(stage)
    }
    if (d.ribbon !== undefined) {
      box.ribbon = Number(d.ribbon)
      update()
    }
    if (d.plus !== undefined || d.thumb !== undefined)
      insert(Number(d.plus ?? d.thumb))
    if (d.minus !== undefined) take(box.slots.lastIndexOf(Number(d.minus)))
    if (d.slot !== undefined) {
      const pos = Number(d.slot)
      if (selected === pos) selected = -1
      else if (selected !== -1 && box.slots[selected] !== -1)
        return move(selected, pos)
      else selected = pos
      update(
        selected >= 0 && box.slots[selected] === -1
          ? 'Escolha o sabor para esta vaga.'
          : '',
      )
    }
    if (b.matches('.mb-next')) {
      show(false, true)
      go(stage)
    }
    if (b.matches('.mb-take')) take(selected)
    if (b.matches('.mb-cancel')) {
      pending = 0
      update()
    }
    if (b.matches('.mb-change')) go(root)
    if (b.matches('.mb-view,.mb-reopen')) {
      show(!closed)
      go(stage)
    }
    if (b.matches('.mb-save')) {
      bag.save(box)
      box = createBox()
      input.value = ''
      preview()
      show(false)
    }
    if (b.matches('.mb-turn-left,.mb-turn-right'))
      turn(b.matches('.mb-turn-left') ? -45 : 45, true)
    if (b.matches('.mb-enlarge')) {
      zoom.classList.toggle('mb-jardin', !!box.wrap)
      q('.mb-zoom div').append(scene)
      zoom.showModal()
    }
    if (b.matches('.mb-zoom>button')) zoom.close()
  }
  root.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && selected !== -1) {
      selected = -1
      update()
    }
  })
  window.addEventListener('miette:build', (e) => {
    const i = (e as CustomEvent).detail
    show(false)
    if (validFlavor(i)) {
      insert(i, undefined, false)
      go(stage)
    } else go(root)
  })
  preview()
  show(false)
  const lazy = new IntersectionObserver(
    (entries) => {
      if (entries.some((e) => e.isIntersecting)) {
        stage.style.setProperty('--mesa', `url("${asset('mesa.webp')}")`)
        lazy.disconnect()
      }
    },
    { rootMargin: '500px' },
  )
  lazy.observe(root)
}
