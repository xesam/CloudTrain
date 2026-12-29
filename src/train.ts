import { type Brush, box, oval, gradient, line, path, halo, tau } from './paint'

const black = '#271e30',
  shade = '#442438',
  sun = '#ffe19a',
  bronze = '#b45e33',
  cream = '#fff5cb'
function brass(c: Brush, y: number, h: number) {
  return gradient(c, 0, y, 0, h, '#eea054', '#fff0a1', '#e69337', '#934225')
}
function enamel(c: Brush, y: number, h: number) {
  return gradient(c, 0, y, 0, h, '#ff9952', '#df452d', '#b02924', '#771f28')
}
function iron(c: Brush, y: number, h: number) {
  return gradient(c, 0, y, 0, h, '#716070', '#364052', '#273145', '#17192b')
}
function stud(c: Brush, x: number, y: number, r = 2) {
  oval(c, x, y + 1, r + 0.3, r + 0.3, shade)
  oval(c, x, y, r, r, sun)
}
// Wheel coordinates are relative to the rail. All axles roll the same distance.
export function wheel(c: Brush, x: number, r: number, distance: number) {
  c.save()
  c.translate(x, -r)
  c.scale(r / 42, r / 42)
  oval(c, 0, 0, 42, 42, iron(c, -42, 84), black, 2)
  oval(c, 0, 0, 38, 38, '#302233', '#ce9e74', 2)
  oval(c, 0, 0, 33, 33, '#1d1b2b', enamel(c, -32, 64), 6)
  c.save()
  c.rotate(distance / r)
  for (let i = 0; i < 12; i++) {
    c.rotate(tau / 12)
    path(c, 'M-4 -5L-2.5 -27Q-2 -31 -6 -32H6Q2 -31 2.5 -27L4 -5Z', '#b53827')
    line(c, -2, -10, -1.5, -29, '#f2773f', 1.4)
  }
  path(c, 'M-27 16A31 31 0 0 0 27 16Q0 22 -27 16', '#753337', '#da663b', 1.8)
  c.restore()
  oval(c, 0, 0, 11, 11, brass(c, -11, 22), black, 2)
  oval(c, 0, 0, 6, 6, iron(c, -6, 12))
  stud(c, 0, 0, 2.3)
  c.restore()
}
function rods(c: Brush, d: number) {
  const dx = 20 * Math.cos(d / 42),
    dy = 20 * Math.sin(d / 42)
  const y = -42 + dy,
    pin = 158 + dx
  // Fixed-length connecting rod meets a horizontally constrained piston.
  const piston = pin + Math.sqrt(166 ** 2 - dy ** 2)
  c.lineCap = 'round'
  line(c, piston, -42, 382, -42, black, 11)
  line(c, piston, -43, 382, -43, '#e5b585', 6)
  box(c, 352, -60, 47, 35, 7, iron(c, -60, 35), black, 3)
  for (const x of [357, 387]) box(c, x, -59, 6, 32, 1, brass(c, -60, 35))
  for (const [x1, y1, x2, y2] of [
    [62 + dx, y, 254 + dx, y],
    [pin, y, piston, -42],
  ]) {
    line(c, x1, y1, x2, y2, black, 14)
    line(c, x1, y1, x2, y2, '#a66854', 10)
    line(c, x1, y1 - 2, x2, y2 - 2, '#ffe6b5', 5)
    for (const [x, cy] of [
      [x1, y1],
      [x2, y2],
    ]) {
      oval(c, x, cy, 10, 10, brass(c, cy - 9, 18), black, 2)
      oval(c, x, cy, 5, 5, '#352839')
      stud(c, x, cy, 2)
    }
  }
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
function coach(c: Brush, d: number, first: boolean, light: number) {
  box(c, -10, -50, 372, 14, 3, black)
  box(c, 12, -88, 304, 60, 5, iron(c, -88, 60), black, 3)
  for (const x of [39, 93, 235, 289]) wheel(c, x, 24, d)
  box(c, 3, -165, 322, 106, 9, enamel(c, -167, 112), shade, 3)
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
function locomotive(c: Brush, d: number, light: boolean, windows: number) {
  c.lineJoin = 'round'
  // Pilot, frame and cylinders
  path(c, 'M396 -63L452 -10H387Z', enamel(c, -62, 50), black, 4)
  for (let i = 0; i < 4; i++) line(c, 396 + i * 4, -43, 400 + i * 12, -14, shade, 4)
  box(c, 386, -16, 70, 9, 3, enamel(c, -16, 9), black, 2)
  box(c, -12, -93, 432, 54, 6, iron(c, -93, 54), black, 4)
  for (const x of [328, 384]) wheel(c, x, 25, d)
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
  bonnet(c, 192, -197, 47)
  bonnet(c, 268, -188, 32)
  box(c, 166, -209, 10, 50, 3, brass(c, -209, 50), shade, 2)
  box(c, 161, -210, 20, 7, 3, sun, shade, 2)
  box(c, 99, -162, 299, 86, 27, enamel(c, -162, 86), shade, 4)
  box(c, 147, -153, 199, 6, 3, '#ffb86799')
  box(c, 343, -162, 61, 86, 20, iron(c, -162, 86), black, 3)
  for (const x of [178, 248, 316, 345, 384]) box(c, x, -162, 9, 86, 3, brass(c, -162, 86), shade, 1.6)
  line(c, 148, -109, 336, -109, shade, 6)
  line(c, 148, -111, 336, -111, sun, 3)
  for (const x of [159, 213, 284, 333]) stud(c, x, -110, 3)
  // Round number plate
  oval(c, 284, -123, 23, 23, brass(c, -144, 44), shade, 2)
  oval(c, 284, -123, 18.5, 18.5, '#822029', sun, 1.5)
  c.textAlign = 'center'
  c.fillStyle = cream
  c.font = 'bold 17px Georgia,serif'
  c.fillText('001', 284, -117)
  // Cab and warm window
  box(c, 5, -206, 149, 132, 8, enamel(c, -206, 132), shade, 4)
  box(c, 15, -198, 129, 112, 5, '#a42c26', '#f9af53', 2)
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
  c.fillText('知 乐 号', 79, -97, 76)
  path(c, 'M-8 -204 Q-4 -226 15 -226H145Q164 -226 168 -204Z', iron(c, -226, 22), black, 3)
  box(c, -11, -209, 182, 10, 4, brass(c, -209, 10), shade, 2)
  line(c, 12, -226, 147, -226, '#ffd594', 2)
  // Buffer beam and wheels
  box(c, -8, -83, 436, 17, 4, enamel(c, -83, 17), black, 3)
  line(c, -4, -81, 424, -81, sun, 2)
  for (let x = 3; x < 427; x += 20) stud(c, x, -73)
  for (const x of [62, 158, 254]) {
    oval(c, x, -44, 46, 44, '#251e30')
    wheel(c, x, 42, d)
  }
  rods(c, d)
  // Lamp
  box(c, 396, -149, 22, 39, 6, brass(c, -149, 39), black, 2)
  oval(c, 419, -130, 9, 17, light ? '#ffffdd' : '#af6940', bronze, 3)
  if (light) {
    path(c, 'M419 -142L775 -250V-22L419 -118Z', gradient(c, 419, 0, 356, 0, '#fffaafaa', '#fff9a800'))
    halo(c, 421, -130, 87, '#fff484f0')
    oval(c, 420, -130, 7, 14, '#fffeda')
  }
}
export const trainLengthBehindCab = 5 * 352
export function train(c: Brush, distance: number, light: boolean, extent: number, windows: number) {
  for (let x = -352; x >= -trainLengthBehindCab && x > -extent - 352; x -= 352) {
    c.save()
    c.translate(x, 0)
    coach(c, distance, x === -352, windows)
    c.restore()
  }
  locomotive(c, distance, light, windows)
}
