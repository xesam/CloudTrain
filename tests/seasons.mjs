import assert from 'node:assert/strict'
import { chromium, webkit } from 'playwright'
import { animationClock } from './animation.mjs'
import { pick } from './picker.mjs'

const browser = await (process.argv.includes('--webkit') ? webkit : chromium).launch()
try {
  const tablet = { width: 1024, height: 768 }
  const page = await browser.newPage({ viewport: tablet, hasTouch: true, isMobile: true })
  page.setDefaultTimeout(8000)
  const errors = []
  page.on('pageerror', (e) => errors.push(e))
  const step = await animationClock(page)
  await page.addInitScript(() => {
    const ramp = AudioParam.prototype.exponentialRampToValueAtTime
    window.thunder = 0
    AudioParam.prototype.exponentialRampToValueAtTime = function (value, end) {
      if (value === 115) window.thunder++
      return ramp.call(this, value, end)
    }
  })
  const key = (name) => page.getByRole('button', { name, exact: true })
  const tap = (name) => key(name).tap()
  const selected = async (name, on = true) =>
    assert.equal(await key(name).getAttribute('aria-pressed'), String(on), name)
  const road = page.locator('main > canvas')
  const lever = page.getByRole('slider')
  const advance = async (n) => {
    await page.setViewportSize({ width: 320, height: 240 })
    await step(n - 2)
    await page.setViewportSize(tablet)
    await step(2)
  }
  // Sample a single frame on the main canvas. The illustrated cards also draw leaves and flowers.
  const sample = () =>
    road.evaluate((el) => {
      const c = el.getContext('2d')
      const { fill, stroke, fillRect } = c
      const marks = { snow: 0, rain: 0, leaves: [], mist: 0, rainbow: 0, shake: 0, bird: 0 }
      c.fill = function (...args) {
        if (this.fillStyle === '#fffefa') marks.snow++
        if (this.fillStyle === '#fffbea') marks.shake++
        if (this.fillStyle === '#ad5433') marks.bird = this.getTransform().f
        return fill.apply(this, args)
      }
      c.stroke = function (...args) {
        if (this.strokeStyle === '#bddffa') marks.rain++
        if (this.strokeStyle === '#a45425') marks.leaves.push(this.getTransform().e)
        if (this.strokeStyle === '#ff7280') marks.rainbow++
        return stroke.apply(this, args)
      }
      c.fillRect = function (x, y, w, h) {
        if (h === 470 && this.globalAlpha > 0.7) marks.mist++
        fillRect.call(this, x, y, w, h)
      }
      try {
        window.step(1)
      } finally {
        Object.assign(c, { fill, stroke, fillRect })
      }
      return marks
    })
  const choose = async (...names) => {
    await tap('江南四季')
    for (const name of names) await tap(name)
    await tap('出发')
  }
  await page.goto(new URL('../dist/index.html', import.meta.url).href)
  await road.waitFor()
  await step(1)
  for (const [width, height] of [
    [320, 568],
    [390, 844],
    [568, 320],
    [844, 390],
    [768, 1024],
    [1194, 834],
    [1024, 768],
  ]) {
    await page.setViewportSize({ width, height })
    await tap('江南四季')
    const clipped = await page.locator('dialog button').evaluateAll((bs) =>
      bs
        .filter((b) => {
          const { x, y, right, bottom, width, height } = b.getBoundingClientRect()
          return (
            x < 0 ||
            y < 0 ||
            right > innerWidth ||
            bottom > innerHeight ||
            !b.contains(document.elementFromPoint(x + width / 2, y + height / 2))
          )
        })
        .map((b) => b.ariaLabel || b.textContent),
    )
    assert.deepEqual(clipped, [], width + '×' + height)
    await selected('春天')
    await selected('每趟换季')
    assert.ok(await key('下雪').isDisabled())
    await tap('冬天')
    await tap('下雪')
    await selected('每趟换季', false)
    await tap('取消换季')
  }
  await tap('车灯')
  await tap('声音')
  await tap('风景视角')
  const loads = ['小动物', '鲜花', '恐龙', '鲜花', '稻草']
  await tap('今天拉什么货物')
  for (const name of loads) await pick(page, name)
  await tap('出发')
  await lever.press('End')
  await advance(400)
  await tap('去江南')
  await advance(172)
  await lever.press('Home')
  await step(35)
  const spring = await sample()
  assert.ok(spring.rain && spring.bird)
  const still = await road.evaluate((el) => el.toDataURL())
  await tap('江南四季')
  await tap('秋天')
  await step(45)
  assert.ok((await road.evaluate((el) => el.toDataURL())) === still)
  await page.keyboard.press('Escape')
  await tap('江南四季')
  await selected('春天')
  await selected('自然')
  await tap('出发')
  await tap('汽笛')
  assert.ok((await sample()).bird < spring.bird - 18)
  await lever.press('End')
  await advance(234)
  await selected('去雪山')
  await tap('江南四季')
  await selected('夏天')
  await selected('每趟换季')
  await tap('出发')
  await advance(394)
  await tap('去江南')
  await advance(174)
  await lever.press('Home')
  await step(36)
  assert.ok((await sample()).rain)
  await choose('晴天')
  await step(60)
  const sun = await sample()
  assert.equal(sun.rain, 0)
  assert.equal(sun.rainbow, 2)
  // Replay the downpour here without moving the train, then listen for one roll of thunder.
  assert.equal(await page.evaluate(() => window.thunder), 0)
  await tap('声音')
  await choose('下雨')
  await step(25)
  assert.equal(await page.evaluate(() => window.thunder), 0)
  await step(45)
  assert.equal(await page.evaluate(() => window.thunder), 1)
  await tap('声音')
  await choose('秋天', '下雨')
  await step(50)
  const autumn = await sample()
  assert.ok(autumn.rain && autumn.leaves.length > 1)
  // The last leaf is painted on the train. It stays at the window until we accelerate.
  await step(10)
  const cab = autumn.leaves.at(-1)
  assert.equal((await sample()).leaves.at(-1), cab)
  await lever.press('End')
  await step(30)
  assert.ok((await sample()).leaves.at(-1) < cab - 60)
  await lever.press('Home')
  await step(32)
  await choose('冬天', '起雾')
  assert.equal((await sample()).mist, 1)
  await choose('下雪')
  await step(70)
  const winter = await sample()
  assert.ok(winter.snow > 100 && !winter.mist && !winter.leaves.length && !winter.rain)
  await tap('汽笛')
  await step(10)
  assert.ok((await sample()).shake > winter.shake + 70)
  assert.equal(await lever.getAttribute('aria-valuenow'), '0')
  await selected('风景视角')
  await lever.press('End')
  await advance(212)
  await selected('去雪山')
  await selected('车灯', false)
  await selected('声音', false)
  await tap('江南四季')
  await selected('冬天')
  await selected('下雪')
  await selected('每趟换季', false)
  await tap('取消换季')
  await tap('今天拉什么货物')
  assert.deepEqual(
    await page.locator('.formation button').evaluateAll((bs) => bs.map((b) => b.ariaLabel.slice(5))),
    loads,
  )
  assert.deepEqual(errors, [])
  console.log(
    browser.browserType().name(),
    '江南四季横竖屏、取消与暂停、满载重游、自动换季、麻雀、雨后彩虹、秋叶、雾雪、抖雪和手选保留通过',
  )
} finally {
  await browser.close()
}
