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
  const workshop = page.getByRole('dialog', { name: '小小机械工程师' })
  const model = workshop.locator('canvas[aria-label]')
  const pixels = () =>
    model.evaluate((el) => {
      const data = el.getContext('2d').getImageData(0, 0, el.width, el.height).data
      let n = 0
      for (let i = 0; i < data.length; i += 172) n = (31 * n + data[i]) | 0
      return n
    })
  // Locate the red piston in the glass, clear of its rod and decorative trim.
  const piston = () =>
    model.evaluate((el) => {
      const data = el.getContext('2d').getImageData(1370, 365, 460, 1).data
      const red = []
      for (let i = 0; i < data.length; i += 4)
        if (data[i] > 145 && data[i + 1] < 86 && data[i + 2] < 76) red.push(685 + i / 8)
      if (red.length < 5) throw Error('missing piston')
      return (red.at(-1) + red[0]) / 2
    })
  const scene = () => road.evaluate((el) => el.toDataURL())
  await page.goto(new URL('../dist/index.html', import.meta.url).href)
  await road.waitFor()
  await step(6)
  await tap('车轮视角')
  await tap('车灯')
  await page.getByRole('slider').press('Home')
  await step(18)
  const before = await scene()
  await tap('小小机械工程师')
  await step(2)
  assert.equal(await key('慢动作').getAttribute('aria-pressed'), 'true')
  const x = await piston()
  await step(11)
  assert.ok(Math.abs((await piston()) - x) > 6)
  await tap('暂停车轮')
  await step(2)
  const arrowAtLeft = () =>
    model.evaluate((el) => {
      const data = el.getContext('2d').getImageData(130, 146, 40, 40).data
      return data.filter((n, i) => i % 4 === 3 && n > 220).length > 300
    })
  assert.equal(await arrowAtLeft(), false)
  const paused = await pixels(),
    start = await piston()
  await step(30)
  assert.equal(await pixels(), paused)
  const rect = await model.boundingBox()
  const here = (x, y) => [rect.x + (rect.width * x) / 1000, rect.y + (rect.height * y) / 400]
  const move = (x, y) => page.mouse.move(...here(x, y), { steps: 5 })
  // Half-turn by hand and back. A real touch pointer in Chromium, a captured mouse in WebKit.
  const cdp = useWebKit ? null : await page.context().newCDPSession(page)
  async function point(type, x, y) {
    const [px, py] = here(x, y)
    if (cdp)
      await cdp.send('Input.dispatchTouchEvent', {
        type,
        touchPoints: type === 'touchEnd' ? [] : [{ x: px, y: py, id: 1 }],
      })
    else if (type === 'touchEnd') await page.mouse.up()
    else {
      await page.mouse.move(px, py)
      if (type === 'touchStart') await page.mouse.down()
    }
  }
  await point('touchStart', 195, 90)
  await point('touchMove', 313, 208)
  await point('touchMove', 195, 326)
  await step(2)
  assert.ok(Math.abs((await piston()) - start) > 60)
  await point('touchMove', 313, 208)
  await point('touchMove', 195, 90)
  await point('touchEnd', 195, 90)
  await step(2)
  assert.ok(Math.abs((await piston()) - start) < 3)
  assert.equal(await arrowAtLeft(), true)
  assert.ok(await key('转动车轮').isVisible())
  const puffs = await sounds()
  await tap('上油')
  await step(18)
  assert.ok((await sounds()) > puffs)
  const oil = await pixels()
  await step(44)
  assert.notEqual(await pixels(), oil)
  await tap('看整辆车')
  await step(2)
  const plain = await pixels(),
    effects = new Set()
  for (const service of ['加水', '添煤', '洗车']) {
    await tap(service)
    await step(18)
    effects.add(await pixels())
    await step(40)
    assert.equal(await pixels(), plain)
  }
  assert.equal(effects.size, 3)
  assert.ok(!effects.has(plain))
  await move(250, 150)
  await page.mouse.down()
  await move(542, 204)
  await step(64)
  assert.notEqual(await pixels(), plain, 'sponge should stay under the finger')
  await page.mouse.up()
  await step(24)
  assert.equal(await pixels(), plain)
  await tap('放大车轮')
  await tap('慢动作')
  await tap('转动车轮')
  await step(1)
  const fast = await piston()
  await step(20)
  assert.ok(Math.abs((await piston()) - fast) > 60)
  await model.tap()
  await step(1)
  assert.ok(await key('转动车轮').isVisible())
  assert.ok(before === (await scene()), 'opening the workshop should pause the route')
  await tap('返回驾驶')
  await step(2)
  assert.equal(await key('车灯').getAttribute('aria-pressed'), 'false')
  assert.equal(await key('车轮视角').getAttribute('aria-pressed'), 'true')
  assert.equal(await page.getByRole('slider').getAttribute('aria-valuenow'), '0')
  await tap('声音')
  for (const [name, steam] of [
    ['大轮号', true],
    ['大力号', false],
    ['飞云号', false],
    ['小吊车', false],
    ['黑山号', true],
    ['圣诞号', true],
    ['闪电号', false],
    ['雷霆号', false],
    ['薄荷号', false],
    ['春风号', false],
    ['森林小火车', true],
    ['齿轨登山列车', false],
    ['知乐号', true],
  ]) {
    await tap('火车库')
    await pick(page, name)
    await tap('出发')
    await step(1)
    await tap('小小机械工程师')
    await step(3)
    assert.equal(await workshop.locator('.vehicle-badge').innerText(), name)
    assert.equal(await model.getAttribute('aria-label'), steam ? '透明汽缸与车轮' : '放大的轮组')
    for (const tool of ['加水', '添煤']) assert.equal(await key(tool).count(), Number(steam))
    const still = await pixels()
    await step(6)
    assert.notEqual(still, await pixels())
    await tap('暂停车轮')
    await step(1)
    const quiet = await sounds()
    const dry = await pixels()
    await tap('上油')
    await step(18)
    assert.notEqual(await pixels(), dry)
    await tap('洗车')
    await step(14)
    assert.equal(await sounds(), quiet)
    assert.equal(await model.getAttribute('aria-label'), name + '全车')
    await page.keyboard.press('Escape')
    await workshop.waitFor({ state: 'detached' })
    assert.ok((await road.getAttribute('aria-label')).startsWith(name))
  }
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
    await tap('小小机械工程师')
    await step(2)
    const fits = await workshop.locator('button').evaluateAll((items) =>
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
    await tap('返回驾驶')
  }
  assert.deepEqual(errors, [])
  console.log(
    browser.browserType().name(),
    '工坊通过，慢动作、手拨车轮、活塞行程、保养、静音、十三辆车与横竖屏',
  )
} finally {
  await browser.close()
}
