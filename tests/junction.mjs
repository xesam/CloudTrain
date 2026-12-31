import { chromium, webkit } from 'playwright'
import assert from 'node:assert/strict'
import { pick } from './picker.mjs'
import { animationClock } from './animation.mjs'

const safari = process.argv.includes('--webkit')
const browser = await (safari ? webkit : chromium).launch()
try {
  const tablet = { width: 1024, height: 768 }
  const page = await browser.newPage({ viewport: tablet, hasTouch: true, isMobile: true })
  page.setDefaultTimeout(6000)
  const errors = []
  page.on('pageerror', (err) => errors.push(err))
  const step = await animationClock(page)
  await page.addInitScript(() => {
    const create = AudioContext.prototype.createBufferSource
    window.sounds = 0
    AudioContext.prototype.createBufferSource = function (...args) {
      window.sounds++
      return create.apply(this, args)
    }
  })
  const road = page.locator('main > canvas')
  const key = (name) => page.getByRole('button', { name, exact: true })
  const tap = (name) => key(name).tap()
  const turnout = page.getByRole('group', { name: '前方岔路口' })
  const throttle = page.getByRole('slider')
  const lever = key('扳动道岔')
  const reset = async () => {
    await page.goto(new URL('../dist/index.html', import.meta.url).href)
    await road.waitFor()
    await step(1)
  }
  const selected = async (name) => {
    await turnout.waitFor()
    for (const to of ['去雪山', '去大海'])
      assert.equal(await key(to).getAttribute('aria-pressed'), String(to === name))
  }
  const sounds = () => page.evaluate(() => window.sounds)
  async function drag(sign) {
    const b = await lever.boundingBox()
    const x = b.x + b.width / 2,
      y = b.y + b.height * 0.35
    if (safari) {
      await page.mouse.move(x, y)
      await page.mouse.down()
      await page.mouse.move(x + sign * 76, y, { steps: 5 })
      await page.mouse.up()
    } else {
      const session = await page.context().newCDPSession(page)
      const send = (type, touchPoints) => session.send('Input.dispatchTouchEvent', { type, touchPoints })
      await send('touchStart', [{ x, y, id: 1 }])
      await send('touchMove', [{ x: x + sign * 76, y, id: 1 }])
      await send('touchEnd', [])
      await session.detach()
    }
    await page.waitForTimeout(60)
  }
  await reset()
  await selected('去雪山')
  await throttle.press('Home')
  await step(18)
  const before = await sounds()
  await drag(1)
  await selected('去大海')
  assert.equal(await sounds(), before + 3)
  await tap('声音')
  await drag(-1)
  await selected('去雪山')
  await tap('扳动道岔')
  await selected('去大海')
  await lever.press('ArrowLeft')
  await selected('去雪山')
  await lever.press('Enter')
  await selected('去大海')
  assert.equal(await sounds(), before + 3)
  await step(180)
  await selected('去大海')
  assert.equal(await throttle.getAttribute('aria-valuenow'), '0')
  for (const [width, height] of [
    [1024, 768],
    [1194, 834],
    [1366, 1024],
    [768, 1024],
    [512, 815],
    [550, 844],
    [390, 844],
    [320, 568],
    [844, 390],
    [660, 420],
    [568, 320],
    [430, 700],
    [390, 550],
  ]) {
    await page.setViewportSize({ width, height })
    await step(2)
    const box = await turnout.boundingBox()
    assert.ok(box.y >= height * 0.65 && box.height >= 51, JSON.stringify(box))
    const fits = await page
      .locator('.train-tools button,.turnout button,.switches button,.throttle,.whistle,.views')
      .evaluateAll((nodes) => {
        const boxes = nodes.map((n) => n.getBoundingClientRect())
        return boxes.every(
          (b, i) =>
            b.left >= 0 &&
            b.right <= innerWidth &&
            b.top >= 0 &&
            b.bottom <= innerHeight &&
            nodes[i].contains(document.elementFromPoint(b.x + b.width / 2, b.y + b.height / 2)) &&
            boxes.every(
              (o, j) =>
                i === j ||
                o.right <= b.left + 0.2 ||
                o.left >= b.right - 0.2 ||
                o.bottom <= b.top + 0.2 ||
                o.top >= b.bottom - 0.2,
            ),
        )
      })
    assert.ok(fits, width + 'x' + height)
  }
  await page.setViewportSize(tablet)
  await throttle.press('End')
  await step(100)
  await turnout.waitFor({ state: 'detached' })
  // Run the same fully loaded train through both routes. Sample the actual
  // rear wheels and locomotive at opposite ends of the long slope.
  async function scenery() {
    return road.evaluate((el) => {
      const c = el.getContext('2d')
      const pixels = c.getImageData(0, 0, 1024, 768).data
      let boat = 0,
        rabbit = 0,
        heart = 0,
        high = 0,
        low = 0,
        cabHigh = 0,
        cabLow = 0
      for (let y = 0; y < 565; y++)
        for (let x = 0; x < 1024; x++) {
          const i = 4 * (y * 1024 + x),
            r = pixels[i],
            g = pixels[i + 1],
            b = pixels[i + 2]
          if (y < 170 && r > 241 && g < 92 && b > 89 && b < 120) heart++
          if (x > 244 && x < 375 && y > 216 && y < 366 && r > 205 && g < 115 && b < 102) boat++
          if (x > 446 && x < 635 && y > 156 && y < 255 && r > 170 && g < 110 && b < 105) rabbit++
          if (r < 80 && g < 60 && b < 84) {
            const rear = x > 101 && x < 188
            const cab = x > 692 && x < 828
            if (y >= 388 && y < 402) {
              if (rear) high++
              if (cab) cabHigh++
            }
            if (y >= 504 && y < 518) {
              if (rear) low++
              if (cab) cabLow++
            }
          }
        }
      return { boat, rabbit, heart, high, low, cabHigh, cabLow }
    })
  }
  for (const sea of [false, true]) {
    await reset()
    await tap('声音')
    await tap('风景视角')
    await step(113)
    if (sea) await tap('去大海')
    await tap('今天拉什么货物')
    for (const name of ['水果', '小汽车', '挖掘机', '小动物', '恐龙']) await pick(page, name)
    await step(36)
    await tap('出发')
    await step(10)
    await selected(sea ? '去大海' : '去雪山')
    await step(14)
    await turnout.waitFor({ state: 'detached' })
    await step(243) // Frame 381, halfway across the four spans.
    const frame = await scenery()
    assert.equal(frame.heart, 0)
    assert.ok(
      sea
        ? frame.boat > 240 && frame.high > 100 && frame.cabLow > 100 && frame.low < 60
        : frame.rabbit > 250 && frame.low > 100 && frame.cabHigh > 100 && frame.high < 60,
      JSON.stringify(frame),
    )
    await tap('汽笛')
    await step(6)
    const reply = await scenery()
    assert.ok(reply.heart > 270, JSON.stringify(reply))
    await step(38)
    assert.equal((await scenery()).heart, 0)
    await tap('今天拉什么货物')
    assert.equal(await page.locator('.formation button').count(), 5)
    await tap('取消装货')
    if (!sea) continue
    // Both points retain independent settings after the train rejoins and wraps.
    await throttle.press('End')
    await page.setViewportSize({ width: 320, height: 568 })
    await step(162)
    await selected('去大海')
    await tap('去雪山')
    await step(50)
    await turnout.waitFor({ state: 'detached' })
    await step(120)
    await selected('去大海')
    await step(85)
    await turnout.waitFor({ state: 'detached' })
    await step(195)
    await selected('去雪山')
  }
  assert.deepEqual(errors, [])
  console.log(
    browser.browserType().name(),
    '道岔通过，触摸、拖动、键盘、静音、停车、满载分岔、两种风景和鸣笛回应、汇合与下一圈',
  )
} finally {
  await browser.close()
}
