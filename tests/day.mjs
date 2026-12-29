import { chromium, webkit } from 'playwright'
import assert from 'node:assert/strict'
import { animationClock } from './animation.mjs'

const useWebKit = process.argv.includes('--webkit')
const browser = await (useWebKit ? webkit : chromium).launch()
const prefix = useWebKit ? 'dist/webkit-' : 'dist/'
try {
  const page = await browser.newPage({
    viewport: { width: 1024, height: 768 },
    hasTouch: true,
    isMobile: true,
  })
  const errors = []
  page.on('pageerror', (error) => errors.push(error))
  const step = await animationClock(page)
  const click = (name) => page.getByLabel(name, { exact: true }).dispatchEvent('click')
  const horn = page.getByLabel('汽笛')
  let elapsed = 0
  async function at(seconds, name) {
    const ticks = Math.round(seconds * 20)
    await step(ticks - elapsed)
    elapsed = ticks
    if (name) await page.screenshot({ path: prefix + name + '.png' })
    return page.locator('canvas').evaluate((canvas) => {
      const c = canvas.getContext('2d')
      const { width: w, height: h } = canvas
      const data = c.getImageData(0, 0, w, h).data
      let r = 0,
        g = 0,
        b = 0,
        n = 0
      for (let y = 10; y < 58; y++)
        for (let x = 20; x < 148; x++) {
          const i = 4 * (y * w + x)
          r += data[i]
          g += data[i + 1]
          b += data[i + 2]
          n++
        }
      // Count separate golden stars, ignoring white dust, meteors, the moon and cabin lights.
      const stars = [0.23, 0.305, 0.38, 0.45, 0.516, 0.584, 0.644].filter((u) => {
        let gold = 0
        for (let y = 40; y < 150; y++)
          for (let x = Math.round(u * w) - 16; x < Math.round(u * w) + 16; x++) {
            const i = 4 * (y * w + x)
            if (data[i] > 235 && data[i + 1] > 185 && data[i + 2] < 110) gold++
          }
        return gold > 45
      }).length
      return { r: r / n, g: g / n, b: b / n, stars }
    })
  }
  await page.goto(new URL('../dist/index.html', import.meta.url).href)
  await page.locator('canvas').waitFor()
  await step(1)
  elapsed++
  await page.getByRole('slider').press('Home')
  await click('云海远景')
  const sunset = await at(2)
  const dusk = await at(14)
  const night = await at(19, 'village')
  assert(sunset.r > dusk.r && dusk.r > night.r && night.r < 45, JSON.stringify({ sunset, dusk, night }))
  assert.equal(night.stars, 0)
  await click('声音')
  await horn.focus()
  await page.keyboard.down('Space')
  const first = await at(19.4)
  assert(first.stars > 0 && first.stars < 7, JSON.stringify(first))
  assert.equal((await at(20.2, 'constellation')).stars, 7)
  assert.equal((await at(23.5)).stars, 0)
  await page.keyboard.up('Space')
  await horn.tap()
  assert.equal((await at(24.6)).stars, 7)
  await click('风景视角')
  const sunrise = await at(42, 'sunrise')
  const noon = await at(52, 'noon')
  assert(
    sunrise.r > night.r + 70 && noon.g > sunrise.g + 20 && noon.b > noon.r + 80,
    JSON.stringify({ sunrise, noon }),
  )
  await horn.tap()
  assert.equal((await at(53.1)).stars, 0)
  const evening = await at(68)
  assert(Math.abs(evening.r - sunset.r) < 5 && Math.abs(evening.g - sunset.g) < 5)
  await click('跟随视角')
  const again = await at(89, 'night-return')
  assert(again.r < 45 && again.stars === 0, JSON.stringify(again))
  assert.deepEqual(errors, [])
  console.log('Parked sunset, twilight, muted whistle, seven stars, sunrise, noon and nightfall passed.')
} finally {
  await browser.close()
}
