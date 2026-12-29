import { type Brush, box, gradient, halo, line, oval, path, random } from './paint'
import type { Junctions } from './junction'

const ink = '#392944',
  cream = '#fff8d9',
  red = '#ee4842'
function heart(c: Brush, x: number, y: number, call: number) {
  if (!call) return
  c.save()
  c.translate(x, y - 47 * (1 - call))
  c.globalAlpha *= Math.min(1, call * 4)
  halo(c, 0, 0, 46, '#ffae65c9')
  path(c, 'M0 15 C-38 -9 -10 -27 0 -11 C10 -27 38 -9 0 15', '#ff4967', cream, 3)
  oval(c, -10, -10, 3, 2, cream)
  c.restore()
}

function peak(c: Brush, x: number, y: number, size: number, night: number) {
  c.save()
  c.translate(x, y)
  c.scale(size, size)
  const face =
    'M-373 317 L-246 210 L-214 191 L-136 96 L-93 112 L-24 15 Q-4 -12 14 8 L74 72 L101 81 L166 147 L204 134 L299 228 L392 315 V650 H-373Z'
  path(c, face, gradient(c, 0, 0, 0, 372, '#bcaddb', '#827cc0', '#35588d', '#8fb2d7'))
  path(
    c,
    'M-373 317 L-136 96 L-160 158 L-117 144 L-201 246 L-44 53 L0 0 L-69 146 L-23 114 L-177 301 L-138 218Z',
    '#f6aca0',
  )
  path(
    c,
    'M5 6 L31 82 L22 75 L85 191 L74 149 L175 270 L134 171 L204 134 L302 232 L227 186 L268 256 L131 192 L115 220Z',
    '#52629b',
  )
  path(
    c,
    'M-250 219 L-136 96 L-93 112 L-24 15 Q-4 -12 14 8 L74 72 L101 81 L166 147 L204 134 L266 196 L201 167 L208 180 L158 158 L109 124 L127 157 L72 114 L88 144 L17 63 L31 102 L-7 72 L-68 137 L-59 113 L-139 195 L-111 142 L-145 130 L-194 184 L-177 152Z',
    gradient(c, 0, 0, 0, 170, cream, '#ecf4ff', '#b4ccff'),
  )
  path(c, 'M-120 149 L-24 15 Q-9 -4 2 3 L-20 47 L-15 45 L-61 94 L-51 72Z', '#ffdfb7')
  if (night) {
    c.globalAlpha *= night
    path(c, face, gradient(c, 0, 0, 0, 300, '#a496ff52', '#513e94a1', '#292c67bd'))
  }
  c.restore()
}
function gondola(c: Brush, t: number, call: number) {
  c.save()
  c.rotate(Math.sin(t * 2.1) * 0.046 + call * 0.1 * Math.sin(t * 9))
  line(c, 0, 0, 0, 34, ink, 6)
  for (const x of [-10, 10]) oval(c, x, 0, 6, 6, '#ffc457', ink, 3)
  line(c, -10, 4, 10, 4, ink, 4)
  box(c, -58, 25, 116, 80, 22, gradient(c, 0, 25, 0, 80, '#ff9e51', red, '#b62644'), ink, 4)
  box(c, -53, 34, 106, 42, 13, gradient(c, 0, 34, 0, 42, '#39294e', '#fbac5b'), ink, 3)
  for (const x of [-31, 31]) line(c, x, 33, x, 76, ink, 5)
  for (const x of [-9, 9]) {
    oval(c, x, 49 - 6 * call, 5, 13, cream, ink, 2)
    oval(c, x, 49 - 6 * call, 2.5, 9, '#ffaf98')
  }
  oval(c, 0, 65 - 5 * call, 19, 14, cream, ink, 2)
  for (const x of [-8, 8]) oval(c, x, 63 - 5 * call, 2, 3, ink)
  oval(c, 0, 66 - 5 * call, 2, 1.7, red)
  box(c, -61, 24, 122, 10, 5, '#ffd263', ink, 3)
  box(c, -58, 74, 116, 7, 2, '#ffcf5d', ink, 2)
  for (const x of [-41, 41]) oval(c, x, 90, 4, 4, cream)
  path(c, 'M0 79L4 86L13 87L6 93L8 101L0 97L-8 101L-6 93L-13 87L-4 86Z', '#ffde5e')
  heart(c, 49, 0, call)
  c.restore()
}
function alpine(c: Brush, w: number, h: number, t: number, p: number, night: number, call: number) {
  const unit = Math.min(w / 960, h / 780)
  for (let i = -1; i <= 4; i++) {
    const scale = 0.95 + 0.28 * Math.sin(4 * i + 2)
    peak(
      c,
      (0.36 * i + 0.09 - p * 0.16) * w,
      h * (0.47 - scale * 0.215),
      scale * Math.max(w / 1240, h / 855),
      night,
    )
  }
  const rand = random(137)
  for (let i = 0; i < 80; i++) {
    const x = ((i / 80) * 1.4 - 0.33 * p) * w
    const y = h * (0.6 + 0.038 * Math.cos((x / w) * 10 + p * 3) + 0.08 * rand())
    const s = unit * (0.54 + 0.55 * rand())
    c.save()
    c.translate(x, y)
    c.scale(s, s)
    path(c, 'M0 -105L-17 -60H-10L-29 -28H-19L-40 8H40L19 -28H29L10 -60H17Z', '#2a4c74')
    path(
      c,
      'M0 -105L-13 -68Q-7 -69 0 -76L13 -68Z M-12 -56L-24 -33L0 -42L24 -33L12 -56L0 -63Z M-21 -22L-33 -3L0 -13L34 -3L21 -22L0 -31Z',
      '#bcddfa',
    )
    c.restore()
  }
  c.fillStyle = gradient(c, 0, h * 0.48, 0, h * 0.32, '#fff6e800', '#b3c7ef', '#7278ae')
  c.fillRect(0, h * 0.48, w, h * 0.54)
  const cable = (u: number) => h * (0.112 + 0.32 * u * (1 - u))
  for (const dy of [-6, 0]) {
    c.beginPath()
    c.moveTo(0, cable(0) + dy * unit)
    c.quadraticCurveTo(w / 2, 0.272 * h + dy * unit, w, cable(1) + dy * unit)
    c.strokeStyle = '#413050'
    c.lineWidth = 2.6 * unit
    c.stroke()
  }
  const x = 1.13 - p * 1.18
  c.save()
  c.translate(w * x, cable(x))
  c.scale(unit, unit)
  gondola(c, t, call)
  c.restore()
}

function lighthouse(c: Brush, t: number, call: number) {
  path(c, 'M-119 0L-92 -16L-79 -12L-53 -37L19 -42L68 -26L114 1Z', '#453858')
  path(c, 'M-87 -14L-51 -39L20 -47L75 -23L28 -26L-33 -22Z', '#53a581')
  path(c, 'M-35 -34L-20 -153H20L35 -34Z', gradient(c, -29, 0, 62, 0, '#cfbace', cream, '#ffcb8f'), ink, 4)
  path(c, 'M-25 -116L22 -129L26 -101L-30 -87Z M-32 -63L28 -79L32 -52L-35 -39Z', red)
  box(c, -8, -61, 16, 29, 6, ink)
  box(c, -21, -192, 42, 45, 5, '#ffcd53', ink, 5)
  for (const x of [-11, 11]) line(c, x, -191, x, -150, ink, 3)
  box(c, -34, -153, 68, 11, 4, '#e7573f', ink, 4)
  line(c, 0, -217, 0, -191, ink, 5)
  path(c, 'M-33 -190 Q0 -233 33 -190Z', red, ink, 4)
  oval(c, 0, -216, 5, 5, '#ffcb4c', ink, 3)
  c.save()
  c.translate(0, -173)
  c.rotate(0.13 * Math.sin(t * 1.35) - 0.06)
  const pulse = 0.4 + 0.6 * call
  c.globalAlpha *= pulse
  path(c, 'M0 0 L-560 -89 V81Z', gradient(c, 0, 0, -560, 0, '#fffbadfa', '#ffe68c00'))
  halo(c, 0, 0, 94 + call * 100, '#ffda56f0')
  oval(c, 0, 0, 12, 12, cream)
  c.restore()
  heart(c, -52, -205, call)
}
function boat(c: Brush, t: number) {
  c.rotate(0.06 * Math.sin(t * 2.3))
  line(c, 0, 0, 0, -112, ink, 5)
  path(c, 'M0 -115L-35 -107L0 -98Z', red, ink, 2)
  path(c, 'M-5 -92Q-49 -67 -61 -27L-5 -33Z', cream, ink, 3)
  path(c, 'M6 -105Q53 -76 70 -25L6 -31Z', '#ffb43f', ink, 3)
  path(c, 'M6 -85L42 -70L54 -51L6 -65Z', red)
  path(c, 'M-75 -21Q0 -13 78 -24L52 0H-50Z', red, ink, 4)
  line(c, -57, -10, 57, -10, cream, 5)
}
function sea(
  c: Brush,
  w: number,
  h: number,
  t: number,
  p: number,
  night: number,
  call: number,
  whale: number,
) {
  const unit = Math.min(w / 1000, h / 850)
  const water = 0.36 * h
  for (let i = 0; i < 7; i++) {
    const x = (i * 0.21 - p * 0.18) * w
    const r = (0.1 + 0.044 * Math.cos(17 * i)) * w
    oval(c, x, water, r, r * 0.31, '#795781')
    oval(c, x + r * 0.6, water, 0.67 * r, r * 0.22, '#625384')
  }
  c.fillStyle = gradient(c, 0, water, 0, h * 0.5, '#ffde9e', '#6bd8df', '#298ec0', '#2967a1', '#293c85')
  c.fillRect(0, water, w, h)
  c.fillStyle = 'rgba(30,30,111,' + night * 0.5 + ')'
  c.fillRect(0, water, w, h)
  const rand = random(351)
  const tower = (0.91 - 0.52 * p + 0.13 * whale) * w
  for (let i = 0; i < 245; i++) {
    const y = rand(),
      x = rand(),
      s = unit * (0.5 + 2 * y)
    const xx = x * w + Math.sin(t * 1.7 + i) * 7 * unit,
      yy = water + y * y * 0.53 * h
    line(c, xx, yy, xx + (8 + rand() * 36) * s, yy, i % 3 ? '#fffcea85' : '#274ca85c', s * 1.8)
  }
  for (let i = 0; i < 36; i++) {
    const x = tower + (rand() - 0.5) * (100 + i * 3) * unit
    const y = water + unit * (53 + i * 6 + Math.sin(i + t * 3) * 3)
    line(c, x, y, x + unit * 41, y, '#ffdc8ea0', unit * 3)
  }
  c.save()
  c.translate(tower, water + unit * 49)
  c.scale(unit, unit)
  lighthouse(c, t, call)
  c.restore()
  c.save()
  c.translate((0.425 - 0.26 * p - 0.2 * whale) * w, water + unit * (74 + Math.sin(t * 2.3) * 4))
  c.scale(unit * 0.9, unit * 0.9)
  oval(c, 0, 2, 79, 6, '#fffed4b0')
  boat(c, t)
  c.restore()
}

export function destination(
  c: Brush,
  w: number,
  h: number,
  t: number,
  points: Junctions,
  night: number,
  alpha: number,
  whale: number,
) {
  if (!alpha) return
  c.save()
  c.globalAlpha = alpha
  c.lineJoin = 'round'
  const paint = points.route === 'mountain' ? alpine : sea
  paint(c, w, h, t, points.progress, night, points.call, whale)
  c.restore()
}
