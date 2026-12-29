import { box, gradient, halo, line, oval, path, type Brush } from './paint'
import { wheel } from './train'

const navy = '#232946',
  gold = '#ffdb77',
  cream = '#fff4c4'
const width = 1060
const runningSpeed = 210

function coach(c: Brush, x: number, travel: number) {
  c.save()
  c.translate(x, 0)
  box(c, -32, -59, 345, 12, 4, navy)
  for (const hub of [36, 90, 210, 264]) wheel(c, hub, 23, -travel)
  box(
    c,
    0,
    -163,
    300,
    110,
    12,
    gradient(c, 0, -163, 0, 110, '#346685', '#77cdc6', '#277b8e', '#1b4161'),
    navy,
    5,
  )
  box(c, 5, -149, 290, 62, 4, cream)
  for (let i = 0; i < 6; i++) {
    const x = 16 + 46 * i
    box(c, x, -144, 37, 51, 7, gradient(c, 0, -144, 0, 51, '#803849', '#f89d64', '#ffdd8b'), navy, 3)
    box(c, x + 2, -142, 33, 12, 3, gold)
  }
  line(c, 4, -74, 296, -74, gold, 5)
  box(c, -8, -174, 316, 20, 10, gradient(c, 0, -174, 0, 20, '#a6ddce', '#324d6b', navy), navy, 4)
  c.restore()
}

function engine(c: Brush, travel: number) {
  const blue = gradient(c, 0, -167, 0, 92, '#85ebe0', '#279cb3', '#1e517a')
  // The engine faces left. Wheels turn relative to the distant track, not the camera.
  box(c, 48, -91, 359, 42, 10, navy)
  path(c, 'M95 -67H42L2 -12H95Z', '#25627e', navy, 5)
  line(c, 2, -12, 84, -12, gold, 6)
  for (const x of [63, 121]) wheel(c, x, 25, -travel)
  box(c, 172, -196, 51, 65, 25, gradient(c, 172, 0, 51, 0, '#cc723e', cream, '#ad582e'), navy, 5)
  path(
    c,
    'M89 -148V-191L74 -225H145L130 -191V-148Z',
    gradient(c, 74, 0, 71, 0, navy, '#648399', navy),
    navy,
    5,
  )
  box(c, 68, -233, 83, 16, 6, gold, navy, 4)
  box(c, 58, -166, 236, 85, 30, blue, navy, 5)
  for (const x of [88, 140, 238]) box(c, x, -165, 10, 83, 4, gold, navy, 2)
  box(c, 257, -198, 141, 118, 10, blue, navy, 5)
  box(c, 276, -187, 102, 80, 17, '#844347', cream, 6)
  for (const x of [305, 349]) oval(c, x, -160, 13, 13, '#cb733c', navy, 3)
  oval(c, 327, -138, 32, 29, '#efaa54', navy, 3)
  oval(c, 327, -129, 15, 11, cream)
  for (const x of [314, 340]) oval(c, x, -144, 4, 5, navy)
  oval(c, 327, -134, 6, 4, navy)
  box(c, 244, -218, 168, 25, 11, gradient(c, 0, -218, 0, 25, '#ffdc7b', '#ea7437'), navy, 5)
  box(c, 28, -90, 390, 17, 7, gold, navy, 5)
  for (const x of [201, 287, 373]) wheel(c, x, 39, -travel)
  const dx = 17 * Math.cos(travel / 39),
    y = -39 - 17 * Math.sin(travel / 39)
  line(c, 201 + dx, y, 373 + dx, y, navy, 14)
  line(c, 201 + dx, y, 373 + dx, y, cream, 7)
  for (const x of [201, 287, 373]) oval(c, x + dx, y, 8, 8, gold, navy, 3)
  path(
    c,
    'M194 -158L203 -138L225 -136L208 -121L213 -99L194 -111L174 -99L179 -121L162 -136L185 -138Z',
    gold,
    navy,
    3,
  )
  halo(c, 47, -129, 94, '#ffdc65ee')
  oval(c, 53, -129, 14, 20, cream, gold, 5)
}

function viaduct(c: Brush, w: number, offset: number) {
  const stone = gradient(c, 0, 0, 0, 225, '#5d3b58', '#9f555d99', '#ffaf7800')
  c.fillStyle = stone
  for (let x = (-offset % 550) - 550; x < w; x += 550) {
    c.beginPath()
    c.moveTo(x, 12)
    c.lineTo(x, 235)
    c.bezierCurveTo(x + 30, -25, x + 520, -25, x + 550, 235)
    c.lineTo(x + 550, 12)
    c.fill()
    c.fillRect(x - 16, 12, 32, 220)
    for (let j = 0; j < 550; j += 55) line(c, x + j, -6, x + j, 14, navy, 10)
  }
  line(c, 0, 11, w, 11, '#643b52', 19)
  line(c, 0, 0, w, 0, gold, 5)
}

function greeting(c: Brush, age: number) {
  if (age < 0 || age >= 1.4) return
  c.save()
  c.globalAlpha *= Math.min(1, age * 8, (1.4 - age) * 2)
  c.translate(110 + age * 120, -252 - age * 142)
  const size = 0.5 + Math.min(0.65, age * 2)
  c.scale(size, size)
  halo(c, 0, 0, 102, '#ffcf78a8')
  path(c, 'M0 43C-108 -26 -31 -73 0 -29C31 -73 108 -26 0 43Z', '#f76459', cream, 7)
  oval(c, -26, -19, 8, 6, cream)
  c.restore()
}

export function visitorTrack(w: number, h: number, rail: number, scale: number, close: number) {
  const factor = Math.min(w / 2480, h / 1940, scale * 0.87)
  const y = Math.min(h * 0.51, rail - 248 * scale - h * 0.036)
  const visibility = Math.max(0, Math.min(1, (y / h - 0.11) * 7, 1 - close * 2.7))
  return { factor, y, visibility, span: w / factor }
}

// A train on a parallel line. It still travels when the child parks to watch.
export class Visitor {
  private wait = 3.5
  private progress = 0
  private answerAt = -Infinity
  private pending = false
  private held = false

  get presence() {
    return Math.max(0, Math.min(1, this.progress / 0.105, (1.77 - this.progress) / 0.12))
  }

  update(
    dt: number,
    time: number,
    speed: number,
    openTrack: boolean,
    called: boolean,
    track: ReturnType<typeof visitorTrack>,
    reply: () => void,
  ) {
    const visible = track.visibility > 0.2
    if (this.wait > 0) {
      this.wait = Math.max(0, this.wait - dt)
      if (!openTrack || !visible) this.wait = Math.max(this.wait, 0.4)
      return false
    }
    this.progress += (dt * (runningSpeed + speed * 225)) / 2480
    if (this.progress >= 1.77) {
      this.progress = 0
      this.wait = 22
      this.answerAt = -Infinity
      this.pending = false
      this.held = false
      return true
    }
    const x = (1.12 - this.progress) * track.span
    const inRange = visible && x < track.span && x + width > 0
    if (called && !this.held && inRange && time - this.answerAt > 1.3) {
      this.answerAt = time + 0.34
      this.pending = true
    }
    this.held = called && inRange
    if (this.pending && time >= this.answerAt) {
      this.pending = false
      reply()
    }
    return false
  }

  draw(c: Brush, track: ReturnType<typeof visitorTrack>, distance: number, time: number) {
    const { factor, y, span, visibility } = track
    const alpha = this.presence * visibility
    if (alpha === 0) return
    const x = (1.12 - this.progress) * span
    c.save()
    c.translate(0, y)
    c.scale(factor, factor)
    c.globalAlpha = alpha * 0.86
    viaduct(c, span, distance * 0.58)
    c.globalAlpha = alpha
    c.translate(x, 0)
    const travel = time * runningSpeed
    for (let i = 0; i < 17; i++) {
      const age = ((time * 8 + i) % 17) / 17
      c.globalAlpha = alpha * (1 - age) * 0.83
      const r = 12 + age * 50
      oval(
        c,
        110 + age * 380,
        -231 - 102 * Math.sqrt(age) + 9 * Math.sin(18 * age + time),
        r * 1.23,
        r,
        '#fff5d6',
      )
    }
    c.globalAlpha = alpha
    coach(c, 426, travel)
    coach(c, 752, travel)
    engine(c, travel)
    // Keep the reply above a visible coach as the engine leaves the frame.
    c.translate(Math.max(0, -x), 0)
    greeting(c, time - this.answerAt)
    c.restore()
  }
}
