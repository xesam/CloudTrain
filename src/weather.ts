import type { Junctions } from './junction'
import type { Roof } from './fleet'
import { gradient, halo, oval, path, random, type Brush } from './paint'
import type { Framing } from './camera'
import { circuit, tunnelLength } from './track'
import type { tunnelAt } from './tunnel'

export function smooth(n: number) {
  const k = Math.max(0, Math.min(1, n))
  return k * k * (3 - 2 * k)
}

const rainEnd = 26
const rainbowStart = rainEnd - 1
const duration = rainbowStart + 10
const portalMargin = 800
const openDistance = circuit - tunnelLength - 2 * portalMargin
const cloudWidths = [1.3, 0.55, 0.85, 1.55, 0.65, 1.1]
const cloudSpan = cloudWidths.reduce((sum, width) => sum + width, 0)

function rainfall(t: number) {
  // A few drops on the roof, a sustained shower, then a long, fine drizzle.
  const build = 0.28 * smooth(t / 4) + 0.72 * smooth((t - 4) / 6)
  const ease = 0.76 * smooth((t - 15) / 7) + 0.24 * smooth((t - 22) / (rainEnd - 22))
  return build - ease
}

// One softly lit patch of sky. Keep the bolt behind the train and away from the controls.
function stormClouds(
  c: Brush,
  w: number,
  h: number,
  age: number,
  rain: number,
  flash: number,
  side: number,
) {
  c.save()
  c.globalAlpha = rain
  c.fillStyle = gradient(c, 0, 0, 0, h, '#1b2558ed', '#49598ccc', '#6184aab0', '#5e488099')
  c.fillRect(0, 0, w, h)
  const unit = Math.min(w / 850, h / 730)
  const x = w * side
  const y = h * 0.18
  if (flash) {
    c.save()
    c.globalAlpha = flash
    c.translate(x, y)
    c.scale(unit * (side > 0.5 ? 1 : -1), unit)
    halo(c, 0, 45, 192, '#b5bcff9e')
    halo(c, -13, 78, 100, '#a3e7ff95')
    c.beginPath()
    c.moveTo(8, -8)
    c.lineTo(-8, 33)
    c.lineTo(4, 40)
    c.lineTo(-33, 84)
    c.lineTo(-5, 78)
    c.lineTo(-19, 109)
    c.lineTo(-12, 115)
    c.lineTo(-55, 169)
    c.moveTo(-19, 109)
    c.lineTo(9, 122)
    c.lineTo(14, 140)
    c.lineJoin = c.lineCap = 'round'
    for (const [width, color] of [[19, '#a5bbff36'], [9, '#c2edff96'], [3.5, '#fffde4']] as const) {
      c.lineWidth = width
      c.strokeStyle = color
      c.stroke()
    }
    c.restore()
  }
  // Overlapping banks drift independently of the throttle.
  for (let i = 0; i < 2; i++) {
    const size = unit * (i ? 124 : 98)
    const offset = (age * (i ? 16 : 10) * unit) % (size * cloudSpan)
    const base = y - i * 0.077 * h
    c.beginPath()
    c.moveTo(-offset, 0)
    c.lineTo(-offset, base)
    let left = -offset
    for (let j = 0; left < w; j++) {
      const index = j % cloudWidths.length
      const width = size * cloudWidths[index]
      const depth = size * (0.2 + 0.1 * Math.sin(index * 4 + i))
      c.bezierCurveTo(
        left + width * 0.15, base + depth,
        left + width * 0.74, base + depth,
        left + width, base,
      )
      left += width
    }
    c.lineTo(left, 0)
    c.closePath()
    c.fillStyle = gradient(c, 0, 0, 0, base + size * 0.2, '#192349', '#36416d', i ? '#505786' : '#777dab')
    c.fill()
    if (!i && flash) {
      c.save()
      c.clip()
      c.globalAlpha = flash * 0.8
      halo(c, x, y + size * 0.18, 135 * unit, '#ecfaffed')
      c.restore()
    }
  }
  c.restore()
}

// The sky keeps moving at a stop. Wait at a portal until there is room for the whole scene.
export class Weather {
  private age = 0
  private origin = 0
  private strike = 11.6
  private side = 0.81
  private flash = 0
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
    thunder: () => void,
  ) {
    if (!this.reserved) return
    // Even at full throttle the rain and rainbow must fit between portals.
    const travel = speed * 390 * duration
    const rate = Math.max(1, travel / openDistance)
    if (this.age <= 0) {
      this.age = Math.min(0, this.age + dt)
      if (this.age < 0 || !openTrack || ahead < portalMargin + travel / rate) return
    }
    const previous = this.age
    const t = (this.age += dt * rate)
    this.rain = clearance * rainfall(t)
    const since = t - this.strike
    this.flash = clearance * smooth(since / 0.19) * smooth((1.1 - since) / 0.65)
    const rumble = this.strike + 1.2
    if (previous < rumble && t >= rumble && clearance > 0.8) thunder()
    if (t <= rainbowStart) this.origin = distance
    this.rainbow = clearance * smooth((t - rainbowStart) / 2.5) * smooth((duration - t) / 2)
    if (t >= duration || !clearance) {
      // The first shower introduces thunder. Later showers can pass quietly.
      this.strike = Math.random() < 0.55 ? 10 + Math.random() * 3 : Infinity
      this.side = Math.random() < 0.5 ? 0.23 : 0.81
      this.reserved = false
      return true
    }
  }

  backdrop(c: Brush, w: number, h: number, d: number, { rail, clouds }: Framing) {
    if (this.rain) stormClouds(c, w, h, this.age, this.rain, this.flash, this.side)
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
    const arc = Math.PI * smooth((this.age - rainbowStart) / 2.75)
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
const drops = Array.from({ length: 480 }, () => [rand(), rand(), rand()])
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
  c.globalAlpha = smooth(rain / 0.23) * (0.58 + 0.42 * rain) * (front ? 0.46 : 0.54)
  c.lineCap = 'round'
  c.strokeStyle = front ? '#efffff' : '#bddffa'
  c.lineWidth = Math.max(1, h / (front ? 435 : 730))
  c.beginPath()
  const start = front ? 0 : 100
  const count = (front ? 100 : drops.length - start) * (0.08 + 0.92 * rain)
  for (let i = start; i < start + count; i++) {
    const [a, b, k] = drops[i]
    const depth = (front ? 1.5 : 0.86) + k * 0.46
    const y = ((b + t * depth * 0.84) % 1) * h * 1.1 - h * 0.05
    const x = (((a * w - ((d * 0.52 + t * 48) * depth * h) / 800) % w) + w) % w
    const len = h * (0.007 + rain * 0.011) * depth
    c.moveTo(x, y)
    c.lineTo(x + len * (0.066 + rain * 0.14 + v * 0.31), y - len)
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
