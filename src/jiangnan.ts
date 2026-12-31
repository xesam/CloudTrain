import { lotus, shelter, mist, fallingLeaves, windowLeaf, rainbow } from './riverbank'
import { SnowCountry } from './snow'
import type { Almanac, Season } from './almanac'
import type { RailwaySound } from './sound'
import type { Junctions } from './junction'
import type { Vehicle } from './fleet'
import type { Daylight } from './day'
import type { Framing } from './camera'
import { box, fill, gradient, halo, line, oval, path, random, tau, type Brush } from './paint'
import { smooth } from './weather'

const ink = '#46283c',
  ivory = '#fff1ca',
  gold = '#ffc955'
const shore = 300
const tileWidth = 1536

function house(c: Brush, x: number, size: number, upstairs: boolean, season: Season) {
  c.save()
  c.translate(x, shore - 8)
  c.scale(size, size)
  const wall = gradient(c, 0, -50, 0, 50, '#c5a29c', '#fff1d7', '#ffdaaa')
  for (let row = 0; row <= Number(upstairs); row++) {
    box(c, -54, -52, 108, 53, 0, wall, '#77505a', 2)
    box(c, -54, -51, 27, 51, 0, '#bc8480')
    for (const u of [-49, -26, 50]) line(c, u, 0, u, -52, '#72404a', 4)
    for (const u of [-17, 6, 29]) {
      box(c, u, -34, 14, 22, 1, '#ffcf75', ink, 3)
      line(c, u + 7, -34, u + 7, -12, '#7e4440', 2)
      line(c, u, -27, u + 14, -27, '#7e4440', 2)
      halo(c, u + 7, -22, 24, '#ffb63380')
    }
    if (row) {
      line(c, -28, -13, 53, -13, '#7d4147', 4)
      for (let u = -27; u < 54; u += 8) line(c, u, -13, u, 0, ink, 2)
    }
    path(
      c,
      'M-68 -52 Q-45 -46 -29 -76 H40 Q49 -51 67 -56 Q62 -41 -4 -42 Q-58 -41 -68 -52',
      gradient(c, 0, -76, 0, 34, '#272541', '#675773', '#28263d'),
      ink,
      2,
    )
    for (let i = -5; i <= 5; i++) line(c, i * 6 + 6, -73, i * 10, -48, '#aca1ae75', 1.6)
    path(c, 'M-37 -80 Q1 -75 46 -80 L41 -73 H-32Z', '#352842')
    if (season === '冬天')
      path(
        c,
        'M-69 -54Q-36 -52 -30 -80L33 -80Q41 -49 68 -55Q49 -36 13 -49Q-25 -39 -69 -54',
        gradient(c, 0, -77, 0, 32, '#fffdf6', '#e4f4ff', '#c5d9ff'),
      )
    c.translate(0, -50)
  }
  c.restore()
}

function tree(
  c: Brush,
  x: number,
  y: number,
  s: number,
  kind: 'willow' | 'peach' | 'ginkgo',
  season: Season = '春天',
) {
  const rand = random(Math.round(x * 177))
  const colors =
    season === '秋天'
      ? ['#b35131', '#e38721', '#ffc833', '#fff492']
      : season === '夏天'
        ? ['#165950', '#218564', '#62ba60', '#d1ea83']
        : kind === 'peach'
          ? ['#ac5663', '#e58186', '#ffb197', '#ffe0b7']
          : kind === 'willow'
            ? ['#24565a', '#3e7d66', '#86ad61', '#c4cd68']
            : ['#52754b', '#8aaa47', '#c4d452', '#ffdd6c']
  c.save()
  c.translate(x, y)
  c.scale(s, s)
  path(c, 'M-12 1Q3 -15 -7 -57L-27 -89L-3 -69L9 -106L4 -62L30 -78Q0 -52 10 1Z', '#67404a')
  if (season === '冬天') {
    for (const sign of [-1, 1]) {
      c.save()
      c.scale(sign, 1)
      for (let i = 0; i < 4; i++) {
        const end = 48 - i * 12,
          y = -74 - i * 20
        line(c, 0, -39 - i * 11, end, y, '#553342', 5)
        line(c, end, y, end - 2, y - 15, '#553342', 2)
        line(c, end * 0.65, y + 10, end + 8, y + 8, '#553342', 3)
        oval(c, end * 0.81, y + 5, 13, 4, '#f5fcff')
        oval(c, end, y - 14, 7, 3, '#fffdf2')
      }
      c.restore()
    }
    c.restore()
    return
  }
  for (let i = 0; i < 50; i++) {
    const a = rand() * tau,
      r = Math.sqrt(rand())
    const u = Math.cos(a) * r * 42,
      v = Math.sin(a) * r * 32 - 91
    const size = rand() * 16 + 10
    oval(c, u, v, size, size * 0.94, colors[Math.min(2, Math.floor((-v - 55) / 28))])
    for (let n = 0; n < 7; n++)
      oval(
        c,
        u + rand() * size,
        v - rand() * size,
        1 + rand() * 4,
        2 + rand() * 3,
        colors[rand() < 0.5 ? 2 : 3],
      )
  }
  if (kind === 'willow')
    for (let n = 0; n < 38; n++) {
      const u = rand() * 116 - 58,
        end = rand() * 55 - 50
      for (let v = -96; v < end; v += 4) {
        const left = u + 6 * Math.sin(v * 0.044 + n * 0.05)
        oval(c, left, v, 1.8, 4.5, colors[(n % 3) + 1])
      }
    }
  c.restore()
}

// Draw the roof tiles and leaves once. The reflected bank is sampled in shifting strips.
function village(season: Season) {
  const tile = document.createElement('canvas')
  tile.width = tileWidth * 2
  tile.height = shore * 2
  const c = tile.getContext('2d')!
  c.scale(2, 2)
  const rand = random(31)
  for (let i = 0; i < 36; i++) oval(c, rand() * tileWidth, 285, 50, 20 + rand() * 45, '#596e6b')
  for (let i = 0; i < 17; i++) house(c, 42 + i * 90, 0.54 + rand() * 0.3, rand() > 0.4, season)
  for (const x of [78, 465, 818, 1275]) tree(c, x, 291, 0.9, 'peach', season)
  for (const x of [196, 290, 378, 639, 732, 963, 1064, 1152, 1430])
    house(c, x, 0.81 + rand() * 0.2, x % 3 !== 0, season)
  for (const x of [96, 544, 893, 1343]) tree(c, x, shore, 0.77 + rand() * 0.35, 'willow', season)
  for (let i = 0; i < 2; i++)
    for (let x = -i * 15; x < tileWidth; x += 32)
      box(c, x, 288 + 6 * i, 32, 6, 1, i ? '#735054' : '#bd846a', '#704557', 1)
  return tile
}

function valley(c: Brush, w: number, d: number) {
  for (let i = 0; i < 3; i++) {
    const offset = d * (0.009 + i * 0.018)
    c.beginPath()
    c.moveTo(0, shore)
    for (let x = 0; x < w + 5; x += 4) {
      const u = x + offset + 390 * i
      const y =
        178 +
        i * 43 +
        24 * Math.sin(u * 0.018) +
        19 * Math.sin(u * 0.032) +
        8 * Math.cos(u * 0.067) +
        2 * Math.sin(u * 0.48)
      c.lineTo(x, y)
    }
    c.lineTo(w + 5, shore)
    fill(
      c,
      gradient(
        c,
        0,
        134 + i * 42,
        0,
        112,
        ...[
          ['#af7399', '#ffc29f'],
          ['#8c6491', '#e5a595'],
          ['#506c77', '#e6b88a'],
        ][i],
      ),
    )
    if (i === 2)
      for (let k = 0; k < 7; k++) {
        c.beginPath()
        for (let x = 0; x < w + 6; x += 6)
          c.lineTo(
            x,
            shore - 48 + k * 7 + Math.sin((x + offset) * 0.025) * 10 + 8 * Math.sin((x + offset) * 0.007),
          )
        c.strokeStyle = k % 2 ? '#efd385' : '#93af65'
        c.lineWidth = 5
        c.stroke()
      }
  }
}

function stoneBridge(c: Brush, season: Season) {
  path(
    c,
    'M-161 0 Q0 -212 161 0 H86 A86 79 0 0 0 -86 0Z',
    gradient(c, 0, -106, 0, 106, '#ffe4ad', '#c4836a', '#704355'),
    ink,
    3,
  )
  c.beginPath()
  c.ellipse(0, 0, 90, 83, 0, Math.PI, tau)
  c.strokeStyle = '#ffcb86'
  c.lineWidth = 5
  c.stroke()
  for (let i = 0; i <= 22; i++) {
    const a = (i * Math.PI) / 22
    line(c, 93 * Math.cos(a), -86 * Math.sin(a), 102 * Math.cos(a), -95 * Math.sin(a), '#95545c', 2)
  }
  for (let i = -10; i <= 10; i++) {
    const x = i * 15,
      y = -106 + 106 * (x / 161) ** 2
    line(c, x, y, x, y - 17, ink, 4)
    oval(c, x, y - 18, 3.5, 3.5, ivory, ink, 1)
  }
  c.beginPath()
  c.moveTo(-157, -16)
  c.quadraticCurveTo(0, -218, 157, -16)
  c.strokeStyle = season === '冬天' ? '#fffef2' : '#774450'
  c.lineWidth = season === '冬天' ? 10 : 4
  c.stroke()
}

function pier(c: Brush, t: number, rain: number, season: Season) {
  tree(c, -188, 0, 1.16, 'ginkgo', season)
  for (const x of [-249, -197, -146]) {
    box(c, x, -15, 8, 36, 2, ink)
    line(c, x, -8, x + 8, -8, gold, 3)
  }
  box(c, -270, -3, 151, 12, 2, '#a86042', ink, 3)
  if (season === '秋天' && rain < 0.08) {
    for (const x of [-175, -144]) {
      oval(c, x, -9, 16, 6, '#bf6434', ink, 1.8)
      oval(c, x, -12, 16, 5, gold, ink, 1)
      for (let j = 0; j < 10; j++) oval(c, x + 11 * Math.cos(j * 2), -14 + 3 * Math.sin(j), 2, 1.5, '#fff292')
    }
  }
  const u = -222 + 11 * Math.sin(t * 0.55)
  path(c, `M${u - 8} -3 l5 -25 h7 l7 25Z`, '#db4e44', ink, 2)
  oval(c, u, -30, 7, 8, '#ffcb96', ink, 2)
  if (rain > 0.08) {
    line(c, u + 5, -17, u + 5, -55, ink, 2)
    c.save()
    c.translate(u + 5, -52)
    c.scale(smooth(rain / 0.38), 1)
    path(c, 'M-25 12Q0 -14 25 12 Q0 8 -25 12', '#f54b43', ink, 2)
    path(c, 'M-14 10Q0 -12 12 10Q-2 6 -14 10', '#ff9964')
    c.restore()
  }
}

function passenger(c: Brush, t: number, age: number, spin: number) {
  const lift = smooth((age - 0.1) / 0.38) * smooth((1.85 - age) / 0.6)
  const turn = smooth(age / 0.18) * smooth((2.1 - age) / 0.42)
  c.save()
  c.translate(-38, -14)
  const wave = turn * Math.sin(age * 13)
  line(c, 7, -13, 22 + 5 * wave, -11 - 15 * turn, ink, 10)
  line(c, 7, -13, 22 + 5 * wave, -11 - 15 * turn, gold, 6)
  oval(c, 22 + 5 * wave, -11 - 15 * turn, 4, 5, '#ffbd88', ink, 1.5)
  path(c, 'M-16 0L-9 -22H9L15 0Z', gold, ink, 2)
  oval(c, 0, -32, 17, 16, '#ffce9a', ink, 2)
  for (const side of [-1, 1]) {
    const x = side * 6 - 4 + turn * 4
    oval(c, x, -32, 1.9, 2.7, ink)
    oval(c, x * 1.6, -27, 3.3, 2.1, '#f8806b')
  }
  path(c, 'M-4 -27Q0 -25 4 -27Q0 -19 -4 -27', ink)
  path(
    c,
    'M-22 -36Q-18 -41 -16 -48Q0 -66 16 -48L22 -36Z',
    gradient(c, 0, -55, 0, 19, '#fff293', '#ffac14'),
    ink,
    2,
  )
  box(c, -23, -39, 46, 5, 2, gold, ink, 1.5)
  line(c, -8, -46, 0, -50, ivory, 2.5)
  const y = -30 - 39 * lift,
    x = -44 + 6 * lift
  line(c, -9, -14, x, y, ink, 4)
  line(c, -9, -14, x, y, ivory, 1.8)
  oval(c, -17, -17 - 10 * lift, 5, 5, '#ffbc84', ink, 1.5)
  c.translate(x, y)
  halo(c, 0, 0, 33 + lift * 15, '#ffde8695')
  c.rotate(spin)
  for (let i = 0; i < 4; i++) {
    path(c, 'M0 0Q-6 -10 -18 -14L-5 -18Q4 -17 0 0', '#fa2838', '#9a2039', 1.4)
    path(c, 'M-18 -14L-4 -12L0 0Z', '#ff7360')
    c.rotate(Math.PI / 2)
  }
  oval(c, 0, 0, 4, 4, '#ffeb64', ink, 1.5)
  c.restore()
  if (lift > 0.2) {
    c.save()
    c.translate(-39, -82 - 5 * Math.sin(t * 5))
    c.scale(lift, lift)
    path(c, 'M0 7C-22 -6 -6 -13 0 -6C7 -14 21 -6 0 7', '#ff486b', ivory, 2)
    c.restore()
  }
}

function skiff(c: Brush, t: number, age: number, spin: number) {
  oval(c, 0, 3, 90, 5, '#51345077')
  line(c, -100, 3, 85, 3, '#fff0b4', 2)
  line(c, 57, -30, 99 + 14 * Math.sin(t * 2.8), 6, ink, 5)
  line(c, 57, -30, 99 + 14 * Math.sin(t * 2.8), 6, '#c97f4e', 2)
  box(c, -11, -46, 73, 33, 2, '#85403a', ink, 3)
  for (let x = -5; x < 59; x += 11)
    box(c, x, -41, 8, 22, 2, gradient(c, 0, -41, 0, 22, ivory, gold), ink, 1.5)
  path(c, 'M-18 -44L-6 -56H52L70 -44Z', '#373049', ink, 2)
  for (let i = 0; i < 8; i++) line(c, i * 8 - 5, -55, i * 10 - 12, -45, '#71607a', 2)
  halo(c, 63, -34, 32, '#ffae32c0')
  oval(c, 63, -34, 5, 8, '#ff9933', ink, 1.5)
  passenger(c, t, age, spin)
  path(
    c,
    'M-87 -20Q-44 -12 59 -16L84 -23L69 -2H-63Z',
    gradient(c, 0, -19, 0, 17, '#cc7340', '#702e36', '#422037'),
    ink,
    3,
  )
  line(c, -78, -15, 72, -15, gold, 2)
}

function egret(c: Brush, t: number) {
  line(c, -14, 0, -38, 5, ink, 2)
  oval(c, -4, 0, 18, 6, ivory)
  path(c, 'M2 2Q18 4 19 -12L31 -16Q14 -26 13 -11Q12 -5 -2 -6Z', ivory)
  path(c, 'M24 -18L44 -15L24 -14', gold)
  oval(c, 21, -17, 1.6, 1.6, ink)
  c.scale(1, Math.sin(t * 6))
  path(c, 'M8 0Q5 -32 -36 -37Q-21 -28 -25 -25L-31 -26Q-14 -1 8 0', ivory, '#ceb8af', 1)
}

export class Jiangnan {
  private bank?: HTMLCanvasElement
  private scene?: HTMLCanvasElement
  private emergence = 0
  private takeoff = 0
  private age = 3
  private spin = 0
  private stroke = 0
  rain = 0
  readonly winter = new SnowCountry()
  private fog = 0
  private summerRain = 0
  private clearing = 0
  private leafAge = 0
  private drift = 0
  private season: Season = '春天'
  constructor(private readonly sound: RailwaySound) {}

  update(
    { branchAt: d, branchView: opacity }: Junctions,
    dt: number,
    blast: boolean,
    book: Almanac,
    speed: number,
  ) {
    if (this.season !== book.season) this.bank = undefined
    this.season = book.season
    const summer = book.season === '夏天'
    const winter = book.season === '冬天'
    const natural = book.sky === '自然'
    const shower = smooth((d - 830) / 1800) * smooth((7550 - d) / 2200)
    const strength = summer ? 0.95 : book.season === '秋天' ? 0.32 : 0.46
    this.rain = book.sky === '下雨' ? strength : natural && !winter ? strength * shower : 0
    this.fog = book.sky === '起雾' ? 1 : natural && winter ? smooth((5300 - d) / 2700) : 0
    const snow =
      book.sky === '下雪' ? 1 : natural && winter ? smooth((d - 3400) / 2100) * smooth((10500 - d) / 1700) : 0
    this.winter.river(dt, snow * opacity, blast)
    if (summer && this.rain > 0.3 && opacity > 0.8) {
      if (this.clearing) this.summerRain = 0
      const before = this.summerRain
      this.summerRain += dt
      if (before < 1.6 && this.summerRain >= 1.6) this.sound.thunder()
      this.clearing = 0
    } else if (!summer || d < 0 || this.fog) {
      this.clearing = this.summerRain = 0
    } else if (this.summerRain) this.clearing += dt
    if (book.season !== '秋天' || d < 3200) {
      this.leafAge = this.drift = 0
    } else {
      this.leafAge += dt
      if (this.leafAge > 2.4 && (speed > 0.57 || this.drift)) this.drift += (120 + 540 * speed) * dt
    }
    if (d < 0) this.takeoff = 0
    else if (this.takeoff || (d > 400 && blast)) this.takeoff += dt
    this.emergence = d < 2900 ? 0 : Math.min(1, this.emergence + dt / 2.2)
    this.age += dt
    if (!this.emergence) this.age = 3
    else if (blast && this.age >= 2.1) this.age = 0
    this.spin += dt * (0.55 + 13 * smooth(this.age / 0.38) * smooth((1.85 - this.age) / 0.9))
    this.stroke += dt
    if (this.stroke > tau / 2.8) {
      this.stroke -= tau / 2.8
      if (d > 2000 && d < 8800) this.sound.row()
    }
  }
  cab(c: Brush, vehicle: Vehicle) {
    if (this.leafAge && this.drift < 2800) windowLeaf(c, vehicle, this.leafAge, this.drift)
  }
  draw(
    target: Brush,
    width: number,
    height: number,
    d: number,
    t: number,
    daylight: Daylight,
    view: Framing,
    opacity: number,
  ) {
    if (!opacity) return
    const w = (width * 800) / height
    // Compose the whole sky and river together only while crossing the cloud layer.
    let c = target
    if (opacity < 1) {
      const scene = (this.scene ??= document.createElement('canvas'))
      const scale = Math.min(1.5, (height * devicePixelRatio) / 800, 2400 / w)
      if (scene.width !== Math.ceil(w * scale) || scene.height !== Math.ceil(800 * scale)) {
        scene.width = Math.ceil(w * scale)
        scene.height = Math.ceil(800 * scale)
      }
      c = scene.getContext('2d')!
      c.setTransform(scene.width / w, 0, 0, scene.height / 800, 0, 0)
    }
    c.save()
    if (c === target) c.scale(height / 800, height / 800)
    daylight.sky(c, w, 800, t, view.clouds)
    daylight.constellation(c, w, 800, t)
    const { night } = daylight
    c.fillStyle = gradient(c, 0, 0, 0, 240, '#dba3bd00', '#ffc8a956', '#ffd18a')
    c.fillRect(0, 0, w + 1, shore)
    valley(c, w, d)
    c.fillStyle = gradient(c, 0, shore, 0, 500, '#ffd396', '#78b6ae', '#428b90', '#305a72', '#273350')
    c.fillRect(0, shore, w + 1, 501)
    if (this.season === '夏天') rainbow(c, w, smooth(this.clearing / 2.8) * smooth((11 - this.clearing) / 3))
    const bank = (this.bank ??= village(this.season))
    const town = smooth((d - 1150) / 2000) * smooth((10500 - d) / 2000)
    const bridgeX = w * 0.64 + (4600 - d) * 0.19
    c.save()
    c.globalAlpha = town
    for (let x = -((d * 0.19) % tileWidth); x < w; x += tileWidth) {
      c.drawImage(bank, x, 0, tileWidth + 0.5, shore)
      for (let y = 0; y < 80; y += 4) {
        c.globalAlpha = 0.45 * town * (1 - y / 80)
        c.drawImage(
          bank,
          0,
          2 * (shore - y - 4),
          bank.width,
          8,
          x + 5 * Math.sin(t * 2.6 + y),
          shore + y,
          tileWidth + 0.5,
          4,
        )
      }
      c.globalAlpha = town
    }
    c.restore()
    c.save()
    c.translate(bridgeX, shore + 6)
    c.save()
    c.scale(1, -0.8)
    c.globalAlpha = 0.38 * town
    stoneBridge(c, this.season)
    c.restore()
    c.globalAlpha = town
    stoneBridge(c, this.season)
    pier(c, t, this.rain, this.season)
    c.restore()
    c.save()
    c.globalAlpha = night * 0.51
    c.fillStyle = gradient(c, 0, 55, 0, 120, '#18194200', '#181942')
    c.fillRect(0, 0, w + 1, 801)
    c.globalAlpha = this.rain * 0.33
    c.fillStyle = gradient(c, 0, 0, 0, 180, '#819bb400', '#819bb4')
    c.fillRect(0, 0, w + 1, 801)
    c.restore()
    for (let x = -((d * 0.19) % tileWidth); x < w; x += tileWidth) {
      for (const windowX of [196, 290, 378, 639, 732, 963, 1064, 1152, 1430]) {
        const u = x + windowX
        if (u < -60 || u > w + 60 || Math.abs(u - bridgeX) < 155) continue
        c.globalAlpha = town
        halo(c, u, 268, 48, '#ffb63162')
        oval(c, u - 25, 265, 4, 7, '#ff9241', ink, 1)
        for (let i = 0; i < 3; i++) box(c, u - 10 + 20 * i, 262, 8, 13, 1, '#ffe39a')
        for (let i = 0; i < 8; i++)
          line(
            c,
            u - 10 + Math.sin(i + t) * 8,
            310 + i * 6,
            u + 8 + Math.sin(i + t) * 8,
            310 + i * 6,
            '#ffde8496',
            2,
          )
      }
    }
    c.globalAlpha = town
    for (const side of [-1, 1]) {
      const x = bridgeX + side * 120
      halo(c, x, 239, 53, '#ffb747ec')
      oval(c, x, 239, 6, 9, gold, ink, 1.5)
    }
    c.globalAlpha = 1
    mist(c, w, t, this.fog)
    if (this.season === '秋天') fallingLeaves(c, w, d, t)
    if (this.season === '夏天') {
      for (let i = Math.floor((d * 0.14) / 138); i * 138 < w + d * 0.14 + 50; i++) {
        const x = i * 138 - d * 0.14
        lotus(c, x, 331 + 8 * Math.sin(i * 7), 0.7, t, i % 3 === 0)
      }
      c.save()
      c.translate(w * 0.22, 393)
      shelter(c, t, this.summerRain ? smooth(this.clearing / 1.45) : 1)
      c.restore()
    }
    const rand = random(187)
    for (let i = 0; i < 230; i++) {
      const y = shore + rand() * 450
      const x = (((rand() * w * 2 - d * (y - 200) * 0.001) % w) + w) % w
      line(c, x, y, x + rand() * 27, y, i % 3 ? '#e8ffec51' : '#ffdc9488', 1 + rand() * 2)
      if (i < 90 && this.rain) {
        const f = (t * 1.2 + i * 0.371) % 1
        c.globalAlpha = this.rain * (1 - f)
        oval(c, x, y, 18 * f, 5 * f, 'transparent', '#edffff', 1.5)
        c.globalAlpha = 1
      }
    }
    if (d < 3600 && this.season !== '夏天' && this.season !== '冬天') {
      c.save()
      const lift = Math.max(smooth((d - 1110) / 1700), smooth(this.takeoff / 1.8))
      c.translate(w * (0.13 + d / 3500 + 0.14 * this.takeoff), 345 - 190 * lift + 9 * Math.sin(t * 2))
      egret(c, t)
      c.restore()
    }
    if (d > 2900 && d < 9700) {
      // Keep the bow in the opening until the hull has cleared the far bank.
      const emerge = smooth(this.emergence)
      const depart = smooth((d - 7250) / 2450)
      const size =
        (0.28 + 0.72 * emerge) * (1 - 0.4 * depart) * (1 - 0.28 * view.clouds) * Math.min(1.17, w / 775)
      const center = w * (0.66 + 0.07 * Math.sin(t * 0.57) - 0.17 * smooth((d - 4400) / 2850) - 0.66 * depart)
      c.save()
      c.translate(
        bridgeX + (center - bridgeX) * emerge,
        304 + 66 * emerge - 19 * depart + 2 * Math.sin(t * 2.8),
      )
      c.scale(size, size)
      c.globalAlpha = (1 - view.close) * smooth(this.emergence * 3) * (1 - depart)
      c.beginPath()
      c.rect(-145, -130, 35 + 245 * smooth(this.emergence * 1.6), 155)
      c.clip()
      skiff(c, this.stroke, this.age, this.spin)
      c.restore()
    }
    c.restore()
    if (c !== target) {
      target.save()
      target.globalAlpha = opacity
      target.drawImage(c.canvas, 0, 0, width, height)
      target.restore()
    }
  }
}

// Rushes, wildflowers and points of reflected light along the near bank.
export function riverside(
  c: Brush,
  w: number,
  h: number,
  d: number,
  t: number,
  opacity: number,
  season: Season,
) {
  if (!opacity) return
  c.save()
  c.globalAlpha = opacity
  c.scale(h / 800, h / 800)
  if (season === '夏天') {
    for (let i = Math.floor((d * 0.51) / 89); i * 89 < (w * 800) / h + d * 0.51 + 80; i++) {
      const x = i * 89 - d * 0.51
      lotus(c, x, 733 + 26 * Math.sin(i * 2), 1.67, t, i % 3 === 1)
    }
    c.restore()
    return
  }
  const rand = random(71)
  for (let i = 0; i < 48; i++) {
    const x = i * 41,
      y = 730 + 32 * Math.sin(i * 0.64) + rand() * 60
    for (let u = x - ((d * 0.51) % 1968) - 1968; u < (w * 800) / h + 80; u += 1968) {
      if (u < -80) continue
      oval(
        c,
        u,
        y,
        62,
        65,
        season === '冬天' ? '#607797' : season === '秋天' ? '#85433d' : i % 2 ? '#18394b' : '#23505a',
      )
      if (season === '冬天') {
        oval(c, u, y - 40, 60, 23, '#b7d2e5')
        oval(c, u, y - 48, 61, 22, '#fffef1')
        for (const k of [-1, 1]) {
          line(c, u, y - 56, u + k * 12, y - 88, '#754c44', 3)
          oval(c, u + k * 12, y - 88, 5, 5, '#db433d', ink, 1)
          oval(c, u + k * 12, y - 91, 5, 2, ivory)
        }
        continue
      }
      for (let j = 0; j < 5; j++) {
        const a = u + Math.cos(i * j) * 29,
          b = y - 54 + 16 * Math.sin(j * 13 + i)
        line(c, a, y, a + Math.sin(t + j) * 6, b, '#53816b', 3)
        oval(c, a + Math.sin(t + j) * 6, b, 4, 4, j % 2 ? '#ff9b81' : '#ffdb7e')
      }
    }
  }
  c.restore()
}

// Use the same riverside landmarks on the four illustrated tickets.
export function postcard(c: Brush, season: Season) {
  const sky = { 春天: '#ff95ab', 夏天: '#45c7de', 秋天: '#fa8259', 冬天: '#6574ac' }[season]
  c.save()
  c.scale(2, 2)
  c.fillStyle = gradient(c, 0, 0, 0, 176, sky, '#fff4c3')
  c.fillRect(0, 0, 200, 240)
  halo(c, 153, 51, 60, '#ffffaaaf')
  oval(c, 153, 51, 23, 23, '#fff7c7')
  c.translate(0, -124)
  valley(c, 200, 112)
  house(c, 167, 0.68, true, season)
  c.fillStyle = gradient(c, 0, shore, 0, 70, '#ffdf93', '#60b9a7', '#46759a')
  c.fillRect(0, shore, 200, 70)
  tree(c, 70, shore, 1.09, 'ginkgo', season)
  c.translate(202, shore)
  c.scale(0.69, 0.69)
  stoneBridge(c, season)
  c.restore()
  c.save()
  c.scale(2, 2)
  if (season === '夏天') {
    lotus(c, 51, 213, 1, 0, true)
    lotus(c, 126, 227, 0.83, 1, false)
  } else if (season === '秋天') fallingLeaves(c, 200, 0, 3)
  else if (season === '春天') tree(c, 162, 181, 0.55, 'peach', season)
  else {
    const rand = random(114)
    for (let i = 0; i < 62; i++) oval(c, rand() * 200, rand() * 240, 1.55, 1.55, '#fffdf7')
  }
  c.restore()
}
