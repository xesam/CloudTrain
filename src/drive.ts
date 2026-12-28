import { halo, oval, random, type Brush } from './paint'
import { bridge, makeSky } from './sky'
import { cameraGestures, framing } from './camera'
import { train, trainLengthBehindCab } from './train'
import { RailwaySound } from './sound'

export function controls() {
  return { view: 1, speed: 0.45, horn: false, burst: 0, light: true, sound: new RailwaySound() }
}
export type Controls = ReturnType<typeof controls>

function steam(c: Brush, time: number, speed: number, blast: number, clouds: number) {
  const rand = random(358)
  const drift = (110 + speed * 770) * (1 + 1.35 * clouds)
  for (let i = 35; i >= 0; i--) {
    const age = ((i + time * 14) % 36) / 36
    const x = 359 - age * drift + Math.sin(age * 13 + time) * age * 18
    const y = -210 - 148 * Math.sqrt(age + 0.012) - 33 * age * Math.cos(time + age * 10)
    const r = (8 + age * (62 + clouds * 23)) * (0.84 + rand() * 0.3)
    c.globalAlpha = 0.9 * (1 - age ** 1.4)
    oval(c, x, y, r * 1.22, r, '#ffcfb8')
    for (let j = 0; j < 4; j++)
      oval(c, x + (rand() - 0.45) * 1.85 * r, y - r * rand(), r * 0.78, r * 0.73, '#fff4d7')
  }
  c.globalAlpha = 0.9
  for (let j = 0; j <= 10; j++) {
    const age = j * 0.003
    oval(c, 359 - age * drift, -212 - 148 * Math.sqrt(age + 0.012), 8 + j * 0.28, 9, '#fff3da')
  }
  if (blast > 0) {
    c.globalAlpha = blast
    for (let j = 0; j < 9; j++) {
      const y = (j + time * 21) % 9
      oval(c, 171 + Math.sin(y * 3) * y, -215 - y * 13, 5 + y * 1.5, 8 + y, '#fff9da')
    }
  }
  c.globalAlpha = 1
}
export function drive(
  canvas: HTMLCanvasElement,
  state: Controls,
  select: (fn: (view: number) => number) => void,
) {
  const c = canvas.getContext('2d', { alpha: false })!,
    sky = makeSky()
  let frame = 0,
    previous = 0,
    distance = 0,
    time = 0,
    v = state.speed,
    camera = state.view,
    blast = 0
  let w = 0,
    h = 0,
    dpr = 1
  const resize = () => {
    w = canvas.clientWidth
    h = canvas.clientHeight
    dpr = Math.min(devicePixelRatio, 2, 2400 / Math.max(1, w, h))
    canvas.width = Math.round(w * dpr)
    canvas.height = Math.round(h * dpr)
  }
  const observer = new ResizeObserver(resize)
  observer.observe(canvas)
  resize()
  let engineTop = 0,
    engineBottom = 0,
    engineEnd = 0
  let engineStart = 0
  const detach = cameraGestures(
    canvas,
    select,
    (x, y) => x >= engineStart && x <= engineEnd && y >= engineTop && y <= engineBottom,
  )
  function draw(now: number) {
    frame = requestAnimationFrame(draw)
    if (!w || !h) return
    const dt = Math.min(0.05, (now - previous) / 1000)
    previous = now
    time += dt
    v += Math.sign(state.speed - v) * Math.min(Math.abs(state.speed - v), dt * 0.72)
    distance += v * 390 * dt
    state.sound.beat(distance)
    blast = state.horn || state.burst ? 1 : Math.max(0, blast - dt * 2.3)
    state.burst = 0
    camera += (state.view - camera) * (1 - Math.exp(-dt * 6.5))
    const { close, clouds, scale, rail, x } = framing(w, h, camera)
    engineStart = x - trainLengthBehindCab * scale - 10
    const margin = Math.max(0, (48 - 226 * scale) / 2)
    engineTop = rail - 226 * scale - margin
    engineEnd = x + 452 * scale + 10
    engineBottom = rail + margin
    const left = -x / scale,
      right = (w - x) / scale
    c.setTransform(dpr, 0, 0, dpr, 0, 0)
    sky(c, w, h, time, distance, close, clouds, false)
    c.save()
    c.translate(x, rail)
    c.scale(scale, scale)
    bridge(c, distance, left, right, (h - rail) / scale)
    steam(c, time, v, blast, clouds)
    train(c, distance, state.light, -left)
    if (blast > 0 && close > 0.4)
      halo(
        c,
        285,
        -123,
        135,
        '#ffbd39' +
          Math.round(blast * 100)
            .toString(16)
            .padStart(2, '0'),
      )
    c.restore()
    sky(c, w, h, time, distance, close, clouds, true)
  }
  frame = requestAnimationFrame(draw)
  return () => {
    detach()
    observer.disconnect()
    cancelAnimationFrame(frame)
    state.sound.dispose()
  }
}
