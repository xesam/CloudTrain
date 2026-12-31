import { chromium, webkit } from 'playwright'
import assert from 'node:assert/strict'
import { pick } from './picker.mjs'
import { animationClock } from './animation.mjs'

const useWebKit = process.argv.includes('--webkit')
const browser = await (useWebKit ? webkit : chromium).launch()
try {
  const page = await browser.newPage({
    viewport: { width: 1024, height: 768 },
    hasTouch: true,
    isMobile: true,
  })
  page.setDefaultTimeout(6000)
  const step = await animationClock(page)
  const errors = []
  page.on('pageerror', (e) => errors.push(e))
  await page.addInitScript(() => {
    const create = AudioContext.prototype.createBufferSource
    window.puffs = 0
    AudioContext.prototype.createBufferSource = function () {
      window.puffs++
      return create.call(this)
    }
  })
  const sounds = () => page.evaluate(() => window.puffs)
  const key = (name) => page.getByRole('button', { name, exact: true })
  const tap = (name) => key(name).tap()
  const road = page.locator('main > canvas')
  const yard = page.getByRole('dialog', { name: '今天拉什么货物？' })
  const scene = () => road.evaluate((el) => el.toDataURL())
  const items = () =>
    yard
      .locator('.formation button')
      .evaluateAll((nodes) => nodes.map((el) => el.getAttribute('aria-label').slice(5)).reverse())
  const preview = yard.locator('.dock canvas').last()
  const joined = () =>
    preview.evaluate((el) => {
      const [r, g, b, a] = el.getContext('2d').getImageData(916, 508, 1, 1).data
      return a === 255 && g > r && g > b
    })
  const open = async () => {
    await tap('今天拉什么货物')
    await yard.waitFor()
    await step(2)
  }
  const depart = async () => {
    await tap('出发')
    await yard.waitFor({ state: 'detached' })
    await step(2)
  }
  const dinoPixels = () =>
    road.evaluate((el) => {
      const data = el.getContext('2d').getImageData(65, 255, 265, 150).data
      let green = 0,
        heart = 0
      for (let i = 0; i < data.length; i += 4) {
        const [r, g, b] = [data[i], data[i + 1], data[i + 2]]
        if (g - r > 68 && b - r > 40 && b > 85) green++
        if (i < 265 * 4 * 42 && r > 240 && g < 110 && b < 120) heart++
      }
      return { green, heart }
    })
  await page.goto(new URL('../dist/index.html', import.meta.url).href)
  await road.waitFor()
  await step(6)
  await tap('车灯')
  const before = await scene()
  await open()
  assert.ok(await key('恢复原车厢').isDisabled())
  assert.equal(await joined(), false)
  const quiet = await sounds()
  await tap('木头')
  await step(6)
  assert.equal(await sounds(), quiet)
  await step(18)
  assert.ok(await joined())
  assert.equal(await sounds(), quiet + 3, 'one two-part coupling sound')
  assert.deepEqual(await items(), ['木头'])
  // Drag upwards from a cargo picture. A horizontal slip should not add a car.
  const cdp = useWebKit ? null : await page.context().newCDPSession(page)
  async function drag(name, up) {
    const rect = await key(name).boundingBox()
    const x = rect.x + rect.width / 2,
      y = rect.y + rect.height / 2
    const dx = up ? 0 : 85,
      dy = up ? -200 : -26
    if (cdp) {
      const send = (type, points) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: points })
      await send('touchStart', [{ x, y, id: 1 }])
      await send('touchMove', [{ x: x + dx, y: y + dy, id: 1 }])
      await page.locator('.held-load').waitFor({ state: up ? 'visible' : 'detached' })
      await send('touchEnd', [])
    } else {
      await page.mouse.move(x, y)
      await page.mouse.down()
      await page.mouse.move(x + dx, y + dy, { steps: 4 })
      await page.locator('.held-load').waitFor({ state: up ? 'visible' : 'detached' })
      await page.mouse.up()
    }
    await step(12)
    assert.equal(await page.locator('.held-load').count(), 0)
  }
  const width = (await key('水果').boundingBox()).width
  assert.ok(width > 145)
  await drag('水果', false)
  assert.equal(await key('水果').count(), 0)
  // Swiping right from the first page wraps to the last one.
  assert.equal((await key('小帆船').boundingBox()).width, width)
  await tap('上一页')
  assert.equal((await key('恐龙').boundingBox()).width, width)
  await tap('下一页')
  await tap('下一页')
  assert.deepEqual(await items(), ['木头'])
  await drag('水果', true)
  assert.deepEqual(await items(), ['水果', '木头'])
  await key('小汽车').press('Enter')
  for (const name of ['挖掘机', '小动物', '恐龙']) await pick(page, name)
  await step(28)
  const full = ['恐龙', '小动物', '挖掘机', '小汽车', '水果']
  assert.deepEqual(await items(), full)
  assert.ok(before === (await scene()), 'route advanced while picking loads')
  await depart()
  assert.equal(await key('车灯').getAttribute('aria-pressed'), 'false')
  assert.equal(await page.getByRole('slider').getAttribute('aria-valuenow'), '45')
  const awake = await dinoPixels()
  assert.ok(awake.green > 3500 && awake.heart === 0, JSON.stringify(awake))
  await tap('声音')
  await tap('汽笛')
  await step(1)
  const greeting = await dinoPixels()
  assert.ok(greeting.heart > 80, JSON.stringify(greeting))
  await open()
  await tap('卸下第3节挖掘机')
  assert.deepEqual(await items(), ['恐龙', '小动物', '小汽车', '水果'])
  const muted = await sounds()
  await pick(page, '恐龙')
  await step(26)
  assert.ok(await joined())
  assert.equal(await sounds(), muted)
  assert.deepEqual(await items(), ['恐龙', '恐龙', '小动物', '小汽车', '水果'])
  await tap('取消装货')
  await open()
  assert.deepEqual(await items(), full)
  await tap('恢复原车厢')
  assert.deepEqual(await items(), [])
  await page.keyboard.press('Escape')
  await yard.waitFor({ state: 'detached' })
  for (const name of ['大轮号', '大力号', '飞云号', '小吊车', '黑山号', '圣诞号', '闪电号', '雷霆号', '薄荷号', '春风号', '森林小火车', '齿轨登山列车', '知乐号']) {
    await tap('火车库')
    await pick(page, name)
    await tap('出发')
    await step(10)
    assert.ok((await dinoPixels()).green > 3500, name)
    await tap('小小机械工程师')
    await step(2)
    await tap('返回驾驶')
    await open()
    assert.deepEqual(await items(), full)
    await depart()
  }
  await tap('风景视角')
  await step(25)
  // Verify that every loaded wagon has visible wheels from the rear to the cab.
  const wheels = await road.evaluate((el) => {
    const c = el.getContext('2d')
    return [134, 256, 378, 500, 622].map((x) => {
      const pixels = c.getImageData(x - 53, 447, 106, 14).data
      let dark = 0
      for (let i = 0; i < pixels.length; i += 4) if (pixels[i] < 86 && pixels[i + 1] < 66) dark++
      return dark
    })
  })
  assert.ok(
    wheels.every((count) => count > 80),
    JSON.stringify(wheels),
  )
  for (const [width, height] of [
    [1194, 834],
    [1366, 1024],
    [768, 1024],
    [390, 844],
    [320, 568],
    [844, 390],
  ]) {
    await page.setViewportSize({ width, height })
    await step(2)
    await open()
    const fits = await yard.locator('button').evaluateAll((items) =>
      items.every((el) => {
        const b = el.getBoundingClientRect()
        return (
          b.left >= 0 &&
          b.top >= 0 &&
          b.bottom <= innerHeight &&
          b.right <= innerWidth &&
          el.contains(document.elementFromPoint(b.x + b.width / 2, b.y + b.height / 2))
        )
      }),
    )
    assert.ok(fits, width + 'x' + height)
    await tap('取消装货')
  }
  await open()
  await tap('恢复原车厢')
  await depart()
  await open()
  assert.deepEqual(await items(), [])
  assert.deepEqual(errors, [])
  console.log(
    browser.browserType().name(),
    '装货通过，横滑翻页、触摸、向上拖动、挂接音效、静音、五节车厢、鸣笛互动、卸货、取消、十三辆车和横竖屏',
  )
} finally {
  await browser.close()
}
