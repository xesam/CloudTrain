import { box, gradient, halo, line, oval, path, type Brush } from './paint'
import { capacity, spacing, type Roof, type Vehicle } from './fleet'

export const freight = {
  logs: { name: '木头', roof: [26, -174, 279] },
  fruit: { name: '水果', roof: [129, -192, 73] },
  car: { name: '小汽车', roof: [112, -192, 82] },
  digger: { name: '挖掘机', roof: [74, -202, 80] },
  animals: { name: '小动物', roof: [42, -197, 53] },
  dino: { name: '恐龙', roof: [199, -228, 52] },
  flowers: { name: '鲜花', roof: [38, -200, 254] },
  straw: { name: '稻草', roof: [45, -190, 240] },
  sailboat: { name: '小帆船', roof: [51, -204, 218] },
  milk: { name: '牛奶罐车', roof: [127, -218, 78] },
} satisfies Record<string, { name: string; roof: Roof }>
export type Cargo = keyof typeof freight
export const cargoKeys = Object.keys(freight) as Cargo[]
// Keep the engine and the untouched passenger coach roofs. The first load sits next to the cab.
export function cargoRoofs(v: Vehicle, loads: Cargo[]) {
  if (!loads.length) return v.roofs
  const roofs = v.roofs.slice()
  loads.forEach((key, i) => {
    const [x, y, w] = freight[key].roof
    roofs[roofs.length - capacity + i] = [x - spacing * (i + 1), y, w]
  })
  return roofs
}
const ink = '#3a2333',
  cream = '#fff6d4',
  gold = '#ffbf36',
  red = '#f44b38'
function fastener(c: Brush, x: number, y: number, r: number) {
  oval(c, x, y, r, r, '#ffc16a', ink, 2.5)
  oval(c, x, y, r * 0.47, r * 0.47, '#7e4650')
  oval(c, x - r * 0.4, y - r * 0.45, r * 0.17, r * 0.17, cream)
}
function logs(c: Brush) {
  for (let i = 0; i < 3; i++) {
    const y = -174 + i * 29
    box(c, 20, y, 285, 28, 12, gradient(c, 0, y, 0, 28, '#ffdc86', '#c97539', '#844335'), ink, 3)
    line(c, 42, y + 7, 268, y + 7, '#ffcd73', 2)
    for (let j = 0; j < 4; j++) line(c, 55 + j * 52, y + 16, 80 + j * 52, y + 15, '#95462b', 2)
    oval(c, 298, y + 14, 16, 14, '#ffc877', ink, 3)
    oval(c, 299, y + 14, 9, 8, '#ffdf90', '#d67a39', 2)
    oval(c, 299, y + 14, 3, 3, '#bd592b')
  }
  for (const x of [52, 234]) {
    box(c, x, -178, 19, 90, 4, '#457d87', ink, 3)
    line(c, x + 5, -171, x + 5, -101, '#96e4dc', 3)
    fastener(c, x + 10, -100, 6)
  }
}
function crate(c: Brush) {
  box(c, 22, -135, 289, 47, 6, gradient(c, 0, -135, 0, 47, '#ffd17e', '#c36734'), ink, 4)
  line(c, 23, -110, 310, -110, '#843937', 3)
  for (const x of [29, 101, 215, 287]) {
    box(c, x, -138, 15, 50, 2, '#ffd27a', ink, 3)
    for (const y of [-129, -98]) oval(c, x + 7, y, 3, 3, ink)
  }
  box(c, 16, -140, 300, 10, 4, '#ffb856', ink, 3)
  path(
    c,
    'M166 -129L173 -118L186 -116L176 -106L178 -94L166 -100L154 -94L156 -106L146 -116L159 -118Z',
    cream,
    '#a9432e',
    2,
  )
}
function fruit(c: Brush) {
  for (const [x, y, i] of [
    [71, -149, 0],
    [121, -158, 1],
    [163, -167, 0],
    [214, -159, 1],
    [259, -149, 0],
    [104, -138, 0],
    [155, -139, 1],
    [207, -138, 0],
  ]) {
    c.save()
    c.translate(x, y)
    line(c, 0, -19, -4, -39, ink, 5)
    path(c, 'M-3 -29Q1 -48 24 -40Q16 -24 -3 -29Z', '#78cf48', ink, 2.5)
    oval(
      c,
      0,
      0,
      27,
      26,
      gradient(
        c,
        0,
        -25,
        0,
        50,
        ...(i ? ['#ffec6f', '#ff9323', '#dc4d20'] : ['#ff9175', '#f33337', '#a7243b']),
      ),
      ink,
      3,
    )
    oval(c, -10, -11, 7, 5, cream)
    c.restore()
  }
  crate(c)
}
function car(c: Brush, blast: number) {
  const paint = gradient(c, 0, -192, 0, 94, '#ff9e57', '#fa4739', '#c5203e')
  path(
    c,
    'M45 -115V-140Q46 -156 75 -157L96 -184Q103 -194 126 -194H182Q207 -194 234 -158L267 -152Q288 -148 288 -119L280 -108H54Z',
    paint,
    ink,
    4,
  )
  path(
    c,
    'M91 -156L110 -182H144V-156ZM157 -182H183Q198 -182 216 -156H157Z',
    gradient(c, 0, -183, 0, 26, '#34648e', '#91eaff'),
    ink,
    3,
  )
  path(c, 'M116 -179H127L115 -159H104ZM177 -179H186L174 -159H165Z', '#e0ffff')
  box(c, 38, -123, 256, 14, 6, '#ffe497', ink, 3)
  box(c, 156, -148, 18, 5, 2, cream, ink, 2)
  oval(c, 278, -137, 9, 10, cream, ink, 3)
  for (const x of [93, 234]) {
    oval(c, x, -111, 23, 23, '#28283f', ink, 3)
    oval(c, x, -111, 15, 15, '#bcc6de', ink, 2)
    fastener(c, x, -111, 8)
    line(c, x - 25, -89, x - 19, -97, gold, 6)
    line(c, x + 25, -89, x + 19, -97, gold, 6)
  }
  if (blast) {
    c.globalAlpha = blast
    halo(c, 282, -137, 65, '#fff770')
    for (let i = -1; i <= 1; i++) line(c, 295, -137 + i * 8, 314, -137 + i * 17, cream, 5)
  }
}
function digger(c: Brush, blast: number) {
  const paint = gradient(c, 0, -201, 0, 110, '#fff06a', '#ffb32d', '#ed6721')
  box(c, 38, -123, 175, 35, 17, '#3e3546', ink, 4)
  for (let i = 0; i < 6; i++) fastener(c, 58 + i * 27, -106, 10)
  box(c, 69, -200, 82, 67, 10, paint, ink, 4)
  box(c, 81, -191, 59, 43, 6, gradient(c, 0, -190, 0, 42, '#325783', '#aff5fa'), ink, 3)
  path(c, 'M104 -188H121L102 -151H87Z', '#dbfdffb0')
  line(c, 113, -191, 113, -148, ink, 4)
  box(c, 64, -206, 92, 11, 5, gold, ink, 4)
  box(c, 35, -153, 153, 31, 6, paint, ink, 4)
  for (let i = 0; i < 5; i++) line(c, 48 + i * 10, -144, 48 + i * 10, -133, ink, 4)
  c.save()
  c.translate(177, -141)
  c.rotate(-0.26 * blast)
  for (const [w, color] of [
    [24, ink],
    [16, gold],
    [5, cream],
  ] as const) {
    line(c, 0, 0, 53, -73, color, w)
    line(c, 53, -73, 96, 1, color, w)
  }
  for (const [x, y] of [
    [0, 0],
    [53, -73],
    [96, 1],
  ])
    fastener(c, x, y, 10)
  c.translate(96, 1)
  c.rotate(-blast * 0.52)
  path(c, 'M-3 -3Q39 1 21 33Q11 48 -39 37L-15 23Z', paint, ink, 4)
  line(c, -33, 34, 16, 34, ink, 4)
  c.restore()
}
function eye(c: Brush, x: number, y: number, r = 5) {
  oval(c, x, y, r, r * 1.22, ink)
  oval(c, x - r * 0.3, y - r * 0.42, r * 0.35, r * 0.35, cream)
}
function animals(c: Brush, blast: number) {
  for (let i = 0; i < 3; i++) {
    const fur = ['#bf753a', '#fff0cb', '#fa953b'][i]
    c.save()
    c.translate(72 + i * 92, -162 - (i === 1 ? 14 * blast : 0))
    for (const s of [-1, 1]) {
      const x = 26 * s
      if (i === 2)
        path(c, 'M' + (x - 15) + ' -20 l' + (s * 10 + 15) + ' -30 l' + (15 - s * 10) + ' 37', fur, ink, 4)
      else {
        oval(c, x, -28, 13, i === 1 ? 34 : 14, fur, ink, 3)
        oval(c, x, -30, 6, i === 1 ? 22 : 7, '#f39982')
      }
    }
    oval(c, 0, 0, 40, 36, fur, ink, 4)
    oval(c, 0, 13, 20, 14, cream)
    oval(c, 0, 5, 6, 4, ink)
    path(c, 'M-7 11Q0 20 7 11Q0 28 -7 11', ink)
    for (const s of [-1, 1]) {
      eye(c, 17 * s, -5)
      oval(c, 26 * s, 7, 7, 4, '#fa887a')
    }
    c.restore()
  }
  crate(c)
  for (const x of [51, 91, 142, 184, 237, 277]) oval(c, x, -137, 10, 8, cream, ink, 2.5)
}
function dino(c: Brush, blast: number) {
  const skin = gradient(c, 0, -219, 0, 132, '#a8f296', '#43cba5', '#18967e')
  for (const [x, y] of [
    [44, -139],
    [72, -146],
    [104, -168],
    [136, -176],
    [165, -174],
    [182, -203],
  ]) {
    c.save()
    c.translate(x, y)
    path(c, 'M-12 4L-11 -19Q-9 -26 -3 -22L16 2Z', '#ffa243', ink, 3)
    c.restore()
  }
  path(
    c,
    'M21 -153Q47 -126 76 -149Q118 -195 161 -166Q178 -154 189 -210L233 -193Q237 -91 169 -97H99Q41 -94 21 -153Z',
    skin,
    ink,
    4,
  )
  path(c, 'M68 -115Q176 -83 212 -170L228 -173Q215 -100 169 -99H103Q75 -99 68 -115', '#ffedac')
  for (const x of [94, 168]) {
    box(c, x, -129, 30, 40, 11, skin, ink, 3)
    line(c, x + 6, -97, x + 23, -97, cream, 4)
  }
  for (const x of [90, 110, 138]) oval(c, x, -146 + 9 * Math.sin(x), 7, 7, '#168874')
  c.save()
  c.translate(211, -181)
  c.rotate(-0.21 * blast)
  path(c, 'M-25 0Q-35 -48 10 -49Q44 -52 47 -27Q82 -30 79 -1Q78 23 36 20L3 15', skin, ink, 4)
  eye(c, 21, -19, 7)
  oval(c, 65, -12, 4, 3, ink)
  oval(c, 10, -1, 10, 6, '#f89180')
  path(c, 'M28 0Q46 7 67 1Q48 25 28 0', ink)
  line(c, 29, 4, 34, 6, cream, 4)
  c.restore()
  for (const x of [49, 257]) {
    box(c, x, -113, 27, 23, 4, '#ffcb57', ink, 3)
    box(c, x - 3, -118, 33, 8, 3, red, ink, 2)
    line(c, x + 13, -117, x + 13, -90, cream, 4)
  }
}
function flowers(c: Brush, blast: number, time = 0) {
  for (let i = 0; i < 9; i++) {
    c.save()
    c.translate(37 + i * 32, -122)
    c.rotate(Math.sin(i * 19 + time * 2) * 0.065)
    const top = -42 - 18 * Math.sin(i * 1.7) ** 2
    line(c, 0, 6, 0, top, ink, 7)
    line(c, 0, 5, 0, top, '#70ae4c', 4)
    path(c, 'M0 2Q-22 1 -23 -28Q-7 -26 0 -9Q4 -31 21 -36Q24 -9 0 2Z', '#70ba55', '#245343', 3)
    c.translate(0, top)
    for (let j = 0; j < 5; j++) {
      c.rotate(Math.PI * 0.4)
      oval(c, 0, -11, 10, 12, [cream, '#ff656a', '#ffad29', '#ff9cb5'][i % 4], '#9f4245', 1.6)
    }
    oval(c, 0, 0, 8, 8, gold, ink, 2)
    c.restore()
  }
  box(c, 14, -121, 304, 34, 5, gradient(c, 0, -121, 0, 34, '#ffdf89', '#ce7133'), ink, 3)
  line(c, 16, -104, 316, -104, '#954037', 2)
  for (let x = 25; x < 313; x += 46) {
    box(c, x, -126, 11, 38, 2, '#ffde8a', ink, 2)
    oval(c, x + 5, -116, 2, 2, ink)
  }
  for (let i = 0; i < 2; i++) {
    c.save()
    c.translate(
      85 + 151 * i + Math.sin(time * 4 + i) * blast * 31,
      -196 - (70 + 12 * Math.sin(time * 6 + i)) * blast,
    )
    c.scale(0.53 + 0.45 * Math.sin(time * 12 + i) * blast, 0.7)
    for (const sign of [-1, 1]) {
      oval(c, 13 * sign, -10, 12, 15, i ? '#66e5f6' : '#c893ff', ink, 3)
      oval(c, 11 * sign, 8, 9, 8, cream, ink, 3)
      oval(c, 15 * sign, -13, 4, 4, cream)
    }
    oval(c, 0, 0, 4, 13, ink)
    c.restore()
  }
}
function straw(c: Brush, blast: number, time = 0) {
  for (const x of [69, 165, 261]) {
    c.save()
    c.translate(x, -145)
    for (const side of [-1, 1]) {
      for (let j = 0; j < 3; j++) {
        const tip = side * (19 + 10 * j)
        line(c, side * 20, 0, tip, -54 + j * 6, '#935024', 4)
        oval(c, tip, -54 + j * 6, 3, 6, '#ffdb47', '#843826', 1.6)
      }
    }
    box(c, -46, -45, 92, 89, 20, gradient(c, 0, -45, 0, 84, '#fff797', '#ffbd29', '#c35b21'), ink, 3)
    for (let j = 0; j < 14; j++) {
      const y = -39 + j * 5
      const start = -34 + 18 * Math.sin(j) * Math.sin(j)
      line(c, start, y, start + 31, y + 1, j % 2 ? '#fff18a' : '#d27b28', 2)
      line(c, 10, y, 36, y - 2, j % 3 ? '#d27b28' : cream, 2)
    }
    for (const k of [-30, 22]) {
      box(c, k, -46, 9, 80, 4, '#9c502a', ink, 2)
      for (let i = -40; i < 24; i += 8) line(c, k + 2, i, k + 7, i + 3, '#ffcd77', 2)
    }
    c.restore()
  }
  box(c, 14, -121, 304, 34, 5, gradient(c, 0, -121, 0, 34, '#f89c52', '#a64032'), ink, 3)
  line(c, 16, -105, 316, -105, '#823036', 3)
  for (const x of [31, 117, 213, 299]) {
    box(c, x - 8, -125, 16, 38, 3, '#734347', ink, 2)
    fastener(c, x, -111, 6)
  }
  // A sparrow holds on to one stalk as the whistle lifts it off the bales.
  c.save()
  c.translate(172 - 73 * blast, -211 - blast * (81 + 10 * Math.sin(time * 8)))
  for (const x of [-6, 6]) line(c, x, 11, x + 1, 21, ink, 3)
  path(c, 'M-14 -2L-42 -13L-38 -2L-43 1L-12 9Z', '#93442f', ink, 3)
  oval(c, -2, 0, 23, 18, cream, ink, 3)
  oval(c, 11, -14, 18, 17, '#ad5433', ink, 3)
  oval(c, 13, -10, 15, 11, cream)
  oval(c, 7, -8, 4, 4, '#663631')
  eye(c, 19, -15, 3.4)
  path(c, 'M27 -15L40 -10L27 -7Z', gold, ink, 2)
  line(c, 25, 5, 49, -26, '#82441a', 4)
  line(c, 25, 5, 49, -26, '#ffda49', 2)
  c.translate(-3, -4)
  c.rotate(0.23 + blast * (0.82 + 0.75 * Math.sin(time * 23)))
  path(c, 'M1 2Q-2 -14 -30 -2Q-17 13 -6 11Q2 10 1 2Z', '#a75937', ink, 2.6)
  line(c, -17, 0, -11, 4, '#ffcf7e', 3)
  c.restore()
}
function sailboat(c: Brush, blast: number, time: number) {
  // The mast travels flat on the cradles, with the rolled sail lashed below.
  box(c, 42, -100, 248, 13, 3, '#ae5341', ink, 3)
  for (const x of [77, 245]) {
    box(c, x - 13, -149, 26, 59, 4, gradient(c, x - 13, 0, 26, 0, '#ffcc6a', '#a94129'), ink, 3)
    fastener(c, x, -98, 6)
  }
  box(c, 52, -204, 222, 12, 5, gold, ink, 3)
  oval(c, 275, -198, 9, 9, '#ffa02e', ink, 3)
  box(c, 61, -192, 203, 33, 15, gradient(c, 0, -192, 0, 33, cream, '#ffe296', '#c67645'), ink, 3)
  for (const x of [82, 139, 196, 240]) {
    line(c, x, -187, x + 9, -165, '#c68653', 3)
    box(c, x - 9, -205, 10, 48, 3, '#d74435', ink, 2)
  }
  c.save()
  c.translate(56, -199)
  c.rotate(blast * (0.65 + 0.19 * Math.sin(time * 19)))
  path(c, 'M0 -5Q-24 0 -44 -18L-36 -1L-51 9Q-27 21 0 6Z', red, ink, 3)
  c.restore()
  path(
    c,
    'M20 -173Q163 -154 312 -184Q285 -112 225 -111H103Q49 -113 20 -173Z',
    gradient(c, 0, -173, 0, 63, '#5cf7ea', '#169fb1', '#17548b'),
    ink,
    5,
  )
  path(c, 'M20 -175Q177 -155 311 -186L306 -172Q177 -142 26 -162Z', cream, ink, 3)
  path(c, 'M51 -132Q143 -119 278 -136L260 -122Q163 -105 67 -120Z', red)
  for (const x of [111, 165, 219]) {
    const y = x === 219 ? -144 : -140
    oval(c, x, y, 11, 11, gold, ink, 2.5)
    oval(c, x, y, 6, 6, '#223454')
    oval(c, x - 2, y - 2, 2, 2, cream)
  }
  for (const x of [77, 245]) box(c, x - 6, -164, 12, 58, 4, '#ffd47a', ink, 3)
}
function milk(c: Brush, blast: number, time: number) {
  const steel = gradient(c, 0, -200, 0, 112, '#829abe', '#fffef5', '#cfe5ee', '#8596b7', '#d5f6ff')
  for (const x of [68, 257]) box(c, x - 23, -116, 46, 32, 5, '#426398', ink, 3)
  box(c, 139, -212, 52, 22, 4, steel, ink, 3)
  box(c, 126, -219, 78, 10, 4, '#2872a6', ink, 3)
  box(c, 18, -200, 294, 108, 52, steel, ink, 4)
  c.save()
  c.beginPath()
  c.roundRect(21, -197, 288, 102, 50)
  c.clip()
  const x = ((time * 92) % 440) - 46
  path(c, 'M22 -144Q93 -160 169 -142T310 -144V-120Q240 -105 168 -121T21 -119Z', '#2576ac')
  line(c, x, -105, x + 45, -193, '#ffffff99', 18)
  line(c, x + 20, -105, x + 65, -193, '#ffffff99', 5)
  c.restore()
  for (const x of [79, 241]) box(c, x, -200, 11, 108, 4, steel, ink, 2)
  oval(c, 165, -145, 43, 43, '#1c75ad', cream, 4)
  path(c, 'M165 -177C162 -164 143 -152 143 -137A22 22 0 0 0 187 -137C187 -152 168 -164 165 -177Z', cream)
  oval(c, 157, -135, 4 + blast, 6, '#80d1ef')
}
const drawLoad = { milk, sailboat, straw, logs, fruit, car, digger, animals, dino, flowers }
export function payload(c: Brush, key: Cargo, blast: number, time = 0) {
  c.save()
  c.lineCap = 'round'
  c.lineJoin = 'round'
  drawLoad[key](c, blast, time)
  if (blast && (key === 'animals' || key === 'dino')) {
    c.globalAlpha = blast
    c.translate(key === 'animals' ? 218 : 284, -226 - 23 * blast)
    c.scale(0.9, 0.9)
    path(c, 'M0 13C-38 -9 -12 -26 0 -12C12 -26 38 -9 0 13Z', '#ff4f55', cream, 3)
  }
  c.restore()
}
