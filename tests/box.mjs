import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { transformWithEsbuild } from 'vite'
const { code } = await transformWithEsbuild(
  readFileSync(new URL('../src/box-state.ts', import.meta.url), 'utf8'),
  'box-state.ts',
)
const { createBox, resize, add, remove, swap, occupied, readBag, total } =
  await import('data:text/javascript,' + encodeURIComponent(code))
for (const n of [6, 12, 24])
  test('capacidade ' + n, () => {
    const b = createBox(n)
    assert.equal(remove(b, 0), false)
    assert.equal(add(b, 7), false)
    for (let i = 0; i < n; i++) assert.ok(add(b, i % 6))
    assert.equal(add(b, 1), false)
    assert.ok(swap(b, 0, n - 1))
    assert.equal(b.slots[0], 5)
    assert.ok(remove(b, 2))
    assert.equal(occupied(b).length, n - 1)
    assert.ok(swap(b, 0, 2))
    assert.ok(add(b, 4))
    assert.equal(b.slots[0], 4)
    assert.equal(b.slots[2], 5)
  })
test('redução preserva até escolher o que retirar', () => {
  const b = createBox(12)
  for (let i = 0; i < 7; i++) add(b, i % 6)
  const snapshot = structuredClone(b)
  assert.equal(resize(b, 6), false)
  assert.deepEqual(b, snapshot)
  remove(b, 4)
  assert.ok(resize(b, 6))
  assert.deepEqual(b.slots, [0, 1, 2, 3, 5, 0])
  assert.ok(resize(b, 24))
  assert.deepEqual(occupied(b), [0, 1, 2, 3, 5, 0])
})
test('recupera apenas caixas válidas e calcula em centavos', () => {
  const b = {
    ...createBox(),
    slots: [0, 1, 2, 3, 4, 5],
    wrap: 1,
    ribbon: 2,
    qty: 3,
    note: 'Com carinho',
  }
  const bag = readBag(JSON.stringify([b, { ...b, qty: 0 }, createBox(), null]))
  assert.deepEqual(bag, [b])
  assert.equal(total(bag, { 6: 5455 }), 16365)
  assert.deepEqual(readBag('inválido'), [])
})
const motion = await transformWithEsbuild(
  readFileSync(new URL('../src/box-pose.ts', import.meta.url), 'utf8'),
  'box-pose.ts',
)
const { pose } = await import(
  'data:text/javascript,' + encodeURIComponent(motion.code)
)
test('tampa e gaveta fecham antes de revelar a fita e o cartão', () => {
  assert.equal(pose(0, false).hinge, 105)
  assert.equal(pose(0, true).sleeve, -100)
  for (let i = 0; i <= 100; i++) {
    const t = i / 100
    const b = pose(t, false),
      j = pose(t, true)
    assert.equal(b.drawer, 0)
    assert.equal(j.hinge, 0)
    if (b.hinge > 0) assert.equal(b.bow, 0)
    if (j.sleeve < 0) assert.equal(j.card, 0)
  }
  assert.equal(pose(1, false).hinge, 0)
  assert.equal(pose(1, true).drawer, 0)
  assert.equal(pose(1, false).bow, 1)
  assert.equal(pose(1, true).card, 1)
})
