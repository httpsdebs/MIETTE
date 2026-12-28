// Percurso exclusivo do segundo HTML. Usa os controles públicos da loja.
const get = (s) => document.querySelector(s)
const player = document.createElement('button')
Object.assign(player.style, {
  position: 'fixed',
  bottom: 'max(8px,env(safe-area-inset-bottom))',
  right: '8px',
  zIndex: '90',
  padding: '10px 17px',
  borderRadius: '25px',
  background: '#492e29',
  border: '1px solid #faf6ef',
  color: '#faf6ef',
  font: '500 14px Manrope,sans-serif',
  boxShadow: '0 4px 16px #341f1b44',
})
player.textContent = 'Iniciar percurso ▶'
document.body.append(player)
const isStill = () => matchMedia('(prefers-reduced-motion: reduce)').matches
let active = false
const wait = (ms) =>
  new Promise((resolve, reject) => {
    let before = performance.now(),
      elapsed = 0
    const tick = (now) => {
      if (!active) return reject(new DOMException('Interrompido', 'AbortError'))
      if (!document.hidden) elapsed += Math.min(100, now - before)
      before = now
      if (elapsed >= ms) resolve()
      else requestAnimationFrame(tick)
    }
    requestAnimationFrame(tick)
  })
function abandon(e) {
  if (!active || e.target === player || !e.isTrusted) return
  active = false
}
async function watch() {
  if (active) {
    active = false
    return
  }
  if (player.dataset.played) {
    location.reload()
    return
  }
  player.dataset.played = '1'
  active = true
  player.textContent = 'Parar Ⅱ'
  player.style.opacity = '.86'
  const ac = new AbortController()
  for (const name of ['wheel', 'pointerdown', 'keydown', 'touchstart'])
    window.addEventListener(name, abandon, { passive: true, signal: ac.signal })
  const click = (s) => get(s).click()
  function seek(p) {
    const story = get('#historia')
    const length = story.offsetHeight - get('.mi-cover').clientHeight
    window.scrollTo({
      top: scrollY + story.getBoundingClientRect().top + length * p,
      behavior: 'instant',
    })
  }
  async function sweep(back) {
    if (isStill()) {
      seek(back ? 0 : 1)
      return
    }
    let t = 0,
      prev = performance.now()
    while (active && t < 1) {
      const now = await new Promise(requestAnimationFrame)
      if (!document.hidden)
        t = Math.min(
          1,
          t + Math.max(0, Math.min(100, now - prev)) / (back ? 3150 : 5500),
        )
      prev = now
      if (active) seek(back ? 1 - t * t * (3 - 2 * t) : t * t * (3 - 2 * t))
    }
  }
  try {
    seek(0)
    await document.fonts.ready
    await wait(900)
    await sweep(false)
    await wait(1100)
    for (const i of [2, 3, 4, 5, 0, 1]) {
      click('.mi-strip button:nth-child(' + (i + 1) + ')')
      await wait(1050)
    }
    await sweep(true)
    await wait(800)
    click('.mi-intro button')
    await wait(1400)
    click('[data-size="6"]')
    click('[data-wrap="0"]')
    click('.mb-next')
    await wait(1200)
    for (const i of [0, 1, 2, 5, 4, 3]) {
      click('[data-plus="' + i + '"]')
      await wait(610)
    }
    click('.mb-view')
    await wait(1750)
    for (let i = 0; i < 8; i++) {
      click('.mb-turn-right')
      await wait(370)
    }
    click('.mb-reopen')
    await wait(1350)
    click('[data-wrap="1"]')
    await wait(1100)
    click('.mb-view')
    await wait(1700)
  } catch (e) {
    if (e.name !== 'AbortError') throw e
  } finally {
    ac.abort()
    active = false
    player.style.opacity = '1'
    player.textContent = 'Reiniciar prévia ↻'
  }
}
player.addEventListener('click', watch)

