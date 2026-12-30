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
  page.on('pageerror', (e) => {
    errors.push(e)
    console.error(e)
  })
  // Advance the real animation at 20 fps, independent of wall time. Intercept
  // only the audio destination to sample what would reach the loudspeaker.
  await page.addInitScript(() => {
    const queue = new Map()
    let id = 0,
      t = 0
    window.requestAnimationFrame = (fn) => {
      queue.set(++id, fn)
      return id
    }
    window.cancelAnimationFrame = (n) => queue.delete(n)
    window.advance = (frames) => {
      while (frames-- > 0) {
        t += 50
        const callbacks = [...queue.values()]
        queue.clear()
        for (const callback of callbacks) callback(t)
      }
    }
    const connect = AudioNode.prototype.connect
    AudioNode.prototype.connect = function (target, ...args) {
      if (target instanceof AudioDestinationNode) {
        const analyser = this.context.createAnalyser()
        analyser.fftSize = 4096
        connect.call(this, analyser)
        const samples = new Float32Array(analyser.fftSize)
        window.audioTime = () => analyser.context.currentTime
        window.signal = () => {
          analyser.getFloatTimeDomainData(samples)
          return Math.sqrt(samples.reduce((sum, x) => sum + x * x, 0) / samples.length)
        }
      }
      return connect.call(this, target, ...args)
    }
  })
  await page.goto(new URL('../dist/index.html', import.meta.url).href)
  await page.locator('canvas').waitFor()
  const advance = async (frames) => {
    await page.waitForTimeout(35)
    await page.evaluate((n) => window.advance(n), frames)
  }
  const snap = async (name) => {
    await page.evaluate(() => document.activeElement?.blur())
    await page.screenshot({ path: 'dist/' + name + '.png' })
  }
  const button = (name) => page.getByLabel(name, { exact: true }).dispatchEvent('click')
  const throttle = async (key) => {
    await page.getByRole('slider').press(key)
  }
  const horn = async () => {
    const horn = page.getByLabel('汽笛')
    await horn.press('Space', { delay: 70 })
    // Use the audio clock so initial device startup and slow frames do not skew the comparison.
    return page.evaluate(async () => {
      const start = window.audioTime()
      const timeout = performance.now() + 6000
      let peak = 0
      while (window.audioTime() - start < 1.4) {
        if (performance.now() > timeout) throw new Error('Audio clock stopped')
        const elapsed = window.audioTime() - start
        if (elapsed >= 0.73 && elapsed < 1.1) peak = Math.max(peak, window.signal())
        await new Promise((resolve) => setTimeout(resolve, 20))
      }
      return peak
    })
  }
  await advance(2)
  await throttle('Home')
  await advance(22)
  const outside = await horn()
  await throttle('End')
  await advance(158)
  await snap('approach')
  await advance(12)
  await snap('portal')
  await advance(30)
  await throttle('Home')
  await advance(35)
  await snap('stars')
  const echo = await horn()
  console.log({ outside, echo })
  assert(echo > 0.0005 && echo > outside * 10)
  await button('声音')
  await page.waitForTimeout(180)
  assert((await horn()) < 0.0001)
  await button('声音')
  for (const [view, name] of [
    ['风景视角', 'gallery'],
    ['云海远景', 'mountain'],
    ['车轮视角', 'rods'],
    ['跟随视角', 'stopped'],
  ]) {
    await button(view)
    await advance(26)
    await snap(name)
  }
  await throttle('End')
  await advance(50)
  await snap('exit')
  await advance(54)
  await throttle('Home')
  await advance(40)
  await snap('outside')
  const after = await horn()
  assert(after < echo / 10)
  assert.deepEqual(errors, [])
  console.log('Tunnel, four views, echo, mute and return to daylight passed.')
} finally {
  await browser.close()
}
