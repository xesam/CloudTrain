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
  const errors = []
  page.on('pageerror', (e) => errors.push(e))
  const step = await animationClock(page)
  await page.addInitScript(() => {
    const create = AudioContext.prototype.createOscillator
    const tones = []
    AudioContext.prototype.createOscillator = function () {
      const osc = create.call(this)
      tones.push(osc)
      return osc
    }
    window.pitches = () =>
      tones
        .slice(0, 4)
        .map((osc) => osc.frequency.value)
        .join(',')
  })
  const pitches = () => page.evaluate(() => window.pitches())
  const label = (name) => page.getByLabel(name, { exact: true })
  const tap = (name) => label(name).tap()
  const scene = page.locator('main > canvas')
  const panel = page.getByRole('dialog')
  const preview = panel.locator('.roundhouse canvas:last-child')
  const slider = page.getByRole('slider')
  const current = () => panel.locator('[aria-pressed=true]').getAttribute('aria-label')
  // Sample the moving wheels independently of the steam, stars and nameplate.
  const wheels = () =>
    preview.evaluate((canvas) => {
      const pixels = canvas.getContext('2d').getImageData(480, 550, 960, 140).data
      let hash = 0
      for (let i = 0; i < pixels.length; i += 28) hash = (hash * 31 + pixels[i]) | 0
      return hash
    })
  const star = () =>
    preview.evaluate((canvas) => {
      const data = canvas.getContext('2d').getImageData(300, 320, 60, 170).data
      return data.some((v, i) => i % 4 === 3 && v > 200)
    })
  await page.goto(new URL('../dist/index.html', import.meta.url).href)
  await scene.waitFor()
  await step(1)
  await slider.press('ArrowUp')
  await tap('车轮视角')
  await tap('车灯')
  await step(14)
  // A second hand on the garage button must not leave a sustained whistle behind.
  await label('汽笛').focus()
  await page.keyboard.down('Space')
  await label('火车库').dispatchEvent('click')
  assert.equal(await panel.count(), 0)
  await page.keyboard.up('Space')
  await step(12)
  const scenePixels = () => scene.evaluate((canvas) => canvas.toDataURL())
  const red = await pitches()
  const before = await scenePixels()
  await tap('火车库')
  await panel.waitFor()
  assert.equal(await current(), '知乐号')
  const cards = panel.locator('.cards button')
  const cardWidth = async () => (await cards.first().boundingBox()).width
  const width = await cardWidth()
  assert.ok(width >= 145)
  assert.equal(await cards.count(), 4)
  await tap('上一页')
  assert.equal(await cards.count(), 1)
  assert.equal(await cardWidth(), width)
  assert.equal(await pitches(), red)
  await tap('下一页')
  assert.equal(await current(), '知乐号')
  // Browse in both directions without selecting the card under the finger.
  const first = await cards.first().boundingBox()
  for (const dx of [-90, 90]) {
    const x = first.x + first.width / 2, y = first.y + first.height / 2
    await page.mouse.move(x, y)
    await page.mouse.down()
    await page.mouse.move(x + dx, y - 22, { steps: 5 })
    await page.mouse.up()
    assert.equal(await cards.first().getAttribute('aria-label'), dx < 0 ? '小吊车' : '知乐号')
    assert.equal(await pitches(), red)
  }
  assert.equal(await current(), '知乐号')
  await tap('飞云号')
  await step(100)
  assert.ok(before === (await scenePixels()), 'journey moved while choosing')
  await tap('返回原车')
  await panel.waitFor({ state: 'detached' })
  assert.match(await scene.getAttribute('aria-label'), /^知乐号/)
  await tap('汽笛')
  assert.equal(await pitches(), red, 'cancelling should restore the original whistle')
  const seen = new Set(),
    heard = new Set()
  let active = '知乐号'
  for (const name of ['大轮号', '大力号', '飞云号', '小吊车', '黑山号', '圣诞号', '闪电号', '雷霆号', '薄荷号', '春风号', '森林小火车', '齿轨登山列车', '知乐号']) {
    await tap('火车库')
    await panel.waitFor()
    assert.equal(await current(), active)
    await pick(page, name)
    await step(6)
    assert.equal(await current(), name)
    const sound = await pitches()
    assert.match(sound, /^\d+(,\d+){3}$/)
    heard.add(sound)
    const still = await wheels()
    seen.add(still)
    await step(5)
    assert.notEqual(await wheels(), still, name + ' wheels should turn')
    await tap('试鸣')
    await step(5)
    assert.ok(await star(), name + ' whistle feedback')
    assert.equal(await pitches(), sound)
    await panel.getByText('出发', { exact: true }).tap()
    await panel.waitFor({ state: 'detached' })
    await step(2)
    assert.ok((await scene.getAttribute('aria-label')).startsWith(name))
    assert.equal(await label('车轮视角').getAttribute('aria-pressed'), 'true')
    assert.equal(await label('车灯').getAttribute('aria-pressed'), 'false')
    assert.equal(await slider.getAttribute('aria-valuenow'), '55')
    await tap('汽笛')
    await step(2)
    assert.equal(await pitches(), sound)
    active = name
  }
  assert.equal(seen.size, 13)
  assert.equal(heard.size, 13)
  await tap('声音')
  const original = await pitches()
  await tap('火车库')
  await pick(page, '黑山号')
  await step(25)
  assert.ok(!(await star()))
  await tap('试鸣')
  await step(6)
  assert.ok(await star(), 'stars should still shine in silent mode')
  assert.equal(await pitches(), original, 'muted preview should skip audio')
  // Only the lowered hook reaches this strip between the boom and the chassis.
  const hookDown = () =>
    preview.evaluate((canvas) => {
      const data = canvas.getContext('2d').getImageData(1400, 384, 70, 42).data
      return data.some((value, i) => i % 4 === 3 && value > 245)
    })
  await tap('小吊车')
  await step(28)
  assert.ok(await hookDown())
  await tap('试鸣')
  await step(8)
  assert.ok(!(await hookDown()), 'muted whistle should lift the hook')
  await step(20)
  assert.ok(await hookDown(), 'hook should lower on release')
  for (const [width, height] of [
    [1194, 834],
    [1366, 1024],
    [390, 844],
    [844, 390],
  ]) {
    await page.setViewportSize({ width, height })
    await step(2)
    const fits = await panel.locator('button').evaluateAll((buttons) =>
      buttons.every((button) => {
        const { left, top, right, bottom, width, height } = button.getBoundingClientRect()
        return (
          left >= 0 &&
          top >= 0 &&
          right <= innerWidth &&
          bottom <= innerHeight &&
          button.contains(document.elementFromPoint(left + width / 2, top + height / 2))
        )
      }),
    )
    assert.ok(fits, 'unreachable button at ' + width + 'x' + height)
  }
  await page.keyboard.press('Escape')
  await panel.waitFor({ state: 'detached' })
  await step(2)
  assert.match(await scene.getAttribute('aria-label'), /^知乐号/)
  assert.equal(await label('声音').getAttribute('aria-pressed'), 'false')
  assert.deepEqual(errors, [])
  console.log(browser.browserType().name(), '火车库通过，大图翻页、十三种车轮及汽笛、暂停、换车、静音、取消和横竖屏触控')
} finally {
  await browser.close()
}
