import { halo, oval, random, type Brush } from './paint'
import { bridge, makeSky } from './sky'
import { train } from './train'
import { RailwaySound } from './sound'

export function controls() {
  return { view: 1, speed: 0.45, horn: false, burst: 0, light: true, sound: new RailwaySound() }
}
export type Controls = ReturnType<typeof controls>

function steam(c: Brush, time: number, speed: number, blast: number) {
  const rand = random(358)
  for (let i = 35; i >= 0; i--) {
    const age = ((i + time * 14) % 36) / 36
    const x = 359 - age * (110 + speed * 770) + Math.sin(age * 13 + time) * age * 18
    const y = -210 - 148 * Math.sqrt(age + 0.012) - 33 * age * Math.cos(time + age * 10)
    const r = (8 + age * 62) * (0.84 + rand() * 0.3)
    c.globalAlpha = 0.9 * (1 - age ** 1.4)
    oval(c, x, y, r * 1.22, r, '#ffcfb8')
    for (let j = 0; j < 4; j++)
      oval(c, x + (rand() - 0.45) * 1.85 * r, y - r * rand(), r * 0.78, r * 0.73, '#fff4d7')
  }
  c.globalAlpha = 0.9
  for (let j = 0; j <= 10; j++) {
    const age = j * 0.003
    oval(
      c,
      359 - age * (110 + speed * 770),
      -212 - 148 * Math.sqrt(age + 0.012),
      8 + j * 0.28,
      9,
      '#fff3da',
    )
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
export function drive(canvas: HTMLCanvasElement, state: Controls, nextView: () => void) {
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
  function tapTrain(e: MouseEvent) {
    if (e.clientX <= engineEnd && e.clientY >= engineTop && e.clientY <= engineBottom) nextView()
  }
  canvas.addEventListener('click', tapTrain)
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
    const close = Math.max(0, camera - 1),
      far = Math.max(0, 1 - camera)
    const scale =
      Math.min(w / 1140, h / 770) * (1 - far * 0.58) * (1 - close) + close * Math.min(w / 435, h / 315)
    const rail = h * (0.63 + far * 0.025 + close * 0.025),
      x = w * (0.53 + far * 0.04 - close * 0.1) - scale * 189
    engineTop = rail - 226 * scale
    engineEnd = x + 452 * scale
    engineBottom = rail
    const left = -x / scale,
      right = (w - x) / scale
    c.setTransform(dpr, 0, 0, dpr, 0, 0)
    sky(c, w, h, time, distance, close, false)
    c.save()
    c.translate(x, rail)
    c.scale(scale, scale)
    bridge(c, distance, left, right)
    steam(c, time, v, blast)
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
    sky(c, w, h, time, distance, close, true)
  }
  frame = requestAnimationFrame(draw)
  return () => {
    canvas.removeEventListener('click', tapTrain)
    observer.disconnect()
    cancelAnimationFrame(frame)
    state.sound.dispose()
  }
}
