import { bridgeOffset, span } from './track'
import { destination } from './destinations'
import type { Junctions } from './junction'
import type { Daylight } from './day'
import type { SnowCountry } from './snow'
import type { Weather } from './weather'
import type { Framing } from './camera'
import type { DinosaurIsland } from './dinosaur'
import type { FoxPilot } from './pilot'
import type { CloudWhale } from './whale'
import { type Brush, gradient, halo, line, oval, path, random, tau } from './paint'

// Tile each cloud bank separately so that the sky drifts even at a station.
function bank(seed: number) {
  const w = 2048,
    h = 880
  const rand = random(seed)
  const heights = new Float32Array(w)
  for (let x = 0; x < w; x++)
    heights[x] = 350 + 55 * Math.sin((2 * tau * x) / w + seed) + 48 * Math.sin((3 * tau * x) / w + seed * 4)
  // Rounded cumulus lobes, with progressively finer scallops on the ridgeline.
  for (const r of [155, 76, 36, 15, 7, 3]) {
    const profile = heights.slice()
    for (let n = 0; n < (w / r) * 1.5; n++) {
      const center = Math.floor(rand() * w),
        rad = r * (0.36 + 0.64 * rand())
      const y = profile[center] + rad * (r > 90 ? 0.15 : 0.56)
      for (let j = -Math.floor(rad); j <= rad; j++) {
        const x = (center + j + w) % w
        heights[x] = Math.min(heights[x], y - Math.sqrt(rad * rad - j * j) * 0.84)
      }
    }
  }
  // Avoid vertical cliffs where circles at different elevations meet.
  for (const direction of [1, -1])
    for (let j = 0; j < 2 * w; j++) {
      const x = (w + ((j * direction) % w)) % w
      heights[x] = Math.min(heights[x], heights[(x + w - direction) % w] + 1.7)
    }
  // Reuse the same ridgeline so the cloud silhouettes stay still through the colour change.
  return (top: string, base: string, depth: string, resolution = 1) => {
    const tile = document.createElement('canvas')
    tile.width = w * resolution
    tile.height = h * resolution
    const c = tile.getContext('2d')!
    c.scale(resolution, resolution)
    const draw = (shift: number, paint: string | CanvasGradient, rough: number) => {
      c.beginPath()
      c.moveTo(0, h)
      for (let x = 0; x <= w; x++)
        c.lineTo(
          x,
          heights[x % w] + shift + rough * (Math.sin((x * tau * 6) / w) + 0.4 * Math.sin((x * tau * 23) / w)),
        )
      c.lineTo(w, h)
      c.fillStyle = paint
      c.fill()
    }
    draw(0, top, 0)
    draw(8, gradient(c, 0, 135, 0, 280, top, base), 6)
    draw(36, gradient(c, 0, 136, 0, 335, base, depth), 20)
    draw(118, gradient(c, 0, 240, 0, 320, base, depth), 44)
    return tile
  }
}
const colors = [
  ['#fff6cb', '#ffe6a3', '#ffb375'],
  ['#fff3c9', '#ffd494', '#ff9469'],
  ['#ffe6b2', '#ffab70', '#ed6857'],
  ['#ffce91', '#f68560', '#b64b56'],
  ['#ffb788', '#d65f54', '#873955'],
  ['#ffb27b', '#e87869', '#b75361'],
  ['#ffc68f', '#f59279', '#c46472'],
  ['#ffceb0', '#e9938a', '#995171'],
] as const
function balloon(c: Brush, x: number, y: number, s: number) {
  c.save()
  c.translate(x, y)
  c.scale(s, s)
  for (const k of [-1, 1]) line(c, k * 15, 16, k * 5, 46, '#97524e', 1.6)
  path(c, 'M-7 33C-12 21 -32 10 -32 -9A32 32 0 0 1 32 -9C32 10 12 21 7 33Z', '#cf5344')
  path(c, 'M-6 33C-11 15 -22 9 -22 -11Q-21 -40 0 -41Q21 -40 22 -11C22 9 11 15 6 33Z', '#ffe4aa')
  path(c, 'M-2 33C-5 8 -14 -34 0 -41C14 -34 5 8 2 33Z', '#ed5941')
  path(
    c,
    'M-7 33C-12 21 -32 10 -32 -9A32 32 0 0 1 32 -9C32 10 12 21 7 33Z',
    gradient(c, -27, 0, 55, -17, '#8723538c', '#ffd68700', '#fff3a672'),
  )
  path(c, 'M-7 45H7L5 55H-5Z', '#904048')
  c.fillStyle = '#b8523d'
  c.fillRect(-8, 31, 16, 4)
  c.restore()
}
export function makeSky(
  whale: CloudWhale,
  pilot: FoxPilot,
  island: DinosaurIsland,
  weather: Weather,
  winter: SnowCountry,
  daylight: Daylight,
  points: Junctions,
) {
  const banks = colors.map(([a, b, c], i) => {
    const paint = bank(23 + i * 11)
    const distance = i < 5 ? i : 7 - i
    return {
      sunset: paint(a, b, c),
      noon: paint(
        '#ffffef',
        ['#fff8dc', '#fff2dd', '#ffe4cc', '#cedeed', '#aecbed'][distance],
        ['#fcd9bc', '#cbdfee', '#95c8e3', '#80b4d8', '#6b98c5'][distance],
        0.5,
      ),
      night: paint(
        ['#eca8c5', '#c78ec5', '#9b8bcc', '#928adf', '#887ec1'][distance],
        ['#a173ab', '#825d9b', '#615298', '#4a4788', '#413c72'][distance],
        ['#724779', '#513d77', '#342f65', '#282954', '#191d4c'][distance],
        0.5,
      ),
    }
  })
  const grain = document.createElement('canvas')
  grain.width = grain.height = 160
  const ctx = grain.getContext('2d')!,
    dots = ctx.createImageData(160, 160),
    rand = random(42)
  for (let i = 0; i < dots.data.length; i += 4) {
    dots.data[i] = dots.data[i + 1] = dots.data[i + 2] = rand() > 0.5 ? 255 : 0
    dots.data[i + 3] = rand() * 12
  }
  ctx.putImageData(dots, 0, 0)
  const stars = Array.from({ length: 80 }, () => [rand(), rand() * 0.35, rand() * 1.5])
  const flecks = Array.from({ length: 42 }, () => [rand(), rand(), rand()])
  function paint(
    c: Brush,
    w: number,
    h: number,
    t: number,
    d: number,
    { close, far, clouds }: Framing,
    front: boolean,
  ) {
    const unit = h / 900
    const { day, night } = daylight
    const landscape = points.scenery * (1 - close)
    const clear =
      1 -
      Math.max(
        whale.visibility,
        pilot.visibility,
        island.visibility,
        weather.rain,
        weather.rainbow,
        winter.snow,
        landscape,
      )
    const sun = front ? null : daylight.sky(c, w, h, t, clouds)
    if (!front) {
      c.globalAlpha = (1 - night) * (1 - day)
      for (const [x, y, r] of stars) oval(c, w * x, h * y, r * unit, r * unit, '#fff5cf94')
      for (const [x, y, l] of [
        [0.09, 0.277, 0.15],
        [0.41, 0.19, 0.15],
        [0.54, 0.22, 0.09],
        [0.88, 0.18, 0.23],
        [0.737, 0.382, 0.18],
        [0.02, 0.31, 0.27],
        [0.95, 0.27, 0.18],
      ]) {
        const xx = (x + Math.sin(t * 0.025 + x * 16) * 0.015) * w
        for (let i = 0; i < 4; i++)
          oval(
            c,
            xx + Math.sin(i * 12 + x * 23) * w * 0.043,
            h * y + i * unit * 4,
            (l * w) / (i + 1),
            unit * (i + 1) * 0.62,
            '#ffefba6b',
          )
      }
    }
    c.globalAlpha = 1
    const horizon = [0.245, 0.335, 0.405, 0.48, 0.56, 0.731, 0.81, 0.91]
    const levels = [0.39, 0.46, 0.52, 0.59, 0.68, 0.865, 0.935, 1.015]
    for (let i = front ? 5 : 0; i < (front ? 8 : 5); i++) {
      if (i === 3) destination(c, w, h, t, points, night, landscape, whale.visibility)
      if (i === 3) whale.draw(c, w, h, far, clouds)
      if (i === 4) island.draw(c, w, h, far, clouds, daylight)
      const scale = unit * (0.55 + i * 0.07),
        sw = 2048 * scale
      const offset =
        ((d * [0.012, 0.028, 0.056, 0.101, 0.175, 0.315, 0.45, 0.67][i] + t * (4 + i)) * unit) % sw
      const y = h * (levels[i] + (horizon[i] - levels[i]) * clouds + close * 0.19) - scale * 245
      // The nearest crest can pass over the locomotive without hiding it completely.
      const alpha = front
        ? (1 - points.branchView) * (i === 5 ? 1 - 0.32 * clouds : 1)
        : i === 3 || i === 4
          ? 1 - landscape
          : 1
      if (!alpha) continue
      const layer = banks[i]
      for (let x = -offset; x < w; x += sw) {
        if (day + night < 1) {
          // Account for the second layer covering part of the translucent foreground.
          c.globalAlpha = (alpha * (1 - (day + night))) / (1 - alpha * (day + night))
          c.drawImage(layer.sunset, x, y, sw + 0.6, 880 * scale)
        }
        if (day + night > 0) {
          c.globalAlpha = alpha * (day + night)
          c.drawImage(day > 0 ? layer.noon : layer.night, x, y, sw + 0.6, 880 * scale)
        }
      }
      c.globalAlpha = 1
    }
    if (sun) {
      c.globalAlpha = (1 - night) * (1 - day)
      halo(c, sun.sx, sun.sy + h * 0.05, h * 0.29, '#ffe7886e')
      c.globalAlpha = 1
      daylight.town(c, w, h, d, far, clear * (1 - close))
      c.globalAlpha = (1 - night) * clear
      balloon(
        c,
        w * (0.192 + 0.03 * Math.sin(t * 0.073)),
        h * (0.278 - clouds * 0.096 + 0.019 * Math.sin(t * 0.36)),
        unit * (0.87 - 0.34 * clouds),
      )
      for (let i = 0; i < 5; i++) {
        const xx = (0.52 + i * 0.037 + 0.027 * Math.sin(t * 0.19)) * w,
          yy = (0.27 - clouds * 0.117 - 0.045 * Math.sin(i * 1.02) + 0.016 * Math.cos(t * 0.36 + i)) * h
        const wing = (4 + Math.sin(4 * t + i * 2) * 4) * unit
        c.save()
        c.translate(xx, yy)
        c.scale(unit * (i % 2 ? 0.73 : 1), 1)
        c.beginPath()
        c.moveTo(-12, -wing)
        c.quadraticCurveTo(-6, -wing - 1, 0, 0)
        c.quadraticCurveTo(4, -wing - 3, 10, -wing)
        c.quadraticCurveTo(4, -wing + 1, 0, 3)
        c.quadraticCurveTo(-6, -wing + 1, -12, -wing)
        c.fillStyle = '#803e49'
        c.fill()
        c.restore()
      }
      c.globalAlpha = 1
      pilot.draw(c, w, h, far, clouds)
      daylight.constellation(c, w, h, t)
    } else {
      if (!points.onBranch || points.branchView < 0.5) daylight.fireflies(c, w, h, t, d)
      for (const [x, y, r] of flecks) {
        const fx = (((x * 3 * w - d * 0.16 * unit) % w) + w) % w,
          fy = h * (0.69 + 0.32 * y + 0.02 * Math.cos(t + y * 18))
        halo(c, fx, fy, 9 * r, '#ffd077a8')
        oval(c, fx, fy, 2 * r, 2 * r, '#fff3c7ef')
      }
      c.fillStyle = c.createPattern(grain, 'repeat')!
      c.fillRect(0, 0, w, h)
    }
  }
  return paint
}

export function bridge(
  c: Brush,
  d: number,
  left: number,
  right: number,
  depth: number,
  points: Junctions,
  t: number,
) {
  const offset = -(d + bridgeOffset) % span
  const metal = '#502635',
    dark = '#342039',
    lit = '#a64439'
  const start = offset + Math.floor((left - offset) / span) * span
  for (let x = start; x < right + span; x += span) {
    if (x > right + 65 || x + span < left || points.bridge(c, x, depth, t)) continue
    const cable = (z: number) => -191 + (4 * z * (span - z) * 169) / (span * span)
    c.beginPath()
    c.moveTo(x, -191)
    c.quadraticCurveTo(x + span / 2, 147, x + span, -191)
    c.strokeStyle = metal
    c.lineWidth = 4
    c.stroke()
    for (let i = 1; i < 24; i++) line(c, x + 40 * i, cable(40 * i), x + 40 * i, 0, metal, 1.9)
    c.fillStyle = metal
    c.fillRect(x - 13, -202, 26, 700)
    c.fillRect(x - 19, -190, 38, 10)
    c.fillStyle = lit
    c.fillRect(x + 9, -200, 4, 700)
    c.fillRect(x - 18, -192, 36, 3)
    c.fillStyle = dark
    c.fillRect(x - 4, -166, 10, 162)
    c.fillRect(x - 21, 31, 42, Math.max(depth, 480))
    oval(c, x, -204, 4, 4, '#ffe787')
    halo(c, x, -204, 16, '#ff9f39bb')
    c.beginPath()
    c.moveTo(x, 290)
    c.bezierCurveTo(x + 44, -28, x + span - 44, -28, x + span, 290)
    c.strokeStyle = metal
    c.lineWidth = 17
    c.stroke()
    for (let j = 0; j < span; j += 48) {
      line(c, x + j, 14, x + j + 24, 43, metal, 5)
      line(c, x + j + 24, 43, x + j + 48, 14, metal, 5)
      c.fillStyle = '#251b30'
      c.fillRect(x + j, 5, 17, 7)
      c.fillRect(x + j + 24, 5, 17, 7)
    }
    for (const [y, height, ink] of [
      [0, 6, dark],
      [0, 2, '#f3a45e'],
      [11, 9, metal],
      [11, 2, lit],
      [41, 7, dark],
    ] as const) {
      c.fillStyle = ink
      c.fillRect(x, y, span + 0.6, height)
    }
  }
}
