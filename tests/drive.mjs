import { chromium } from 'playwright'
import assert from 'node:assert/strict'
const browser = await chromium.launch()
try {
  const page = await browser.newPage({
    viewport: { width: 1024, height: 768 },
    hasTouch: true,
    isMobile: true,
  })
  const errors = []
  page.on('pageerror', (error) => {
    errors.push(error)
    console.error(error)
  })
  await page.goto(new URL('../dist/index.html', import.meta.url).href)
  page.setDefaultTimeout(2600)
  const click = (name) => page.getByLabel(name, { exact: true }).tap()
  await page.locator('canvas').waitFor()
  for (const [index, name] of ['跟随视角', '风景视角', '车轮视角'].entries()) {
    await click(name)
    await page.waitForTimeout(1050)
    assert.equal(await page.getByLabel(name).getAttribute('aria-pressed'), 'true')
    await page.screenshot({ path: 'dist/view-' + index + '.png' })
  }
  await page.touchscreen.tap(422, 385)
  assert.equal(await page.getByLabel('云海远景').getAttribute('aria-pressed'), 'true')
  await page.waitForTimeout(1300)
  await page.screenshot({ path: 'dist/clouds.png' })
  for (const name of ['车灯', '声音']) {
    for (const value of ['false', 'true']) {
      await click(name)
      assert.equal(await page.getByLabel(name).getAttribute('aria-pressed'), value)
    }
  }
  const lever = page.getByRole('slider'),
    horn = page.getByLabel('汽笛')
  const leverBox = await lever.boundingBox(),
    hornBox = await horn.boundingBox()
  const right = (y) => ({
    x: leverBox.x + leverBox.width * 0.6,
    y: leverBox.y + leverBox.height * y,
    id: 2,
  })
  const left = { x: hornBox.x + hornBox.width * 0.5, y: hornBox.y + hornBox.height * 0.65, id: 1 }
  const session = await page.context().newCDPSession(page)
  const touch = (type, ...touchPoints) => session.send('Input.dispatchTouchEvent', { type, touchPoints })
  const fingers = (gap) => [
    { x: 512 - gap / 2, y: 478, id: 1 },
    { x: 512 + gap / 2, y: 478, id: 2 },
  ]
  const active = async (name) =>
    assert.equal(await page.getByLabel(name).getAttribute('aria-pressed'), 'true')
  await click('跟随视角')
  await touch('touchStart', ...fingers(560))
  await touch('touchMove', ...fingers(270))
  await page.waitForTimeout(100)
  await active('风景视角')
  await touch('touchMove', ...fingers(100))
  await touch('touchEnd')
  await page.waitForTimeout(950)
  await active('云海远景')
  await page.screenshot({ path: 'dist/pinch.png' })
  await touch('touchStart', ...fingers(60))
  await touch('touchMove', ...fingers(650))
  await touch('touchEnd')
  await page.waitForTimeout(120)
  await active('车轮视角')
  await click('云海远景')
  await active('云海远景')
  await page.mouse.move(500, 320)
  await page.mouse.wheel(0, -250)
  await page.waitForTimeout(120)
  await active('风景视角')
  await page.mouse.wheel(0, 900)
  await page.waitForTimeout(120)
  await active('云海远景')
  await touch('touchStart', left)
  await touch('touchStart', left, right(0.5))
  await touch('touchMove', left, right(0.02))
  await page.waitForTimeout(150)
  const pull = () => horn.locator('.ring').evaluate((el) => el.style.transform)
  assert.equal(await pull(), 'translateY(10px)')
  assert.equal(await lever.getAttribute('aria-valuenow'), '100')
  await touch('touchMove', { ...left, y: left.y + 32 }, right(0.99))
  await page.waitForTimeout(150)
  assert.equal(await pull(), 'translateY(34px)')
  assert.equal(await lever.getAttribute('aria-valuenow'), '0')
  await touch('touchEnd')
  await page.waitForTimeout(100)
  assert.equal(await pull(), 'translateY(0px)')
  await active('云海远景')
  await page.waitForTimeout(1000)
  await page.screenshot({ path: 'dist/parked.png' })
  await click('跟随视角')
  await page.waitForTimeout(1100)
  for (const [width, height] of [
    [1194, 834],
    [1366, 1024],
    [390, 844],
    [844, 390],
  ]) {
    await page.setViewportSize({ width, height })
    await page.waitForTimeout(140)
    const boxes = await page
      .locator('.whistle,.throttle,.switches,.views')
      .evaluateAll((els) => els.map((el) => el.getBoundingClientRect().toJSON()))
    for (const box of boxes)
      assert(box.left >= 0 && box.right <= width && box.top >= 0 && box.bottom <= height)
    await page.screenshot({ path: 'dist/stop-' + width + '.png' })
  }
  await page.setViewportSize({ width: 1024, height: 768 })
  await page.goto(new URL('../dist/index.html#assets', import.meta.url).href)
  await page.getByRole('searchbox').fill('汽笛')
  await page.getByLabel('汽笛', { exact: true }).tap()
  await page.locator('[data-testid="review-floating-window"] button').first().tap()
  await page.getByText('应用原型', { exact: true }).tap()
  await page.locator('canvas').waitFor()
  assert.deepEqual(errors, [])
  console.log('Passed drive, camera, two-finger touch, viewport and review checks.')
} finally {
  await browser.close()
}
