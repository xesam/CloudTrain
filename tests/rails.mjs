import assert from 'node:assert/strict'
import { chromium, webkit } from 'playwright'
import { pick } from './picker.mjs'
import { animationClock } from './animation.mjs'

const browser = await (process.argv.includes('--webkit') ? webkit : chromium).launch()
try {
  const page = await browser.newPage({ viewport: { width: 320, height: 568 }, hasTouch: true })
  const errors = []
  page.on('pageerror', (e) => errors.push(e))
  const step = await animationClock(page)
  await page.addInitScript(() => {
    const start = AudioBufferSourceNode.prototype.start
    const buffers = new Set()
    let frame = 0
    window.strikes = []
    AudioBufferSourceNode.prototype.start = function (...args) {
      if (!this.loop) {
        buffers.add(this.buffer)
        window.strikes.push([frame, [...buffers].indexOf(this.buffer)])
      }
      return start.apply(this, args)
    }
    const advance = window.step
    window.step = (n) => {
      for (let i = 0; i < n; i++) {
        frame++
        advance(1)
      }
    }
    const connect = AudioNode.prototype.connect
    AudioNode.prototype.connect = function (dest, ...args) {
      if (dest instanceof AudioDestinationNode) {
        const meter = this.context.createAnalyser()
        connect.call(this, meter)
        const data = new Float32Array(meter.fftSize)
        window.running = () => this.context.state === 'running'
        window.peak = () => {
          meter.getFloatTimeDomainData(data)
          return Math.max(...data.map(Math.abs))
        }
      }
      return connect.call(this, dest, ...args)
    }
  })
  await page.goto(new URL('../dist/index.html', import.meta.url).href)
  await page.locator('canvas').waitFor()
  const tap = (name) => page.getByRole('button', { name, exact: true }).tap()
  const lever = page.getByRole('slider')
  const hits = () => page.evaluate(() => window.strikes.splice(0))
  const quiet = async () => {
    await page.waitForTimeout(450)
    assert.ok((await page.evaluate(() => window.peak())) < 0.0001)
  }
  await tap('车灯')
  await page.waitForFunction(() => window.running(), null, { polling: 50, timeout: 5000 })
  await step(120)
  const cruise = await hits()
  assert.equal(cruise.length, 14)
  // Short and long gaps alternate as the two axles pass each joint.
  for (let i = 1; i < cruise.length; i++) {
    const [frame, buffer] = cruise[i]
    assert.equal(buffer, i % 2)
    const gap = frame - cruise[i - 1][0]
    assert.ok(Math.abs(gap - (i % 2 ? 11 : 5)) <= 1)
  }
  await lever.press('End')
  await step(20)
  await hits()
  await step(80)
  const fast = await hits()
  assert.ok(fast.length >= 37 && fast.length <= 39)
  await page.waitForTimeout(250)
  assert.ok((await page.evaluate(() => window.peak())) > 0.001)
  await tap('火车库')
  await step(12)
  await quiet()
  await pick(page, '闪电号')
  // Let the preview and tunnel reflections fade independently of the animation clock.
  await page.waitForTimeout(1600)
  await tap('出发')
  await step(20)
  assert.ok((await hits()).length >= 9)
  await tap('声音')
  await step(42)
  await quiet()
  assert.equal((await hits()).length, 0)
  await tap('声音')
  await lever.press('Home')
  await step(28)
  await hits()
  await step(40)
  await quiet()
  assert.equal((await hits()).length, 0)
  assert.deepEqual(errors, [])
  console.log(browser.browserType().name(), '轮轨双拍、全速、停车、暂停和静音通过')
} finally {
  await browser.close()
}
