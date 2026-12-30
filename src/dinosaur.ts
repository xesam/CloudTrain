import { gradient, halo, line, oval, path, tau, type Brush } from './paint'
import type { Daylight } from './day'
import type { tunnelAt } from './tunnel'

const ink = '#432945'
const cream = '#fff2bd'
const smooth = (v: number) => {
  const x = Math.max(0, Math.min(1, v))
  return x * x * (3 - 2 * x)
}

function eye(c: Brush, x: number, y: number, happy: boolean) {
  if (happy) {
    path(c, `M${x - 11} ${y + 4} q10 -26 22 0 q-10 -12 -22 0`, ink)
  } else {
    oval(c, x, y, 10, 14, ink)
    oval(c, x + 3, y - 5, 4.4, 5, 'white')
    oval(c, x - 3, y + 6, 2, 2, '#f7ad9a')
  }
}

function greeting(c: Brush, t: number) {
  if (t >= 2.25) return
  const size = smooth(t / 0.38) * smooth((2.25 - t) / 0.5)
  c.save()
  c.translate(96 + 12 * t, -12 - 31 * t)
  c.scale(size, size)
  c.rotate(0.16 * Math.sin(5 * t))
  halo(c, 0, 0, 65, '#fff399db')
  path(
    c,
    'M0 24 C-55 -11 -19 -38 0 -16 C21 -39 53 -9 0 24Z',
    gradient(c, 0, -24, 0, 42, '#ff948a', '#ff3259', '#c11b58'),
    cream,
    3,
  )
  oval(c, -13, -12, 5, 3, '#fff4d2')
  for (const x of [-37, 36]) {
    const y = x > 0 ? -17 : 12
    path(c, `M${x} ${y - 12} q1 11 9 12 q-8 1 -9 12 q-1 -11 -9 -12 q8 -1 9 -12`, cream)
  }
  c.restore()
}

// The route scenery fades out the sky's cloud banks. Share one silhouette
// between the local cloud and the mask, including while the dinosaur fades in.
const crest =
  'M-424 0 Q-421 -19 -387 -18 Q-374 -47 -337 -35 C-316 -83 -248 -75 -234 -36 Q-202 -51 -184 -24 Q-160 -35 -142 -14 C-116 -49 -61 -49 -46 -23 Q-19 -39 4 -19 C19 -63 90 -64 98 -22 Q138 -28 148 0'
const cloud = new Path2D(
  crest + ' Q150 24 96 24 Q72 49 13 37 Q-46 71 -117 38 Q-166 54 -206 36 Q-270 56 -317 30 Q-352 42 -379 23 Q-425 24 -424 0Z',
)

function drawCloud(c: Brush, above: Path2D, { day, night }: Daylight) {
  if (day + night < 1) {
    c.fillStyle = gradient(c, 0, -55, 0, 105, '#fff8cf', '#ffce91', '#ed8468')
    c.fill(cloud)
  }
  if (day || night) {
    c.save()
    c.globalAlpha *= day + night
    c.fillStyle = night
      ? gradient(c, 0, -55, 0, 105, '#e6c2ef', '#928adf', '#4a4788')
      : gradient(c, 0, -55, 0, 105, '#ffffef', '#e1efff', '#91bcdf')
    c.fill(cloud)
    c.restore()
  }
  c.clip(cloud)
  c.translate(0, 8)
  c.fillStyle = '#fff9e653'
  c.fill(above)
}

function longNeck(c: Brush, t: number, call: number, depth: number) {
  const nod = Math.sin(Math.PI * smooth((call - 0.08) / 0.83))
  const green = gradient(c, -144, 0, 113, 10, '#34668c', '#46bbac', '#a0ecc0')
  c.save()
  c.scale(1, depth / 354)
  for (const [x, y] of [
    [-68, 39],
    [-98, 82],
    [-117, 131],
    [-128, 185],
    [-129, 238],
    [-126, 290],
  ]) {
    path(
      c,
      `M${x + 12} ${y - 19} q-54 -12 -36 12 l22 24Z`,
      gradient(c, x - 24, y - 16, 22, 30, '#ffe578', '#fc8d46', '#db5154'),
      ink,
      3.7,
    )
  }
  path(
    c,
    'M-16 3 C-136 34 -144 187 -128 264 C-175 233 -257 238 -297 309 Q-329 363 -401 327 Q-387 391 -275 392 L-242 602 H58 L62 364 C60 300 -38 247 -47 190 Q-64 102 17 33Z',
    green,
    ink,
    4,
  )
  path(
    c,
    'M-7 28 C-109 92 -89 218 -22 297 Q12 341 5 429 L58 426 L60 366 C60 300 -40 247 -49 190 Q-66 102 15 34Z',
    gradient(c, 0, 70, 0, 230, '#ffd688', cream, '#dba883'),
  )
  for (const [x, y, r] of [
    [-80, 92, 10],
    [-98, 124, 6],
    [-104, 182, 12],
    [-105, 213, 6],
    [-92, 228, 5],
    [-87, 273, 13],
    [-118, 283, 7],
    [-177, 286, 15],
    [-215, 276, 10],
    [-241, 296, 6],
  ]) {
    oval(c, x, y, r, r * 1.2, '#a7ebae')
  }
  c.restore()
  c.save()
  c.rotate(0.1 + 0.29 * nod + 0.045 * Math.sin(t * 2))
  for (const x of [-48, -18]) path(c, `M${x} -32 q-35 -62 6 -35 l19 22Z`, '#ffb851', ink, 4)
  path(
    c,
    'M-56 32 C-93 -26 -56 -68 -11 -61 Q27 -59 40 -22 C96 -24 99 44 45 51 Q-25 64 -49 40',
    gradient(c, 0, -60, 0, 113, '#fff3a9', '#88e4b2', '#4ebfb1', '#368096'),
    ink,
    4,
  )
  path(
    c,
    'M-39 25 Q-8 32 12 13 Q44 -18 79 7 C92 62 -12 68 -39 25',
    gradient(c, 0, 2, 0, 49, cream, '#ffce88'),
  )
  oval(c, -32, 12, 14, 8, '#ff9980')
  oval(c, -43, -30, 8, 5, '#fff9bd')
  oval(c, -55, -21, 4, 3, '#fff9bd')
  eye(c, -5, -11, call < 1.23 || t % 4.3 < 0.14)
  for (const x of [51, 69]) oval(c, x, 1, 3.4, 4.6, '#6e4851')
  path(c, call < 1.1 ? 'M8 20 Q29 34 63 17 Q34 65 8 20' : 'M5 20 Q29 37 64 17 Q31 45 5 20', ink)
  if (call < 1.1) path(c, 'M22 33 Q34 27 49 32 Q35 44 22 33', '#ff8292')
  c.restore()
  greeting(c, call)
}

function palm(c: Brush, x: number, s: number, t: number) {
  c.save()
  c.translate(x, 0)
  c.scale(s, s)
  path(c, 'M-11 5 Q9 -42 -16 -95 L-5 -98 Q21 -49 11 5Z', '#a35b4a', ink, 3)
  for (let j = 1; j < 6; j++) line(c, -3, -j * 14, 10 - j, -j * 14 - 3, '#f5b46b', 3)
  c.translate(-12, -91)
  c.rotate(Math.sin(t * 1.7) * 0.055)
  for (const a of [-1.22, 1.26, -0.72, 0.71, 0]) {
    c.save()
    c.rotate(a)
    path(
      c,
      'M0 0 Q-24 -34 0 -63 Q14 -53 15 -35 L7 -32 L16 -28 Q16 -9 0 0',
      gradient(c, 0, -60, 0, 57, '#ffde7d', '#6fb773', '#287075'),
      ink,
      2.6,
    )
    path(c, 'M0 0 Q-8 -20 0 -52 Q-3 -23 2 -2', '#ffe48a')
    c.restore()
  }
  for (const dx of [-9, 5]) oval(c, dx, 4, 8, 10, '#fa9a43', ink, 2)
  c.restore()
}

function island(c: Brush, t: number) {
  path(
    c,
    'M-280 1 L-235 73 L-168 83 L-132 136 L-72 130 L-16 185 L17 120 L85 145 L111 84 L170 96 L187 62 L238 58 L282 0Z',
    gradient(c, 0, 10, 0, 147, '#d47959', '#91445e', '#523055'),
    ink,
    4,
  )
  path(
    c,
    'M-16 180 L-64 76 L-41 16 L-72 54 L-128 131 L-132 71 L-182 17 L-170 77 L-205 33 L-227 70 L-263 6 L201 4 L130 31 L88 131 L39 75 L15 114Z',
    '#54244972',
  )
  path(c, 'M-17 180 L-2 79 L28 23 L27 87Z M169 92 L146 31 L195 12Z M-227 66 L-201 12 L-192 43Z', '#ffa56688')
  for (const x of [-183, -149, 109, 192]) {
    const len = 67 + 34 * Math.cos(x)
    line(c, x, 4, x - 5, len, '#365858', 4)
    for (let j = 22; j < len; j += 14) oval(c, x - 3 + 6 * Math.sin(j), j, 6, 10, '#54946d', ink, 1.5)
  }
  path(
    c,
    'M-281 -5 Q-232 -15 4 -9 Q256 -19 282 -4 Q299 11 272 20 Q255 42 219 22 Q194 14 181 24 Q138 43 94 25 Q50 9 22 27 Q-32 47 -83 25 Q-103 19 -142 26 Q-189 36 -207 22 Q-266 37 -281 13Z',
    gradient(c, 0, -8, 0, 48, '#fff09b', '#9ccd63', '#459576', '#365369'),
    ink,
    3.5,
  )
  oval(c, 2, -2, 278, 11, '#fde98d')
  oval(c, -1, 1, 258, 8, '#d3d976')
  palm(c, 203, 1, t)
  palm(c, -219, 0.65, t + 1)
  for (const x of [-245, -187, -151, 152, 216, 256]) {
    c.save()
    c.translate(x, 3)
    for (const a of [-1, -0.45, 0.36, 1.1]) {
      c.save()
      c.rotate(a)
      path(c, 'M0 0 Q-16 -18 0 -34 Q13 -17 0 0', a > 0 ? '#79ba68' : '#3d9176', '#36505b', 2)
      c.restore()
    }
    for (let i = 0; i < 5; i++)
      oval(
        c,
        8 * Math.cos((tau * i) / 5),
        -13 + 8 * Math.sin((tau * i) / 5),
        6,
        6,
        x % 2 ? '#ff7659' : '#fff8ce',
      )
    oval(c, 0, -13, 5, 5, '#ffb638')
    c.restore()
  }
}

function runner(c: Brush, t: number, phase: number, speed: number, call: number) {
  const jump = Math.sin(Math.PI * smooth((call - 0.42) / 0.96))
  const stride = smooth(speed * 4) * (1 - jump)
  const bounce = Math.abs(Math.cos(phase)) * 6 * stride
  oval(c, 0, 1, 55 - 25 * jump, 7, '#73504766')
  // Little puffs follow the footfalls and settle when the driver stops.
  for (let i = 0; i < 3; i++) {
    const age = ((phase / Math.PI + i) % 3) / 3
    const radius = 11 * stride * Math.sin(age * Math.PI)
    oval(c, -20 - age * 96, -5 - age * 14, radius * 1.46, radius, '#fffbddd4')
  }
  c.translate(0, -35 - 46 * jump - bounce)
  function foot(side: number) {
    c.save()
    c.translate(16 * side, 10)
    c.rotate(0.86 * side * (stride * Math.cos(phase) - jump * 0.82))
    c.translate(0, -Math.max(0, side * Math.sin(phase)) * 12 * stride)
    path(
      c,
      'M-12 -4 Q-17 10 -10 23 Q4 28 19 23 Q25 16 11 10 L11 -6',
      side > 0 ? '#ffad3a' : '#db5d32',
      ink,
      3.5,
    )
    oval(c, 12, 19, 4, 4, cream)
    c.restore()
  }
  foot(-1)
  const orange = gradient(c, 0, -65, 0, 86, '#fff689', '#ffbe3a', '#fa6d32')
  c.save()
  c.translate(-31, -6)
  c.rotate(0.14 * Math.sin(t * 4) + jump * 0.32)
  path(c, 'M12 -10 Q-35 15 -71 -16 Q-54 28 12 21', orange, ink, 3)
  c.restore()
  for (const [x, y] of [
    [-42, -13],
    [-24, -26],
    [-4, -33],
    [13, -62],
    [36, -78],
    [59, -79],
  ]) {
    path(c, `M${x} ${y} q-17 -35 6 -17 l11 14Z`, '#ff6453', ink, 3)
  }
  path(
    c,
    'M-44 -1 Q-32 -30 0 -33 C-2 -95 67 -101 77 -58 Q111 -49 90 -22 Q79 -10 46 -12 Q32 31 -15 20 Q-28 19 -37 14',
    orange,
    ink,
    3.7,
  )
  path(c, 'M-7 18 Q29 18 28 -28 Q57 -50 94 -40 Q97 -12 45 -14 Q29 21 -7 18', cream)
  eye(c, 39, -53, jump > 0.03 || t % 3.8 < 0.11)
  oval(c, 19, -33, 11, 6, '#fa8074')
  oval(c, 81, -45, 3, 3, ink)
  path(c, 'M52 -32 Q67 -23 83 -33 Q65 -15 52 -32', ink)
  for (const x of [-25, -11, 2]) oval(c, x, -13 - (x + 25) * 0.3, 4, 5, '#fff193')
  foot(1)
  c.save()
  c.translate(20, -9)
  c.rotate(-0.32 * stride * Math.cos(phase) - 0.82 * jump)
  path(c, 'M-4 -4 Q12 18 24 2 Q34 3 29 12 Q7 31 -12 6', '#ffa338', ink, 3)
  c.restore()
  if (jump > 0.01) {
    c.globalAlpha *= smooth(jump * 3)
    for (const x of [-84, 99]) {
      halo(c, x, -64, 29, '#fff179ac')
      path(c, `M${x} -86 q1 20 15 22 q-14 2 -15 22 q-1 -20 -15 -22 q14 -2 15 -22`, cream, '#ffa753', 2)
    }
  }
}

function glider(c: Brush, t: number) {
  const flap = Math.sin(t * 4) * 0.35 + 0.72
  const wing = 'M-29 4 Q-29 -32 -81 -59 Q-7 -70 15 -4Z'
  c.save()
  c.scale(-0.72, flap * 0.75)
  path(c, wing, '#915084', ink, 3)
  c.restore()
  path(
    c,
    'M-72 8 L-40 -3 Q-6 -25 18 -14 L-2 -43 L35 -25 L83 -13 L41 -4 Q16 17 -35 9Z',
    gradient(c, 0, -39, 0, 50, '#ffb78a', '#c67296', '#75529d'),
    ink,
    3,
  )
  path(c, 'M40 -22 L81 -13 L40 -7Z', '#ffcf69')
  oval(c, 28, -16, 5, 6, ink)
  oval(c, 29, -18, 2, 2, '#fff')
  c.scale(1, flap)
  path(c, wing, gradient(c, 0, -62, 0, 60, '#ffd38a', '#c279a2', '#805084'), ink, 3.3)
  path(c, 'M-70 -58 Q-20 -49 -6 -10 Q-30 -43 -70 -58', cream)
}

const duration = 18
export class DinosaurIsland {
  private age = 0
  private pending = false
  private call = Infinity
  private phase = 0
  private speed = 0
  visibility = 0

  afterFlight() {
    this.pending = true
    this.age = -1.5
  }
  get reserved() {
    return this.pending || this.age > 0
  }

  update(
    dt: number,
    speed: number,
    { openTrack, clearance, ahead }: ReturnType<typeof tunnelAt>,
    close: number,
    newBlast: boolean,
    coo: () => void,
  ) {
    if (!this.reserved) return
    if (this.pending) {
      this.age = Math.min(0, this.age + dt)
      // Wait for the next open stretch if a tunnel would interrupt the greeting.
      if (this.age < 0 || !openTrack || close > 0.25 || ahead < 1050 + speed * 390 * duration) return
      this.pending = false
    }
    this.age += dt
    const t = this.age
    if (t >= duration || clearance === 0) {
      this.age = 0
      this.visibility = 0
      this.call = Infinity
      return true
    }
    this.visibility = clearance * (1 - smooth(close * 3)) * smooth(t / 1.35) * smooth((duration - t) / 1.5)
    this.speed = speed
    this.phase += dt * speed * 16
    this.call += dt
    if (newBlast && this.visibility > 0.5 && t > 2.2 && t < duration - 2.6 && this.call >= 2.4) {
      this.call = 0
      coo()
    }
  }

  draw(c: Brush, w: number, h: number, far: number, clouds: number, daylight: Daylight) {
    if (!this.visibility) return
    const t = this.age
    const lift = smooth(t / 3) * smooth((duration - t) / 2.6)
    const scale = Math.min(w / 1160, h / (930 + clouds * 135))
    const bob = Math.sin(t * 1.85)
    const head = h * (0.72 - lift * (0.5 - 0.04 * far + 0.025 * clouds)) + scale * 8 * bob
    const ground = h * (0.32 + 0.136 * far + 0.017 * clouds) + scale * 4 * Math.sin(t * 1.2)
    c.save()
    c.lineJoin = 'round'
    c.globalAlpha = this.visibility
    c.save()
    const cloudY = h * (0.59 - 0.09 * clouds)
    c.translate(w * (0.254 + 0.037 * Math.cos(0.24 * t) + 0.009 * bob), cloudY)
    c.scale(scale, scale)
    c.save()
    const above = new Path2D(crest + ' H210')
    above.lineTo(210, -h / scale)
    above.lineTo(-424, -h / scale)
    c.clip(above)
    c.translate(0, (head - cloudY) / scale)
    longNeck(c, t, this.call, Math.max(230, (h * (0.63 - 0.105 * clouds) - head) / scale))
    c.restore()
    drawCloud(c, above, daylight)
    c.restore()

    c.save()
    c.translate(
      w * (0.585 + 0.54 * (1 - smooth(t / 3.4)) - 0.044 * smooth(t / 15) - 0.105 * smooth((t - 15) / 3)),
      ground + h * 0.45 * smooth((t - 15) / 3),
    )
    c.scale(scale, scale)
    island(c, t)
    c.translate(-66 + 126 * this.speed + 23 * Math.sin(t * 1.72) * this.speed, 0)
    runner(c, t, this.phase, this.speed, this.call)
    c.restore()

    // Glide through the gap between the title and the controls, then recede into the sun.
    const flight = t / duration
    const dive = smooth((flight - 0.66) / 0.34)
    const size = scale * (0.42 + 0.36 * Math.sin(flight * Math.PI) - dive * 0.35)
    c.translate(w * (0.32 + 0.46 * flight), h * (0.085 + 0.068 * far + 0.012 * Math.cos(t) + 0.11 * dive))
    c.scale(size, size)
    c.rotate(0.14 * Math.cos(0.73 * t))
    glider(c, t)
    c.restore()
  }
}
