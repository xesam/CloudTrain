import { type Brush, box, gradient, halo, line, oval, path, random, tau } from './paint'
import type { RailwaySound } from './sound'
import type { Daylight } from './day'
import type { Framing } from './camera'
import { smooth } from './weather'
import { riverSlope } from './track'

const shore = 268,
  ink = '#482a42'
function mountain(c: Brush, x: number, y: number, scale: number, night: number) {
  c.save()
  c.translate(x, y)
  c.scale(scale, scale)
  c.lineJoin = 'round'
  path(
    c,
    'M-401 0 Q-174 -39 -72 -122 L-36 -154 L-22 -153 L-16 -158 L1 -156 L8 -159 L32 -154 Q134 -47 401 0Z',
    gradient(c, 0, -159, 0, 166, '#75518b', '#595ba0', '#8a8ac7', '#ffb591'),
  )
  path(
    c,
    'M-393 0Q-174 -39 -72 -122L-36 -154L-4 -147Q-72 -60 -242 0Z',
    gradient(c, 0, -154, 0, 165, '#fff5c7', '#f2a2ab', '#8e81b7'),
  )
  path(
    c,
    'M32 -154Q134 -47 401 0H212Q96 -36 32 -154M4 -134L23 -109L19 -119L62 -64L31 -109L61 -91L22 -135Z',
    '#48448687',
  )
  path(
    c,
    'M-59 -107L-160 -43L-101 -73L-122 -53L-61 -91L-82 -72L-31 -109M-15 -120L-58 -61L-38 -81L-56 -43L-11 -98L-11 -83L1 -121Z',
    '#e2b3d5',
  )
  path(
    c,
    'M-105 -98L-72 -122L-36 -154L-22 -153L-16 -158L1 -156L8 -159L32 -154Q60 -124 104 -96L68 -110L82 -95L47 -113L58 -90L24 -119L31 -102L9 -117L-4 -94L-1 -120L-35 -84L-24 -111L-70 -80L-43 -110L-80 -95L-65 -114Z',
    '#fff9e6',
  )
  path(
    c,
    'M-11 -143L9 -153L29 -149L67 -117L34 -131L41 -120L18 -133L7 -123L8 -139L-14 -116L-1 -138L-28 -128Z',
    '#bdc6ec',
  )
  path(c, 'M-36 -154L-22 -153L-16 -158L1 -156L8 -159L32 -154L12 -152L7 -149L-16 -152Z', '#ffdda4')
  if (night) {
    c.globalAlpha = night * 0.46
    path(
      c,
      'M-401 0 Q-174 -39 -72 -122 L-36 -154 L-22 -153 L-16 -158 L1 -156 L8 -159 L32 -154 Q134 -47 401 0Z',
      '#373269',
    )
  }
  c.restore()
}

function farShore(c: Brush, w: number, d: number, t: number, night: number) {
  c.save()
  const rand = random(68)
  for (let i = 0; i < 16; i++) {
    const x = rand() * w + (5800 - d) * 0.02 + 12 * Math.cos(t * 0.15 + i)
    const y = 165 + rand() * 75
    oval(c, x, y, 38 + rand() * 80, rand() * 3 + 1, '#ffebde66')
  }
  for (let j = 0; j < 3; j++) {
    c.beginPath()
    c.moveTo(-2, shore)
    for (let x = -2; x <= w + 10; x += 8) {
      const u = x + d * (0.03 + j * 0.016)
      const bank = 0.52 + 0.48 * Math.cos((x / w) * tau)
      const height = (54 - j * 16 + Math.sin(u / 70 + j * 5) * 13 + Math.cos(u / 30) * 6 + rand() * 4) * bank
      c.lineTo(x, shore - height)
    }
    c.lineTo(w + 10, shore)
    c.fillStyle = ['#ad80a7', '#616598', '#275672'][j]
    c.fill()
  }
  for (let i = 0; i < Math.ceil(w / 19) + 2; i++) {
    const u = i + Math.floor(d / 290)
    const x = 19 * (i - ((d / 290) % 1))
    const y = shore - 7
    if (Math.cos(u * 0.43) > 0.37) {
      box(c, x, y, 13, 7, 1, '#ffe5b5')
      path(c, 'M' + (x - 3) + ' ' + y + 'l7 -6h8l4 6Z', '#483052')
      box(c, x + 5, y + 2, 4, 5, 0, '#8b5256')
      if (night) halo(c, x + 6, y + 4, 12, '#ffca46')
    } else {
      oval(c, x, y + 1, 13, 6 + rand() * 10, i % 3 ? '#376066' : '#ed9fa2')
    }
  }
  if (night) {
    c.globalAlpha = night * 0.46
    c.fillStyle = gradient(c, 0, 170, 0, 86, '#181b4f00', '#171440')
    c.fillRect(0, 170, w, 90)
  }
  c.restore()
}

function boat(c: Brush, x: number, y: number, t: number, night: number) {
  c.save()
  c.translate(x, y + Math.sin(t * 2.4) * 2)
  c.lineCap = 'round'
  const row = Math.cos(t * 3)
  for (let i = 0; i < 7; i++) {
    const dx = -i * 18 - 45
    line(c, dx - 26, i * 2, dx + 5, i * 2 - 1, '#fff8d799', 2)
    line(c, dx - 21, -i * 1.4, dx, -i * 1.4 + 1, '#fff8d799', 1.5)
  }
  oval(c, 0, 4, 62, 5, '#3b477780')
  oval(c, -6 + row * 3, -19, 11, 16, '#e74437', ink, 2)
  oval(c, -7 + row * 4, -36, 11, 11, '#ffcc91', ink, 2)
  oval(c, -4 + row * 4, -36, 1.5, 2, ink)
  line(c, -13 + row * 4, -32, -10 + row * 4, -32, '#fb8061', 3)
  oval(c, -6 + row * 4, -43, 12, 8, '#ffae2b', ink, 2)
  oval(c, -6 + row * 4, -42, 19, 3, '#ffde74', ink, 2)
  path(c, 'M-58 -17 Q-15 -11 55 -19Q48 2 29 2H-36Q-50 2 -58 -17Z', '#b34132', ink, 2.5)
  path(c, 'M-57 -15Q-11 -9 54 -17L50 -11Q-4 -4 -52 -10Z', '#ffc651')
  const blade = 26 + row * 27
  line(c, -14 - row * 15, -21, blade, 9, '#6e3543', 5)
  line(c, -14 - row * 15, -22, blade, 8, '#f7b864', 2.5)
  line(c, blade * 0.8, 3, blade, 9, '#f7b864', 6)
  oval(c, blade, 10, 12, 2, '#fffce5aa')
  line(c, 39, -16, 39, -41, ink, 2.5)
  line(c, 39, -41, 28, -41, ink, 2.5)
  box(c, 22, -40, 12, 17, 5, '#ff6246', ink, 2)
  if (night) halo(c, 28, -32, 33, '#ffcb4b')
  line(c, 28, -36, 28, -28, '#fff3aa', 4)
  c.restore()
}

// Reflect the actual sky, summit and shoreline. Each strip starts rocking when
// the oar passes its depth and settles once the stern is clear.
function reflection(
  c: Brush,
  sky: HTMLCanvasElement,
  w: number,
  x: number,
  peak: number,
  t: number,
  night: number,
) {
  c.fillStyle = gradient(c, 0, shore, 0, 470, '#ffc792', '#6cc8d1', '#3597a5', '#293962')
  c.fillRect(0, shore, w, 540)
  c.save()
  c.globalAlpha = 0.74
  const unit = c.canvas.width / w
  c.translate(0, shore)
  c.scale(1, -0.76)
  for (let y = 0; y < shore; y += 4) {
    const wake = x - peak - Math.abs(y - 104) * 0.74
    const waves = smooth((wake + 128) / 128) * smooth((430 - wake) / 340)
    const dx = Math.sin(y * 2.3 + t * 4) * waves * 34 + Math.cos(y * 0.44 + t * 1.7) * 1.4
    // Stretch the strip just enough to keep both edges covered.
    const pad = Math.abs(dx)
    c.drawImage(sky, 0, (shore - y - 4) * unit, c.canvas.width, 4 * unit, dx - pad, -y - 4, w + 2 * pad, 4.35)
  }
  c.restore()
  c.fillStyle = gradient(c, 0, shore, 0, 210, '#377fb225', '#4eaecc14', '#3c90af66')
  c.fillRect(0, shore, w, 210)
  if (night) {
    c.fillStyle = '#26235948'
    c.save()
    c.globalAlpha = night
    c.fillRect(0, shore, w, 540)
    c.restore()
  }
  const rand = random(448)
  for (let i = 0; i < 145; i++) {
    const y = shore + rand() ** 1.6 * 300,
      u = rand() * w + Math.sin(t * 1.3 + i) * 9
    const width = rand() * 36 + 3
    if (i % 6 === 0 && night) halo(c, u, y, 12, '#ffc05f99')
    line(c, u, y, u + width, y, i % 4 ? '#fff9d464' : '#fff6c3ba', 0.7 + rand() * 1.8)
  }
}

// The flowering branches frame the lake while the train is out in the open.
function cherry(c: Brush, seed: number) {
  const rand = random(seed)
  c.save()
  c.lineCap = 'round'
  path(c, 'M-64 12Q4 -133 -44 -289L-26 -307Q37 -174 28 10Z', '#592c4a')
  path(c, 'M-8 0Q17 -110 -10 -209Q31 -105 18 0Z', '#a84f51')
  for (let i = 0; i < 9; i++) {
    const x = -80 + rand() * 255,
      y = -262 - rand() * 98
    line(c, -1, -146, x * 0.54, y + 55, '#592c4a', 15)
    line(c, x * 0.54, y + 55, x, y, '#592c4a', 9)
    for (let j = 0; j < 16; j++) {
      const a = x + rand() * 96 - 48,
        b = y + rand() * 66 - 33,
        r = rand() * 18 + 14
      oval(c, a, b, r, r, '#c95378')
      oval(c, a, b - 7, r, r, '#f78ba3')
      oval(c, a + 2, b - 16, r * 0.83, r * 0.69, '#ffb4b9')
      for (let k = 0; k < 5; k++) {
        const u = a + rand() * r * 1.6 - r * 0.8,
          v = b - 6 - rand() * r
        oval(c, u, v, 4, 3, k % 2 ? '#fff4d6' : '#ffdde0')
      }
    }
  }
  c.restore()
}

function serving(t: number, i: number) {
  if (i === 1) return 0
  const u = (t / 6 + i * 0.25) % 1
  return smooth(u / 0.14) * smooth((0.45 - u) / 0.14)
}
function picnic(c: Brush, t: number, greeting: number) {
  c.save()
  c.lineCap = 'round'
  c.lineJoin = 'round'
  oval(c, 0, 19, 154, 26, '#21474480')
  path(c, 'M-115 -16H113L146 34H-146Z', '#f35447', ink, 3)
  c.save()
  c.beginPath()
  c.moveTo(-115, -16)
  c.lineTo(113, -16)
  c.lineTo(146, 34)
  c.lineTo(-146, 34)
  c.clip()
  for (let i = -7; i <= 7; i++) line(c, i * 19, -20, i * 24, 36, '#fff3d898', 11)
  for (let y = -11; y < 35; y += 16) line(c, -150, y, 150, y, '#fff3d898', 8)
  c.restore()
  const lift = smooth(greeting * 4) * smooth((2 - greeting) * 3)
  for (const side of [-1, 1]) {
    c.save()
    c.translate(side * 73, 0)
    c.scale(-side, 1)
    const coat = side < 0 ? '#2cb2a5' : '#ed523f'
    oval(c, 6, -3, 29, 13, '#433458', ink, 3)
    box(c, -21, -48, 44, 47, 14, coat, ink, 3)
    path(c, 'M-16 -42L16 -42L4 -25Z', '#fff6bf', ink, 2)
    oval(c, 0, -62, 28, 26, ink)
    oval(c, 4, -58, 24, 21, '#ffd4a2', ink, 2.5)
    path(c, 'M-24 -54Q-25 -91 8 -86Q31 -82 28 -64Q15 -66 3 -75Q-4 -62 -24 -54Z', ink)
    for (const x of [-3, 16]) {
      oval(c, x, -57, 2.3, 3.4, ink)
      oval(c, x + 3, -51, 4, 2.3, '#ff906e')
    }
    path(c, 'M3 -51Q8 -47 12 -51Q8 -41 3 -51', '#b64342')
    if (side === 1) {
      oval(c, -18, -78, 11, 11, ink)
      for (let i = 0; i < 5; i++)
        oval(c, -15 + Math.cos((i * tau) / 5) * 6, -73 + Math.sin((i * tau) / 5) * 6, 4, 4, '#ff8ba3')
      oval(c, -15, -73, 4, 4, '#ffdf54')
    } else {
      oval(c, 1, -81, 26, 14, '#ffc641', ink, 2.5)
      oval(c, 4, -76, 34, 5, '#ffe186', ink, 2.5)
    }
    const arm = -0.5 + lift * (1.55 + 0.46 * Math.cos(greeting * 15))
    const handX = -16 - 32 * Math.cos(arm),
      handY = -31 - 32 * Math.sin(arm)
    line(c, -14, -31, handX, handY, ink, 17)
    line(c, -14, -31, handX, handY, coat, 12)
    oval(c, handX, handY, 8, 8, '#ffd7a2', ink, 2)
    const picked = serving(t, side < 0 ? 0 : 2)
    line(c, 15, -27, 36, -13 - picked * 25, ink, 17)
    line(c, 15, -27, 36, -13 - picked * 25, coat, 12)
    oval(c, 38, -13 - picked * 25, 8, 8, '#ffd7a2', ink, 2)
    c.restore()
  }
  box(c, -36, -17, 72, 26, 4, '#a73939', ink, 3)
  box(c, -35, -21, 70, 12, 4, '#522338', '#fdad5a', 2)
  for (let i = 0; i < 3; i++) {
    const picked = serving(t, i)
    c.save()
    c.translate((i - 1) * (22 + picked * 5), -13 - picked * 26)
    path(c, 'M-10 -5L-4 -16Q0 -22 5 -16L11 -5Q14 2 7 2H-7Q-14 2 -10 -5Z', '#fffce6', ink, 2)
    box(c, -4, -7, 9, 10, 1, '#204348')
    c.restore()
  }
  c.restore()
}

export function summitCard(c: Brush) {
  c.save()
  c.scale(2, 2)
  c.fillStyle = gradient(c, 0, 0, 0, 135, '#6561af', '#ff9e91', '#ffdc91')
  c.fillRect(0, 0, 200, 240)
  halo(c, 147, 62, 56, '#fff99dbc')
  oval(c, 147, 62, 23, 23, '#fffac6')
  mountain(c, 95, 132, 0.51, 0)
  c.fillStyle = gradient(c, 0, 132, 0, 108, '#ffcc84', '#5abdc7', '#3e6689')
  c.fillRect(0, 132, 200, 108)
  c.translate(0, 132)
  c.scale(1, -0.78)
  mountain(c, 95, 0, 0.51, 0)
  c.restore()
  c.save()
  c.scale(2, 2)
  for (let i = 0; i < 18; i++)
    line(c, (i * 81) % 200, 137 + i * 4, 18 + ((i * 81) % 200), 137 + i * 4, '#fff8d1ab', 1)
  c.translate(138, 202)
  c.scale(0.6, 0.6)
  boat(c, 0, 0, 1, 0)
  c.restore()
}

export class Lake {
  constructor(private sound: RailwaySound) {}
  private sky = document.createElement('canvas')
  private trees: HTMLCanvasElement[] = []
  private tree(i: number) {
    if (!this.trees[i]) {
      const tree = document.createElement('canvas')
      tree.width = 850
      tree.height = 960
      const b = tree.getContext('2d')!
      b.scale(2, 2)
      b.translate(160, 454)
      cherry(b, 412 + i * 9)
      this.trees[i] = tree
    }
    return this.trees[i]
  }
  foreground(
    c: Brush,
    width: number,
    height: number,
    d: number,
    t: number,
    view: Framing,
    opacity: number,
    night: number,
  ) {
    const w = (width * 800) / height
    if (!opacity || view.close >= 1) return
    c.save()
    c.scale(height / 800, height / 800)
    c.globalAlpha = opacity * (1 - view.close)
    const base = 640 + (1 - view.far) * 17
    c.fillStyle = gradient(c, 0, base - 50, 0, 220, '#cbde80', '#6eb069', '#326563', '#1e394e')
    c.beginPath()
    c.moveTo(0, 800)
    for (let i = 0; i <= w + 16; i += 16) c.lineTo(i, base - 32 + Math.sin((i + d * 0.25) / 91) * 10)
    c.lineTo(w + 16, 800)
    c.fill()
    const rand = random(93)
    for (let i = 0; i < 132; i++) {
      const x = (((rand() * w - d * 0.25) % w) + w) % w
      const y = base - 12 + rand() * 170
      line(c, x, y, x + 4, y - 9, '#518346', 3)
      oval(c, x + 4, y - 10, 4, 3, i % 3 ? '#ffefac' : '#fc8292')
    }
    const shift = (5870 - d) * 0.13
    const middle = w * 0.5 + shift
    const size = Math.min(1, w / 650)
    for (const side of [-1, 1]) {
      c.save()
      const pos = side < 0 ? w * 0.025 + shift : w * 0.975 + shift
      c.translate(pos, base + 19)
      c.scale(-side * size, size)
      c.drawImage(this.tree(side < 0 ? 0 : 1), -160, -454, 425, 480)
      c.restore()
    }
    c.save()
    c.translate(middle, base)
    c.scale(size, size)
    picnic(c, t, this.greeting)
    c.restore()
    if (night) {
      c.fillStyle = gradient(c, 0, base - 100, 0, 220, '#23174700', '#27235e83')
      c.globalAlpha *= night
      c.fillRect(0, base - 100, w, 310)
    }
    c.restore()
  }

  private canvas = document.createElement('canvas')
  private elapsed = 0
  private greeting = 3
  draw(
    target: Brush,
    width: number,
    height: number,
    d: number,
    t: number,
    opacity: number,
    day: Daylight,
    view: Framing,
    dt: number,
    horn: boolean,
  ) {
    if (d < riverSlope) this.elapsed = 0
    else this.elapsed += dt
    this.greeting = horn ? 0 : this.greeting + dt
    if (!opacity) return
    const scene = this.canvas
    if (scene.width !== target.canvas.width || scene.height !== target.canvas.height) {
      scene.width = target.canvas.width
      scene.height = target.canvas.height
      this.sky.width = scene.width
      this.sky.height = Math.ceil((shore * scene.height) / 800)
    }
    const c = scene.getContext('2d')!
    const w = (width * 800) / height
    c.setTransform(scene.width / w, 0, 0, scene.height / 800, 0, 0)
    const sky = this.sky.getContext('2d')!
    sky.setTransform(scene.width / w, 0, 0, scene.height / 800, 0, 0)
    day.sky(sky, w, 635, t, view.clouds)
    day.constellation(sky, w, 800, t)
    const x = w * (0.53 + (5800 - d) * 0.000012)
    mountain(sky, x, shore, Math.min(0.88, w / 600), day.night)
    farShore(sky, w, d, t, day.night)
    c.drawImage(this.sky, 0, 0, w, shore + 0.5)
    const bx = ((this.elapsed % 14) / 10) * (w + 220) - 110
    reflection(c, this.sky, w, bx, x, t, day.night)
    if (bx > 0 && bx < w && opacity > 0.5 && (t * 3) % tau < dt * 3) this.sound.row()
    boat(c, bx, 341, t, day.night)
    const rand = random(240)
    for (let i = 0; i < 64; i++) {
      const u = (rand() + t * 0.12) % 1
      const px = (((rand() * w - d * 0.18 + t * 17) % w) + w) % w
      c.save()
      c.translate(px + 14 * Math.sin(t + i), u * 620)
      c.rotate(t + i)
      oval(c, 0, 0, 4.4, 2.1, '#ffced9')
      c.restore()
    }
    target.save()
    target.globalAlpha = opacity
    target.drawImage(scene, 0, 0, width, height)
    target.restore()
  }
}
