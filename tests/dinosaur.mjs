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
  await page.addInitScript(() => {
    window.calls = 0
    const start = OscillatorNode.prototype.start
    OscillatorNode.prototype.start = function (...args) {
      if (this.type === 'triangle') window.calls++
      return start.call(this, ...args)
    }
  })
  const calls = () => page.evaluate(() => window.calls)
  const horn = page.getByLabel('汽笛')
  const lever = page.getByRole('slider')
  const click = (name) => page.getByLabel(name, { exact: true }).dispatchEvent('click')
  const reset = async () => {
    await page.goto(new URL('../dist/index.html', import.meta.url).href)
    await page.locator('canvas').waitFor()
    await step(1)
  }

  // Look for the mint neck, pink heart and the centre of the golden hatchling.
  async function scene(name) {
    const colors = await page.locator('canvas').evaluate((canvas) => {
      const { width, height } = canvas
      const { data } = canvas.getContext('2d').getImageData(0, 0, width, height * 0.63)
      let mint = 0,
        below = 0,
        heart = 0,
        gold = 0,
        sx = 0,
        sy = 0
      for (let i = 0; i < data.length; i += 4) {
        const x = (i / 4) % width,
          y = Math.floor(i / 4 / width)
        const r = data[i],
          g = data[i + 1],
          b = data[i + 2]
        if (x < width * 0.38 && g > 140 && g - r > 55 && g > b + 4) {
          if (y < height * 0.34) mint++
          // Sample the gap under the cloud, clear of the switch lights.
          if (x < width * 0.3 && y > height * 0.56) below++
        }
        if (y >= height * 0.34) continue
        if (x < width * 0.45 && r > 210 && g < 90 && b > g + 16 && b > 70) heart++
        if (x > width * 0.4 && x < width * 0.73 && r > 233 && g > 117 && g < 217 && b < 69) {
          gold++
          sx += x
          sy += y
        }
      }
      return { mint, below, heart, gold, x: sx / gold, y: sy / gold }
    })
    if (name) await page.screenshot({ path: 'dist/dino-' + name + '.png' })
    return colors
  }
  await reset()
  await lever.press('Home')
  await step(1359)
  const parked = await scene('parked')
  await click('声音')
  await horn.tap()
  await step(18)
  const hop = await scene('hop')
  assert.equal(await calls(), 0)
  await click('声音')
  await step(36)
  await horn.focus()
  await page.keyboard.down('Space')
  await step(63)
  const landed = await scene('held')
  assert.equal(await calls(), 2)
  await page.keyboard.up('Space')
  await horn.tap()
  await step(6)
  await horn.tap()
  await step(12)
  assert.equal(await calls(), 4)
  const again = await scene('again')
  await click('车轮视角')
  await step(36)
  await horn.tap()
  await step(2)
  assert.equal(await calls(), 4)
  const wheels = await scene('wheels')
  await click('风景视角')
  await step(24)
  const scenic = await scene('scenic')
  await step(100)
  const gone = await scene('gone')

  assert(parked.mint > 3500 && parked.gold > 1000 && parked.heart === 0)
  assert(hop.heart > 400 && hop.y < parked.y - 20)
  assert(landed.heart === 0 && landed.y > hop.y + 20)
  assert(again.heart > 400 && again.y < landed.y - 20)
  assert.equal(wheels.mint, 0)
  assert(scenic.mint > 3500)
  assert.equal(gone.mint, 0)
  // A second island drifts by without moving the train.
  await step(2484)
  assert((await scene('return')).mint > 3500)

  await reset()
  await click('云海远景')
  await step(780) // Inside the first tunnel.
  const tunnel = await scene()
  await step(1080) // The longer open stretch now fits the island after the flight.
  const clouds = await scene('clouds')
  await click('跟随视角')
  await step(30)
  const cruise = await scene('cruise')
  await lever.press('End')
  await step(37)
  const fast = await scene('fast')
  // The mountain route fades out the usual cloud banks. The neck should
  // still be visible, with no mint belly poking out below its own cloud.
  await click('云海远景')
  await step(22)
  const fork = await scene('fork')
  assert(fork.mint > 3000)
  assert.equal(fork.below, 0)
  await step(198)
  const clear = await scene()
  assert.equal(tunnel.mint, 0)
  assert(clouds.mint > 3000 && cruise.mint > 3500)
  assert.equal(clouds.below, 0)
  assert(fast.gold > 1000 && fast.x > cruise.x + 30)
  assert.equal(clear.mint, 0)
  assert.deepEqual(errors, [])
  console.log('Dinosaur Island, two greetings, jump, mute, throttle, four cameras, tunnel and return passed.')
} finally {
  await browser.close()
}
