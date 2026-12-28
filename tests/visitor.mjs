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
  page.on('pageerror', (e) => errors.push(e))
  await page.addInitScript(() => {
    const queue = new Map()
    let id = 0,
      now = 0
    window.requestAnimationFrame = (fn) => {
      queue.set(++id, fn)
      return id
    }
    window.cancelAnimationFrame = (key) => queue.delete(key)
    window.step = (n) => {
      for (let i = 0; i < n; i++) {
        now += 50
        const batch = [...queue.values()]
        queue.clear()
        for (const fn of batch) fn(now)
      }
    }
    // Count the transient whistle voices separately from the driver's sustained pipes.
    const start = OscillatorNode.prototype.start
    window.voices = []
    OscillatorNode.prototype.start = function (...args) {
      window.voices.push(this.frequency.value)
      return start.call(this, ...args)
    }
  })
  const step = async (n) => {
    await page.waitForTimeout(40)
    await page.evaluate((n) => window.step(n), n)
  }
  const voices = () => page.evaluate(() => window.voices.length)
  const click = (name) => page.getByLabel(name, { exact: true }).dispatchEvent('click')
  const reset = async () => {
    await page.goto(new URL('../dist/index.html', import.meta.url).href)
    await page.locator('canvas').waitFor()
    await step(1)
  }
  const shot = async (name) => page.screenshot({ path: 'dist/' + name + '.png' })
  const horn = page.getByLabel('汽笛')
  for (const [view, name] of [
    ['跟随视角', 'friends'],
    ['风景视角', 'friends-far'],
    ['云海远景', 'friends-cloud'],
    ['车轮视角', 'friends-close'],
  ]) {
    await reset()
    await click(view)
    await step(176)
    await horn.press('Space')
    await horn.evaluate((el) => el.blur())
    await step(14)
    await shot(name)
    assert.equal(await voices(), view === '车轮视角' ? 4 : 7)
  }
  await reset()
  await page.getByRole('slider').press('Home')
  await horn.press('Space')
  await step(30)
  assert.equal(await voices(), 4)
  await step(165)
  await horn.focus()
  await page.keyboard.down('Space')
  await step(4)
  assert.equal(await voices(), 4)
  await step(46)
  assert.equal(await voices(), 7)
  await page.keyboard.up('Space')
  await step(3)
  await horn.press('Space')
  await step(9)
  assert.equal(await voices(), 10)
  await horn.press('Space')
  await step(10)
  assert.equal(await voices(), 10)
  await click('声音')
  await step(20)
  await horn.press('Space')
  await step(13)
  assert.equal(await voices(), 10)
  await click('声音')
  await step(250)
  await horn.press('Space')
  await step(16)
  assert.equal(await voices(), 10)
  // An encounter must not follow the driver into a tunnel, even at full speed.
  await reset()
  await page.getByRole('slider').press('End')
  await step(238)
  await horn.press('Space')
  await step(12)
  assert.equal(await voices(), 4)
  // A parked driver can greet a second passing train without moving the lever.
  await reset()
  await page.getByRole('slider').press('Home')
  await step(1060)
  await horn.press('Space')
  await step(12)
  assert.equal(await voices(), 7)
  assert.deepEqual(errors, [])
  console.log('Meeting, four cameras, parked driver, sustained horn, cooldown, mute and departure passed.')
} finally {
  await browser.close()
}
