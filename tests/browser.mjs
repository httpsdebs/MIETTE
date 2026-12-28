// O teste local bloqueia rede. Em produção, permite apenas o diretório MIETTE.
import { chromium } from 'playwright'
import { mkdirSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import assert from 'node:assert/strict'
const live = process.argv.includes('--pages')
const url = live
  ? 'https://httpsdebs.github.io/MIETTE/'
  : pathToFileURL('entrega/MIETTE.html').href
const folder = 'docs/navegador'
const browser = await chromium.launch({
  channel: process.env.CHROME_CHANNEL || undefined,
})
mkdirSync(folder, { recursive: true })
try {
  for (const [width, height, still] of [
    [320, 568],
    [390, 844],
    [430, 932],
    [768, 1024],
    [1440, 900],
    [844, 390],
    [390, 844, true],
  ]) {
    const layoutOnly = live && ![390, 1440].includes(width)
    const page = await browser.newPage({
      viewport: { width, height },
      isMobile: width < 800,
      hasTouch: width < 800,
      reducedMotion: still ? 'reduce' : 'no-preference',
    })
    const issues = []
    page.on('pageerror', (error) => issues.push(error.message))
    page.on('response', (res) => {
      if (res.status() >= 400) issues.push(res.status() + ' ' + res.url())
    })
    await page.route(/^https?:/, (r) => {
      if (live && r.request().url().startsWith(url)) return r.continue()
      issues.push(r.request().url())
      return r.abort()
    })
    await page.addInitScript(() => {
      const original = HTMLCanvasElement.prototype.getContext
      HTMLCanvasElement.prototype.getContext = function (type, ...args) {
        return type.includes('webgl')
          ? null
          : original.call(this, type, ...args)
      }
    })
    const result = await page.goto(url)
    if (live) {
      assert.equal(result.status(), 200)
      assert.equal(page.url(), url)
      console.log('HTTP', result.status(), page.url(), width, height)
    }
    await page.waitForSelector('.mi-editorial-image')
    await page.evaluate(() =>
      Promise.all(
        Array.from(document.querySelectorAll('.mi-cover img'), (img) =>
          img.decode(),
        ),
      ),
    )
    await page.evaluate(() => document.fonts.ready)
    const q = (s) => page.locator(s).first()
    const click = (s) => q(s).click({ timeout: 4500 })
    const shot = async (name) => {
      await page.waitForTimeout(220)
      await page.screenshot({
        path:
          folder +
          '/' +
          width +
          (still ? '-estatico' : '') +
          '-' +
          name +
          '.png',
      })
      assert(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth + 1,
        ),
      )
    }
    const seek = (p) =>
      page.evaluate(
        (p) =>
          scrollTo(
            0,
            p *
              (document.getElementById('historia').offsetHeight -
                document.querySelector('.mi-cover').clientHeight),
          ),
        p,
      )
    const rect = await q('.mi-intro button').boundingBox()
    assert(rect.y + rect.height <= height + 1 && rect.y >= 0)
    for (const p of still ? [0, 1] : [0, 0.2, 0.45, 0.6, 1]) {
      await seek(p)
      await shot('cena-' + 100 * p)
    }
    if (layoutOnly) {
      assert.deepEqual(issues, [])
      await page.close()
      console.log(width, height, 'enquadramento ok')
      continue
    }
    await page.keyboard.press('ArrowRight')
    await page.waitForTimeout(700)
    assert.equal(await q('.mi-garden').getAttribute('data-taste'), 'limao')
    await page.evaluate(() => {
      for (let i = 0; i < 4; i++)
        document.querySelectorAll('.mi-arrow')[1].click()
    })
    await page.waitForTimeout(700)
    assert.equal(await q('.mi-garden').getAttribute('data-taste'), 'framboesa')
    await seek(0)
    await shot('volta')
    await click('[data-flavor="pistache"]')
    assert.equal(await q('#produto').textContent(), 'Pistache')
    await shot('catalogo')
    await page.keyboard.press('Escape')
    await seek(0)
    await page.waitForTimeout(220)
    await click('.mi-intro button')
    await page.waitForTimeout(1400)
    await shot('embalagens')
    await click('[data-size="6"]')
    await click('.mb-next')
    await page.waitForTimeout(1100)
    for (let i = 0; i < 6; i++) {
      await click('[data-plus="' + i + '"]')
      await page.waitForTimeout(450)
      if (i === 3)
        assert.equal(await page.locator('.mb-progress .filled').count(), 4)
    }
    await q('.mb-build').evaluate((el) =>
      el.scrollIntoView({ behavior: 'instant' }),
    )
    await shot('montagem')
    await click('[data-slot="1"]')
    await click('[data-slot="0"]')
    assert.equal(await q('[data-slot="0"]').getAttribute('data-f'), '1')
    await click('.mb-form summary')
    await q('textarea').fill('Com carinho')
    await click('.mb-view')
    await page.waitForTimeout(1500)
    await shot('ballet')
    await click('.mb-turn-right')
    await click('.mb-reopen')
    await page.waitForTimeout(1350)
    await click('[data-wrap="1"]')
    await click('.mb-view')
    await page.waitForTimeout(1500)
    await shot('jardin')
    await click('.mb-save')
    await page.reload()
    await click('#sacola')
    await click('[data-do="edit"]')
    assert.equal(await q('textarea').inputValue(), 'Com carinho')
    await page.waitForTimeout(1200)
    await click('.mb-view')
    await page.waitForTimeout(1350)
    await click('.mb-save')
    await click('[data-do="finish"]')
    await click('.mb-bag summary')
    await shot('cartao')
    await page.keyboard.press('Escape')
    assert.deepEqual(issues, [])
    await page.close()
    console.log(width, height, still ? 'reduzido' : 'normal', 'ok')
  }
} finally {
  await browser.close()
}
