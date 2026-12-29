import type { Junctions } from './junction'
import type { Roof } from './fleet'
import { gradient, halo, oval, path, random, type Brush } from './paint'
import type { framing } from './camera'
import type { tunnelAt } from './tunnel'

export function smooth(n: number) {
  const k = Math.max(0, Math.min(1, n))
  return k * k * (3 - 2 * k)
}

// The sky keeps moving at a stop. Wait at a portal until there is room for the whole scene.
export class Weather {
  private age = 0
  private origin = 0
  reserved = false
  rain = 0
  rainbow = 0

  afterIsland() {
    this.reserved = true
    this.age = -1.2
  }

  update(
    dt: number,
    speed: number,
    distance: number,
    { clearance, ahead, openTrack }: ReturnType<typeof tunnelAt>,
  ) {
    if (!this.reserved) return
    if (this.age <= 0) {
      this.age = Math.min(0, this.age + dt)
      if (this.age < 0 || !openTrack || ahead < 800 + speed * 390 * 21) return
    }
    const t = (this.age += dt)
    this.rain = clearance * smooth(t / 3) * smooth((12 - t) / 3)
    if (t <= 11) this.origin = distance
    this.rainbow = clearance * smooth((t - 11) / 2.5) * smooth((21 - t) / 2)
    if (t >= 21 || !clearance) {
      this.reserved = false
      return true
    }
  }

  backdrop(c: Brush, w: number, h: number, d: number, { rail, clouds }: ReturnType<typeof framing>) {
    if (this.rain) {
      c.save()
      c.globalAlpha = this.rain
      c.fillStyle = gradient(c, 0, 0, 0, h, '#243066e8', '#475888bf', '#6184aab0', '#5e488099')
      c.fillRect(0, 0, w, h)
      c.restore()
    }
    if (!this.rainbow) return
    const radius = Math.min(w * 0.413, h * (0.54 - 0.08 * clouds))
    c.save()
    c.globalAlpha = this.rainbow
    // A moving driver passes through the arch. A parked driver sees it form overhead.
    c.translate(w * (0.535 - 0.205 * smooth((d - this.origin) / 2800)), rail + radius * 0.038)
    c.scale(radius, radius)
    c.save()
    c.scale(1, (rail - h * (0.125 + 0.045 * clouds)) / radius)
    c.lineCap = 'round'
    const arc = Math.PI * smooth((this.age - 11) / 2.75)
    const bands = ['#ff5872', '#ff984a', '#ffe45d', '#71df97', '#55dbeb', '#689dfd', '#b987ef']
    for (let i = -1; i < bands.length; i++) {
      c.beginPath()
      c.arc(0, 0, i < 0 ? 0.928 : 1 - i * 0.024, Math.PI * 2 - arc, Math.PI * 2)
      c.strokeStyle = i < 0 ? '#fffbd889' : bands[i]
      c.lineWidth = i < 0 ? 0.197 : 0.026
      c.stroke()
    }
    c.restore()
    for (const side of [-1, 1]) {
      if (side < 0 && arc < 3) continue
      halo(c, side * 0.93, -0.06, 0.32, '#fff8baf0')
      for (let i = -3; i <= 3; i++) {
        const x = side * (0.93 + i * 0.054),
          y = -0.06 + 0.008 * i * i
        oval(c, x, y, 0.079, 0.067, '#ffdab5')
        oval(c, x, y - 0.029, 0.077, 0.059, '#fff7d7')
      }
    }
    c.restore()
    c.save()
    c.globalAlpha = this.rainbow
    for (let i = 0; i < 14; i++) {
      const a = ((i + 0.5) * Math.PI) / 14
      if (a > arc) break
      const r = 0.932 + 0.097 * Math.sin(i * 27)
      const size = (0.014 + 0.009 * Math.sin(this.age * 3 + i * 4)) * radius
      c.save()
      c.translate(
        w * (0.535 - 0.205 * smooth((d - this.origin) / 2800)) + radius * r * Math.cos(a),
        rail + radius * 0.038 - (rail - h * (0.125 + 0.045 * clouds)) * r * Math.sin(a),
      )
      halo(c, 0, 0, size * 2.9, '#fffbb6ed')
      c.scale(size, size)
      path(c, 'M0 -1.65 Q.15 -.12 1.1 0 Q.15 .12 0 1.65 Q-.15 .12 -1.1 0 Q-.15 -.12 0 -1.65', '#fffef0')
      c.restore()
    }
    c.restore()
  }
}

const rand = random(218)
const drops = Array.from({ length: 300 }, () => [rand(), rand(), rand()])
export function rainCurtain(
  c: Brush,
  w: number,
  h: number,
  t: number,
  d: number,
  v: number,
  rain: number,
  front: boolean,
) {
  if (!rain) return
  c.save()
  c.globalAlpha = rain * (front ? 0.46 : 0.54)
  c.lineCap = 'round'
  c.strokeStyle = front ? '#efffff' : '#bddffa'
  c.lineWidth = Math.max(1, h / (front ? 435 : 730))
  c.beginPath()
  for (let i = front ? 0 : 68; i < (front ? 68 : drops.length); i++) {
    const [a, b, k] = drops[i]
    const depth = (front ? 1.5 : 0.86) + k * 0.46
    const y = ((b + t * depth * 0.84) % 1) * h * 1.1 - h * 0.05
    const x = (((a * w - ((d * 0.52 + t * 48) * depth * h) / 800) % w) + w) % w
    const len = h * 0.015 * depth
    c.moveTo(x, y)
    c.lineTo(x + len * (0.066 + v * 0.31), y - len)
  }
  c.stroke()
  c.restore()
}

export function splashes(
  c: Brush,
  d: number,
  t: number,
  v: number,
  rain: number,
  axles: number[],
  roofs: Roof[],
  points: Junctions,
) {
  if (!rain) return
  c.save()
  for (let i = 0; i < 18; i++) {
    const [a, b, k] = drops[i]
    const u = (b + t * (2.7 + k)) % 1
    const [left, roof, width] = roofs[Math.floor(i / 6)]
    const x = left + a * width
    c.save()
    points.align(c, left)
    const y = roof - 1
    c.globalAlpha = rain * (1 - u)
    oval(c, x, y, 3 + 8 * u, 1.7, '#bbe8ff')
    for (const side of [-1, 1])
      oval(c, x + side * 9 * u, y - (6 + 12 * k) * 4 * u * (1 - u), 1.8, 2.1, '#edffff')
    c.restore()
  }
  points.align(c, 0)
  for (const axle of axles) {
    for (let i = 0; i < 15; i++) {
      const [a, b, k] = drops[i]
      const u = (a + d / 80 + axle * 0.019) % 1
      const x = axle - (9 + u * (32 + v * 47)) * b
      const y = -2 - (7 + 23 * k) * 4 * u * (1 - u) * Math.sqrt(v)
      c.globalAlpha = rain * smooth(v * 6) * (1 - u * u)
      oval(c, x, y, 2.5 + 2 * k, 1.6 + k, '#8cdfff')
      oval(c, x, y - 1, 1.8 + k, 1.2, '#efffff')
    }
  }
  c.restore()
}
