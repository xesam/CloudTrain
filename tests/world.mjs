import assert from 'node:assert/strict'
import { chromium, webkit } from 'playwright'
import { animationClock } from './animation.mjs'
import { pick } from './picker.mjs'

const trips = [
  ['阿尔卑斯山', '齿轨登山列车', '牛奶罐车'],
  ['长城脚下', '春风号', '稻草'],
  ['荷兰海边', '森林小火车', '小帆船'],
  ['东非草原', '知乐号', '小动物'],
  ['安第斯高原', '春风号', '鲜花'],
]
const browser = await (process.argv.includes('--webkit') ? webkit : chromium).launch()
try {
  for (const [place, engine, load] of trips) {
    if (process.env.STOP && process.env.STOP !== place) continue
    const tablet = { width: 1024, height: 768 }
    const page = await browser.newPage({ viewport: tablet, hasTouch: true, isMobile: true })
    const errors = []
    page.on('pageerror', (e) => errors.push(e))
    page.setDefaultTimeout(7000)
    const step = await animationClock(page)
    const key = (name) => page.getByRole('button', { name, exact: true })
    const tap = (name) => key(name).tap()
    const road = page.locator('main>canvas')
    const selected = async (name) => assert.equal(await key(name).getAttribute('aria-pressed'), 'true', name)
    const here = async (name) =>
      assert.match(await road.getAttribute('aria-label'), new RegExp('^' + engine + '.*' + name))
    const advance = async (frames) => {
      await page.setViewportSize({ width: 320, height: 240 })
      await step(frames - 2)
      await page.setViewportSize(tablet)
      await step(2)
    }
    await page.goto(new URL('../dist/index.html', import.meta.url).href)
    await road.waitFor()
    await step(1)
    await tap('声音')
    await tap('火车库')
    await pick(page, engine)
    await tap('出发')
    await tap('今天拉什么货物')
    for (let i = 0; i < 5; i++) await pick(page, load)
    await tap('出发')
    const lever = page.getByRole('slider')
    await lever.press('Home')
    await tap('风景视角')
    await tap('看图选站')
    await tap(place)
    await tap('出发')
    await advance(300)
    await lever.press('End')
    await advance(400)
    await selected('去' + place)
    await tap('扳动道岔')
    await selected('沿云海直行')
    await tap('扳动道岔')
    await selected('去' + place)
    await advance(299)
    await lever.press('Home')
    await step(34)
    await here(place)
    const pixels = () => road.evaluate((c) => c.toDataURL())
    const near = () =>
      road.evaluate((canvas) =>
        Array.from(canvas.getContext('2d').getImageData(250, 530, 520, 110).data).reduce(
          (a, b) => (a * 31 + b) | 0,
          0,
        ),
      )
    const still = await near()
    await step(24)
    assert.notEqual(await near(), still, place + '停车时沿途仍在动')
    await tap('汽笛')
    await step(16)
    await page.screenshot({ path: 'dist/' + place + '.png', timeout: 5000 })
    const snapshot = await pixels()
    await tap('看图选站')
    await selected('云海')
    await tap('江南')
    await step(60)
    assert.ok(snapshot === (await pixels()))
    await tap('出发')
    await lever.press('End')
    await advance(199)
    await here('云海')
    await advance(386)
    await selected('去江南')
    await advance(312)
    await here('江南')
    await tap('看图选站')
    await tap(place)
    await tap('出发')
    await selected('去' + place)
    await advance(201)
    await here(place)
    await advance(306)
    await here('云海')
    await tap('江南四季')
    await selected('夏天')
    await tap('取消换季')
    await tap('今天拉什么货物')
    assert.deepEqual(
      await page.locator('.formation button').evaluateAll((bs) => bs.map((b) => b.ariaLabel.slice(5))),
      Array(5).fill(load),
    )
    assert.deepEqual(errors, [])
    await page.close()
    console.log(browser.browserType().name(), place, '直达、改道、停车、暂停、江南转线、换季及满载回程通过')
  }
} finally {
  await browser.close()
}
