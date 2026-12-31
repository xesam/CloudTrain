import assert from 'node:assert/strict'
import { chromium, webkit } from 'playwright'
import { animationClock } from './animation.mjs'
import { pick } from './picker.mjs'

const browser = await (process.argv.includes('--webkit') ? webkit : chromium).launch()
try {
  const tablet = { width: 1024, height: 768 }
  const page = await browser.newPage({ viewport: tablet, hasTouch: true, isMobile: true })
  page.setDefaultTimeout(6000)
  const step = await animationClock(page)
  const errors = []
  page.on('pageerror', (e) => errors.push(e))
  await page.addInitScript(() => {
    const line = CanvasRenderingContext2D.prototype.lineTo
    window.drops = 0
    CanvasRenderingContext2D.prototype.lineTo = function (...args) {
      if (this.strokeStyle === '#efffff') window.drops++
      return line.apply(this, args)
    }
  })
  const road = page.locator('main > canvas')
  const key = (name) => page.getByRole('button', { name, exact: true })
  const tap = (name) => key(name).tap()
  const selected = async (name) => assert.equal(await key(name).getAttribute('aria-pressed'), 'true', name)
  const throttle = page.getByRole('slider')
  const advance = async (frames) => {
    await page.setViewportSize({ width: 320, height: 240 })
    await step(frames - 2)
    await page.setViewportSize(tablet)
    await step(2)
  }
  const snapshot = () => road.evaluate((el) => el.toDataURL())
  // Read the moving pinwheel on the water, clear of the controls and flower cars.
  const wheel = () =>
    road.evaluate((el) => {
      const data = el.getContext('2d').getImageData(245, 218, 580, 119).data
      let blades = 0,
        x = 0,
        y = 0,
        hearts = 0
      for (let i = 0; i < data.length; i += 4) {
        if (data[i] > 228 && data[i + 1] < 75 && data[i + 2] < 82) {
          blades++
          x += (i / 4) % 580
          y += Math.floor(i / 4 / 580)
        }
        if (data[i] > 238 && data[i + 1] < 95 && data[i + 2] >= 95 && data[i + 2] < 120) hearts++
      }
      return { blades, x: x / blades, y: y / blades, hearts }
    })
  await page.goto(new URL('../dist/index.html', import.meta.url).href)
  await road.waitFor()
  await step(1)
  await tap('声音')
  await tap('车灯')
  await tap('风景视角')
  await throttle.press('End')
  await advance(400)
  await throttle.press('Home')
  await step(32)
  await selected('沿云海直行')
  await tap('去江南')
  await key('扳动道岔').press('ArrowLeft')
  await selected('沿云海直行')
  await tap('扳动道岔')
  await selected('去江南')
  await tap('火车库')
  await pick(page, '春风号')
  await tap('出发')
  await tap('今天拉什么货物')
  for (let i = 0; i < 5; i++) await pick(page, '鲜花')
  await step(24)
  await tap('出发')
  await selected('去江南')
  await throttle.press('End')
  await step(100)
  await key('去江南').waitFor({ state: 'detached' })
  assert.equal(await road.getAttribute('aria-label'), '春风号驶过烟雨江南')
  await step(90)
  assert.ok(await page.evaluate(() => window.drops > 100))
  await throttle.press('Home')
  await step(36)
  const idle = await wheel()
  assert.ok(idle.blades > 130 && idle.hearts < 6, JSON.stringify(idle))
  await key('汽笛').focus()
  await page.keyboard.down('Space')
  await step(12)
  const lifted = await wheel()
  assert.ok(lifted.hearts > 55 && lifted.y < idle.y - 26, JSON.stringify({ idle, lifted }))
  await step(48)
  const held = await wheel()
  assert.ok(held.hearts < 6 && held.y > lifted.y + 26 && Math.abs(held.x - idle.x) > 5, JSON.stringify(held))
  await page.keyboard.up('Space')
  await tap('汽笛')
  await step(11)
  assert.ok((await wheel()).hearts > 55)
  for (const [open, cancel] of [
    ['火车库', '返回原车'],
    ['今天拉什么货物', '取消装货'],
  ]) {
    const still = await snapshot()
    await tap(open)
    await step(65)
    assert.ok((await snapshot()) === still, open)
    await tap(cancel)
    await step(2)
    assert.ok((await wheel()).hearts > 55)
  }
  for (const name of ['车轮视角', '云海远景', '跟随视角', '风景视角']) {
    await tap(name)
    await step(22)
    await selected(name)
  }
  await throttle.press('End')
  await step(106)
  await page.evaluate(() => (window.drops = 0))
  await step(109)
  assert.equal(await page.evaluate(() => window.drops), 0)
  await selected('去雪山')
  assert.equal(await road.getAttribute('aria-label'), '春风号穿行在落日云海间')
  for (const name of ['车灯', '声音']) assert.equal(await key(name).getAttribute('aria-pressed'), 'false')
  await tap('今天拉什么货物')
  const formation = await page
    .locator('.formation button')
    .evaluateAll((bs) => bs.map((b) => b.ariaLabel.slice(5)))
  assert.deepEqual(formation, Array(5).fill('鲜花'))
  await tap('取消装货')
  // Stay on the main line this lap, then take the same excursion again.
  await advance(400)
  await selected('沿云海直行')
  await step(50)
  await selected('去雪山')
  await advance(400)
  await selected('沿云海直行')
  await tap('去江南')
  await advance(194)
  assert.ok((await wheel()).blades > 130)
  await tap('火车库')
  await pick(page, '知乐号')
  await tap('出发')
  await step(2)
  assert.equal(await road.getAttribute('aria-label'), '知乐号驶过烟雨江南')
  assert.ok((await wheel()).blades > 130)
  await advance(192)
  await selected('去雪山')
  assert.equal(await road.getAttribute('aria-label'), '知乐号穿行在落日云海间')
  assert.deepEqual(errors, [])
  console.log(
    browser.browserType().name(),
    '江南往返、静音、长按与重复回应、停车换车、五节鲜花车、暂停、四个镜头、雨停和重游通过',
  )
} finally {
  await browser.close()
}
