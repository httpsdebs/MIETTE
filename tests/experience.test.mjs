import { test } from 'node:test'
import assert from 'node:assert/strict'
import { simulate } from './simulator.mjs'
for (const [w, h] of [
  [320, 568],
  [390, 844],
  [430, 932],
  [768, 1024],
  [1440, 900],
  [844, 390],
]) {
  test('Rolagem reversível, salto, teclado e troca rápida • ' + w, () => {
    const { ctx, document, click, q, seek, tick } = simulate({ w, h })
    const pose = () =>
      ['heart', 'foot', 'lid', 'cream', 'bow', 'crown', 'base'].map((k) => {
        const { transform, opacity } = q('.mi-' + k).style
        return opacity === '0' ? 'hidden' : transform + ' ' + opacity
      })
    const stops = [0, 0.19, 0.245, 0.31, 0.45, 0.47, 0.5, 0.61, 0.75, 1]
    const frames = stops.map((p) => {
      seek(p)
      return pose()
    })
    assert(!q('.mi-controls').inert)
    for (let i = 0; i < 4; i++)
      document.querySelectorAll('.mi-arrow')[1].click()
    tick(595)
    assert.equal(q('.mi-garden').dataset.taste, 'baunilha')
    ctx.dispatchEvent(
      Object.assign(new Event('keydown'), { key: 'ArrowRight' }),
    )
    tick(620)
    assert.equal(q('.mi-garden').dataset.taste, 'framboesa')
    const stage = q('.mi-stage')
    stage.ontouchstart({ touches: [{ clientX: 244, clientY: 300 }] })
    stage.ontouchend({ changedTouches: [{ clientX: 60, clientY: 306 }] })
    tick(600)
    assert.equal(q('.mi-garden').dataset.taste, 'pistache')
    for (let i = stops.length - 1; i >= 0; i--) {
      seek(stops[i])
      assert.deepEqual(pose(), frames[i])
    }
    click('.mi-intro button')
    assert.equal(document.activeElement, q('#caixa'))
    click('[data-plus="0"]')
    seek(1)
    seek(0)
    assert.equal(q('[data-slot="0"]').dataset.f, '0')
  })
}
test('Composição reduzida e catálogo com adição direta', () => {
  const { q, click } = simulate({ reduced: true })
  assert(!q('.mi-controls').inert && !q('.mi-intro').inert)
  assert.equal(q('.mi-heart').style.opacity, '1')
  assert.equal(q('.mi-lid').style.opacity, '1')
  click('[data-flavor="chocolate"]')
  assert(q('#detail').open)
  click('.include')
  assert.equal(q('[data-slot="0"]').dataset.f, '3')
})
test('Embalagens, arranjo, contagem, cartão, giro, edição e recibo no HTML exportado', () => {
  const { store, click, document, q, tick } = simulate()
  click('[data-size="12"]')
  for (let i = 0; i < 4; i++) click('[data-plus="' + i + '"]')
  click('[data-size="6"]')
  assert.equal(document.querySelectorAll('.mb-progress .filled').length, 4)
  click('[data-wrap="1"]')
  click('[data-slot="1"]')
  click('[data-slot="0"]')
  assert.equal(q('[data-slot="0"]').dataset.f, '1')
  click('[data-size="24"]')
  for (let i = 4; i < 24; i++) click('[data-plus="' + (i % 6) + '"]')
  assert(q('[data-plus="0"]').disabled)
  click('[data-size="6"]')
  assert.match(q('.mb-hint').textContent, /18/)
  for (let i = 23; i >= 6; i--) click('[data-minus="' + (i % 6) + '"]')
  assert.equal(document.querySelectorAll('.mb-grid button').length, 6)
  const note = q('textarea')
  note.value = 'Para você <3'
  note.oninput()
  click('[data-ribbon="2"]')
  click('.mb-view')
  tick(1500)
  click('.mb-turn-right')
  tick(80)
  const partial = parseFloat(q('.mb-scene').style['--turn'])
  assert(partial > 0 && partial < 45)
  click('.mb-turn-right')
  assert.equal(parseFloat(q('.mb-scene').style['--turn']), partial)
  tick(210)
  assert.equal(q('.mb-scene').style['--turn'], '90deg')
  click('.mb-reopen')
  click('.mb-view')
  click('.mb-save')
  assert.equal(q('#sacola b').textContent, '1')
  const reload = simulate({ store })
  reload.click('#sacola')
  reload.click('[data-do="more"]')
  reload.click('[data-do="edit"]')
  const input = reload.q('textarea')
  assert.equal(input.value, 'Para você <3')
  input.value = 'Com carinho'
  input.oninput()
  reload.click('.mb-view')
  reload.click('.mb-save')
  assert.equal(reload.q('#sacola b').textContent, '2')
  reload.click('[data-do="finish"]')
  assert.equal(reload.q('.mb-bag article span').textContent, 'Com carinho')
  assert.equal(reload.q('#sacola b').textContent, '0')
})
test('Percurso automático do arquivo independente até Jardin', async () => {
  const { document, q, tick } = simulate({ tour: true })
  const start = document.body.children.at(-1)
  start.click()
  const tastes = new Set()
  for (let i = 0; i < 400; i++) {
    await new Promise((r) => setImmediate(r))
    tick(90)
    if (i % 3 === 0) tastes.add(q('.mi-garden').dataset.taste)
  }
  assert.equal(tastes.size, 6)
  assert(q('.mb-closed.mb-jardin'))
  assert.equal(document.querySelectorAll('.mb-progress .filled').length, 6)
  assert.match(start.textContent, /Reiniciar/)
})
test('Cetim com nó fixo, ponta ondulante e pausa no jardim', () => {
  const samples = []
  const canvas = {
    clearRect() {
      samples.length = 0
    },
    drawImage(...args) {
      samples.push(args[6])
    },
  }
  const { q, tick, seek } = simulate({ canvas })
  const silk = q('.mi-silk')
  silk.complete = true
  silk.naturalWidth = 500
  tick(40)
  const edge = samples[0]
  assert.equal(samples.length, 250)
  assert.equal(samples[220], 8)
  tick(50)
  assert.notEqual(samples[0], edge)
  assert.equal(samples[220], 8)
  seek(1)
  samples.length = 0
  tick(50)
  assert.equal(samples.length, 0)
  assert.equal(silk.style.visibility, '')
})
