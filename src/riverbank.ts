import { gradient, halo, line, oval, path, random, type Brush } from './paint'
import type { Vehicle } from './fleet'
import { smooth } from './weather'

const outline = '#503041'
const snow = '#fffdf4'

export function lotus(c: Brush, x: number, y: number, size: number, t: number, bloom: boolean) {
  c.save()
  c.translate(x, y + 2 * Math.sin(t * 1.9 + x * 0.02))
  c.scale(size, size)
  oval(c, 0, 3, 43, 8, '#1348627a')
  path(
    c,
    'M-6 2L-39 -3C-35 -18 37 -16 40 -1C42 14 -31 15 -40 1Z',
    gradient(c, 0, -11, 0, 23, '#d5eb72', '#67bd6e', '#168878'),
    '#235c55',
    1.6,
  )
  for (let i = -3; i <= 3; i++) line(c, 0, 0, 32 * Math.cos(i), 8 * Math.sin(i), '#e6f7988c', 1.3)
  oval(c, -18, -4, 4.5, 2.5, '#ebfffa')
  if (bloom) {
    line(c, 4, 1, 9, -19, '#235c55', 4)
    c.translate(9, -16)
    c.rotate(0.09 * Math.sin(t * 1.35 + x * 0.012))
    for (const i of [0, -2, 2, -1, 1]) {
      c.save()
      c.rotate(i * 0.63)
      path(
        c,
        'M0 1Q-15 -9 0 -30 Q15 -9 0 1',
        gradient(c, 0, -27, 0, 28, '#fd5c86', '#ffb1b3', '#fffacd'),
        '#a04462',
        1.15,
      )
      c.restore()
    }
    oval(c, 0, -2, 7, 3, '#ffbf35', outline, 1)
  }
  c.restore()
}

// The leaf tips as the shower clears. The last bead falls into the water.
export function shelter(c: Brush, t: number, opening: number) {
  c.save()
  for (const x of [-6, 5]) {
    line(c, x, 0, x, -29, '#5c343a', 3)
    line(c, x, 0, x + 6, 0, '#743c36', 2)
  }
  c.save()
  c.translate(0, -29 + opening * 6)
  oval(c, 0, 0, 20, 10, snow, outline, 1.6)
  path(c, 'M6 5Q16 4 14 -11Q11 -21 22 -22L26 -16Q18 -17 21 -8Q26 5 8 7', snow, outline, 1.2)
  oval(c, 23, -20, 7, 5, snow, outline, 1)
  path(c, 'M28 -21L45 -17L28 -17Z', '#ffbb43', outline, 1)
  oval(c, 25, -21, 1.6, 1.6, outline)
  c.restore()
  line(c, -32, 0, -22, -65, '#2a6751', 5)
  c.translate(-22, -65)
  c.rotate(-opening * 1.13 + Math.sin(t * 2) * 0.05)
  path(
    c,
    'M-45 4Q7 -29 74 5Q61 18 43 12Q20 21 6 13Q-24 17 -45 4',
    gradient(c, 0, -13, 0, 30, '#ddf586', '#72c068', '#208264'),
    '#204b4d',
    2,
  )
  for (let i = -1; i < 3; i++) line(c, 0, -3, i * 24, 10, '#cdef8a', 1.5)
  c.restore()
  if (opening < 1) {
    const f = smooth(opening / 0.54)
    const x = -7 - 37 * f,
      y = -78 + 21 * f + 56 * smooth((opening - 0.54) / 0.46)
    halo(c, x, y, 13, '#d8fffbcd')
    oval(c, x, y, 5, 5 + 3 * f, '#94e7eb', '#ffffef', 1.5)
  }
}

export function rainbow(c: Brush, w: number, amount: number) {
  if (!amount) return
  c.save()
  c.translate(w * 0.55, 300)
  c.scale(Math.min(425, w * 0.46), 200)
  for (const direction of [1, -1]) {
    c.save()
    if (direction < 0) c.scale(1, -0.48)
    c.globalAlpha = amount * (direction === 1 ? 0.72 : 0.25)
    for (const [i, color] of [
      '#ff7280',
      '#ffad57',
      '#fff797',
      '#79e1ab',
      '#68eaff',
      '#82a8ff',
      '#caa0ff',
    ].entries()) {
      c.beginPath()
      c.arc(0, 0, 1 - i * 0.026, Math.PI, 2 * Math.PI)
      c.lineWidth = 0.027
      c.strokeStyle = color
      c.stroke()
    }
    c.restore()
  }
  c.restore()
}

export function mist(c: Brush, w: number, t: number, amount: number) {
  if (!amount) return
  c.save()
  c.globalAlpha = 0.79 * amount
  c.fillStyle = gradient(c, 0, 0, 0, 470, '#dfeeff35', '#e1faffb2', '#e7f4ff', '#e9f8ff00')
  c.fillRect(0, 0, w, 470)
  for (let i = 0; i < 17; i++) {
    const x = ((i * 221 + t * (9 + (i % 4) * 8)) % (w + 520)) - 260
    c.save()
    c.translate(x, 222 + 75 * Math.sin(6 * i))
    c.scale(1, 0.22)
    halo(c, 0, 0, 267, '#fffdf4c4')
    c.restore()
  }
  c.restore()
}

function leaf(c: Brush, x: number, y: number, angle: number, scale: number) {
  c.save()
  c.translate(x, y)
  c.rotate(angle)
  c.scale(scale, scale)
  line(c, 0, 0, 1, 11, '#a85b21', 2)
  path(
    c,
    'M0 2Q-6 -6 -18 -10Q-15 -21 -4 -21L0 -15L2 -22Q13 -21 18 -11Q7 -7 0 2',
    gradient(c, 0, -22, 0, 22, '#fff697', '#ffca16', '#f37813'),
    '#a45425',
    1.5,
  )
  for (const k of [-1, 1]) line(c, 0, -2, 9 * k, -16, '#fff28e', 1.2)
  c.restore()
}

export function fallingLeaves(c: Brush, w: number, d: number, t: number) {
  const rand = random(43)
  for (let i = 0; i < 42; i++) {
    const u = (rand() + t * (0.09 + 0.08 * rand())) % 1
    const x = ((rand() * w * 2 - d * 0.22 + 70 * Math.sin(t * 1.6 + i) + 4000) % (w + 70)) - 35
    leaf(c, x, 45 + u * 368, Math.sin(t * 2 + i) * 2, 0.52 * Math.sin(Math.PI * u) * (0.45 + rand()))
  }
}

// Track the leaf in cab coordinates while the train is parked. Speed releases it.
export const cabWindows: Record<Vehicle['type'], [number, number]> = {
  steam: [115, -148],
  crane: [100, -151],
  express: [264, -127],
  electric: [360, -142],
  freight: [352, -160],
  diesel: [352, -158],
}
export function windowLeaf(c: Brush, vehicle: Vehicle, age: number, drift: number) {
  const [left, bottom] = cabWindows[vehicle.type]
  const u = smooth(age / 1.8)
  const x = left + 95 * (1 - u) * Math.sin(3 * u) - drift
  const y = bottom - 235 * (1 - u) - Math.min(1, drift / 250) * (119 + 42 * Math.sin(drift * 0.011))
  leaf(c, x, y, (1 - u) * 5 - 0.47 - drift * 0.007, 1.12)
}
