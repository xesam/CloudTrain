import { box, gradient, halo, line, oval, path, tau, type Brush } from './paint'
import { pinion, rackRail } from './rack'
import { crank, locomotive, wheel } from './train'
import type { Vehicle } from './fleet'

export type Tool = 'oil' | 'wash' | 'water' | 'coal'
const ink = '#301e32',
  cream = '#fff5cb',
  gold = '#ffc657'
const brass = (c: Brush, y: number, h: number) =>
  gradient(c, 0, y, 0, h, '#fff6b8', '#ffbe56', '#b5582a', '#ffe882')
function bolt(c: Brush, x: number, y: number, r: number) {
  oval(c, x, y, r, r, brass(c, y - r, 2 * r), ink, 3)
  oval(c, x, y, r * 0.53, r * 0.53, '#64404a', ink, 2)
  line(c, x - r * 0.31, y + r * 0.31, x + r * 0.31, y - r * 0.31, cream, r * 0.17)
}
export function panel(c: Brush) {
  c.fillStyle = gradient(c, 0, 0, 0, 400, '#14283e', '#28616a', '#1e4254', '#101f38')
  c.fillRect(0, 0, 1000, 400)
  for (let i = 0; i < 1000; i += 25) {
    const color = i % 100 ? '#77f6ed16' : '#77f6ed30'
    line(c, i, 0, i, 400, color, 1)
    if (i < 400) line(c, 0, i, 1000, i, color, 1)
  }
  for (let x = 0; x < 1000; x += 50) {
    box(c, x, 371, 38, 29, 4, '#7f4942', ink, 4)
    bolt(c, x + 19, 389, 6)
  }
  box(c, -5, 355, 1010, 24, 4, gradient(c, 0, 355, 0, 24, '#fffde1', '#9aa8bb', '#37364e'), ink, 4)
  for (const x of [22, 978]) for (const y of [23, 331]) bolt(c, x, y, 9)
}
function rim(c: Brush, x: number, r: number, angle: number, v: Vehicle) {
  halo(c, x, 355 - r, r * 1.35, '#81ebdfbf')
  c.save()
  c.translate(x, 355)
  wheel(c, 0, r, angle * r, v)
  c.translate(0, -r)
  c.rotate(angle)
  oval(c, 0, -r * 0.84, 10, 10, cream, ink, 3)
  halo(c, 0, -r * 0.84, 26, '#ffce70')
  c.restore()
}
function arrow(c: Brush, x: number, y: number, dir: number) {
  c.save()
  c.translate(x, y)
  c.scale(dir, 1)
  path(c, 'M-24 -6H3V-18L26 0L3 18V6H-24Z', cream, '#81412e', 3)
  c.restore()
}
// The downstroke of the crank moves the piston to the left. Swap inlet at each dead centre.
function cylinder(c: Brush, angle: number, reverse: boolean) {
  const { dx, dy, slide } = crank(angle, layouts.steam.radius, 350)
  const joint = 195 + slide,
    piston = joint + 255
  const leftward = Math.sin(angle) > 0
  const dir = leftward !== reverse ? -1 : 1
  const live = dir === 1 ? 710 : 890
  c.lineCap = 'round'
  for (const x of [710, 890]) {
    const lit = live === x
    for (const [width, color] of [
      [33, ink],
      [26, '#c36a37'],
      [17, lit ? '#ffb52c' : '#497389'],
      [6, lit ? cream : '#98e8f5'],
    ] as const) {
      c.beginPath()
      c.moveTo(800, 59)
      c.lineTo(x, 59)
      c.lineTo(x, 144)
      c.strokeStyle = color
      c.lineWidth = width
      c.stroke()
    }
    box(c, x - 21, 107, 42, 22, 4, brass(c, 107, 22), ink, 4)
    if (lit) halo(c, x, 90, 66, '#ffbf4488')
    for (let i = 0; i < 4; i++) {
      const k = ((((reverse ? -angle : angle) / Math.PI + i / 4) % 1) + 1) % 1
      oval(c, x, 73 + 30 * (lit ? k : 1 - k), 4, 4, cream)
    }
  }
  // Two open steam ports and a shuttle valve above the glass barrel.
  box(c, 754, 26, 92, 65, 16, brass(c, 26, 65), ink, 5)
  box(c, 762, 34, 76, 48, 11, '#5d3341', ink, 3)
  for (const x of [784, 800, 816]) {
    c.beginPath()
    c.moveTo(x, 70)
    c.bezierCurveTo(x + 13, 63, x - 13, 53, x, 45)
    c.strokeStyle = cream
    c.lineWidth = 5
    c.stroke()
  }
  box(c, 665, 119, 270, 178, 24, brass(c, 119, 178), ink, 6)
  box(c, 679, 134, 242, 148, 16, '#2a3b50', ink, 5)
  c.save()
  c.beginPath()
  c.roundRect(684, 139, 232, 138, 12)
  c.clip()
  for (const side of [-1, 1]) {
    const powered = side !== dir
    const left = side < 0 ? 684 : piston,
      width = side < 0 ? piston - 684 : 916 - piston
    c.save()
    c.beginPath()
    c.rect(left, 139, width, 138)
    c.clip()
    c.fillStyle = gradient(
      c,
      0,
      139,
      0,
      138,
      ...(powered ? ['#d65c25', '#ffce48', '#ff8028'] : ['#39738a', '#76d5da', '#3c7296']),
    )
    c.fillRect(left, 139, width, 138)
    for (let i = 0; i < 17; i++) {
      const phase = angle * 2 + i * 3.3
      const t = Math.cos(phase * 0.5) * 0.5 + 0.5
      const x = left + t * width
      const y = 153 + ((i * 41) % 109) + Math.sin(phase) * 13
      oval(c, x, y, 10 + (i % 7), 10 + (i % 7), powered ? '#fff6bca0' : '#cdf8ff70')
      oval(c, x - 3, y - 4, 4, 3, '#ffffff95')
    }
    c.restore()
  }
  line(c, joint, 208, piston, 208, ink, 31)
  line(c, joint, 208, piston, 208, '#ffc17a', 22)
  line(c, joint, 202, piston, 202, cream, 6)
  box(
    c,
    piston - 17,
    135,
    34,
    146,
    6,
    gradient(c, piston - 17, 0, 34, 0, '#8c2227', '#ff6e40', '#b91e30'),
    ink,
    5,
  )
  line(c, piston - 7, 145, piston - 7, 269, cream, 4)
  c.restore()
  for (const x of [659, 941]) {
    box(c, x - 13, 114, 26, 188, 8, brass(c, 114, 188), ink, 5)
    for (const y of [135, 281]) bolt(c, x, y, 8)
  }
  line(c, 696, 151, 904, 151, '#ffffff80', 6)
  for (const y of [174, 242]) box(c, 413, y - 7, 245, 14, 4, brass(c, y - 7, 14), ink, 4)
  line(c, joint, 208, 645, 208, ink, 31)
  line(c, joint, 208, 645, 208, '#ffb662', 22)
  line(c, joint, 202, 645, 202, cream, 6)
  box(c, joint - 27, 181, 54, 54, 7, brass(c, 181, 54), ink, 4)
  for (const [w, color] of [
    [43, ink],
    [34, '#b6684a'],
    [25, '#ffd08b'],
    [11, cream],
  ] as const)
    line(c, 195 + dx, 208 + dy, joint, 208, color, w)
  bolt(c, 195 + dx, 208 + dy, 32)
  bolt(c, joint, 208, 23)
  arrow(c, joint, 130, dir)
  return { x: 195 + dx, y: 208 + dy }
}
// The drag pivots must stay at the wheel centres drawn on the inspection bench.
const layouts = {
  steam: { centers: [195], radius: 147 },
  freight: { centers: [190, 500, 810], radius: 125 },
  pair: { centers: [290, 710], radius: 132 },
}
export function wheelLayout(v: Vehicle) {
  if (v.type === 'steam') return layouts.steam
  return v.drivers.length === 6 ? layouts.freight : layouts.pair
}
function bogie(c: Brush, v: Vehicle, angle: number) {
  const { centers, radius: r } = wheelLayout(v)
  const first = centers[0]
  const paint = gradient(c, 0, 22, 0, 95, ...v.paint)
  box(c, 65, 21, 870, 83, 14, paint, ink, 6)
  for (let i = 0; i < 12; i++) bolt(c, 100 + i * 73, 46, 7)
  for (const [i, x] of centers.entries()) {
    rim(c, x, r, angle, v)
    if (i > 0) {
      const mid = (x + centers[i - 1]) / 2
      for (let j = 0; j < 6; j++) {
        line(c, mid - 34, 104 + j * 16, mid + 34, 116 + j * 16, ink, 16)
        line(c, mid - 34, 104 + j * 16, mid + 34, 116 + j * 16, gold, 8)
      }
    }
  }
  box(c, first - 44, 202, 2 * (500 - first) + 88, 45, 15, paint, ink, 6)
  for (const x of centers) bolt(c, x, 355 - r, 34)
  if (v.id === 'rack') {
    c.save()
    c.translate(500, 355)
    c.scale(2.45, 2.45)
    rackRail(c, angle * v.radius, -171, 171, () => 0)
    pinion(c, angle * v.radius)
    c.restore()
  }
  return { x: first, y: 355 - r }
}
function sparkle(c: Brush, x: number, y: number, r: number) {
  c.save()
  c.translate(x, y)
  c.scale(r / 20, r / 20)
  halo(c, 0, 0, 38, '#ffc636')
  path(c, 'M0 -26Q2 -2 20 0Q2 2 0 26Q-2 2 -20 0Q-2 -2 0 -26', cream)
  c.restore()
}
function oil(c: Brush, x: number, y: number, t: number) {
  if (t < 0.54) {
    c.save()
    c.translate(x, y - 28 - 110 * (1 - t / 0.54) ** 2)
    path(c, 'M0 -37Q-23 -8 -18 2A19 19 0 0 0 18 2Q23 -8 0 -37', '#ffb120', ink, 3)
    oval(c, -7, -1, 4, 7, cream)
    c.restore()
  } else {
    const k = (t - 0.54) / 1.06
    for (let i = 0; i < 8; i++) {
      const a = (i * tau) / 8 + k * 0.7,
        r = 37 + 54 * k
      sparkle(c, x + r * Math.cos(a), y + r * Math.sin(a), Math.sin(k * Math.PI) * 13)
    }
  }
}
export type Scrub = { x: number; y: number }
function wash(c: Brush, t: number, finger: Scrub | null) {
  const k = Math.min(1, t / 1.65)
  const x = finger?.x ?? 242 + 515 * k,
    y = finger?.y ?? 210 - 78 * Math.cos(5 * k * Math.PI)
  for (let i = 0; i < (finger ? 17 : 64); i++) {
    const u = finger ? (t + i * 0.073) % 1 : t - i * 0.025
    if (u < 0 || u > 1) continue
    const bx = finger ? x + 96 * Math.sin(i * 2.3) : 242 + i * 8 + 32 * Math.sin(i * 2.3),
      by = (finger ? y : 185 - 76 * Math.cos(i * 0.24)) + 52 * Math.cos(i * 7) - u * 115
    const r = (17 + 9 * Math.sin(i)) * Math.sin(Math.PI * u)
    oval(c, bx, by, r, r, '#71dffe94', '#f4ffff', 2)
    oval(c, bx - 0.28 * r, by - 0.38 * r, r * 0.28, r * 0.2, 'white')
  }
  if (finger || k < 1) {
    c.save()
    c.translate(x, y)
    c.rotate(0.3 * Math.cos(k * 16))
    box(c, -55, -31, 110, 62, 19, brass(c, -31, 62), ink, 4)
    for (let i = 0; i < 11; i++) oval(c, -41 + i * 8, 14 * Math.sin(i * 8), 4, 5, '#c87629')
    c.restore()
  } else
    for (let i = 0; i < 6; i++)
      sparkle(c, 280 + i * 82, 119 + ((i * 77) % 155), 19 * Math.sin(((t - 1.65) * Math.PI) / 0.95))
}
function boiler(c: Brush, t: number, water: boolean) {
  c.save()
  c.translate(486, 192)
  box(c, -112, -66, 224, 132, 28, brass(c, -66, 132), ink, 5)
  box(c, -100, -55, 200, 110, 21, water ? '#1e516d' : '#551d30', ink, 4)
  c.save()
  c.beginPath()
  c.roundRect(-98, -53, 196, 106, 19)
  c.clip()
  if (water) {
    const level = 39 - 73 * Math.min(1, t / 1.3)
    for (let i = -100; i < 100; i++) {
      c.fillStyle = '#27bce7'
      c.fillRect(i, level + 5 * Math.sin(t * 8 + i * 0.085), 2, 100)
    }
    for (let i = 0; i < 14; i++)
      oval(c, Math.sin(i * 44) * 82, 53 - ((i * 0.317 + t * 0.65) % 1) * (53 - level), 5, 5, '#b4faff')
  } else {
    halo(c, 0, 18, 116, '#ffc32d')
    for (let i = 0; i < 7; i++) {
      const h = 52 + 24 * Math.sin(i * 43 + t * 10)
      const x = i * 27 - 81
      path(
        c,
        'M' + (x - 21) + ' 44q-8 -22 21 -' + h + 'q30 ' + (h - 20) + ' 21 ' + h,
        i % 2 ? '#ff8b19' : '#ffdd3a',
      )
    }
    for (let i = 0; i < 9; i++)
      oval(c, i * 24 - 96, 47 - 6 * Math.cos(i * 7), 17, 13, '#37263c', '#c3562e', 3)
  }
  c.restore()
  for (let i = 0; i < (water ? 19 : 5); i++) {
    const k = (t - i * (water ? 0.06 : 0.17)) / 0.56
    if (k < 0 || k > 1) continue
    const x = -150 + k * 162 + Math.sin(i * 14) * 18,
      y = -67 - 187 * k + 285 * k * k
    if (water) oval(c, x, y, 10, 10, '#32c9ef', '#d2ffff', 3)
    else box(c, x - 15, y - 13, 30, 26, 8, '#382736', '#944631', 3)
  }
  c.restore()
  for (let i = 0; i < 10; i++) {
    const k = (t - 0.7 - i * 0.1) / 0.9
    if (k < 0 || k > 1) continue
    c.globalAlpha = 1 - k
    oval(c, 664 - 77 * k + Math.sin(i) * 18, 69 - 64 * k, 14 + k * 22, 17 + k * 13, cream)
  }
  c.globalAlpha = 1
}
export function illustrate(
  c: Brush,
  v: Vehicle,
  angle: number,
  reverse: boolean,
  detail: boolean,
  tool: Tool | null,
  t: number,
  finger: Scrub | null,
) {
  c.save()
  if (detail) {
    let pin
    if (v.type === 'steam') {
      c.save()
      if (reverse) {
        c.translate(390, 0)
        c.scale(-1, 1)
      }
      c.strokeStyle = '#ffe0a6'
      c.lineWidth = 5
      c.setLineDash([7, 9])
      c.beginPath()
      c.arc(195, 208, 173, -2.44, -0.82)
      c.stroke()
      c.translate(315, 83)
      c.rotate(0.77)
      path(c, 'M-10 -14L15 0L-10 14Z', cream)
      c.restore()
      rim(c, layouts.steam.centers[0], layouts.steam.radius, angle, v)
      pin = cylinder(c, angle, reverse)
    } else pin = bogie(c, v, angle)
    if (tool === 'oil' && t < 1.6) oil(c, pin.x, pin.y, t)
  } else {
    c.save()
    c.translate(224 + v.shorter * 0.615, 349)
    c.scale(1.23, 1.23)
    locomotive(c, v, angle * v.radius, true, 0.26, 0)
    c.restore()
    if (tool === 'wash' && (finger || t < 2.6)) wash(c, t, finger)
    if ((tool === 'water' || tool === 'coal') && t < 2.5) boiler(c, t, tool === 'water')
  }
  c.restore()
}
