import assert from 'node:assert/strict'
import { chromium, webkit } from 'playwright'
import { animationClock } from './animation.mjs'
import { pick } from './picker.mjs'

const browser = await (process.argv.includes('--webkit') ? webkit : chromium).launch()
try {
  const tablet = { width: 1024, height: 768 }
  const page = await browser.newPage({ viewport: tablet, hasTouch: true, isMobile: true })
  const errors = []
  page.on('pageerror', (e) => errors.push(e))
  page.setDefaultTimeout(6000)
  const step = await animationClock(page)
  // Observe the lateral displacement of the reflected sky strips during each frame.
  await page.addInitScript(() => {
    const draw = CanvasRenderingContext2D.prototype.drawImage
    window.ripple = 0
    CanvasRenderingContext2D.prototype.drawImage = function (...args) {
      if (args.length === 9 && args[6] < 0 && args[8] < 6 && args[7] > 200)
        window.ripple = Math.max(
          window.ripple,
          Math.abs(args[5] + (args[7] - (args[3] * 800) / this.canvas.height) / 2),
        )
      return draw.apply(this, args)
    }
  })
  const key = (name) => page.getByRole('button', { name, exact: true })
  const tap = (name) => key(name).tap()
  const selected = async (name) => assert.equal(await key(name).getAttribute('aria-pressed'), 'true', name)
  const road = page.locator('main>canvas')
  const here = async (place) =>
    assert.match(await road.getAttribute('aria-label'), new RegExp('^森林小火车.*' + place))
  const advance = async (frames) => {
    await page.setViewportSize({ width: 320, height: 240 })
    await step(frames - 2)
    await page.setViewportSize(tablet)
    await step(2)
  }
  const ripple = () =>
    page.evaluate(() => {
      window.ripple = 0
      window.step(1)
      return window.ripple
    })
  // Look for the raised hands on either side of the two faces, even when muted.
  const hands = () =>
    road.evaluate((canvas) =>
      [438, 613].map((x) => {
        const { data } = canvas.getContext('2d').getImageData(x - 5, 549, 10, 10)
        let skin = 0
        for (let i = 0; i < data.length; i += 4)
          if (data[i] > 236 && data[i + 1] > 194 && data[i + 1] < 236 && data[i + 2] < 188) skin++
        return skin > 50
      }),
    )
  const snapshot = () => road.evaluate((c) => c.toDataURL())
  await page.goto(new URL('../dist/index.html', import.meta.url).href)
  await road.waitFor()
  await step(1)
  await tap('声音')
  await tap('车灯')
  await tap('火车库')
  await pick(page, '森林小火车')
  await tap('出发')
  await tap('今天拉什么货物')
  for (let i = 0; i < 5; i++) await pick(page, '木头')
  await tap('出发')
  const lever = page.getByRole('slider')
  await lever.press('Home')
  await tap('风景视角')
  await tap('看图选站')
  await selected('云海')
  await tap('富士山')
  for (const [width, height] of [
    [320, 568],
    [390, 844],
    [550, 844],
    [568, 320],
    [844, 390],
    [768, 1024],
    [1024, 768],
  ]) {
    await page.setViewportSize({ width, height })
    await step(1)
    const ready = await page.locator('dialog button').evaluateAll((nodes) =>
      nodes.every((n) => {
        const b = n.getBoundingClientRect()
        return (
          b.top >= 0 &&
          b.bottom <= innerHeight &&
          b.left >= 0 &&
          b.right <= innerWidth &&
          n.contains(document.elementFromPoint(b.x + b.width / 2, b.y + b.height / 2))
        )
      }),
    )
    assert.ok(ready, width + 'x' + height)
  }
  await page.keyboard.press('Escape')
  await tap('看图选站')
  await selected('云海')
  await tap('富士山')
  await tap('出发')
  await advance(300)
  await lever.press('End')
  await advance(400)
  await selected('去富士山')
  await tap('沿云海直行')
  await selected('沿云海直行')
  await tap('看图选站')
  await tap('富士山')
  await tap('出发')
  await selected('去富士山')
  await advance(299)
  await lever.press('Home')
  await step(34)
  await here('富士山')
  assert.ok((await ripple()) > 12, 'the boat should break up the inverted peak')
  const still = await snapshot()
  await tap('看图选站')
  await tap('江南')
  await step(87)
  assert.ok((await snapshot()) === still)
  await tap('取消选站')
  await here('富士山')
  assert.deepEqual(await hands(), [false, false])
  await tap('汽笛')
  await step(17)
  assert.ok((await ripple()) > 16)
  assert.deepEqual(await hands(), [true, true], 'both children wave after the whistle')
  await step(72)
  assert.deepEqual(await hands(), [false, false])
  const calm = await ripple()
  assert.ok(calm > 0 && calm < 2, 'the reflection should settle after the boat')
  await tap('江南四季')
  await selected('春天')
  await tap('取消换季')
  await lever.press('End')
  await advance(199)
  await here('云海')
  await selected('去雪山')
  await advance(386)
  await selected('沿云海直行')
  await tap('去江南')
  await advance(312)
  await here('江南')
  await selected('沿云海直行')
  await tap('看图选站')
  assert.equal(await key('江南').count(), 0)
  await tap('富士山')
  await tap('出发')
  await selected('去富士山')
  await key('扳动道岔').press('ArrowLeft')
  await selected('沿云海直行')
  await tap('扳动道岔')
  await selected('去富士山')
  await advance(201)
  await here('富士山')
  await tap('江南四季')
  await selected('夏天')
  await tap('取消换季')
  // A ticket bought at the lake should only change the next lap's third switch.
  await tap('看图选站')
  await selected('云海')
  await tap('江南')
  await tap('出发')
  await advance(306)
  await here('云海')
  await selected('去雪山')
  await selected('风景视角')
  for (const name of ['车灯', '声音']) assert.equal(await key(name).getAttribute('aria-pressed'), 'false')
  await tap('江南四季')
  await selected('夏天')
  await tap('取消换季')
  await advance(380)
  await selected('去江南')
  await tap('沿云海直行')
  await advance(50)
  await here('云海')
  await selected('去雪山')
  await tap('今天拉什么货物')
  assert.deepEqual(
    await page.locator('.formation button').evaluateAll((bs) => bs.map((b) => b.ariaLabel.slice(5))),
    Array(5).fill('木头'),
  )
  assert.deepEqual(errors, [])
  console.log(
    browser.browserType().name(),
    '看图选站、改道、取消、两条富士山线路、静音挥手、倒影复原、江南换季、满载回云海和预选下一圈通过',
  )
} finally {
  await browser.close()
}
