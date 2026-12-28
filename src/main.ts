import './tokens.css'
import './style.css'
import { initBox } from './box'
import { initScene } from './scene'
import { emit, flavors, photo, editorialPhoto } from './shared'

const q = <T extends HTMLElement = HTMLElement>(selector: string) =>
  document.querySelector<T>(selector)!
const header = q('#cabecalho')
const bag = q<HTMLButtonElement>('#sacola')
const menu = q<HTMLDialogElement>('#menu')
const detail = q<HTMLDialogElement>('#detail')
const title = q('#produto')
let chosen = 1
let isGarden = false
function theme() {
  header.classList.toggle('garden', isGarden)
  header.classList.toggle(
    'paper',
    q('#sabores').getBoundingClientRect().top < header.clientHeight,
  )
}
window.addEventListener('miette:theme', (e) => {
  isGarden = (e as CustomEvent<boolean>).detail
  theme()
})
window.addEventListener('miette:count', (e) => {
  const n = (e as CustomEvent<number>).detail
  bag.querySelector('b')!.textContent = String(n)
  bag.setAttribute(
    'aria-label',
    'Sacola, ' + n + (n === 1 ? ' caixa' : ' caixas'),
  )
})
q('.hamb').onclick = () => menu.showModal()
bag.onclick = () => emit('bag')
q('#menu .shopping').onclick = () => {
  menu.close()
  bag.focus({ preventScroll: true })
  emit('bag')
}
q('#menu .assemble').onclick = () => {
  menu.close()
  emit('build')
}
menu.querySelectorAll('a').forEach((a) => (a.onclick = () => menu.close()))
for (const dialog of [menu, detail]) {
  dialog.querySelector<HTMLButtonElement>('.shut')!.onclick = () =>
    dialog.close()
  dialog.addEventListener('click', (e) => {
    const r = dialog.getBoundingClientRect()
    if (
      e.target === dialog &&
      (e.clientX < r.left ||
        e.clientX > r.right ||
        e.clientY < r.top ||
        e.clientY > r.bottom)
    )
      dialog.close()
  })
}
function show(i: number) {
  chosen = i
  const f = flavors[i]
  title.textContent = f.name
  q('#detail .description').textContent = f.text
  q<HTMLImageElement>('#detail img').src = editorialPhoto(i)
  detail.style.setProperty('--taste', f.light)
  detail.showModal()
}
flavors.forEach((f, i) => {
  const button = document.createElement('button')
  button.type = 'button'
  button.dataset.flavor = f.id
  button.setAttribute('aria-haspopup', 'dialog')
  button.innerHTML =
    '<img src="' +
    photo(i) +
    '" alt="" loading="lazy" width="198" height="178"><span>' +
    f.name +
    '</span>'
  button.onclick = () => show(i)
  q('.display').append(button)
})
q('.include').onclick = () => {
  detail.close()
  emit('build', chosen)
}
q('.discover').onclick = () => {
  detail.close()
  emit('flavor', chosen)
  q('.mi-arrow').focus({ preventScroll: true })
}

initBox(q('#caixa'))
initScene(q('#historia'))
window.addEventListener('scroll', theme, { passive: true })
window.addEventListener('resize', theme)
theme()
const bite = q('#bite')
const hero = ['editorial-image'].map((id) =>
  q<HTMLImageElement>('.mi-' + id),
)
let completed = 0
if (hero.some((i) => !i.complete)) bite.hidden = false
Promise.allSettled(
  hero.map((img) =>
    img.decode().finally(() => {
      bite.dataset.step = String(++completed)
    }),
  ),
).then(() => (bite.hidden = true))
window.addEventListener('pageshow', theme)
