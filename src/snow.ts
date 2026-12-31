import type { Junctions } from './junction'
import type { Roof } from './fleet'
import type { Framing } from './camera'
import type { tunnelAt } from './tunnel'
import { gradient, halo, line, oval, path, random, tau, type Brush } from './paint'
import { smooth } from './weather'

const ink = '#302743'
const frost = '#fffbea'
const rand = random(208)
const flakes = Array.from({ length: 186 }, () => [rand(), rand(), rand()])
const colors = ['#ff5773', '#ffe860', '#3af4bb', '#6fdcff']
function fir(c: Brush, x: number, y: number, s: number, t: number) {
  c.save()
  c.translate(x, y)
  c.scale(s, s)
  line(c, 0, -8, 0, -65, '#67415b', 16)
  for (let j = 0; j < 3; j++) {
    c.save()
    c.translate(0, -12 - j * 36)
    c.scale(1 - j * 0.19, 1)
    path(
      c,
      'M0 -87 Q-18 -43 -60 -9 Q-55 3 -29 0 Q-7 10 28 0 Q51 5 60 -9 Q26 -37 0 -87',
      gradient(c, 0, -68, 0, 80, '#327d85', '#18536b', '#203058'),
      ink,
      3,
    )
    path(
      c,
      'M0 -87 Q14 -58 43 -29 Q40 -20 26 -27 Q8 -17 0 -28 Q-12 -13 -27 -26 Q-44 -18 -43 -29Q-16 -56 0 -87',
      gradient(c, 0, -59, 0, 48, frost, '#b8defb', '#8d9ae7'),
    )
    for (let i = 0; i < 5; i++) {
      const u = i * 18 - 36,
        v = -9 - i * 2 - 5 * Math.cos(i)
      const color = colors[(i + j) % 4]
      halo(c, u, v, 15 + 4 * Math.sin(t * 3 + i), color + 'ef')
      oval(c, u, v, 4.8, 5, color)
      oval(c, u - 1, v - 1, 2.2, 2.2, frost)
    }
    c.restore()
  }
  halo(c, 0, -163, 39, '#ffed80df')
  path(
    c,
    'M0 -181 L6 -169 L20 -167 L10 -157 L12 -144 L0 -150 L-12 -144 L-10 -157 L-20 -167 L-6 -169Z',
    '#ffe069',
    frost,
    2,
  )
  c.restore()
}

function penguin(c: Brush, t: number, jump: number) {
  // The two skis pivot with the body, the scarf and flippers trail independently.
  c.save()
  c.rotate(-0.16 * jump + 0.04 * Math.sin(t * 4))
  for (const dx of [-13, 12]) {
    c.save()
    c.translate(dx, dx * 0.18)
    c.rotate(dx * jump * 0.013)
    path(c, 'M-69 -4 H47 Q66 -4 69 -15 Q80 -15 72 -3 Q67 6 47 6 H-69Z', '#f74947', ink, 3)
    line(c, -60, -1, 43, -1, '#ffd95c', 3)
    oval(c, 3, -10, 17, 7, '#ffa338', ink, 3)
    c.restore()
  }
  c.save()
  c.translate(-25, -68)
  c.rotate(0.12 * Math.sin(10 * t))
  path(c, 'M0 0 Q-30 -18 -55 -4 L-77 -6 L-69 3 L-78 11 Q-50 15 -28 10 L0 20Z', '#ed394e', ink, 3)
  line(c, -58, -3, -56, 10, '#ffdf6f', 5)
  c.restore()
  path(c, 'M31 -49 Q65 -70 63 -50 Q54 -25 31 -29Z', ink)
  path(
    c,
    'M-41 -71 C-52 -142 56 -144 44 -67 C52 -38 39 -8 0 -8 Q-49 -8 -41 -71Z',
    gradient(c, 0, -101, 0, 85, '#345482', '#212344', '#352448'),
    ink,
    3.5,
  )
  oval(c, 9, -39, 28, 27, frost)
  path(c, 'M-26 -77 Q-26 -111 11 -94 Q42 -111 42 -78 Q41 -57 9 -59 Q-26 -55 -26 -77', frost)
  for (const x of [-4, 29]) {
    oval(c, x, -81, 4.5, 6, ink)
    oval(c, x + 1, -83, 1.8, 2, 'white')
    oval(c, x + (x < 0 ? -9 : 6), -71, 6, 3.5, '#ff9487')
  }
  path(c, 'M4 -72 Q12 -81 24 -73 L13 -65Z', '#ffae30', '#963c32', 1.5)
  path(
    c,
    'M-44 -100 Q-45 -151 2 -149 Q33 -146 42 -103Z',
    gradient(c, 0, -143, 0, 44, '#ff9163', '#ef2546', '#ab2451'),
    ink,
    3,
  )
  oval(c, -17, -148, 14, 13, frost, ink, 3)
  path(c, 'M-45 -110 Q-11 -119 41 -110 Q51 -105 44 -94 Q6 -101 -44 -94 Q-53 -100 -45 -110', frost, ink, 3)
  path(c, 'M-40 -67 Q0 -51 42 -65 Q49 -61 42 -50 Q-4 -38 -43 -53 Q-49 -62 -40 -67', '#f6394d', ink, 3)
  c.save()
  c.translate(-31, -45)
  c.rotate(0.32 * Math.cos(t * 6) + jump * 0.9)
  oval(c, -9, 10, 13, 23, '#30446a', ink, 3)
  c.restore()
  c.restore()
}

const duration = 22
export class SnowCountry {
  private age = 0
  private shake = Infinity
  private cover = 0
  reserved = false
  snow = 0

  afterRainbow() {
    this.reserved = true
    this.age = -2
  }
  update(
    dt: number,
    v: number,
    { clearance, ahead, openTrack }: ReturnType<typeof tunnelAt>,
    blast: boolean,
  ) {
    if (!this.reserved) return
    if (this.age <= 0) {
      this.age = Math.min(0, this.age + dt)
      if (this.age < 0 || !openTrack || ahead < 800 + 390 * v * duration) return
    }
    this.age += dt
    this.snow = clearance * smooth(this.age / 2.5) * smooth((duration - this.age) / 3)
    if (!this.snow) this.reserved = false
    this.accumulate(dt, blast)
  }

  river(dt: number, level: number, blast: boolean) {
    this.age += dt
    this.snow = level
    this.accumulate(dt, blast)
  }

  private accumulate(dt: number, blast: boolean) {
    if (!this.snow) {
      this.cover = 0
      this.shake = Infinity
      return
    }
    this.shake += dt
    this.cover = Math.min(1, this.cover + dt * 0.31 * this.snow)
    if (blast && this.cover > 0.24 && this.shake > 1.45) {
      this.shake = 0
      this.cover = 0
    }
  }

  hills(c: Brush, w: number, h: number, d: number, { far, clouds, close }: Framing) {
    if (!this.snow) return
    const t = this.age
    const unit = Math.min(w / 1050, h / (940 + 120 * clouds))
    const slope = (x: number) =>
      h * (0.306 + 0.15 * far + 0.12 * close + 0.063 * (x / w - 0.5) + 0.018 * Math.sin((7 * x) / w + 1))
    c.save()
    c.globalAlpha = this.snow
    c.lineJoin = 'round'
    c.fillStyle = gradient(c, 0, 0, 0, h, '#29337fda', '#659de7ab', '#93d3facc', '#414384d9')
    c.fillRect(0, 0, w, h)
    for (let i = 0; i < 10; i++) {
      const x = ((((i * 0.141 * w - d * 0.12 * unit) % (w * 1.41)) + w * 1.41) % (w * 1.41)) - 0.2 * w
      const size = unit * (0.5 + 0.45 * (0.5 + 0.5 * Math.sin(23 * i)))
      fir(c, x, slope(x) + 10 * size, size, t + i)
    }
    c.beginPath()
    c.moveTo(-unit * 10, h)
    c.lineTo(-unit * 10, slope(0))
    for (let i = 0; i <= 64; i++) c.lineTo((w * i) / 64, slope((w * i) / 64))
    c.lineTo(w + unit * 10, slope(w))
    c.lineTo(w + unit * 10, h)
    c.fillStyle = gradient(c, 0, slope(w / 2), 0, h * 0.31, '#fff5e5', '#bee5fa', '#879ad6', '#545594')
    c.fill()
    c.strokeStyle = '#fffdf4'
    c.lineWidth = unit * 7
    c.stroke()
    c.globalAlpha *= 1 - smooth(close * 3)
    const u = (t % 11) / 11
    const x = w * (-0.15 + 1.3 * u)
    const jump = Math.sin(Math.PI * smooth((u - 0.42) / 0.18))
    c.translate(x, slope(x))
    c.scale(unit, unit)
    oval(c, 0, 5, 69 - 23 * jump, 7, '#586ba949')
    for (let i = 0; i < 15; i++) {
      const p = (i / 15 + t * 1.7) % 1
      oval(c, -50 - p * 100, -p * (12 + 15 * Math.sin(i)), 8 * (1 - p), 7 * (1 - p), '#fffefd')
    }
    c.translate(0, -5 - 64 * jump)
    c.rotate(0.06 - 0.1 * jump)
    penguin(c, t, jump)
    c.restore()
  }

  roofs(c: Brush, extent: number, roofs: Roof[], points: Junctions) {
    if (!this.snow) return
    c.save()
    c.globalAlpha = this.snow
    for (const [x, y, w] of roofs) {
      if (x + w < -extent) continue
      c.save()
      points.align(c, x)
      const height = this.cover * 16
      if (height > 0) {
        c.save()
        c.translate(x, y)
        c.scale(w / 150, height / 16)
        path(
          c,
          'M-4 1 Q-7 -12 15 -11 Q22 -19 48 -13 Q67 -21 86 -14 Q103 -18 112 -11 Q148 -17 154 -2 Q157 7 138 3 L119 3 Q109 14 100 3 H54 Q47 10 40 3 H8Z',
          gradient(c, 0, -14, 0, 23, '#fffdf7', '#e1f5ff', '#90bce9'),
        )
        c.restore()
      }
      if (this.shake < 1.45)
        for (let i = 0; i < 28; i++) {
          const [a, b, k] = flakes[i]
          const u = (this.shake - 0.23 * a) / 1.2
          if (u < 0 || u > 1) continue
          const dx = a * w + (a - 0.67) * 145 * u
          const dy = 320 * u * u - (85 + 148 * k) * u
          c.globalAlpha = this.snow * (1 - smooth((u - 0.46) / 0.54))
          oval(c, x + dx, y + dy, 3 + 4 * b, 3 + 5 * b, frost)
        }
      c.restore()
    }
    c.restore()
  }

  flurry(c: Brush, w: number, h: number, d: number) {
    if (!this.snow) return
    const t = this.age
    c.save()
    for (const [a, b, k] of flakes) {
      const x = (((a * w - d * k * 0.32 + Math.sin(t * 1.5 + b * 22) * h * 0.032) % w) + w) % w
      const y = ((b + t * (0.069 + k * 0.15)) % 1) * h
      const r = ((1 + k * k * 3.1) * h) / 800
      c.globalAlpha = this.snow * (0.52 + 0.37 * k)
      if (k > 0.94) {
        c.save()
        c.translate(x, y)
        c.rotate(t * 0.6)
        for (let i = 0; i < 3; i++) {
          c.rotate(tau / 6)
          line(c, 0, -r * 2, 0, r * 2, '#efffff', 1.8)
        }
        c.restore()
      } else oval(c, x, y, r, r, '#fffefa')
    }
    c.restore()
  }
}
