import { pinion } from './rack'
import type { Junctions } from './junction'
import { payload, type Cargo } from './cargo'
import { capacity, spacing, fleet, type Vehicle } from './fleet'
import { type Brush, box, oval, gradient, line, path, halo, tau } from './paint'

const black = '#271e30',
  shade = '#442438',
  sun = '#ffe19a',
  bronze = '#b45e33',
  cream = '#fff5cb'
function brass(c: Brush, y: number, h: number) {
  return gradient(c, 0, y, 0, h, '#eea054', '#fff0a1', '#e69337', '#934225')
}
function enamel(c: Brush, y: number, h: number, vehicle: Vehicle) {
  return gradient(c, 0, y, 0, h, ...vehicle.paint)
}
function iron(c: Brush, y: number, h: number) {
  return gradient(c, 0, y, 0, h, '#716070', '#364052', '#273145', '#17192b')
}
function stud(c: Brush, x: number, y: number, r = 2) {
  oval(c, x, y + 1, r + 0.3, r + 0.3, shade)
  oval(c, x, y, r, r, sun)
}
// Wheel coordinates are relative to the rail. All axles roll the same distance.
export function wheel(c: Brush, x: number, r: number, distance: number, vehicle = fleet[0]) {
  const rim = vehicle.id === 'black' || vehicle.id === 'holiday' ? fleet[0] : vehicle
  c.save()
  c.translate(x, -r)
  c.scale(r / 42, r / 42)
  oval(c, 0, 0, 42, 42, iron(c, -42, 84), black, 2)
  oval(c, 0, 0, 38, 38, '#302233', '#ce9e74', 2)
  oval(c, 0, 0, 33, 33, '#1d1b2b', enamel(c, -32, 64, rim), 6)
  c.save()
  c.rotate(distance / r)
  for (let i = 0; i < 12; i++) {
    c.rotate(tau / 12)
    path(
      c,
      'M-4 -5L-2.5 -27Q-2 -31 -6 -32H6Q2 -31 2.5 -27L4 -5Z',
      rim.id === 'red' ? '#b53827' : rim.paint[2],
    )
    line(c, -2, -10, -1.5, -29, rim.id === 'red' ? '#f2773f' : rim.paint[0], 1.4)
  }
  path(
    c,
    'M-27 16A31 31 0 0 0 27 16Q0 22 -27 16',
    rim.id === 'red' ? '#753337' : rim.paint[3],
    rim.id === 'red' ? '#da663b' : rim.paint[1],
    1.8,
  )
  c.restore()
  oval(c, 0, 0, 11, 11, brass(c, -11, 22), black, 2)
  oval(c, 0, 0, 6, 6, iron(c, -6, 12))
  stud(c, 0, 0, 2.3)
  c.restore()
}
// One slider-crank model for the driving wheels and the enlarged workshop model.
export function crank(angle: number, radius: number, length: number) {
  const throwRadius = (radius * 20) / 42
  const dx = throwRadius * Math.cos(angle),
    dy = throwRadius * Math.sin(angle)
  return { dx, dy, slide: dx + Math.sqrt(length ** 2 - dy ** 2) }
}
function rods(c: Brush, d: number, { drivers, radius: r, shorter }: Vehicle) {
  const main = drivers[Math.floor(drivers.length / 2)]
  const { dx, dy, slide } = crank(d / r, r, 324 - shorter - main)
  const y = -r + dy,
    pin = main + dx,
    piston = main + slide
  c.lineCap = 'round'
  c.save()
  c.translate(-shorter, 0)
  line(c, piston + shorter, -r, 382, -r, black, 11)
  line(c, piston + shorter, -r - 1, 382, -r - 1, '#e5b585', 6)
  box(c, 352, -r - 18, 47, 35, 7, iron(c, -r - 18, 35), black, 3)
  for (const x of [357, 387]) box(c, x, -r - 17, 6, 32, 1, brass(c, -r - 18, 35))
  c.restore()
  for (const [x1, y1, x2, y2] of [
    [drivers[0] + dx, y, drivers[drivers.length - 1] + dx, y],
    [pin, y, piston, -r],
  ]) {
    line(c, x1, y1, x2, y2, black, 14)
    line(c, x1, y1, x2, y2, '#a66854', 10)
    line(c, x1, y1 - 2, x2, y2 - 2, '#ffe6b5', 5)
  }
  function joint(x: number, cy: number) {
    oval(c, x, cy, 10, 10, brass(c, cy - 9, 18), black, 2)
    oval(c, x, cy, 5, 5, '#352839')
    stud(c, x, cy, 2)
  }
  for (const x of drivers) joint(x + dx, y)
  joint(piston, -r)
}
function bunny(c: Brush, x: number, y: number) {
  c.save()
  c.translate(x, y)
  for (const k of [-1, 1]) {
    c.save()
    c.translate(k * 6, -10)
    c.rotate(k * 0.18)
    oval(c, 0, -8, 4.4, 14, cream, bronze, 1.4)
    oval(c, 0, -8, 2, 9, '#fc9676')
    c.restore()
  }
  oval(c, 0, 0, 15, 12, cream, bronze, 1.4)
  for (const k of [-1, 1]) {
    oval(c, k * 6, -1, 1.7, 2.2, black)
    oval(c, k * 10, 3, 2.8, 1.7, '#ff9574')
  }
  oval(c, 0, 2, 1.6, 1.2, shade)
  c.restore()
}
function glow(c: Brush, x: number, y: number, w: number, h: number, light: number) {
  if (light <= 0) return
  c.save()
  c.globalAlpha *= Math.min(1, light)
  halo(c, x + w / 2, y + h / 2, h * 1.1, '#ffdc6cb0')
  box(c, x, y, w, h, 7, gradient(c, 0, y, 0, h, '#ffc955', '#fffed7', '#ffb637'))
  c.restore()
}
function coach(c: Brush, d: number, first: boolean, light: number, v: Vehicle) {
  box(c, -10, -50, 372, 14, 3, black)
  box(c, 12, -88, 304, 60, 5, iron(c, -88, 60), black, 3)
  for (const x of [39, 93, 235, 289]) wheel(c, x, 24, d, v)
  box(c, 3, -165, 322, 106, 9, enamel(c, -167, 112, v), shade, 3)
  box(c, 8, -160, 312, 71, 3, gradient(c, 0, -160, 0, 65, '#cb753a', '#ffe091', '#ed994a'))
  for (let i = 0; i < 7; i++) {
    const x = 19 + i * 42
    box(c, x, -149, 36, 52, 8, gradient(c, 0, -149, 0, 52, '#562939', '#cd6540', '#ffb759'), bronze, 3)
    glow(c, x + 2, -147, 32, 48, light * 4 - (6 - i) * 0.38)
    box(c, x + 3, -146, 30, 14, 4, '#ffda79')
    line(c, x + 1, -131, x + 34, -131, '#783431', 3)
    if (i === 4 && first) bunny(c, x + 18, -108)
    else path(c, 'M' + (x + 3) + ' -128l8 0 -3 24h-5Z', '#ffe09c88')
  }
  for (const y of [-90, -68]) box(c, 6, y, 316, 3, 1, sun)
  box(c, -3, -177, 336, 18, 8, iron(c, -177, 18), black, 3)
  box(c, 20, -183, 287, 9, 5, iron(c, -183, 9), black, 2)
  line(c, 3, -176, 325, -176, sun, 2)
  if (v.id === 'holiday') garland(c, 6, -164, 315, d)
  for (const x of [4, 318]) box(c, x, -155, 5, 91, 2, '#813331')
  box(c, -2, -60, 333, 9, 2, brass(c, -60, 9), shade, 2)
}
function bonnet(c: Brush, x: number, y: number, w: number) {
  box(
    c,
    x,
    y,
    w,
    46,
    w / 2,
    gradient(c, x, 0, w, 0, '#7a3330', '#ffb452', '#ffe59c', '#c35529', '#622433'),
    shade,
    2.5,
  )
  box(c, x - 4, -170, w + 8, 12, 5, brass(c, -170, 12), shade, 2)
}
function steamer(c: Brush, d: number, windows: number, v: Vehicle) {
  c.lineJoin = 'round'
  // The logging engine keeps a full-sized cab but has one less boiler section.
  const cut = v.shorter
  c.save()
  c.translate(-cut, 0)
  // Pilot, frame and cylinders
  path(c, 'M396 -63L452 -10H387Z', enamel(c, -62, 50, v), black, 4)
  for (let i = 0; i < 4; i++) line(c, 396 + i * 4, -43, 400 + i * 12, -14, shade, 4)
  box(c, 386, -16, 70, 9, 3, enamel(c, -16, 9, v), black, 2)
  box(c, -12 + cut, -93, 432 - cut, 54, 6, iron(c, -93, 54), black, 4)
  for (const x of v.leading) wheel(c, x + cut, 25, d, v)
  // Flared stack, bell, whistle and steam dome
  path(
    c,
    'M342 -146V-184L328 -220H390L376 -184V-144Z',
    gradient(c, 328, 0, 62, 0, '#211c30', '#725469', '#31293e', '#211c30'),
    black,
    3,
  )
  box(c, 324, -226, 70, 13, 4, brass(c, -226, 13), shade, 3)
  box(c, 322, -231, 74, 9, 4, iron(c, -231, 9), black, 2)
  line(c, 326, -230, 390, -230, sun, 2)
  box(c, 339, -188, 40, 9, 2, brass(c, -188, 9), black, 2)
  if (cut) {
    path(c, 'M317 -216L331 -182H387L401 -216Z', iron(c, -216, 34), black, 3)
    box(c, 315, -219, 88, 10, 4, brass(c, -219, 10), shade, 2)
  }
  c.restore()
  bonnet(c, 192, -197, 47)
  if (!cut) bonnet(c, 268, -188, 32)
  box(c, 166, -209, 10, 50, 3, brass(c, -209, 50), shade, 2)
  box(c, 161, -210, 20, 7, 3, sun, shade, 2)
  box(c, 99, -162, 299 - cut, 86, 27, enamel(c, -162, 86, v), shade, 4)
  box(c, 147, -153, 199 - cut, 6, 3, '#ffb86799')
  box(c, 343 - cut, -162, 61, 86, 20, iron(c, -162, 86), black, 3)
  for (const x of cut ? [165, 225, 255, 294] : [178, 248, 316, 345, 384])
    box(c, x, -162, 9, 86, 3, brass(c, -162, 86), shade, 1.6)
  line(c, 148, -109, 336 - cut, -109, shade, 6)
  line(c, 148, -111, 336 - cut, -111, sun, 3)
  for (const x of cut ? [159, 212, 243] : [159, 213, 284, 333]) stud(c, x, -110, 3)
  c.save()
  c.translate(-cut, 0)
  // Round number plate
  oval(c, 284, -123, 23, 23, brass(c, -144, 44), shade, 2)
  oval(c, 284, -123, 18.5, 18.5, '#822029', sun, 1.5)
  c.textAlign = 'center'
  c.fillStyle = cream
  c.font = 'bold 17px Georgia,serif'
  c.fillText(v.number, 284, -117)
  c.restore()
  // Cab and warm window
  c.textAlign = 'center'
  box(c, 5, -206, 149, 132, 8, enamel(c, -206, 132, v.id === 'holiday' ? fleet[1] : v), shade, 4)
  box(
    c,
    15,
    -198,
    129,
    112,
    5,
    v.id === 'holiday' ? '#086356' : v.id === 'red' ? '#a42c26' : v.paint[2],
    '#f9af53',
    2,
  )
  c.save()
  if (v.id === 'green') {
    c.translate(0, -57)
    c.scale(1, 0.7)
  }
  for (const x of [24, 89]) {
    box(c, x, -190, 46, 61, 11, gradient(c, 0, -190, 0, 61, '#512439', '#ff9847', '#ffe68f'), shade, 6)
    box(c, x, -190, 46, 61, 11, 'transparent', sun, 3)
    glow(c, x + 2, -188, 42, 57, windows * 2)
    line(c, x + 4, -172, x + 42, -172, '#542638', 4)
    path(c, 'M' + (x + 6) + ' -167l11 0 -7 30h-5Z', '#fffbd065')
  }
  box(c, 28, -120, 103, 32, 8, brass(c, -120, 32), shade, 2)
  box(c, 31, -117, 97, 26, 6, '#552436')
  stud(c, 37, -104)
  stud(c, 122, -104)
  c.font = 'bold 20px "Songti SC",serif'
  c.fillStyle = cream
  c.fillText(v.name.split('').join(' '), 79, -97, 76)
  c.restore()
  path(c, 'M-8 -204 Q-4 -226 15 -226H145Q164 -226 168 -204Z', iron(c, -226, 22), black, 3)
  box(c, -11, -209, 182, 10, 4, brass(c, -209, 10), shade, 2)
  line(c, 12, -226, 147, -226, '#ffd594', 2)
  if (cut) {
    path(
      c,
      'M-9 -206Q-4 -230 17 -230H142Q163 -230 169 -206Z',
      gradient(c, 0, -230, 0, 25, '#ffbd62', '#e24a2d', '#862934'),
      shade,
      3,
    )
    for (let x = 8; x < 155; x += 15) line(c, x, -225, x - 2, -210, '#932934', 2)
    for (const x of [47, 112]) {
      c.save()
      c.translate(x, -156)
      path(c, 'M0 -14L-8 -3H-4L-13 8H-2V13H2V8H13L4 -3H8Z', '#27725c', cream, 1.6)
      c.restore()
    }
  }
  // Buffer beam and wheels
  box(c, -8, -83, 436 - cut, 17, 4, enamel(c, -83, 17, v), black, 3)
  line(c, -4, -81, 424 - cut, -81, sun, 2)
  for (let x = 3; x < 427 - cut; x += 20) stud(c, x, -73)
  if (v.id === 'holiday') {
    garland(c, 1, -199, 151, d)
    for (let i = 0; i < 21; i++) {
      const a = (i * tau) / 21
      oval(c, 284 + 28 * Math.cos(a), -123 + 28 * Math.sin(a), 6, 6, i % 2 ? '#1a735d' : '#0f513c')
      if (i % 3 === 0) oval(c, 284 + 28 * Math.cos(a), -123 + 28 * Math.sin(a), 3, 3, i % 2 ? sun : '#ff4635')
    }
    path(c, 'M284 -95 l-14 -8 v16 l14 -8 l14 8 v-16Z', '#fe4643', shade, 1.5)
  }
  if (v.id === 'black') {
    box(c, 305, -206, 20, 44, 4, iron(c, -206, 44), black, 3)
    box(c, 301, -208, 28, 7, 2, brass(c, -208, 7), shade, 2)
    line(c, 172, -145, 330, -145, bronze, 4)
  }
  for (const x of v.drivers) {
    const r = v.radius
    oval(c, x, -r - 2, r + 4, r + 2, black)
    if (v.id === 'green') oval(c, x, -r, r + 2, r + 2, '#fabb61')
    wheel(c, x, r, d, v)
  }
  rods(c, d, v)
}
function lamp(c: Brush, light: boolean, x: number, y: number) {
  c.save()
  c.translate(x - 419, y + 130)
  box(c, 396, -149, 22, 39, 6, brass(c, -149, 39), black, 2)
  oval(c, 419, -130, 9, 17, light ? '#ffffdd' : '#af6940', bronze, 3)
  if (light) {
    path(c, 'M419 -142L775 -250V-22L419 -118Z', gradient(c, 419, 0, 356, 0, '#fffaafaa', '#fff9a800'))
    halo(c, 421, -130, 87, '#fff484f0')
    oval(c, 420, -130, 7, 14, '#fffeda')
  }
  c.restore()
}

function garland(c: Brush, x: number, y: number, width: number, d: number) {
  const n = Math.round(width / 14)
  line(c, x, y, x + width, y, '#0c503e', 9)
  for (let i = 0; i < n; i++) {
    const cx = x + ((i + 0.5) * width) / n
    const color = ['#ff4752', '#ffec74', '#76fff8', '#ffa557'][i % 4]
    halo(c, cx, y, 10 + 4 * Math.sin(i + d / 46), color + 'e0')
    oval(c, cx, y, 4, 5, color, shade, 1)
    oval(c, cx - 1, y - 2, 1.4, 1.6, cream)
  }
}

function glass(c: Brush, x: number, y: number, w: number, h: number, lit: number) {
  box(c, x, y, w, h, 7, gradient(c, 0, y, 0, h, '#212542', '#476593', '#96dff0'), black, 4)
  glow(c, x + 1, y + 1, w - 2, h - 2, lit)
  path(c, 'M' + (x + 9) + ' ' + (y + 5) + ' h11 l-9 ' + (h - 12) + ' h-6 Z', '#fff9e286')
}
function lettering(c: Brush, v: Vehicle, x: number, y: number) {
  box(c, x - 50, y - 15, 100, 30, 8, '#352638', sun, 2)
  c.textAlign = 'center'
  c.font = 'bold 20px "Songti SC",serif'
  c.fillStyle = cream
  c.fillText(v.name.split('').join(' '), x, y + 7, 78)
}
function chassis(c: Brush, v: Vehicle, d: number, engine: boolean) {
  const w = engine ? 429 : 332
  const r = engine ? v.radius : 23
  box(c, -15, -53, w + 39, 12, 4, black)
  box(c, 6, -78, w - 14, 51, 9, iron(c, -78, 51), black, 3)
  for (const x of engine ? v.drivers : [36, 90, 242, 296]) {
    wheel(c, x, r, d, v)
    oval(c, x, -r, 0.44 * r, 0.44 * r, iron(c, -r * 1.44, r * 0.88), sun, 1.7)
    c.save()
    c.translate(x, -r)
    c.rotate(d / r)
    stud(c, 0, 0, 4)
    stud(c, 0, r * 0.29)
    c.restore()
  }
  box(c, 0, -88, w, 17, 3, enamel(c, -88, 17, v), black, 3)
  line(c, 3, -82, w - 4, -82, sun, 3)
  for (let x = 10; x < w - 4; x += 22) stud(c, x, -76)
}

function express(c: Brush, v: Vehicle, d: number, windows: number, engine: boolean, first = false) {
  chassis(c, v, d, engine)
  const shell = enamel(c, -181, 136, v)
  if (engine) {
    path(
      c,
      'M0 -49 V-170 Q0 -181 14 -181 H158 C273 -181 276 -127 384 -108 Q445 -97 449 -72 Q455 -46 403 -42 H0Z',
      shell,
      black,
      4,
    )
    path(
      c,
      'M209 -170 Q250 -162 313 -129 L339 -117 H249 Q226 -118 209 -170Z',
      gradient(c, 0, -170, 0, 54, '#6cbacf', '#292545'),
      black,
      3,
    )
    path(c, 'M224 -160 L253 -151 L269 -133 L240 -140Z', '#cbfcff99')
    path(c, 'M0 -93 H203 Q282 -93 362 -106 Q307 -70 229 -70 H0Z', '#2369b8')
    path(c, 'M0 -70 H251 Q313 -70 397 -107 Q297 -50 219 -58 H0Z', '#58cce1')
    lettering(c, v, 196, -94)
    path(c, 'M332 -58Q415 -70 439 -88L445 -79Q407 -60 332 -58', '#e56f42')
  } else {
    box(c, 0, -181, 332, 135, 13, shell, black, 4)
    box(c, 0, -93, 332, 23, 0, '#2369b8')
    box(c, 0, -70, 332, 12, 0, '#58cce1')
  }
  box(c, 2, -161, engine ? 183 : 328, 55, 9, '#242c4b')
  for (let i = 0; i < (engine ? 4 : 7); i++) {
    const x = 9 + i * 45
    glass(c, x, -154, 35, 41, windows)
    if (first && i === 4) bunny(c, x + 18, -122)
  }
}

function freight(c: Brush, v: Vehicle, windows: number) {
  box(c, 6, -178, 255, 92, 9, enamel(c, -178, 92, v), black, 4)
  box(c, 12, -173, 228, 7, 3, '#8be4fb')
  for (let x = 22; x < 235; x += 56) {
    box(c, x, -157, 45, 48, 4, '#163864', black, 2)
    for (let y = -151; y < -111; y += 8) line(c, x + 4, y, x + 41, y, '#5791c4', 3)
  }
  path(c, 'M245 -88V-217H386L404 -151H423V-88Z', enamel(c, -217, 130, v), black, 4)
  box(c, 244, -224, 154, 14, 6, iron(c, -224, 14), black, 3)
  glass(c, 261, -201, 52, 50, windows)
  glass(c, 327, -201, 49, 50, windows)
  path(c, 'M6 -105H231L274 -130H418V-110H280L235 -93H6Z', '#ffb944', shade, 2)
  lettering(c, v, 324, -118)
  for (let i = 0; i < 3; i++) path(c, 'M' + (383 + i * 17) + ' -70h9l-20 20h-9Z', '#ffcc63')
}

function diesel(c: Brush, v: Vehicle, windows: number, angle: number) {
  box(c, 45, -195, 56, 18, 6, iron(c, -195, 18), black, 3)
  box(c, 6, -182, 247, 96, 10, enamel(c, -182, 96, v), black, 4)
  box(c, 14, -177, 230, 5, 2, sun)
  box(c, 107, -165, 117, 58, 6, iron(c, -165, 58), black, 3)
  for (let x = 116; x < 224; x += 12) line(c, x, -160, x, -112, '#db8a44', 5)
  oval(c, 58, -136, 37, 37, brass(c, -173, 74), black, 3)
  oval(c, 58, -136, 31, 31, '#252139', shade, 2)
  c.save()
  c.translate(58, -136)
  c.rotate(angle)
  for (let i = 0; i < 5; i++) {
    path(c, 'M0 -4Q-12 -18 -3 -28Q12 -30 9 -16L4 -3Z', gradient(c, -6, 0, 16, 0, '#7195ad', '#fff1bf'))
    c.rotate(tau / 5)
  }
  oval(c, 0, 0, 7, 7, sun, black, 2)
  c.restore()
  path(c, 'M233 -87V-214H395L408 -157Q424 -156 424 -140V-87Z', enamel(c, -221, 137, v), black, 4)
  box(c, 226, -224, 182, 15, 7, iron(c, -224, 15), black, 3)
  line(c, 234, -220, 399, -220, sun, 2)
  glass(c, 251, -198, 60, 53, windows)
  glass(c, 323, -198, 60, 53, windows)
  path(c, 'M9 -102H236L255 -119H422V-105H259L241 -92H9Z', cream, bronze, 2)
  lettering(c, v, 317, -118)
  for (let i = 0; i < 3; i++) path(c, 'M' + (383 + i * 17) + ' -70h9l-20 20h-9Z', '#ffcc63')
}

function pantograph(c: Brush, x: number, roof: number, single: boolean, blast: number) {
  c.save()
  c.translate(x, roof)
  c.lineCap = 'round'
  for (const foot of [-30, 30]) {
    line(c, foot, 0, foot, -12, black, 12)
    for (const y of [-4, -9]) line(c, foot - 5, y, foot + 5, y, '#fd7551', 3)
  }
  box(c, -44, -16, 88, 6, 3, sun, black, 3)
  for (const elbow of single ? [-50] : [-45, 45]) {
    for (const [ink, width] of [[black, 9], ['#ff8849', 4]] as const) {
      line(c, single ? 28 : 0, -16, elbow, -37, ink, width)
      line(c, elbow, -37, 0, -61, ink, width)
    }
    oval(c, elbow, -37, 5.5, 5.5, sun, black, 2)
  }
  path(c, 'M-44 -58L-32 -66H32L44 -58L30 -60H-30Z', '#fff1b9', black, 3)
  if (blast > 0) {
    c.globalAlpha *= blast
    halo(c, 0, -63, 48, '#66faff')
    line(c, -30, -63, 30, -63, '#edffff', 6)
  }
  c.restore()
}

function electric(c: Brush, v: Vehicle, windows: number, blast: number) {
  const shell = enamel(c, -195, 115, v)
  if (v.id === 'rack') {
    box(c, 6, -191, 418, 105, 15, shell, black, 4)
    box(c, 9, -185, 412, 61, 10, cream)
    for (const x of [21, 87, 153, 219, 285, 351]) glass(c, x, -177, 53, 45, windows)
    box(c, 9, -197, 411, 14, 7, iron(c, -197, 14), black, 3)
    for (const x of [21, 266]) line(c, x, -106, x + 137, -106, sun, 4)
    path(c, 'M62 -94L87 -122L106 -102L119 -116L139 -94Z', cream)
    lettering(c, v, 215, -106)
    pantograph(c, 214, -196, false, blast)
  } else if (v.id === 'bolt') {
    // A swept windscreen and one trailing arm on the fast passenger engine.
    path(c, 'M4 -87V-165Q4 -188 29 -188H288Q332 -188 366 -165L405 -140Q425 -125 425 -87Z', shell, black, 4)
    path(c, 'M276 -182H299Q335 -182 363 -161L396 -138H330Z', iron(c, -182, 44), black, 3)
    path(c, 'M301 -176Q340 -171 363 -149L339 -151Z', '#b7f3ff')
    box(c, 12, -178, 265, 50, 8, '#193761')
    for (const x of [22, 79, 136, 216]) glass(c, x, -171, 50, 35, windows)
    path(c, 'M5 -100L128 -120L100 -99L222 -117L99 -88H66L91 -107Z', '#ffdb42', cream, 2)
    path(c, 'M306 -127L375 -128L340 -112L400 -122L315 -90L339 -109L299 -106Z', '#ffdb42', cream, 2)
    lettering(c, v, 248, -106)
    pantograph(c, 128, -188, true, blast)
  } else if (v.id === 'thunder') {
    // Heavy six-axle freight engine with two diamond collectors.
    path(c, 'M5 -87V-144L29 -191H395L423 -144V-87Z', shell, black, 4)
    box(c, 24, -196, 377, 12, 6, iron(c, -196, 12), black, 3)
    for (const x of [36, 334]) glass(c, x, -175, 58, 44, windows)
    for (const x of [112, 182, 252]) {
      box(c, x, -175, 64, 42, 5, '#302159', black, 2)
      for (let y = -169; y < -134; y += 7) line(c, x + 6, y, x + 58, y, '#b193ea', 3)
    }
    for (const x of [8, 305]) {
      box(c, x, -120, 112, 9, 2, '#ffad39')
      box(c, x, -106, 112, 5, 2, sun)
    }
    for (const x of [112, 134, 276, 298]) path(c, 'M' + x + ' -124l21 14 -21 14v-9l9 -5 -9 -5Z', '#ffcc51')
    lettering(c, v, 214, -109)
    for (const x of [104, 324]) pantograph(c, x, -196, false, blast)
  } else {
    // Cream cab ends and brass-rimmed round windows on the little vintage engine.
    box(c, 5, -192, 419, 106, 36, shell, black, 4)
    path(c, 'M7 -137V-149Q7 -190 49 -190H378Q422 -190 422 -149V-137Z', cream)
    for (const x of [28, 347]) glass(c, x, -175, 54, 46, windows)
    for (const x of [133, 214, 295]) {
      oval(c, x, -158, 24, 24, brass(c, -182, 48), black, 3)
      oval(c, x, -158, 18, 18, gradient(c, 0, -176, 0, 36, '#252445', '#68cfe2'), black, 2)
      if (windows) halo(c, x, -158, 25, '#ffcf68' + Math.round(255 * windows).toString(16).padStart(2, '0'))
      line(c, x - 10, -156, x - 2, -169, cream, 4)
    }
    for (const y of [-113, -103]) line(c, 18, y, 405, y, sun, 4)
    lettering(c, v, 214, -111)
    pantograph(c, 214, -192, false, blast)
  }
}

function crane(c: Brush, v: Vehicle, d: number, windows: number, blast: number) {
  box(c, 7, -99, 247, 17, 6, iron(c, -99, 17), black, 3)
  box(c, 8, -200, 127, 101, 10, enamel(c, -200, 101, v), black, 4)
  box(c, 3, -209, 136, 13, 4, iron(c, -209, 13), black, 3)
  glass(c, 20, -190, 46, 47, windows)
  glass(c, 77, -190, 43, 47, windows)
  lettering(c, v, 71, -121)
  line(c, 144, -108, 200, -212, black, 10)
  line(c, 200, -212, 395, -216, black, 4)
  line(c, 200, -212, 240, -150, shade, 7)
  oval(c, 200, -212, 9, 9, sun, black, 3)
  c.save()
  c.translate(165, -121)
  c.rotate(-0.396)
  box(c, 0, -19, 266, 38, 8, black, black, 3)
  for (let i = 0; i < 8; i++) {
    const x = i * 30 + 8
    line(c, x, -15, x + 15, 15, '#ffac32', 7)
    line(c, x + 15, 15, x + 30, -15, '#ffca47', 7)
  }
  for (const y of [-16, 16]) line(c, 3, y, 259, y, sun, 6)
  for (const x of [0, 257]) {
    oval(c, x, 0, 19, 19, brass(c, -18, 36), black, 4)
    oval(c, x, 0, 10, 10, black)
    stud(c, x, 0, 4)
  }
  c.restore()
  // A sliding cable lifts the hook when the whistle sounds.
  c.save()
  c.translate(402, -207)
  c.rotate(0.08 * Math.sin(d / 74))
  const lift = 59 - 31 * blast
  for (const x of [-7, 7]) line(c, x, 0, x, lift, black, 3)
  c.translate(0, lift)
  path(c, 'M-5 5H5V13Q23 24 7 35Q-10 44 -16 22Q-3 34 3 26Q7 21 -5 16Z', iron(c, 0, 35), black, 3)
  box(c, -16, -6, 32, 20, 5, '#ffc139', black, 3)
  for (const x of [-11, 0, 11]) line(c, x - 3, 10, x + 3, -3, black, 5)
  c.restore()
  for (let x = 12; x < 408; x += 34) path(c, 'M' + x + ' -86 h15 l-12 13 h-15 Z', black)
}

function loadCar(c: Brush, v: Vehicle, d: number, first: boolean, lit: number) {
  chassis(c, v, d, false)
  if (v.type === 'freight' || v.id === 'thunder') {
    box(c, 9, -179, 310, 92, 5, enamel(c, -179, 92, v), black, 4)
    for (let x = 22; x < 311; x += 17) {
      line(c, x, -170, x, -97, v.paint[3], 6)
      line(c, x + 3, -170, x + 3, -97, v.paint[0], 3)
    }
    for (const y of [-176, -93]) line(c, 11, y, 316, y, sun, 4)
    if (first) {
      glass(c, 188, -159, 56, 47, lit)
      bunny(c, 216, -124)
    }
  } else {
    for (let i = 0; i < 3; i++) {
      const y = -163 + 25 * i
      box(c, 22, y, 289, 25, 10, gradient(c, 0, y, 0, 25, '#ffdf84', '#c26532', '#824032'), shade, 3)
      oval(c, 301, y + 12, 12, 12, '#fbcd7f', shade, 2)
      oval(c, 301, y + 12, 6, 6, '#e59a56', bronze, 2)
    }
    for (const x of [48, 136, 245]) box(c, x, -164, 9, 75, 3, iron(c, -164, 75), black, 2)
  }
}

export function locomotive(
  c: Brush,
  v: Vehicle,
  d: number,
  light: boolean,
  windows: number,
  blast: number,
  time = 0,
) {
  c.save()
  c.lineJoin = 'round'
  if (v.type === 'steam') {
    steamer(c, d, windows, v)
    lamp(c, light, 419 - v.shorter, -130)
  } else {
    if (v.type === 'express') express(c, v, d, windows, true)
    else {
      chassis(c, v, d, true)
      if (v.type === 'freight') freight(c, v, windows)
      else if (v.type === 'diesel') diesel(c, v, windows, time * 1.65 + d * 0.011)
      else if (v.type === 'electric') electric(c, v, windows, blast)
      else crane(c, v, d, windows, blast)
    }
    if (v.id === 'rack') {
      c.save()
      c.translate(211, 0)
      pinion(c, d)
      c.restore()
    }
    const y = v.lampHeight
    lamp(c, light, 428, y)
    if (blast > 0) {
      c.globalAlpha = blast
      for (let i = 0; i < 3; i++) {
        c.beginPath()
        c.arc(423, y, 33 + 14 * i, -0.77, 0.77)
        c.strokeStyle = '#ffed92'
        c.lineWidth = 5
        c.stroke()
      }
    }
  }
  c.restore()
}
export function wagon(c: Brush, v: Vehicle, distance: number, load: Cargo | undefined, blast = 0, time = 0) {
  c.save()
  chassis(c, v, distance, false)
  if (load) payload(c, load, blast, time)
  c.restore()
}
export const trainLengthBehindCab = capacity * spacing
export function train(
  c: Brush,
  distance: number,
  light: boolean,
  extent: number,
  windows: number,
  v: Vehicle,
  blast: number,
  loads: Cargo[],
  points: Junctions,
  time: number,
) {
  for (let i = 0; i < capacity && i * spacing < extent; i++) {
    c.save()
    points.align(c, -(i + 1) * spacing)
    c.translate(-(i + 1) * spacing, 0)
    const first = i === loads.length
    if (loads[i]) {
      const butterfly = points.onRiver && loads[i] === 'flowers'
      const flight = Math.max(0, 1 - Math.abs(points.branchAt - 8600) / 800)
      wagon(c, v, distance, loads[i], butterfly ? flight : blast, time + i)
    } else if (
      v.type === 'steam' ||
      v.type === 'diesel' ||
      v.id === 'mint' ||
      v.id === 'bolt' ||
      v.id === 'rack'
    )
      coach(c, distance, first, windows, v)
    else if (v.type === 'express') express(c, v, distance, windows, false, first)
    else loadCar(c, v, distance, first, windows)
    c.restore()
  }
  c.save()
  points.align(c, 0)
  locomotive(c, v, distance, light, windows, blast, time)
  c.restore()
}
