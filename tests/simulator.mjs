// Adaptador DOM limitado aos seletores da loja para executar a lógica do HTML sem navegador.
// Não mede renderização, rolagem nativa, layout, hit testing ou animação CSS.
import { runInNewContext } from 'node:vm'
import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
export function simulate({
  w = 390,
  h = 844,
  reduced = false,
  store = new Map(),
  tour = false,
  canvas = null,
} = {}) {
  const html = readFileSync(
    'entrega/MIETTE' + (tour ? '-percurso' : '') + '.html',
    'utf8',
  )
  let now = 100,
    seq = 0
  const queue = new Map()
  const topBar =
    h <= 480
      ? 54
      : w <= 720
        ? Math.min(78, Math.max(58, 0.086 * h))
        : Math.max(66, Math.min(98, 0.07 * w))
  class Element extends EventTarget {
    children = []
    dataset = {}
    attrs = {}
    className = ''
    style = {
      setProperty(k, v) {
        this[k] = v
      },
    }
    classList = {
      toggle: (k, on) => {
        const set = new Set(this.className.split(' '))
        if (on) set.add(k)
        else set.delete(k)
        this.className = [...set].join(' ')
      },
    }
    constructor(tag) {
      super()
      this.tag = tag
    }
    append(...nodes) {
      for (const node of nodes) {
        node.remove()
        node.parent = this
        this.children.push(node)
      }
    }
    prepend(node) {
      node.remove()
      node.parent = this
      this.children.unshift(node)
    }
    remove() {
      if (this.parent)
        this.parent.children = this.parent.children.filter((n) => n !== this)
      this.parent = null
    }
    getContext(kind) {
      return kind === '2d' ? canvas : null
    }
    getAttribute(k) {
      return this.attrs[k] ?? null
    }
    setAttribute(k, v) {
      this.attrs[k] = String(v)
      if (k === 'class') this.className = v
      if (k.startsWith('data-')) this.dataset[k.slice(5)] = String(v)
    }
    set textContent(t) {
      this.children = []
      this.valueText = t
    }
    get textContent() {
      return this.valueText ?? ''
    }
    set innerHTML(s) {
      this.raw = s
      this.children = []
      const stack = [this]
      for (const [, slash, tag, attrs] of s.matchAll(
        /<(\/?)([\w-]+)\b([^>]*)>/g,
      )) {
        if (slash) {
          stack.pop()
          continue
        }
        const el = new Element(tag)
        for (const [, k, v] of attrs.matchAll(/([:\w-]+)(?:="([^"]*)")?/g))
          el.setAttribute(k, v ?? '')
        stack.at(-1).append(el)
        if (
          !['img', 'input', 'br', 'meta', 'link'].includes(tag) &&
          !attrs.endsWith('/')
        )
          stack.push(el)
      }
    }
    get innerHTML() {
      return this.raw
    }
    matches(selector) {
      return selector.split(',').some((q) => {
        const parts = q.trim().replaceAll('>', ' ').split(/\s+/)
        const s = parts.pop().replace(':enabled', '')
        const tag = s.match(/^[\w-]+/)?.[0]
        if (tag && tag !== this.tag) return false
        if (
          s.includes(':nth-child(') &&
          this.parent.children.indexOf(this) + 1 !==
            Number(s.match(/\((\d+)\)/)[1])
        )
          return false
        if (s.includes('#') && s.slice(1) !== this.attrs.id) return false
        for (const [, c] of s.matchAll(/\.([\w-]+)/g))
          if (!this.className.split(' ').includes(c)) return false
        for (const [, k, v] of s.matchAll(/\[([\w-]+)(?:="([^"]*)")?\]/g)) {
          const val = k.startsWith('data-')
            ? this.dataset[k.slice(5)]
            : this.attrs[k]
          if (val === undefined || (v !== undefined && val !== v)) return false
        }
        return !parts.length || !!this.parent?.closest(parts.join(' '))
      })
    }
    closest(s) {
      return this.matches(s) ? this : this.parent?.closest(s)
    }
    querySelectorAll(s) {
      return this.children.flatMap((n) => [
        ...(n.matches(s) ? [n] : []),
        ...n.querySelectorAll(s),
      ])
    }
    querySelector(s) {
      return this.querySelectorAll(s)[0] ?? null
    }
    get clientWidth() {
      return w
    }
    get clientHeight() {
      return this.attrs.id === 'cabecalho' ? topBar : h
    }
    get offsetHeight() {
      return this.attrs.id === 'historia' ? h * (reduced ? 3 : 4.2) : h
    }
    getBoundingClientRect() {
      let top = (this.attrs.id === 'sabores' ? h * 4.2 : 0) - ctx.scrollY
      if (this.matches('.mi-controls')) top = 0
      return {
        top,
        bottom: top + this.offsetHeight,
        left: 0,
        width: 0,
        height: this.offsetHeight,
      }
    }
    focus() {
      document.activeElement = this
    }
    scrollIntoView() {
      this.focus()
    }
    showModal() {
      this.open = true
      this.attrs.open = ''
    }
    close() {
      this.open = false
      delete this.attrs.open
      this.onclose?.()
    }
    decode() {
      return Promise.resolve()
    }
    click() {
      if (this.disabled) return
      this.dispatchEvent(new Event('click'))
      for (let p = this; p; p = p.parent)
        p.onclick?.({ target: this, detail: 0 })
    }
  }
  const document = new Element('document')
  document.innerHTML =
    '<body>' + html.split('<body>')[1].split('<script>')[0] + '</body>'
  document.body = document.querySelector('body')
  document.createElement = (t) => new Element(t)
  document.fonts = { ready: Promise.resolve() }
  class Observer {
    observe() {}
    disconnect() {}
  }
  const ctx = Object.assign(new EventTarget(), {
    document,
    localStorage: {
      getItem: (k) => store.get(k),
      setItem: (k, v) => store.set(k, v),
    },
    structuredClone,
    performance: { now: () => now },
    navigator: { hardwareConcurrency: 8 },
    CustomEvent,
    AbortController,
    DOMException,
    ResizeObserver: Observer,
    IntersectionObserver: Observer,
    getComputedStyle: () => ({ top: topBar + 'px' }),
    matchMedia: () => Object.assign(new EventTarget(), { matches: reduced }),
    innerHeight: h,
    scrollY: 0,
    scrollTo: ({ top }) => {
      ctx.scrollY = top
      ctx.dispatchEvent(new Event('scroll'))
    },
    requestAnimationFrame: (cb) => {
      queue.set(++seq, cb)
      return seq
    },
    cancelAnimationFrame: (key) => queue.delete(key),
  })
  ctx.window = ctx
  const q = (s) => {
    const el = document.querySelector(s)
    assert.ok(el, s)
    return el
  }
  const tick = (ms = 16) => {
    now += ms
    const calls = [...queue.values()]
    queue.clear()
    for (const cb of calls) cb(now)
  }
  for (const [, js] of html.matchAll(
    /<script(?: type="module")?>([\s\S]*?)<\/script>/g,
  ))
    runInNewContext(js, ctx)
  tick()
  return {
    ctx,
    document,
    q,
    tick,
    store,
    click: (s) => q(s).click(),
    seek: (p) => {
      ctx.scrollTo({ top: p * (document.querySelector('#historia').offsetHeight - h) })
      tick()
    },
  }
}
