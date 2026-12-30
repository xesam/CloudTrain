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
  const lever = page.getByRole('slider')
  await page.addInitScript(() => {
    const connect = AudioNode.prototype.connect
    AudioNode.prototype.connect = function (target, ...args) {
      if (target instanceof AudioDestinationNode) {
        const analyser = this.context.createAnalyser()
        connect.call(this, analyser)
        const data = new Float32Array(analyser.fftSize)
        window.volume = () => {
          analyser.getFloatTimeDomainData(data)
          return Math.sqrt(data.reduce((sum, x) => sum + x * x, 0) / data.length)
        }
      }
      return connect.call(this, target, ...args)
    }
  })
  async function scene(name) {
    await page.evaluate(() => document.activeElement.blur())
    await page.screenshot({ path: prefix + name + '.png' })
    return page.locator('canvas').evaluate((canvas) => {
      const { width: w, height: h } = canvas
      const pixels = canvas.getContext('2d').getImageData(0, 0, w, h).data
      let drops = 0,
        green = 0,
        windows = 0,
        snowcap = 0,
        red = 0,
        redX = 0
      for (let i = 0; i < pixels.length; i += 4) {
        const x = (i / 4) % w,
          y = Math.floor(i / 4 / w)
        const r = pixels[i],
          g = pixels[i + 1],
          b = pixels[i + 2]
        // The cab is parked on the downhill sea route. Follow its sloping roof.
        const roof = Math.round(283 + (x - 377) * 0.17)
        if (x > 377 && x < 481 && y >= roof && y < roof + 5 && b > 200 && g > 196 && r > 166) snowcap++
        if (y < h * 0.31 && r > 211 && g < 85 && b > 63 && b < 120) {
          red++
          redX += x
        }
        if (y > h * 0.54 && y < h * 0.66 && b > 210 && b - r > 50 && g > 180) drops++
        if (y < h * 0.5 && g > 185 && g - r > 80 && g - b > 45) green++
        if (y > h * 0.4 && y < h * 0.52 && x < w * 0.53 && r > 246 && g > 222 && b > 137) windows++
      }
      return { drops, green, windows, snowcap, red, x: redX / red }
    })
  }
  // Fast-forward the preceding encounters on a small canvas, then check the full frame.
  await page.goto(new URL('../dist/index.html', import.meta.url).href)
  await page.locator('canvas').waitFor()
  await page.setViewportSize({ width: 160, height: 120 })
  await page.waitForTimeout(100)
  await step(2800)
  await page.getByLabel('汽笛').press('Space')
  await page.setViewportSize({ width: 1024, height: 768 })
  await step(120)
  const wet = await scene('rain')
  assert(wet.drops > 90 && wet.windows > 1200, JSON.stringify(wet))
  await click('车轮视角')
  await step(24)
  const spray = await scene('spray')
  await lever.press('Home')
  await step(30)
  const still = await scene('still')
  assert(spray.drops > still.drops + 500, JSON.stringify({ spray, still }))
  await page.waitForTimeout(550)
  const volume = () => page.evaluate(() => window.volume())
  assert((await volume()) > 0.0004)
  await click('声音')
  await page.waitForTimeout(350)
  assert((await volume()) < 0.0001)
  await click('风景视角')
  await step(30)
  await scene('shower')
  await click('云海远景')
  await step(145)
  const arch = await scene('rainbow')
  assert(arch.green > 2000, JSON.stringify(arch))
  await click('声音')
  await page.waitForTimeout(500)
  assert((await volume()) < 0.0001)
  await step(145)
  assert((await scene('dry')).green < 500)
  await click('跟随视角')
  await step(100)
  const full = await scene('snow')
  const horn = page.getByLabel('汽笛')
  await click('声音')
  await horn.focus()
  await page.keyboard.down('Space')
  await step(10)
  const shaken = await scene('shaken')
  await step(80)
  const fresh = await scene('fresh')
  await page.keyboard.up('Space')
  assert(full.red > 500 && shaken.x > full.x + 30)
  assert(full.snowcap > 215 && shaken.snowcap < full.snowcap * 0.5 && fresh.snowcap > 215)
  await horn.tap()
  await step(10)
  assert((await scene('snow-again')).snowcap < fresh.snowcap * 0.5)
  await click('车轮视角')
  await step(20)
  assert((await scene('snow-wheels')).red < 100)
  await click('风景视角')
  await step(55) // Catch the second ski jump.
  assert((await scene('ski')).red > 500)
  await click('云海远景')
  await step(85)
  await scene('snow-clouds')
  await step(120)
  assert((await scene('thaw')).red < 100)
  assert.deepEqual(errors, [])
  console.log(
    'Rain, warm windows, moving and stopped wheels, mute, clearing skies, penguin, snow buildup and whistle passed.',
  )
} finally {
  await browser.close()
}
