import { gradient, halo, line, oval, path, random, tau, type Brush } from './paint'
import type { tunnelAt } from './tunnel'

const plum = '#47233c'
const cream = '#fff1ba'
const gold = '#ffc457'
const red = '#d93137'
const smooth = (x: number) => {
  const k = Math.min(1, Math.max(0, x))
  return k * k * (3 - 2 * k)
}

function fox(c: Brush, t: number, wave: number) {
  c.save()
  c.translate(-6, -47)
  c.rotate(-0.08 + wave * 0.1)
  // The silk scarf follows the slipstream.
  const wind = 7 * Math.sin(t * 9)
  c.beginPath()
  c.moveTo(-16, 15)
  c.bezierCurveTo(-54, 9, -65, -19 + wind, -117, -15 - wind)
  c.lineTo(-102, -4 - wind)
  c.lineTo(-115, 4 - wind)
  c.bezierCurveTo(-68, -4 + wind, -68, 26, -13, 30)
  c.closePath()
  c.fillStyle = '#54ccc9'
  c.fill()
  c.strokeStyle = plum
  c.lineWidth = 3
  c.stroke()

  path(
    c,
    'M-40 -12 Q-50 -43 -43 -57 Q-26 -54 -13 -37 Q0 -41 14 -36 Q27 -56 43 -57 Q49 -37 39 -12 L46 3 Q30 29 0 30 Q-28 29 -47 3Z',
    gradient(c, 0, -47, 0, 65, '#ffcb61', '#ff932e', '#d74c23'),
    plum,
    3.5,
  )
  for (const side of [-1, 1]) {
    c.save()
    c.scale(side, 1)
    path(c, 'M24 -33 Q31 -44 39 -48 Q42 -38 37 -25Z', '#a33c42')
    path(c, 'M0 13 Q23 -8 46 2 Q33 25 0 28Z', cream)
    oval(c, 24, 6, 6, 3, '#ff9883')
    c.restore()
  }
  oval(c, 1, 14, 15, 11, cream)
  for (const x of [-13, 17]) {
    if (wave > 0.4) path(c, 'M' + (x - 6) + ' 2 q6 -15 12 0 q-6 -7 -12 0', plum)
    else {
      oval(c, x, -2, 4.3, 6, plum)
      oval(c, x + 1, -4, 1.6, 1.6, '#fff')
    }
  }
  path(c, 'M-4 15 Q3 22 11 14 Q5 28 -4 15', plum)
  oval(c, 3, 10, 6, 4, plum)
  line(c, -41, -23, 41, -23, plum, 10)
  for (const x of [-16, 16]) {
    oval(c, x, -27, 16, 13, gold, plum, 3)
    oval(c, x, -27, 11, 9, gradient(c, 0, -35, 0, 17, '#bef9ee', '#3e8cb2', '#334068'), plum, 2)
    line(c, x - 5, -27, x, -32, cream, 2.8)
  }
  oval(c, -2, 29, 32, 7, '#40bcbc', plum, 3)
  c.restore()
}

function plane(c: Brush, t: number, rotor: number, bank: number, greeting: number) {
  const enamel = gradient(c, 0, -25, 0, 63, '#ff9862', '#f64b36', '#bc203b', '#6f2040')
  c.lineJoin = 'round'
  // Far wing, landing gear and tail.
  c.save()
  c.rotate(bank * 0.46)
  path(c, 'M-5 7 L81 -50 Q89 -57 129 -53 Q142 -51 132 -42 L74 11Z', red, plum, 3)
  path(c, 'M71 -40 L126 -35 L118 -28 L61 -33Z', cream)
  c.restore()
  for (const x of [31, 78]) {
    line(c, 48, 16, x, 55, plum, 7)
    oval(c, x, 54, 13, 14, '#352039', plum, 2)
    oval(c, x, 54, 6, 6, gold)
  }
  path(c, 'M-153 0 L-171 -51 Q-174 -65 -152 -63 Q-127 -63 -105 -7Z', enamel, plum, 3)
  path(c, 'M-147 -55 l4 9 10 1 -8 6 3 10 -9 -5 -8 5 2 -10 -8 -6 10 -1Z', cream)
  oval(c, -4, -16, 61, 17, plum)
  fox(c, t, greeting)
  path(
    c,
    'M38 -20 Q37 -67 50 -61 Q70 -48 71 -19Z',
    gradient(c, 38, 0, 33, 0, '#fffbea', '#93dfe7', '#5183a6'),
    plum,
    3,
  )
  path(
    c,
    'M-168 -12 Q-94 -7 -56 -23 Q-22 -8 45 -22 Q83 -38 117 -19 L115 26 Q76 51 -3 36 Q-101 17 -167 3Z',
    enamel,
    plum,
    4,
  )
  path(c, 'M-156 -5 Q-42 10 100 -8 L100 8 Q-34 22 -156 -5', cream)
  path(c, 'M-137 -6 Q-163 15 -195 4 Q-201 -3 -178 -7Z', red, plum, 3)
  path(c, 'M-56 -22 Q-24 -11 45 -23 L44 -16 Q-23 -3 -56 -16Z', gold)
  // Near wing rolls towards the driver.
  c.save()
  c.translate(19, 15)
  c.rotate(-bank * 0.52)
  path(
    c,
    'M-36 0 Q-8 -6 33 0 L-20 48 Q-32 56 -104 47 Q-118 44 -109 37Z',
    gradient(c, 0, 0, 0, 53, '#ffaf59', '#ff4e34', '#bf2635'),
    plum,
    3.5,
  )
  path(c, 'M-88 27 L-12 34 L-21 43 L-102 35Z', cream)
  c.restore()
  path(
    c,
    'M95 -28 Q126 -31 132 -12 V18 Q123 34 95 34Z',
    gradient(c, 0, -26, 0, 60, '#ffef9a', gold, '#cd642c'),
    plum,
    3.5,
  )
  for (let i = 0; i < 3; i++) line(c, 76, 15 + i * 5, 88, 13 + i * 5, plum, 2.4)
  c.save()
  c.translate(139, 2)
  oval(c, 0, 0, 14, 69, '#fff6ce44', '#ffefb990', 2)
  c.scale(0.19, 1)
  c.rotate(rotor)
  for (let i = 0; i < 3; i++) {
    c.rotate(tau / 3)
    oval(c, 0, -35, 10, 33, '#563148')
    oval(c, 0, -59, 7, 7, cream)
  }
  c.restore()
  oval(c, 138, 2, 13, 12, red, plum, 3)
  oval(c, 141, -1, 5, 4, gold)
}

// Follow the same curve for the pilot and the vapour trail, starting at the tip.
function heartPoint(u: number) {
  const a = u * tau
  const s = Math.sin(a)
  const x = s ** 3
  const y = (13 * Math.cos(a) + 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) + Math.cos(4 * a) - 2) / 16
  return { x, y }
}

const rand = random(86)
const trail = Array.from({ length: 121 }, (_, i) => ({
  ...heartPoint(i / 120),
  size: 0.046 + rand() * 0.046,
  drift: rand() - 0.5,
}))

function drawHeart(c: Brush, progress: number, fade: number) {
  c.save()
  c.globalAlpha *= 1 - fade
  c.lineJoin = c.lineCap = 'round'
  c.beginPath()
  for (let i = 0; i <= progress * 120; i++) c.lineTo(trail[i].x, trail[i].y)
  for (const [width, color] of [
    [0.23, '#ff72805c'],
    [0.16, '#ff7486'],
    [0.1, '#ffdfaf'],
  ] as const) {
    c.lineWidth = width
    c.strokeStyle = color
    c.stroke()
  }
  for (let i = 0; i <= progress * 120; i++) {
    const p = trail[i]
    oval(c, p.x + p.drift * (0.045 + fade * 0.35), p.y - fade * p.size * 3, p.size, p.size, '#fff7d9cc')
    if (i % 13 === 6) {
      c.save()
      c.translate(p.x * 1.17, p.y * 1.17)
      path(c, 'M0 -.105 Q.008 -.008 .08 0 Q.008 .008 0 .105 Q-.008 .008 -.08 0 Q-.008 -.008 0 -.105', cream)
      c.restore()
    }
  }
  c.restore()
}

const duration = 19.5
const heartStart = 13.2
const heartSeconds = 3.65
const loopStart = 0.72
const loopSeconds = 2.18

export class FoxPilot {
  private age = 0
  private rotor = 0
  private salute = Infinity
  private speed = 0
  private pending = false
  visibility = 0

  afterWhale() {
    this.pending = true
    this.age = -1.4
  }

  get reserved() {
    return this.pending || this.age > 0
  }

  update(
    dt: number,
    speed: number,
    { openTrack, ahead, clearance }: ReturnType<typeof tunnelAt>,
    close: number,
    newBlast: boolean,
    swoop: () => void,
  ) {
    if (!this.reserved) return
    if (this.pending) {
      this.age = Math.min(0, this.age + dt)
      // Wait for enough open sky to finish the heart at the current speed.
      if (this.age < 0 || !openTrack || close > 0.25 || ahead < 1050 + speed * 390 * duration) return
      this.pending = false
      this.speed = speed
    }
    this.age += dt
    const t = this.age
    this.visibility = clearance * (1 - smooth(close * 3)) * smooth(t / 1.5) * smooth((duration - t) / 1.2)
    if (t >= duration || clearance === 0) {
      this.age = 0
      this.salute = Infinity
      return true
    }
    this.speed += (speed - this.speed) * (1 - Math.exp(-dt * 2))
    this.rotor += dt * (9 + 18 * this.speed)
    this.salute += dt
    if (newBlast && this.visibility > 0.5 && t > 1.5 && t < heartStart - 3.1 && this.salute > 3.1) {
      this.salute = 0
      swoop()
    }
  }

  draw(c: Brush, w: number, h: number, far: number, clouds: number) {
    if (!this.visibility) return
    const t = this.age
    const unit = Math.min(w / 980, h / (880 + far * 55 + clouds * 145))
    const altitude = h * (0.213 + 0.08 * far - 0.036 * clouds)
    const reach = Math.min(w * 0.19, h * (0.114 + far * 0.048))
    const cx = w * 0.43
    const catchUp = smooth(t / 3.8)
    const wave = this.salute < 1 ? Math.sin(this.salute * tau * 2) * smooth((1 - this.salute) / 0.32) : 0
    const loop = smooth((this.salute - loopStart) / loopSeconds)
    const angle = loop * tau
    const lift = Math.sin(Math.PI * loop)
    const climb = smooth((t - (heartStart - 1.8)) / 1.8)
    const progress = Math.min(1, Math.max(0, (t - heartStart) / heartSeconds))
    const exit = smooth((t - heartStart - heartSeconds) / 2.55)
    const point = heartPoint(progress)
    const before = heartPoint(Math.max(0, progress - 0.012))
    const after = heartPoint(Math.min(1, progress + 0.012))

    // Banking and the loop are relative to the train. The propeller keeps spinning at rest.
    const cruiseX = w * (-0.21 + catchUp * (0.67 + this.speed * 0.13) + 0.014 * Math.sin(t * 1.6))
    const cruiseY = altitude + h * (0.043 * (1 - catchUp) + 0.015 * Math.sin(t * 2.2))
    const x =
      (1 - climb) * cruiseX +
      climb * (cx + reach * point.x) +
      reach * 0.78 * Math.sin(angle) +
      w * 0.79 * exit
    const y =
      (1 - climb) * cruiseY +
      climb * (altitude + reach * point.y) -
      reach * 0.57 * (1 - Math.cos(angle)) +
      reach * 0.34 * lift -
      reach * 1.04 * smooth(exit * 2.6) +
      h * 0.055 * smooth((exit - 0.28) / 0.35)
    const tangent = Math.atan2(after.y - before.y, after.x - before.x)
    const pitch =
      (1 - climb) * (0.055 * Math.cos(t * 2.2) + 0.12 * wave) -
      angle +
      tangent * smooth(progress * 22) * smooth((1 - progress) * 22) -
      0.32 * Math.sin(Math.PI * Math.min(1, exit * 2))
    const size = unit * (1 - 0.51 * lift) * (1 - 0.74 * climb + 0.67 * smooth(exit * 2.8))

    c.save()
    c.globalAlpha = this.visibility
    // A fading arc makes the loop readable even with sound switched off.
    if (loop > 0 && loop < 1) {
      c.save()
      for (let i = 1; i <= 28; i++) {
        const p = loop - i * 0.012
        if (p <= 0) break
        const px = cruiseX + reach * 0.78 * Math.sin(p * tau)
        const py = cruiseY - reach * 0.57 * (1 - Math.cos(p * tau)) + reach * 0.34 * Math.sin(p * Math.PI)
        c.globalAlpha = this.visibility * lift * (1 - i / 28)
        const r = unit * (4 + i * 0.28)
        oval(c, px, py, r, r, '#fff2ce')
      }
      c.restore()
    }
    if (progress > 0) {
      c.save()
      c.translate(cx, altitude)
      c.scale(reach, reach)
      drawHeart(c, progress, smooth((t - 17.85) / 1.55))
      c.restore()
    }
    c.translate(x, y)
    c.scale(size, size)
    c.rotate(pitch)
    if (this.salute < 1.3) halo(c, 0, -15, 173, '#fff3a999')
    plane(c, t, this.rotor, wave, this.salute < 0.91 ? 1 : 0)
    c.restore()
  }
}
