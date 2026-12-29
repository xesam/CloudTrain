import { box, gradient, halo, line, oval, path, random, type Brush } from './paint'
import { smooth } from './weather'

const spark = 'M0 -12 Q1 -1 9 0 Q1 1 0 12 Q-1 1 -9 0 Q-1 -1 0 -12'
const lights = [
  [0.23, 0.167],
  [0.305, 0.12],
  [0.38, 0.15],
  [0.45, 0.084],
  [0.516, 0.14],
  [0.584, 0.118],
  [0.644, 0.168],
]

function milkyWay() {
  // Cache the fine dust at a fixed resolution. Only the individual bright stars twinkle.
  const canvas = document.createElement('canvas')
  canvas.width = 1280
  canvas.height = 480
  const c = canvas.getContext('2d')!
  const rand = random(118)
  for (let i = 0; i < 4900; i++) {
    const x = rand() * 1280
    const y = 445 - 0.52 * x + 42 * Math.sin(x / 212) + (rand() + rand() + rand() - 1.5) * 137
    if (i < 250) halo(c, x, y, 46 + rand() * 114, i % 2 ? '#8a8cff27' : '#ff9fd624')
    else oval(c, x, y, rand() * 1.42, rand() * 1.24, i % 3 ? '#ffedd485' : '#affcffa8')
  }
  return canvas
}

function aurora(c: Brush, w: number, h: number, t: number) {
  c.save()
  c.scale(w / 1000, h / 800)
  for (let layer = 0; layer < 2; layer++) {
    const curtain = gradient(
      c,
      0,
      -144,
      0,
      158,
      '#6294f900',
      layer ? '#aa89ff34' : '#5ebeff40',
      layer ? '#eea2ff65' : '#5bffcc85',
      '#7bffc500',
    )
    for (let x = -4; x <= 1000; x += 6) {
      const u = x / 1000
      const y = 162 + layer * 47 + 43 * Math.cos(u * 9 + t * 0.39) + 23 * Math.sin(u * 17 - t * 0.57 + layer)
      c.save()
      c.translate(x, y)
      c.transform(1, 0, 0.22 * Math.cos(u * 6 + t * 0.35), 1, 0, 0)
      c.globalAlpha *=
        Math.sin(Math.PI * Math.max(0, u)) * (0.74 + 0.14 * Math.sin(1.1 * x + t) + 0.12 * Math.cos(0.14 * x))
      c.fillStyle = curtain
      c.fillRect(0, -144, 6.1, 158)
      c.restore()
    }
  }
  c.restore()
}

function moon(c: Brush, x: number, y: number, r: number) {
  c.save()
  c.translate(x, y)
  c.scale(r / 50, r / 50)
  halo(c, 0, 0, 152, '#a2c9ffaa')
  halo(c, 0, 0, 94, '#fff1aabe')
  oval(c, 0, 0, 50, 50, gradient(c, 0, -50, 0, 100, '#ffffef', '#ffdf90'), '#fffbce', 2)
  for (const side of [-1, 1]) {
    c.save()
    c.scale(side, 1)
    path(c, 'M9 -2 Q16 6 24 -3 Q17 11 9 -2', '#673d50')
    oval(c, 26, 7, 7, 4, '#ffae82')
    c.restore()
  }
  path(c, 'M-6 10 Q0 15 6 10 Q0 19 -6 10', '#8b5046')
  oval(c, -22, -30, 8, 5, '#fffdd7')
  oval(c, -34, -20, 4, 3, '#ffedae')
  c.restore()
}

function village(c: Brush, w: number, h: number, d: number, far: number, light: number) {
  const scale = Math.min(w / 1570, h / 1170) * (1 - 0.28 * far)
  const base = h * (0.356 + 0.145 * far)
  const span = 435 * scale
  for (let i = 0; i < Math.ceil(w / span) + 2; i++) {
    const index = i + Math.floor(d / 1620)
    const x = (i - ((d / 1620) % 1)) * span
    const rand = random(7 + index * 67)
    c.save()
    c.translate(x, base - 40 * scale * rand())
    c.scale(scale, scale)
    oval(c, 0, 5, 209, 37, '#393563')
    oval(c, 0, 7, 206, 32, '#2a2854')
    for (const a of [-169, -145, -46, 32, 120, 150, 172]) {
      c.save()
      c.translate(a, -18 + Math.abs(a) * 0.13)
      const size = 0.57 + rand() * 0.86
      c.scale(size, size)
      path(c, 'M0 -90 l-18 40 h8 l-15 28 h11 l-16 26 h60 l-16 -26 h11 l-15 -28 h8 Z', '#1d254e')
      c.restore()
    }
    for (const a of [-96, 68, -10]) {
      c.save()
      const size = 0.63 + rand() * 0.57
      c.translate(a + rand() * 22, (a === -10 ? 12 : -12) - rand() * 15)
      c.scale(size, size)
      const height = 38 + rand() * 34
      const roof = ['#a94e70', '#ce604e', '#7568a9'][Math.floor(rand() * 3)]
      c.translate(0, -height)
      box(c, -36, 0, 72, height, 2, '#683f64', '#30284c', 3)
      box(c, 17, -39, 10, 30, 1, '#55365b')
      path(c, 'M-46 0 L0 -42 L46 0 Z', roof, '#30284c', 3)
      line(c, -46, 0, 0, -42, '#ffa275', 3)
      oval(c, 0, -15, 6, 6, '#ffdb85')
      const lit = 0.12 + 0.57 * rand()
      for (let j = -1; j <= 1; j++) {
        const x = 22 * j
        box(c, x - 6, 9, 12, 18, 2, '#342549')
        const windowLight = smooth((light - lit - 0.07 * j) * 6)
        if (windowLight) {
          c.save()
          c.globalAlpha *= windowLight
          halo(c, x, 19, 31, '#ff963ed9')
          box(c, x - 5, 10, 10, 15, 1, '#ffdf79')
          line(c, x, 10, x, 25, '#b66241', 1.6)
          c.restore()
        }
      }
      c.restore()
    }
    c.restore()
  }
}

// Start on the original sunset. A full day takes 70 seconds, even at rest.
export class Daylight {
  private dust = milkyWay()
  private call = -Infinity
  private phase = 0
  night = 0
  day = 0
  dawn = 0
  glow = 0
  update(time: number, blast: boolean, inside: number) {
    const p = (this.phase = time % 70)
    this.night = smooth((p - 10) / 8) * smooth((42 - p) / 6)
    this.dawn = smooth((p - 36) / 6) * smooth((50 - p) / 8)
    this.day = smooth((p - 42) / 7) * smooth((66 - p) / 9)
    if (blast && this.night > 0.45 && !inside && time - this.call > 2.15) this.call = time
    this.glow = this.night * smooth((4 - (time - this.call)) / 1.45) * (1 - inside)
  }

  sky(c: Brush, w: number, h: number, t: number, clouds: number) {
    const { day, night, phase: p, dawn } = this
    c.save()
    const sky = c.createLinearGradient(0, 0, 0, h)
    for (const [pos, color] of [
      [0, '#54578d'],
      [0.16, '#b180a0'],
      [0.305, '#ff9775'],
      [0.44, '#ffcf84'],
      [0.59, '#ff9156'],
    ] as const)
      sky.addColorStop(pos, color)
    c.fillStyle = sky
    c.fillRect(0, 0, w, h)
    if (day) {
      c.globalAlpha = day
      c.fillStyle = gradient(c, 0, 0, 0, 0.55 * h, '#439ace', '#82dbef', '#ffefc3')
      c.fillRect(0, 0, w, h)
    }
    if (dawn) {
      c.globalAlpha = dawn
      c.fillStyle = gradient(c, 0, 0, 0, 0.5 * h, '#7373bc', '#f399a1', '#fff0b0')
      c.fillRect(0, 0, w, h)
    }
    const morning = p >= 36 && p < 57
    const x = w * (morning ? 0.227 + 0.54 * smooth((p - 42) / 15) : 0.767)
    const y = h * (0.337 - 0.11 * clouds + 0.126 * dawn - 0.14 * day + 0.15 * night)
    c.globalAlpha = 1 - night
    c.globalAlpha *= 1 - 0.61 * day
    halo(c, x, y, h * 0.55, '#ffdc7ff7')
    c.globalAlpha = 1 - night
    halo(c, x, y, h * 0.235, '#fff69ae8')
    oval(c, x, y, 0.083 * h, 0.083 * h, '#fffad4')
    halo(c, x, y, h * 0.12, '#fffedd')
    if (night) {
      c.globalAlpha = night
      c.fillStyle = gradient(c, 0, 0, 0, h * 0.56, '#0c123a', '#262657', '#574789', '#bc7d97')
      c.fillRect(0, 0, w, h)
      c.drawImage(this.dust, 0, 0, w, h * 0.52)
      aurora(c, w, h, t)
      const rand = random(374)
      for (let i = 0; i < 102; i++) {
        const x = rand() * w,
          y = rand() * h * 0.47
        const s = ((0.27 + 0.2 * Math.cos(t * 2 + i)) * h) / 840
        if (i % 5) oval(c, x, y, 1 + s, 1 + s, '#fffde9')
        else {
          c.save()
          c.translate(x, y)
          c.scale(s, s)
          path(c, spark, '#fffcd3')
          c.restore()
        }
      }
      const u = (t % 5.7) / 1.4
      if (u < 1) {
        c.save()
        c.globalAlpha *= Math.sin(Math.PI * u)
        c.translate(w * (0.71 - u * 0.43), h * (0.025 + u * 0.22))
        c.rotate(-Math.atan2(h * 0.22, w * 0.43))
        c.scale(h / 840, h / 840)
        path(c, 'M0 -3 L218 0 L0 3Z', gradient(c, 0, 0, 218, 0, '#fffde4', '#a9c8ff00'))
        halo(c, 0, 0, 18, '#ffd892')
        path(c, spark, '#fffde2')
        c.restore()
      }
      moon(c, w * 0.772, h * (0.183 - 0.046 * clouds), Math.min(w * 0.06, h * 0.064))
    }
    c.restore()
    return { sx: x, sy: y }
  }

  town(c: Brush, w: number, h: number, d: number, far: number, visibility: number) {
    if (!this.night || !visibility) return
    c.save()
    c.globalAlpha = smooth(this.night * 2) * visibility
    village(c, w, h, d, far, this.night)
    c.restore()
  }

  constellation(c: Brush, w: number, h: number, t: number) {
    if (!this.glow) return
    c.save()
    c.globalAlpha = this.glow
    for (let i = 0; i < lights.length; i++) {
      const age = t - this.call - i * 0.12
      if (age <= 0) break
      const [x, y] = lights[i]
      const k = smooth(age / 0.18)
      if (i > 0) {
        const [a, b] = lights[i - 1]
        line(c, w * a, h * b, w * (a + (x - a) * k), h * (b + (y - b) * k), '#fff3bbbe', 2)
      }
      c.save()
      c.translate(x * w, y * h)
      const r = k * Math.min(w / 950, h / 720) * (1 + 0.37 * Math.sin(age * 5))
      c.scale(r, r)
      halo(c, 0, 0, 45, '#ffb92ddb')
      path(c, 'M0 -16 L4 -5 L16 -4 L7 4 L10 15 L0 9 L-10 15 L-7 4 L-16 -4 L-4 -5Z', '#ffda47', '#fffad5', 2.2)
      c.restore()
    }
    c.restore()
  }

  fireflies(c: Brush, w: number, h: number, t: number, d: number) {
    if (!this.night) return
    c.save()
    for (let j = 1; j <= 26; j++) {
      const x = (((w * j * 0.618 - d * 0.1 + 25 * Math.sin(t * 1.1 + j * 8)) % w) + w) % w
      const y = h * (0.78 + 0.117 * Math.sin(t * 0.68 + j * 7))
      c.globalAlpha = this.night * (0.57 + 0.43 * Math.sin(2 * t + j * 1.3))
      halo(c, x, y, h * 0.024, '#ccff5ffa')
      oval(c, x, y, 2.4, 3.1, '#ffff95')
    }
    c.restore()
  }
}
