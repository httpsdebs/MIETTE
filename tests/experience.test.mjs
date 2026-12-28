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
      ['heart', 'foot', 'lid', 'editorial-image', 'cover', 'intro'].map((k) => {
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
  assert.equal(q('.mi-cover').style.opacity, '1')
  assert.equal(q('.mi-heart').style.opacity, '0')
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
test('Editorial: foto fixa, sem deformação autônoma do cetim ou dos poros', () => {
  const {q,tick,seek}=simulate()
  seek(.12)
  const img=q('.mi-editorial-image')
  const first=img.style.transform
  const src=img.getAttribute('src')
  tick(1400)
  assert.equal(img.style.transform,first)
  assert.equal(img.getAttribute('src'),src)
  seek(.21)
  assert.equal(img.style.transform,first)
  assert.notEqual(q('.mi-prep').style.transform,'translate3d(0,100%,0)')
  seek(.12)
  assert.equal(img.style.transform,first)
})

test('Cada sabor usa suas próprias camadas de casca e recheio, sem filtro SVG', () => {
  const { ctx, q, document, seek, tick } = simulate({ w: 390, h: 844 })
  seek(1)
  const names = ['framboesa', 'pistache', 'limao', 'chocolate', 'mirtilo', 'baunilha']
  const seen = new Set()
  const toggles = document.querySelectorAll('.mi-strip button')
  for (let i = 0; i < names.length; i++) {
    toggles[i].click()
    tick(620)
    assert.equal(q('.mi-garden').dataset.taste, names[i])
    for (const layer of ['lid', 'foot', 'assembled']) {
      const file = (layer === 'assembled' ? 'editorial-' : 'atelier-') + names[i] + '-' + (layer === 'assembled' ? 'whole' : layer) + '.webp'
      assert.ok(ctx.mietteAssets[file], file)
      assert.equal(q('.mi-' + layer).getAttribute('src'), ctx.mietteAssets[file])
      if (layer === 'lid') seen.add(ctx.mietteAssets[file])
    }
    assert.ok(!q('.mi-food').style.filter)
  }
  assert.equal(seen.size, 6)
  seek(0)
  assert.equal(q('.mi-garden').dataset.taste, 'pistache')
  assert.equal(q('.mi-lid').getAttribute('src'), ctx.mietteAssets['atelier-pistache-lid.webp'])
})

test('Tomada macro corresponde ao sabor e retorna sem perder a abertura', () => {
  const { ctx, q, document, seek, tick } = simulate({ w:390, h:844 })
  seek(0)
  assert.equal(q('.mi-macro').style.opacity,'0')
  seek(.70)
  assert.equal(q('.mi-macro').style.opacity,'0')
  assert(Number(q('.mi-food').style.opacity) > .9)
  seek(1)
  const names = ['framboesa','pistache','limao','chocolate','mirtilo','baunilha']
  for(let i=0;i<names.length;i++){
    document.querySelectorAll('.mi-strip button')[i].click()
    tick(620)
    assert.equal(q('.mi-macro-image').getAttribute('src'),ctx.mietteAssets['atelier-'+names[i]+'.webp'])
    assert.equal(q('.mi-macro').style.opacity,'1')
  }
  seek(.55)
  assert.equal(q('.mi-macro').style.opacity,'0')
  assert.equal(q('.mi-garden').dataset.taste,'pistache')
  seek(1)
  assert.equal(q('.mi-macro-image').getAttribute('src'),ctx.mietteAssets['atelier-pistache.webp'])
  const staticView=simulate({reduced:true})
  assert.equal(staticView.q('.mi-macro').style.opacity,'1')
})

test('Preparação: base fixa, máscara da área ativa, quadros reversíveis e parada estática', () => {
  const {ctx,q,seek}=simulate({w:390,h:844})
  const base=q('.mi-prep-base').getAttribute('src')
  assert.equal(base,ctx.mietteAssets['patisserie-00.webp'])
  const order=[.15,.29,.31,.36,.42,.48,.54,.62,1]
  const seen=order.map(p=>{
    seek(p)
    assert.equal(q('.mi-prep-base').getAttribute('src'),base)
    const n=Number(q('.mi-prep').dataset.frame)
    assert.equal(n,Math.round(Math.max(0,Math.min(1,(p-.30)/.23))*11))
    const parts=q('.mi-prep').querySelectorAll('.mi-prep-part')
    assert(parts.every(part=>part.style.opacity===(part.dataset.frame===String(n)?'1':'0')))
    return n
  })
  for(let i=order.length-1;i>=0;i--){
    seek(order[i])
    assert.equal(Number(q('.mi-prep').dataset.frame),seen[i])
  }
  seek(.41);assert.equal(q('.mi-prep').style.opacity,'1')
  seek(1);assert.equal(q('.mi-prep').style.opacity,'0')
  const reduced=simulate({reduced:true})
  assert.equal(reduced.q('.mi-prep').dataset.frame,'11')
  assert.equal(reduced.q('.mi-prep').style.opacity,'1')
})

test('Editorial: enquadramento invariável, entrada vertical do próximo plano e retorno', () => {
  for (const [w,h] of [[320,568],[390,844],[430,932],[768,1024],[1440,900],[844,390]]) {
    const {ctx,q,seek}=simulate({w,h})
    const photo=q('.mi-editorial-image')
    const image=photo.getAttribute('src')
    assert.equal(image,ctx.mietteAssets['atelier-editorial.webp'])
    seek(0)
    const first=photo.style.transform
    assert.equal(q('.mi-cover').style.opacity,'1')
    assert.equal(q('.mi-heart').style.opacity,'0')
    assert.equal(first,'none')
    let previous=100
    for(const at of [.05,.12,.18,.24,.267]){
      seek(at)
      assert(photo.getAttribute('src')===image)
      assert.equal(photo.style.transform,first)
      const offset=Number(q('.mi-prep').style.transform.match(/translate3d\(0,([-.\d]+)%,0\)/)[1])
      assert(offset<=previous)
      const coverOffset=Number(q('.mi-cover').style.transform.match(/translate3d\(0,([-.\d]+)%,0\)/)[1])
      assert(Math.abs(offset-coverOffset-100)<.001,'Os capítulos deslizam juntos, sem sobrepor a imagem')
      previous=offset
    }
    assert(previous<10)
    seek(.29)
    assert.equal(q('.mi-cover').style.opacity,'0')
    assert.equal(q('.mi-prep').style.opacity,'1')
    assert.equal(q('.mi-prep').style.transform,'translate3d(0,0%,0)')
    seek(.42)
    assert.equal(q('.mi-heart').style.opacity,'0')
    seek(0)
    assert.equal(photo.style.transform,first)
    assert.equal(q('.mi-cover').style.opacity,'1')
  }
})
