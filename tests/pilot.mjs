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

  // Locate the red fuselage and teal scarf above the train. During a loop
  // the scarf moves below the fuselage. Sample each half of the white trail.
  async function sky(name) {
    const result = await page.locator('canvas').evaluate((canvas) => {
      const { width, height } = canvas
      const { data } = canvas.getContext('2d').getImageData(0, 0, width, height * 0.35)
      let red = 0,
        sx = 0,
        sy = 0,
        scarf = 0,
        scarfY = 0,
        left = 0,
        right = 0
      for (let i = 0; i < data.length; i += 4) {
        const x = (i / 4) % width,
          y = Math.floor(i / 4 / width)
        const r = data[i],
          g = data[i + 1],
          b = data[i + 2]
        // Exclude the lighthouse's brighter red stripes behind the plane.
        if (r > 165 && g < 83 && b < 64 && r > g + 120) {
          red++
          sx += x
          sy += y
        }
        if (g > 170 && b > 164 && r < 100 && g > r + 90) {
          scarf++
          scarfY += y
        }
        if (x > width * 0.32 && x < width * 0.54 && y > height * 0.06 && r > 240 && g > 227 && b > 183) {
          if (x < width * 0.43) left++
          else right++
        }
      }
      return { red, x: sx / red, y: sy / red, scarf, scarfY: scarfY / scarf, left, right }
    })
    if (name) await page.screenshot({ path: 'dist/pilot-' + name + '.png' })
    return result
  }
  // Hold the horn past a full manoeuvre. Even in mute the pilot tips
  // the wings, turns upside down once, then returns to level flight.
  await reset()
  await lever.press('Home')
  await step(959)
  await lever.evaluate((el) => el.blur())
  const parked = await sky('parked')
  await click('声音')
  await horn.focus()
  await page.keyboard.down('Space')
  await step(37)
  const inverted = await sky('loop')
  await step(65)
  const level = await sky('level')
  assert(parked.red > 3000 && parked.scarfY < parked.y)
  assert(inverted.scarfY > inverted.y && inverted.y < parked.y - 30)
  assert(level.red > 3000 && level.scarfY < level.y)
  await page.keyboard.up('Space')
  await horn.evaluate((el) => el.blur())
  await click('声音')
  await step(107)
  const tracing = await sky('tracing')
  await step(55)
  const heart = await sky('heart')
  await step(43)
  const gone = await sky('gone')

  assert(tracing.right > 1800 && tracing.left < 400)
  assert(heart.left > 2000 && heart.right > 2000 && heart.x > 650)
  assert(gone.scarf === 0 && gone.left + gone.right < 500)

  // Drive at the starting speed through the first tunnel, then accelerate.
  await reset()
  await click('云海远景')
  await step(1468)
  const cloud = await sky('cloud')
  await horn.tap()
  await step(6)
  await horn.tap()
  await step(31)
  const second = await sky('again')
  await click('车轮视角')
  await step(15)
  const wheels = await sky('wheels')
  await click('风景视角')
  await lever.press('End')
  await step(40)
  const fast = await sky('fast')
  await step(211) // Back inside the tunnel at the new top speed.
  const inside = await sky('tunnel')
  assert(cloud.scarf > 400 && cloud.scarfY < cloud.y)
  assert(second.scarfY > second.y && second.y < cloud.y - 40, JSON.stringify({ cloud, second, fast }))
  assert.equal(wheels.scarf, 0)
  assert(fast.scarf > 500 && fast.x > cloud.x + 35)
  assert.equal(inside.scarf, 0)
  assert.deepEqual(errors, [])
  console.log('Fox pilot, acceleration, loop, held horn, mute, heart trail and tunnel clearance passed.')
} finally {
  await browser.close()
}
