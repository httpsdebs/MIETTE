import { asset, emit, flavors, money, prices } from './shared'
import { type Box, readBag, ribbons, total, wraps } from './box-state'
const key = 'miette:bag:v1'
export function initBag(edit: (box?: Box) => void) {
  const dialog = document.createElement('dialog')
  dialog.className = 'mb-bag'
  dialog.setAttribute('aria-labelledby', 'mb-title')
  document.body.append(dialog)
  let items: Box[] = [],
    editing: Box | undefined,
    warning = ''
  try {
    items = readBag(localStorage.getItem(key))
  } catch {
    warning = 'Sacola disponível só nesta aba.'
  }
  function count() {
    emit(
      'count',
      items.reduce((a, b) => a + b.qty, 0),
    )
  }
  count()
  function persist() {
    try {
      localStorage.setItem(key, JSON.stringify(items))
    } catch {
      warning = 'Não foi possível salvar para a próxima visita.'
    }
    count()
  }
  function render(receipt = false) {
    const label = receipt ? 'Recibo de confeitaria' : 'Sua sacola'
    dialog.innerHTML = `<button aria-label="Fechar" data-do="close" class="mb-x">×</button>
 <img class="mb-logo" src="${asset('logo.svg')}" alt="Miette">
 <h2 id="mb-title" tabindex="-1">${label}</h2>
 <p>${receipt ? 'Demonstração · Sem cobrança ou envio.' : warning}</p>
 ${items
   .map((b, i) => {
     const n = b.slots.length
     return `<article data-line="${i}"><h3>${b.qty} × ${wraps[b.wrap]} · ${n} un.</h3>
 <p>Fita ${ribbons[b.ribbon].toLowerCase()} · ${money(prices[n])} por caixa</p>
 <p>${flavors
   .map((f, j) => {
     const q = b.slots.filter((k) => k === j).length
     return q ? q + ' ' + f.name : ''
   })
   .filter(Boolean)
   .join(', ')}</p>
 ${
   receipt
     ? `<details><summary>Abrir cartão</summary><div class="mb-card"><img src="${asset('mimi.webp')}" alt=""><span></span></div></details>`
     : `<p>Cartão · <span></span></p><div class="mb-tools">
 <button data-do="less" aria-label="Diminuir quantidade" ${b.qty === 1 ? 'disabled' : ''}>−</button>${b.qty}
 <button data-do="more" aria-label="Aumentar quantidade" ${b.qty === 99 ? 'disabled' : ''}>+</button>
 <button data-do="edit">Editar</button><button data-do="delete">Remover</button></div>`
 }
 </article>`
   })
   .join('')}
 ${
   items.length
     ? `<h3 aria-live="polite">Total · ${money(total(items, prices))}</h3>
 ${receipt ? '' : '<p>Valores demonstrativos. Sem pagamento ou envio.</p><button data-do="finish" class="mb-main">Concluir demonstração</button>'}`
     : `<div class="mb-peek"><img src="${asset('mimi.webp')}" alt="Mimi espiando"></div><p>Sua sacola está vazia.</p>`
 }
 <button data-do="new">${items.length ? 'Montar outra caixa' : 'Monte sua caixa'}</button>`
    dialog
      .querySelectorAll('article span')
      .forEach(
        (el, i) =>
          (el.textContent =
            items[i].note ||
            (receipt ? 'Com carinho, MIETTE' : 'Sem mensagem')),
      )
    if (!dialog.open) dialog.showModal()
  }
  function open() {
    render()
    dialog.scrollTop = 0
    dialog.querySelector('h2')!.focus()
  }
  window.addEventListener('miette:bag', open)
  dialog.onclick = (e) => {
    const button = (e.target as HTMLElement).closest('button')
    if (!button) return
    const action = button.dataset.do
    const i = Number(button.closest('article')?.dataset.line)
    if (action === 'close') return dialog.close()
    if (action === 'finish') {
      render(true)
      items = []
      editing = undefined
      persist()
      dialog.scrollTop = 0
      dialog.querySelector('h2')!.focus()
      return
    }
    if (action === 'new' || action === 'edit') {
      editing = items[i]
      dialog.close()
      edit(editing && structuredClone(editing))
      return
    }
    if (action === 'delete') items.splice(i, 1)
    else if (action === 'less' || action === 'more')
      items[i].qty = Math.max(
        1,
        Math.min(99, items[i].qty + (action === 'less' ? -1 : 1)),
      )
    persist()
    render()
    const next = dialog.querySelector<HTMLButtonElement>(
      `article[data-line="${i}"] [data-do="${action}"]:enabled`,
    )
    ;(next || dialog.querySelector('h2')!).focus({ preventScroll: true })
  }
  return {
    isEditing: () => !!editing && items.includes(editing),
    save(b: Box) {
      const copy = structuredClone(b)
      if (editing && items.includes(editing))
        Object.assign(editing, { ...copy, qty: editing.qty })
      else items.push({ ...copy, qty: 1 })
      editing = undefined
      persist()
      open()
    },
  }
}
