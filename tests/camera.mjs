import assert from 'node:assert/strict'
import { chromium, webkit } from 'playwright'
import { animationClock } from './animation.mjs'

const browser = await (process.argv.includes('--webkit') ? webkit : chromium).launch()
try {
  const page = await browser.newPage({ viewport: { width: 1024, height: 768 }, hasTouch: true, isMobile: true })
  const step = await animationClock(page)
  const button = (name) => page.getByRole('button', { name, exact: true })
  // Observe the actual wheel rims, after all camera and canvas transforms.
  await page.addInitScript(() => {
    const ellipse = CanvasRenderingContext2D.prototype.ellipse
    window.rims = []
    CanvasRenderingContext2D.prototype.ellipse = function (x, y, rx, ry, ...args) {
      if (rx === 42 && ry === 42 && x === 0 && y === 0 && this.canvas.matches('main > canvas'))
        window.rims.push(this.getTransform().e / this.canvas.width)
      return ellipse.call(this, x, y, rx, ry, ...args)
    }
  })
  await page.goto(new URL('../dist/index.html', import.meta.url).href)
  await page.locator('main > canvas').waitFor()
  await step(1)
  await page.getByRole('slider').press('Home')
  await step(25)
  const sample = () =>
    page.evaluate(() => {
      window.rims.length = 0
      window.step(1)
      // The passing train is drawn first. Our five coaches and engine have 25 wheels.
      const wheels = window.rims.slice(-25)
      const tail = Math.min(...wheels)
      const nose = Math.max(...wheels)
      return { tail, nose, center: (tail + nose) / 2, count: wheels.length }
    })

  await button('云海远景').tap()
  await page.waitForTimeout(50)
  let previous = 1
  for (let i = 0; i < 24; i++) {
    const { nose } = await sample()
    assert.ok(nose <= previous + 0.001, 'The nose swung right while zooming out')
    previous = nose
  }
  const parked = await sample()
  await step(50)
  assert.ok(Math.abs((await sample()).center - parked.center) < 0.001)
  for (const [width, height] of [[1024, 768], [1366, 1024], [844, 390], [390, 844]]) {
    await page.setViewportSize({ width, height })
    await button('云海远景').tap()
    await step(30)
    const far = await sample()
    assert.equal(far.count, 25)
    assert.ok(far.center > 0.32 && far.center < 0.34 && far.nose < 0.47, JSON.stringify(far))
    // Tapping the old cab position should no longer change the view.
    await page.touchscreen.tap(width * 0.58, height * 0.62)
    assert.equal(await button('云海远景').getAttribute('aria-pressed'), 'true')
    await page.touchscreen.tap(width * far.center, height * 0.62)
    await step(30)
    assert.equal(await button('风景视角').getAttribute('aria-pressed'), 'true')
    const scenic = await sample()
    assert.equal(scenic.count, 25)
    assert.ok(scenic.tail > 0.06 && scenic.center > 0.43 && scenic.center < 0.46, JSON.stringify(scenic))
  }
  console.log(browser.browserType().name(), '远景左移、停车、车尾完整、切换动画和触摸位置通过')
} finally {
  await browser.close()
}
