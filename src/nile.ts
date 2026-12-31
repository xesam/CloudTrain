import { type Brush, box, gradient, halo, line, oval, path, random, tau } from './paint'
import type { Vehicle } from './fleet'
import type { Daylight } from './day'
import type { Framing } from './camera'
import { cabWindows } from './riverbank'
import { riverSlope } from './track'
import { smooth } from './weather'

const ink = '#542838',
  cream = '#ffefbb',
  gold = '#ffbb45'
function pyramid(c: Brush, x: number, y: number, size: number) {
  c.save()
  c.translate(x, y)
  c.scale(size, size)
  path(c, 'M-168 0L0 -132L157 0Z', gradient(c, 0, -132, 0, 132, '#ffed98', '#ffb544', '#e07a37'))
  path(c, 'M0 -132L157 0H-34Z', gradient(c, 0, -132, 0, 132, '#d37047', '#a94643', '#77374d'))
  const rand = random(882)
  for (let j = 1; j < 13; j++) {
    const y = -132 + j * 10
    const edge = -j * 2.58
    line(c, -j * 12.6, y, edge, y, '#ca583768', 1)
    line(c, edge, y, j * 11.8, y, '#ffce7c39', 1)
    for (let i = 0; i < j; i++) {
      const x = (rand() - 0.5) * j * 22
      box(c, x, y - 5, 6, 4, 0, x < edge ? '#ffe99780' : '#71243e3a')
    }
  }
  line(c, -164, -2, 0, -132, '#fff3a6', 2)
  line(c, 0, -132, -34, 0, '#ffd284', 2)
  c.restore()
}

function palm(c: Brush, x: number, y: number, scale: number, breeze: number) {
  c.save()
  c.translate(x, y)
  c.scale(scale, scale)
  path(c, 'M-10 0Q-12 -50 8 -112L17 -112Q0 -42 9 0Z', '#9d4538', ink, 2)
  for (let i = 0; i < 9; i++) {
    const left = -9 + i * i * 0.21
    line(c, left, -i * 11 - 4, left + 10, -i * 11 - 9, '#ed9651', 3)
  }
  c.translate(12, -108)
  c.rotate(0.07 * breeze)
  for (const side of [-1, 1]) {
    c.save()
    c.scale(side, 1)
    for (let j = 0; j < 4; j++) {
      c.save()
      c.rotate(j * 0.48 - 0.91 + side * 0.08 + breeze * 0.05 * side)
      const s = j === 1 ? 1 : 0.83
      c.scale(s, s)
      path(
        c,
        'M0 0Q43 -40 70 15L51 3L53 12L38 2L40 8L26 2L24 7Z',
        j % 2 ? '#1e7668' : '#205953',
        '#294444',
        1.5,
      )
      path(c, 'M0 0Q42 -40 70 15Q41 -16 0 0', j % 2 ? '#97bb50' : '#63a653')
      c.restore()
    }
    for (let i = 0; i < 6; i++)
      oval(c, 10 + (i % 3) * 4, 6 + i * 2, 3.7, 5, i % 2 ? '#ff8c29' : '#af3529', ink, 1)
    c.restore()
  }
  c.restore()
}

function shore(c: Brush, w: number, d: number, night: number, breeze: number) {
  const center = w * 0.3 + (5800 - d) * 0.024 * Math.min(1, w / 760)
  const scale = Math.min(1, w / 560)
  for (let x = -((d * 0.018) % 480) - 240; x < w + 240; x += 480) oval(c, x, 273, 345, 66, '#ffb870')
  pyramid(c, center + 158 * scale, 236, 0.72 * scale)
  pyramid(c, center - 139 * scale, 251, 0.58 * scale)
  pyramid(c, center, 252, scale)
  for (let i = 0; i < 2; i++) {
    const offset = d * (0.042 + 0.025 * i) + i * 230
    for (let x = -(offset % 504); x < w + 315; x += 504) {
      oval(c, x, 278 + i * 13, 314, 44, gradient(c, 0, 231 + i * 13, 0, 42, '#ffdf76', '#ed9043', '#bc5141'))
      oval(c, x + 52, 259 + i * 13, 181, 5, '#ffbd51')
    }
  }
  c.save()
  c.globalAlpha = night * 0.62
  box(c, 0, 0, w, 290, 0, gradient(c, 0, 94, 0, 180, '#26295700', '#302561', '#402761'))
  c.restore()
  const dx = d * 0.16
  for (let i = -1; i <= Math.ceil(w / 390); i++) {
    const x = i * 390 - (dx % 390)
    const rand = random(421 + (i + Math.floor(dx / 390)) * 515)
    oval(c, x + 148, 285, 237, 17, '#326061')
    for (let j = 0; j < 5; j++) {
      const px = x + j * 33,
        y = 266 - rand() * 21
      box(c, px, y, 36, 285 - y, 2, ['#ffd18b', '#eb8861', '#69c9c2'][j % 3], '#934046', 1.6)
      box(c, px + 24, y, 12, 285 - y, 0, '#78354f85')
      box(c, px - 2, y - 3, 40, 5, 1, '#ba5e44')
      for (const u of [6, 16]) {
        box(c, px + u, y + 6, 5, 8, 2, '#572d45')
        if (night) {
          c.save()
          c.globalAlpha = night
          box(c, px + u, y + 6, 5, 8, 2, '#fff697')
          halo(c, px + u, y + 10, 15, '#ffae41b5')
          c.restore()
        }
      }
    }
    for (const u of [0, 175, 216, 310, 348])
      palm(c, x + u, 282, (0.26 + rand() * 0.28) * Math.min(1, w / 590), breeze)
    for (let j = 0; j < 17; j++) oval(c, x + j * 23, 282, 24, 6 + rand() * 9, j % 2 ? '#286761' : '#377950')
  }
}

function water(c: Brush, w: number, d: number, t: number, night: number, wind: number) {
  box(c, 0, 285, w, 515, 0, gradient(c, 0, 285, 0, 490, '#ffd886', '#5ed1c5', '#1697b1', '#244578'))
  c.save()
  c.globalAlpha = night * 0.79
  box(c, 0, 285, w, 515, 0, gradient(c, 0, 285, 0, 435, '#dd8b93', '#4852a0', '#163875', '#211939'))
  c.restore()
  const rand = random(712)
  for (let i = 0; i < w * 0.32; i++) {
    const u = rand() ** 2
    const x = (((rand() * w - d * (0.09 + 0.21 * u) + t * 6) % w) + w) % w
    const y = 287 + u * 510 + 1.5 * Math.sin(i + t * 3)
    const length = (2 + rand() * 24) * (1 + u + wind * 0.42)
    oval(c, x, y, length, 0.6 + u * 2, i % 3 ? '#fff4ab57' : '#1934773d')
    if (i % 8 === 0) oval(c, x + length, y + 2, 6, 1.4, '#fffbde')
  }
}

// A single lateen sail. The foot unfurls from the sloping yard, then the cloth bows.
function felucca(c: Brush, x: number, y: number, s: number, wind: number, t: number, night: number) {
  c.save()
  c.translate(x, y + 2 * Math.sin(t * 2))
  c.scale(s, s)
  for (let i = 0; i < 8; i++) {
    const dx = Math.sin(i + t * 3) * 7
    oval(c, dx, 1 + i * 4, 97 - i * 10, 2, i % 2 ? '#fff5bcad' : '#66274476')
  }
  c.rotate(0.022 * Math.sin(t * 2))
  line(c, 0, -16, 0, -165, ink, 7)
  line(c, 1, -17, 1, -164, gold, 3)
  line(c, 3, -157, 100, -32, '#713543', 1.8)
  line(c, -97, -31, 45, -221, ink, 6)
  line(c, -97, -32, 45, -222, '#ffbf59', 2)
  const edge = -49 + 138 * wind
  const bow = 46 + wind * (1 + Math.sin(4 * t) * 3)
  path(
    c,
    `M-80 -51L39 -209 Q${edge + bow} -114 ${edge} -52 Q${edge * 0.32 - 25} -35 -80 -51Z`,
    gradient(c, 0, -172, 60, 118, '#fff6bd', '#ffffea', '#ffd480'),
    '#973e35',
    2.5,
  )
  path(
    c,
    `M-78 -52Q${edge * 0.32 - 25} -37 ${edge - 1} -53 L${edge} -65 Q${edge * 0.36 - 26} -49 -70 -63Z`,
    '#e05632',
  )
  for (const u of [0.28, 0.59]) {
    const seam = -77 + (edge + 77) * u
    path(c, `M39 -206Q${-35 + (edge + bow + 35) * u} -101 ${seam} -51`, 'transparent', '#ce86488f', 1.8)
  }
  path(
    c,
    `M45 -220q${14 + wind * 12} ${8 * Math.sin(t * 5)} ${22 + wind * 24} ${24 - wind * 19} L40 -203Z`,
    '#ef4735',
    ink,
    1.8,
  )
  path(
    c,
    'M-114 -37Q-6 -13 116 -47Q91 7 34 0H-61Q-97 1 -114 -37Z',
    gradient(c, 0, -36, 0, 36, '#ff9e32', '#d64732', '#7e2939'),
    ink,
    4,
  )
  path(c, 'M-110 -34Q0 -9 112 -43L106 -33Q-1 -3 -104 -25Z', cream)
  path(c, 'M-91 -15Q0 0 95 -23L84 -14Q0 4 -80 -8Z', '#2cd2c8')
  for (let i = -3; i <= 3; i++) oval(c, i * 20, -11 - i * i * 0.73, 3, 3, gold, ink, 1.4)
  halo(c, -96, -44, 16 + night * 26, '#ffb029ca')
  box(c, -100, -51, 9, 14, 3, cream, ink, 2)
  c.restore()
}

export function nileCard(c: Brush) {
  c.save()
  c.scale(2, 2)
  box(c, 0, 0, 200, 240, 0, gradient(c, 0, 0, 0, 145, '#715aa3', '#ff9280', '#ffe491'))
  halo(c, 120, 79, 85, '#ffeb83')
  oval(c, 120, 79, 30, 30, '#fffbc4')
  pyramid(c, 115, 133, 0.39)
  pyramid(c, 63, 142, 0.64)
  oval(c, 120, 151, 154, 25, '#ffb552')
  palm(c, 16, 159, 0.53, 0.5)
  box(c, 0, 154, 200, 86, 0, gradient(c, 0, 154, 0, 86, '#ffda88', '#44cdca', '#3476a4'))
  felucca(c, 123, 203, 0.59, 1, 1, 0)
  c.restore()
}

function dates(c: Brush, x: number, y: number) {
  c.save()
  c.translate(x, y)
  for (let i = 0; i < 12; i++) {
    const u = ((i % 5) - 2) * 9 + (i >= 10 ? 13 : 0)
    const v = -22 - Math.floor(i / 5) * 6
    oval(c, u, v, 5, 7, i % 3 ? '#9c3624' : '#ee682b', ink, 1.6)
    oval(c, u - 1, v - 3, 2, 2, '#ffb65a')
  }
  path(c, 'M-25 -23L-19 0H19L25 -23Z', gradient(c, -24, 0, 46, 0, '#b45428', gold, '#b55426'), ink, 3)
  for (let i = -2; i <= 2; i++) line(c, i * 10, -21, i * 8, -2, '#984620', 2)
  for (const y of [-22, -13, -5]) line(c, -20 - y * 0.2, y, 20 + y * 0.2, y, '#ffdd7a', 3)
  c.restore()
}

function porter(c: Brush, x: number, y: number, side: number, handX: number, handY: number, wave: number) {
  c.save()
  c.translate(x, y)
  c.scale(side, 1)
  const coat = side === 1 ? '#20afae' : '#fc7140'
  for (const x of [-11, 11]) oval(c, x, 0, 10, 5, ink)
  c.save()
  c.rotate((handX - 19) * 0.004)
  path(c, 'M-21 -5L-16 -43Q-15 -60 0 -60Q16 -60 17 -46L22 -5Z', coat, ink, 3)
  line(c, -16, -13, 18, -13, cream, 3)
  line(c, 0, -53, 0, -33, cream, 3)
  const face = '#c77042'
  oval(c, 1, -73, 24, 23, face, ink, 3)
  oval(c, -20, -66, 6, 7, face, ink, 2)
  for (const x of [-4, 14]) {
    oval(c, x, -73, 3.1, 4.5, ink)
    oval(c, x + 1, -75, 1.2, 1.2, cream)
  }
  oval(c, -10, -65, 4, 2.6, '#fb9263')
  path(c, 'M3 -64Q8 -58 13 -65', 'transparent', ink, 2)
  path(c, 'M-23 -65Q-33 -95 -12 -99Q19 -108 26 -80Q7 -78 -13 -84Z', side === 1 ? cream : '#39b6bb', ink, 3)
  path(c, 'M-25 -79Q-8 -90 21 -89', 'transparent', side === 1 ? '#e08446' : '#fff2ae', 4)
  c.restore()
  for (const arm of [-1, 1]) {
    const dx = arm < 0 ? -22 - wave * (16 + 7 * Math.sin(16 * wave)) : handX
    const dy = arm < 0 ? -24 - 50 * wave : handY
    line(c, arm * 13, -46, dx, dy, ink, 16)
    line(c, arm * 13, -46, dx, dy, coat, 11)
    oval(c, dx, dy, 7, 7, face, ink, 2.5)
  }
  c.restore()
}

function stall(c: Brush, x: number, night: number) {
  c.save()
  c.translate(x, 0)
  for (const u of [-76, 76]) box(c, u - 4, -123, 9, 127, 2, '#ae5034', ink, 3)
  for (let i = -4; i <= 4; i++) {
    c.save()
    c.translate(i * 22, 0)
    path(
      c,
      `M-11 -117L${-10 - i * 4} -149h20L11 -117V-107Q0 -94 -11 -107Z`,
      i % 2 ? cream : '#da3842',
      ink,
      2,
    )
    c.restore()
  }
  line(c, -80, -148, 80, -148, ink, 4)
  for (const x of [-50, 12, 56]) dates(c, x, -30)
  box(c, -92, -34, 184, 38, 3, '#924032', ink, 3)
  box(c, -98, -36, 196, 10, 3, '#f29648', ink, 3)
  for (let i = -3; i <= 3; i++) {
    c.save()
    c.translate(i * 24, -12)
    path(c, 'M-11 0L0 -10L11 0L0 10Z', '#3da69c', cream, 2)
    c.restore()
  }
  halo(c, 0, -79, 34 + night * 46, '#ffa83bc2')
  line(c, 0, -100, 0, -86, ink, 2)
  box(c, -8, -87, 16, 22, 6, '#ffe784', ink, 2)
  c.restore()
}

function market(c: Brush, t: number, wave: number, breeze: number, night: number) {
  palm(c, 338, 0, 1.08, breeze)
  palm(c, 384, 0, 0.87, breeze)
  stall(c, 214, night)
  // Two pairs of hands take turns supporting one basket across the gap.
  const phase = (t % 5) / 5
  const lift = smooth(phase / 0.22)
  const pass = smooth((phase - 0.2) / 0.42)
  const lower = smooth((phase - 0.62) / 0.22)
  const bob = 2 * Math.sin(2 * t)
  const basketX = -35 + pass * 52
  const basketY = -9 - 29 * lift + 37 * lower + bob * (1 - pass)
  const giving = 1 - smooth((pass - 0.5) * 2)
  const taking = smooth(pass * 2)
  c.save()
  c.translate(-69, 9 + bob)
  for (const u of [-98, -50]) dates(c, u, -17)
  porter(c, 0, -17, 1, 19 + giving * (basketX + 33), -23 + giving * (basketY + 24 - bob), wave)
  path(c, 'M-155 -36Q-81 -9 65 -32Q54 8 42 12H-100Q-132 6 -155 -36Z', '#974134', ink, 4)
  path(c, 'M-149 -31Q-75 -4 60 -28L56 -19Q-69 2 -141 -19Z', '#f5b650')
  line(c, -108, -7, 42, -7, '#339fa3', 5)
  c.restore()
  porter(c, 52, -3, -1, 19 + taking * (16 - basketX), -23 + taking * (basketY + 19), wave)
  dates(c, 119, -1)
  c.save()
  c.globalAlpha *= smooth(phase / 0.08) * smooth((1 - phase) / 0.13)
  dates(c, basketX, basketY)
  c.restore()
}

export class Nile {
  private scene = document.createElement('canvas')
  private elapsed = 0
  private angle = 0
  private waveAge = Infinity
  private wind = 0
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
    if (!opacity) return
    // The breeze crosses the cab first. Train speed only determines where we stop.
    this.elapsed = d < riverSlope ? 0 : this.elapsed + dt
    this.waveAge = horn ? 0 : this.waveAge + dt
    const gust = (time: number) => smooth((time - 1.4) / 1.35) * smooth((6.7 - time) / 1.7)
    const phase = this.elapsed % 10
    this.wind = gust(phase)
    this.angle = (this.angle + dt * this.wind * 5.3) % tau
    const sail = gust(phase - 0.85)
    const w = (width * 800) / height
    const scene = this.scene
    if (scene.width !== target.canvas.width || scene.height !== target.canvas.height) {
      scene.width = target.canvas.width
      scene.height = target.canvas.height
    }
    const c = scene.getContext('2d')!
    c.setTransform(scene.width / w, 0, 0, scene.height / 800, 0, 0)
    c.lineJoin = 'round'
    c.lineCap = 'round'
    day.sky(c, w, 640, t, view.clouds)
    day.constellation(c, w, 800, t)
    shore(c, w, d, day.night, this.wind)
    water(c, w, d, t, day.night, sail)
    const size = Math.min(1.04, w / 650)
    const x = w * 0.64 + (5800 - d) * 0.028 * size + 7 * Math.sin(t * 0.84)
    felucca(c, x - w * 0.43, 315, size * 0.32, sail, t + 2, day.night)
    felucca(c, x, 355, size, sail, t, day.night)
    target.save()
    target.globalAlpha = opacity
    target.drawImage(scene, 0, 0, width, height)
    target.restore()
  }
  cab(c: Brush, v: Vehicle, opacity: number) {
    if (!opacity) return
    const [x, y] = cabWindows[v.type]
    c.globalAlpha = opacity
    c.translate(x, y)
    line(c, 0, 0, 39, -94, ink, 9)
    line(c, 0, 0, 39, -94, gold, 5)
    c.translate(39, -94)
    c.rotate(this.angle)
    for (let i = 0; i < 4; i++) {
      c.rotate(Math.PI / 2)
      path(c, 'M0 0L-42 -43Q-13 -51 0 -42Q12 -28 0 0Z', '#1879f2', '#173666', 3)
      path(c, 'M0 0L-42 -43L-6 -30Z', '#7beeff', '#173666', 2)
      line(c, -32, -41, -10, -42, '#ffffff', 3)
    }
    oval(c, 0, 0, 11, 11, '#ff981e', ink, 3)
    oval(c, -2, -2, 5, 5, cream)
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
    if (!opacity || view.close >= 1) return
    const w = (800 * width) / height
    c.save()
    c.scale(height / 800, height / 800)
    c.globalAlpha = opacity * (1 - view.close)
    c.lineJoin = 'round'
    c.lineCap = 'round'
    const y = 660 + 21 * (1 - view.far)
    const x = w * 0.46 + (5800 - d) * 0.095 * Math.min(1, w / 860)
    c.translate(x, y)
    const scale = Math.min(0.72 + 0.28 * view.far, w / 715)
    c.scale(scale, scale)
    const edge = (w + 650) / scale
    box(c, -edge, 32, edge * 2, 800 / scale, 0, gradient(c, 0, 32, 0, 120, '#ffcb70', '#ba5240', '#6a3140'))
    box(c, 0, 0, edge, 58, 0, '#994631', ink, 3)
    for (let i = 0; i < 3; i++) line(c, 0, 6 + 18 * i, edge, 6 + 18 * i, '#e28548', 5)
    for (let i = 0; i < edge; i += 95) box(c, i, -3, 13, 64, 3, '#6f3837', ink, 2)
    palm(c, -347, 45, 1.03, this.wind)
    palm(c, -268, 55, 1.38, this.wind)
    const wave = smooth(this.waveAge / 0.35) * smooth((2.5 - this.waveAge) / 0.55)
    market(c, t, wave, this.wind, night)
    c.globalAlpha *= night * 0.3
    box(c, -edge, 32, edge * 2, 800 / scale, 0, '#302551')
    c.restore()
  }
}
