import { gradient, halo, oval, path, random, type Brush } from './paint'

const ink = '#393661'
const light = '#ffefbe'
const star = 'M0 -10 Q1 -1 8 0 Q1 1 0 10 Q-1 1 -8 0 Q-1 -1 0 -10'
const smooth = (n: number) => {
  const t = Math.min(1, Math.max(0, n))
  return t * t * (3 - 2 * t)
}

function sparkle(c: Brush, x: number, y: number, scale: number) {
  c.save()
  c.translate(x, y)
  c.scale(scale, scale)
  path(c, star, '#fff8cd')
  c.restore()
}

// The tail stock flexes between the spine and a pair of pivoting flukes.
function whale(c: Brush, t: number, spray: number) {
  const beat = t * 2.35
  const tail = -20 + 28 * Math.sin(beat)
  const blue = gradient(c, 0, -79, 0, 137, '#ffe4a8', '#73c9de', '#4387bd', '#54518d', ink)
  c.save()
  c.translate(-179, tail)
  c.rotate(0.33 * Math.cos(beat))
  path(c, 'M3 10 C-22 -27 -12 -64 37 -77 Q31 -64 32 -43 Q35 -16 3 10', blue, ink, 3)
  path(c, 'M7 9 C-24 13 -73 -1 -87 -53 Q-70 -43 -51 -45 Q-11 -47 7 9', blue, ink, 3)
  path(c, 'M-84 -50 Q-40 -27 -17 -14 Q-30 -39 -50 -42 Q-70 -41 -84 -50', '#a1e3e9')
  path(c, 'M3 -13 Q5 -60 33 -73 Q3 -64 -3 -35Z', light)
  c.restore()

  path(c, 'M-82 -23 Q-87 -47 -111 -55 Q-74 -63 -45 -38Z', blue, ink, 3)
  const body = new Path2D()
  body.moveTo(-183, tail + 6)
  body.bezierCurveTo(-132, tail + 35, -43, 92, 97, 70)
  body.bezierCurveTo(171, 60, 191, 26, 183, -22)
  body.bezierCurveTo(172, -91, 74, -94, 4, -67)
  body.bezierCurveTo(-63, -42, -123, tail + 42, -177, tail - 8)
  body.closePath()
  c.fillStyle = blue
  c.fill(body)
  c.save()
  c.clip(body)
  // Sunset along the crown and the pleated underside of the jaw.
  path(c, 'M-61 -31 C23 -92 158 -103 179 -31 C150 -91 35 -85 -61 -31', light)
  path(
    c,
    'M-180 -8 Q-17 54 109 28 Q158 17 189 -6 V100 H-180Z',
    gradient(c, 0, 17, 0, 58, '#fff9d8', '#ffdaae', '#d08e9a'),
    ink,
    2.5,
  )
  for (let i = 0; i < 5; i++) {
    const x = 46 + i * 23
    c.beginPath()
    c.moveTo(x, 38 - i * i * 1.36)
    c.quadraticCurveTo(x - 17, 56 - i * i * 1.2, x - 36, 61 - (i - 2) ** 2 * 2.6)
    c.strokeStyle = '#bf80857a'
    c.lineWidth = 2
    c.stroke()
  }
  path(c, 'M115 18 Q129 12 134 22 Q124 18 119 26Z', ink)
  // A constellation scattered across the back.
  for (const [x, y, r] of [
    [-91, 2, 3],
    [-72, -9, 5],
    [-51, -6, 3],
    [-16, -37, 4],
    [17, -28, 2],
    [36, -57, 4],
    [65, -45, 3],
    [128, -47, 2],
    [143, -39, 5],
  ])
    oval(c, x, y, r, r * 0.8, '#cdf9f5b0')
  for (const [x, y] of [
    [-45, -20],
    [9, -43],
    [47, -39],
    [117, -54],
  ])
    sparkle(c, x, y, 0.72 + 0.3 * Math.sin(3 * t + x))

  c.restore()
  c.strokeStyle = ink
  c.lineWidth = 3.5
  c.stroke(body)
  c.save()
  c.translate(12, 16)
  c.rotate(0.2 * Math.sin(beat - 1))
  path(
    c,
    'M17 -1 C6 41 -45 79 -92 67 Q-61 54 -40 14 Q-26 -10 0 -8',
    gradient(c, 0, -5, 0, 80, '#518dbf', '#464b87', '#88d9df'),
    ink,
    3,
  )
  path(c, 'M-84 65 Q-32 66 2 23 Q-30 73 -84 65', '#fff0b0')
  c.restore()

  oval(c, 62, 15, 14, 6, '#ff9d99')
  const smile = spray < 1.18 || t % 4.1 < 0.15
  if (smile) path(c, 'M73 2 Q84 -24 97 -1 Q84 -11 73 2', '#242044')
  else {
    oval(c, 85, -4, 12.5, 14, '#201e40', '#fff7db', 2.4)
    oval(c, 88, -9, 4.3, 4.3, '#fffdf1')
    oval(c, 81, 2, 2.5, 2.5, '#8bdce5')
  }
  oval(c, 87, -78, 10, 2.4, ink)
}

const rainbow = ['#ff636c', '#ffac52', '#fff288', '#73e4ac', '#68cbff', '#b699fa']

const rand = random(17)
const drops = Array.from({ length: 38 }, (_, j) => ({
  delay: rand() * 1.22,
  travel: (j % 2 ? -1 : 1) * (58 + rand() * 63),
  lift: 2.2 + 1.72 * rand(),
  glint: j % 5 === 0,
}))

function fountain(c: Brush, age: number, height: number) {
  const arc = smooth((age - 0.22) / 0.7)
  c.lineCap = 'round'
  c.globalAlpha *= smooth(age / 0.18) * (1 - smooth((age - 2.1) / 0.85))
  halo(c, 0, -height * 0.64, 136, '#fff8bc77')
  for (let i = 0; i < rainbow.length; i++) {
    c.beginPath()
    c.ellipse(
      0,
      -height * 0.17,
      131 - i * 6,
      height * (0.79 - i * 0.058),
      0,
      Math.PI + 0.09,
      Math.PI + 0.09 + (Math.PI - 0.18) * arc,
    )
    c.strokeStyle = rainbow[i]
    c.lineWidth = 6.8
    c.stroke()
  }
  if (arc > 0.95) {
    for (const x of [-118, 118]) {
      oval(c, x, -height * 0.23, 29, 8, '#fff0d7')
      oval(c, x, -height * 0.23 - 5, 14, 11, '#fffbe3')
      sparkle(c, x - 8, -height * 0.23 - 16, 1.1 + 0.4 * Math.cos(age * 8 + x))
    }
  }
  const jet = smooth(age / 0.32) * (1 - smooth((age - 1.13) / 0.6))
  c.save()
  c.scale(1, (height / 126) * jet)
  path(
    c,
    'M-8 2 C-8 -67 -67 -104 -75 -52 C-90 -105 -32 -119 0 -74 C32 -119 90 -105 75 -52 C67 -104 8 -67 8 2Z',
    gradient(c, 0, -100, 0, 99, '#f6ffff', '#66d7fa', '#adecf1'),
    '#fffce6',
    3,
  )
  path(c, 'M-2 0 Q-6 -80 44 -87 Q0 -69 3 0', '#ffffff')
  c.restore()
  for (const { delay, travel, lift, glint } of drops) {
    const p = (age - delay) / 0.92
    if (p < 0 || p >= 1) continue
    const x = travel * p
    const y = -height * p * (1 - p) * lift
    if (glint) sparkle(c, x, y, 0.95)
    else oval(c, x, y, 3, 4.2, '#baf7ff', '#fffcea', 1.6)
  }
}

// A sunlit crest rises ahead of the nose and breaks into little puffs.
function wake(c: Brush, t: number) {
  const phase = t / 3.4
  if (phase >= 1) return
  c.globalAlpha *= 1 - smooth((phase - 0.54) / 0.46)
  for (let i = -6; i <= 6; i++) {
    const x = i * (18 + 13 * phase)
    const y = 23 * Math.abs(i / 6) - (62 + 12 * Math.cos(4 * i)) * Math.sin(phase * Math.PI)
    const r = (1 - phase * 0.66) * (31 - Math.abs(i) * 2)
    oval(c, x, y, r * 1.35, r, '#ffedb4')
    oval(c, x, y + 7, r * 1.4, r, '#ffbc80')
    if (i % 2 && phase > 0.26) sparkle(c, x, y - r - 12 * phase, 0.8)
  }
}

// One encounter in the interval between two trains, timed independently of the throttle.
export class CloudWhale {
  private age = 0
  private pending = false
  private spray = Infinity
  visibility = 0

  afterMeeting() {
    this.pending = true
    this.age = -1.6
  }

  get reserved() {
    return this.pending || this.age > 0
  }

  update(
    dt: number,
    openTrack: boolean,
    clearance: number,
    close: number,
    newBlast: boolean,
    breathe: () => void,
  ) {
    if (!this.reserved) return
    if (this.pending) {
      this.age = Math.min(0, this.age + dt)
      if (this.age < 0 || !openTrack || close > 0.25) return
      this.pending = false
    }
    this.age += dt
    const t = this.age
    this.visibility = clearance * (1 - smooth(close * 3)) * smooth(t / 1.8) * smooth((16 - t) / 2)
    if (t >= 16 || clearance === 0) {
      this.age = 0
      this.spray = Infinity
      return true
    }
    this.spray += dt
    const nearby = this.visibility > 0.5 && t > 1.4 && t < 13.6
    if (nearby && newBlast && this.spray >= 3) {
      this.spray = 0
      breathe()
    }
  }

  draw(c: Brush, w: number, h: number, far: number, clouds: number) {
    if (!this.visibility) return
    const t = this.age
    const size = Math.min(w / 710, h / (820 - 165 * far + 40 * clouds))
    const lift = smooth((t - 0.3) / 2.7) * smooth((15.7 - t) / 2.9)
    const x = w * (0.27 + 0.14 * smooth(t / 3.8) + (0.2 * t) / 16 + 0.1 * smooth((t - 12) / 4))
    // Dip slightly to leave the rainbow room above the blowhole in the following view.
    const dip = smooth(this.spray / 0.52) * (1 - smooth((this.spray - 2.2) / 0.95))
    const y =
      h *
      (0.64 -
        0.1 * clouds -
        lift * (0.411 - 0.089 * far - 0.06 * clouds - 0.024 * dip) +
        0.023 * Math.sin(t * 1.43) -
        (0.029 + far * 0.018) * Math.exp(-((t - 8) ** 2)))
    const pitch = -0.39 * (1 - smooth(t / 3.5)) + 0.55 * smooth((t - 12) / 3.3) + 0.067 * Math.cos(t * 1.43)
    c.save()
    c.globalAlpha = this.visibility
    if (t < 3.4 || t > 13) {
      c.save()
      c.translate(w * (t < 3.4 ? 0.46 : 0.73), h * (0.55 - clouds * 0.11))
      c.scale(size, size)
      wake(c, t < 3.4 ? t : t - 13)
      c.restore()
    }
    c.translate(x, y)
    c.scale(size, size)
    c.rotate(pitch)
    whale(c, t, this.spray)
    if (this.spray < 3) {
      c.translate(87, -78)
      c.rotate(-pitch)
      const room = y / size + 87 * Math.sin(pitch) - 78 * Math.cos(pitch)
      fountain(c, this.spray, Math.max(36, Math.min(155, room - 24)))
    }
    c.restore()
  }
}
