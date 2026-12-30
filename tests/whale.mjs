import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import { animationClock } from './animation.mjs'

const browser = await chromium.launch()
try {
  const page = await browser.newPage({
    viewport: { width: 1024, height: 768 },
    hasTouch: true,
    isMobile: true,
  })
  const errors = []
  page.on('pageerror', (error) => errors.push(error))
  const step = await animationClock(page)
  const horn = page.getByLabel('汽笛')
  const lever = page.getByRole('slider')
  const click = (name) => page.getByLabel(name, { exact: true }).dispatchEvent('click')
  const reset = async () => {
    await page.goto(new URL('../dist/index.html', import.meta.url).href)
    await page.locator('canvas').waitFor()
    await step(1)
  }

  // Sample the rendered sky, clear of the locomotive and the controls.
  async function check(whale, rainbow, name) {
    const colors = await page.locator('canvas').evaluate((canvas) => {
      const { width, height } = canvas
      const { data } = canvas.getContext('2d').getImageData(0, 0, width, height * 0.35)
      let blue = 0,
        green = 0
      for (let i = 0; i < data.length; i += 4) {
        const r = data[i],
          g = data[i + 1],
          b = data[i + 2]
        // The blue band on the whale's back is darker than the noon sky and greener than twilight.
        if (g - r > 38 && g - r < 80 && b - r > 110 && b < 197) blue++
        if (g - r > 75 && g - b > 35) green++
      }
      return { blue, green }
    })
    if (name) await page.screenshot({ path: 'dist/' + name + '.png' })
    const info = (name ?? 'sky') + ' ' + JSON.stringify(colors)
    assert.equal(colors.blue > 750, whale, info)
    assert.equal(colors.green > 150, rainbow, info)
  }

  await reset()
  await click('云海远景')
  await step(630)
  await check(false, false)
  await step(359)
  await check(true, false, 'whale-rise')
  await horn.tap()
  await step(22)
  await check(true, true, 'whale-cloud')
  await click('跟随视角')
  await step(26)
  await check(true, true, 'whale-follow')
  await click('声音')
  await step(22)
  await check(true, false)
  await horn.tap()
  await step(21)
  await check(true, true, 'whale-muted')
  await click('车轮视角')
  await step(10)
  await check(false, false, 'whale-wheels')
  await click('风景视角')
  await step(10)
  await check(true, true, 'whale-scenery')
  await step(116)
  await check(false, false)

  // Stay parked through two encounters. A held whistle gives one spout.
  await reset()
  await lever.press('Home')
  await step(604)
  await check(true, false)
  await horn.focus()
  await page.keyboard.down('Space')
  await step(21)
  await check(true, true)
  await step(52)
  await check(true, false)
  await page.keyboard.up('Space')
  await horn.tap()
  await step(20)
  await check(true, true)
  await horn.tap()
  await step(40)
  await check(true, false)
  await step(128)
  await check(false, false)
  await step(2240) // Wait through the flight, island, shower, snow and next passing train.
  await check(true, false, 'whale-return')
  await lever.press('End')
  await step(165) // Stop sampling before the next portal opens.
  await check(false, false)
  assert.deepEqual(errors, [])
  console.log('Whale surfaced, replied, dived and returned. All cameras, mute, cooldown and throttle passed.')
} finally {
  await browser.close()
}
