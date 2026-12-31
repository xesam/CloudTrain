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
  // Sample the blue blades and the width of the pale sail on the rendered canvas.
  const observe = () =>
    road.evaluate((canvas) => {
      const c = canvas.getContext('2d')
      const pixels = (x, y, w, h, match) => {
        const { data } = c.getImageData(x, y, w, h)
        const hits = []
        for (let i = 0; i < data.length; i += 4)
          if (match(data[i], data[i + 1], data[i + 2])) hits.push(i / 4)
        return hits
      }
      const blue = pixels(718, 354, 46, 46, (r, g, b) => b > 210 && r < 70 && g < 160)
      const sail = pixels(580, 240, 205, 1, (r, g, b) => r > 237 && g > 219 && b > 156).length
      const hands = [374, 559].map(
        (x) =>
          pixels(x - 6, 546, 12, 21, (r, g, b) => r > 180 && r < 219 && g > 87 && g < 139 && b < 96).length >
          40,
      )
      return { blue, sail, hands }
    })
  await page.goto(new URL('../dist/index.html', import.meta.url).href)
  await road.waitFor()
  await step(1)
  await tap('声音')
  await tap('火车库')
  await pick(page, '森林小火车')
  await tap('出发')
  await tap('今天拉什么货物')
  for (let i = 0; i < 5; i++) await pick(page, '小帆船')
  await tap('卸下第3节小帆船')
  assert.equal(await page.locator('.formation button').count(), 4)
  await pick(page, '小帆船')
  await tap('出发')
  const lever = page.getByRole('slider')
  await lever.press('Home')
  await tap('风景视角')
  await tap('看图选站')
  await tap('尼罗河')
  await tap('出发')
  await advance(300)
  await lever.press('End')
  await advance(400)
  await selected('去尼罗河')
  await tap('扳动道岔')
  await selected('沿云海直行')
  await tap('扳动道岔')
  await selected('去尼罗河')
  await advance(299)
  await lever.press('Home')
  await step(34)
  await here('尼罗河')
  const full = await observe()
  assert.ok(full.sail > 90, full.sail)
  assert.deepEqual(full.hands, [false, false])
  await tap('汽笛')
  await step(18)
  assert.deepEqual((await observe()).hands, [true, true])
  await step(72)
  const calm = await observe()
  assert.deepEqual(calm.hands, [false, false])
  assert.ok(calm.sail < 40 && calm.blue.length > 40, JSON.stringify(calm))
  await step(14)
  assert.deepEqual((await observe()).blue, calm.blue)
  await step(29)
  const breeze = await observe()
  assert.notDeepEqual(breeze.blue, calm.blue)
  assert.ok(breeze.sail < 40, breeze.sail)
  const before = await road.evaluate((c) => c.toDataURL())
  await tap('看图选站')
  await selected('云海')
  await tap('江南')
  await step(80)
  assert.ok(before === (await road.evaluate((c) => c.toDataURL())))
  await tap('出发')
  await step(40)
  assert.ok((await observe()).sail > 90)
  await tap('江南四季')
  await selected('春天')
  await tap('取消换季')
  await lever.press('End')
  await advance(199)
  await here('云海')
  await advance(386)
  await selected('去江南')
  await advance(312)
  await here('江南')
  await tap('看图选站')
  await tap('尼罗河')
  await tap('出发')
  await selected('去尼罗河')
  await key('扳动道岔').press('ArrowLeft')
  await selected('沿云海直行')
  await key('扳动道岔').press('ArrowRight')
  await selected('去尼罗河')
  await advance(201)
  await here('尼罗河')
  await advance(306)
  await here('云海')
  await tap('江南四季')
  await selected('夏天')
  await tap('取消换季')
  await tap('今天拉什么货物')
  assert.deepEqual(
    await page.locator('.formation button').evaluateAll((bs) => bs.map((b) => b.ariaLabel.slice(5))),
    Array(5).fill('小帆船'),
  )
  assert.deepEqual(errors, [])
  console.log(
    browser.browserType().name(),
    '两条尼罗河线路、改道、满载小帆船、停车等风、风车先转、白帆鼓起、暂停、静音挥手和换季通过',
  )
} finally {
  await browser.close()
}
