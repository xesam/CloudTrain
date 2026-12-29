import { box, fill, gradient, halo, line, oval, path, random, tau, type Brush } from './paint'

// The portals sit on bridge towers. Keep their positions in the same world
// coordinates as the axles, even when the driver stops or changes the camera.
const entrance = 4510
const length = 2880
export const circuit = 13440
const arch = 480

export function tunnelAt(distance: number) {
  const start = entrance - (distance % circuit)
  const whistleX = 171
  const depth = Math.min(whistleX - start, start + length - whistleX)
  const inside = Math.min(1, Math.max(0, depth / 230))
  // A meeting needs open space ahead and room for the mountain to clear the cab.
  const openTrack = start > 3000 || start < -length - 650
  const clearance = Math.max(0, Math.min(1, Math.max(start - 450, -start - length) / 600))
  const ahead = start > 0 ? start : start + circuit
  return { start, ahead, inside: inside * inside * (3 - 2 * inside), openTrack, clearance }
}

// A cutaway through the mountain keeps the wheels and passengers visible.
const ridge = new Path2D(
  'M0 42 L-30 -55 L-8 -312 Q35 -478 165 -488 Q245 -505 280 -602 Q346 -770 485 -718 Q565 -694 643 -802 Q755 -966 910 -860 Q1020 -984 1184 -922 Q1320 -1084 1485 -1021 Q1612 -990 1714 -858 Q1850 -912 1940 -816 Q2010 -770 2104 -821 Q2280 -923 2362 -730 Q2415 -623 2516 -664 Q2645 -710 2694 -551 Q2852 -512 2894 -310 L2910 -55 L2880 42 Z',
)
function treeLine() {
  const c = document.createElement('canvas').getContext('2d')!
  const randomTree = random(17)
  return Array.from({ length: 40 }, () => {
    const x = 90 + randomTree() * 2700
    let y = -1100
    // The tree roots follow the drawn ridge, independent of screen scaling.
    while (y < 0 && !c.isPointInPath(ridge, x, y)) y += 15
    return { x, y, s: 0.45 + randomTree() * 0.9 }
  })
}
const trees = treeLine()
function mountain(c: Brush) {
  c.save()
  for (const { x, y, s } of trees) {
    c.save()
    c.translate(x, y + 14)
    c.scale(s, s)
    path(c, 'M0 -157L-26 -92H-15L-42 -48H-24L-54 0H54L24 -48H42L15 -92H26Z', '#574260')
    c.restore()
  }
  c.fillStyle = gradient(c, 0, -1040, 0, 920, '#b36a79', '#775275', '#403557', '#251f40')
  c.fill(ridge)
  c.save()
  c.clip(ridge)
  c.strokeStyle = '#ffa876'
  c.lineWidth = 28
  c.stroke(ridge)
  c.translate(0, 65)
  c.strokeStyle = '#ffd18c37'
  c.lineWidth = 74
  c.stroke(ridge)
  c.translate(0, 110)
  c.strokeStyle = '#2a215032'
  c.lineWidth = 125
  c.stroke(ridge)
  c.restore()
  c.restore()
}

function lantern(c: Brush, x: number, y: number, pulse: number) {
  line(c, x, -508, x, y, '#251f40', 4)
  line(c, x + 2, -508, x + 2, y, '#edb372', 1)
  halo(c, x, y, 155 + 55 * pulse, '#ffc45d62')
  halo(c, x, y, 55 + 18 * pulse, '#ffb437cd')
  c.beginPath()
  for (let i = 0; i < 10; i++) {
    const a = (i * tau) / 10 - Math.PI / 2,
      r = i % 2 ? 13 : 26
    c.lineTo(x + r * Math.cos(a), y + r * Math.sin(a))
  }
  c.closePath()
  fill(c, '#fff1a3', '#d8883c', 3)
  oval(c, x, y, 7, 7, '#fffbe2')
}

function gallery(c: Brush, i: number, t: number, blast: number) {
  c.save()
  c.translate(i * arch, 0)
  const rand = random(25 + i)
  path(
    c,
    'M0 0V-278 Q0 -520 240 -520Q480 -520 480 -278V0Z',
    gradient(c, 0, -500, 0, 500, '#211e44', '#423461', '#865077'),
    '#352746',
    18,
  )
  path(c, 'M14 0V-278Q14 -504 240 -504Q466 -504 466 -278V0', '#00000000', '#936585', 4)
  for (let j = 0; j < 32; j++) {
    const x = 35 + 410 * rand(),
      y = -90 - rand() * 315,
      size = rand() * 3 + 0.8
    const drift = 7 * Math.sin(t * 0.93 + j)
    halo(c, x + drift, y, size * 5, '#ffd28880')
    oval(c, x + drift, y, size * 0.75, size, '#fff3b7')
  }
  for (const x of [0, arch]) {
    box(c, x - 22, -330, 44, 338, 4, gradient(c, x - 22, 0, 44, 0, '#39294c', '#725176', '#33274c'))
    for (const y of [-330, -303, -55, -26]) box(c, x - 32, y, 64, 18, 3, '#675074', '#2a2245', 4)
  }
  lantern(c, 240, -366 + 12 * Math.sin(i * 2), blast)
  for (let j = 0; j < 8; j++) {
    const x = rand() * 420 + 30,
      h = 18 + rand() * 98
    c.save()
    c.translate(x, 0)
    c.rotate(rand() * 0.6 - 0.3)
    c.beginPath()
    c.moveTo(-22, 12)
    c.lineTo(-14, -h * 0.82)
    c.lineTo(0, -h)
    c.lineTo(14, -h * 0.82)
    c.lineTo(22, 12)
    fill(c, gradient(c, 0, -h, 0, h, '#ffd1cd', '#ba75ad', '#514577'))
    line(c, 0, -h, 4, 0, '#ffe4d95c', 4)
    c.restore()
  }
  c.restore()
}

export function tunnel(
  c: Brush,
  start: number,
  left: number,
  right: number,
  depth: number,
  t: number,
  blast: number,
) {
  const first = Math.ceil((left - start - length - 110) / circuit)
  for (let x = start + first * circuit; x < right + 110; x += circuit) {
    c.save()
    c.translate(x, 0)
    mountain(c)
    c.save()
    c.beginPath()
    c.rect(0, -525, length, 525)
    c.clip()
    for (let i = 0; i < length / arch; i++) {
      if (x + (i + 1) * arch >= left && x + i * arch <= right) gallery(c, i, t, blast)
    }
    c.restore()
    // Rock under the track replaces the hanging bridge, leaving the rail intact.
    c.fillStyle = gradient(c, 0, 0, 0, 540, '#1f1c39', '#463057', '#714361')
    c.fillRect(0, 0, length, Math.max(580, depth))
    for (let y = 50; y < Math.min(580, depth); y += 48) {
      line(c, 0, y, length, y, '#1819317d', 3)
      for (let j = y % 96 === 50 ? 0 : 54; j < length; j += 108) line(c, j, y, j, y + 48, '#1819317d', 3)
    }

    for (const end of [0, length]) {
      c.save()
      c.translate(end, 0)
      if (end) c.scale(-1, 1)
      box(c, -25, -360, 58, 420, 6, '#50334e', '#31213b', 4)
      for (let j = 0; j < 9; j++) box(c, -22, -340 + j * 43, 51, 39, 4, '#965c64', '#63384c', 3)
      box(c, -41, -375, 89, 34, 6, '#ad6763', '#45203a', 5)
      line(c, -37, -370, 43, -370, '#ffd296', 5)
      halo(c, 0, -311, 160, '#ffc350a0')
      box(c, -16, -339, 32, 57, 9, '#ffdf7d', '#522338', 5)
      box(c, -8, -331, 16, 40, 6, '#fffbd1')
      c.restore()
    }
    // Lay the rail over both portals so the wheel contact line stays continuous.
    c.fillStyle = '#81505d'
    c.fillRect(-36, 0, length + 72, 8)
    c.fillStyle = '#fbb477'
    c.fillRect(-36, 0, length + 72, 2)
    for (let j = -24; j <= length; j += 24) box(c, j, 8, 16, 7, 1, '#191930')
    c.restore()
  }
}
