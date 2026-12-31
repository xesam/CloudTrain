import { box, gradient, halo, line, oval, path, random, type Brush } from './paint'

export const ink = '#49283d',
  cream = '#fff3ce',
  gold = '#ffcc56'
export function at(c: Brush, x: number, y: number, s: number, paint: () => void) {
  c.save()
  c.translate(x, y)
  c.scale(s, s)
  paint()
  c.restore()
}
export function sunset(c: Brush) {
  box(c, 0, 0, 200, 240, 0, gradient(c, 0, 0, 0, 188, '#8165a6', '#ff9470', '#ffed98'))
  halo(c, 137, 63, 60, '#fff6a4')
  oval(c, 137, 63, 25, 25, '#fff9bf')
}
export function pine(c: Brush, x: number, y: number, s: number) {
  at(c, x, y, s, () => {
    box(c, -4, -50, 8, 50, 1, ink)
    for (let i = 0; i < 3; i++) {
      c.translate(0, -22)
      path(c, 'M0 -46Q-9 -19 -34 5Q0 17 34 5Q12 -18 0 -46', '#254955')
      path(c, 'M0 -46Q-9 -19 -34 5Q-13 2 0 -3L9 0Z', '#478270')
      c.scale(0.79, 0.86)
    }
  })
}
export function cottage(c: Brush, x: number, y: number, s: number, night: number, color: string) {
  at(c, x, y, s, () => {
    box(c, -54, -60, 108, 60, 1, color, ink, 3)
    path(c, 'M-54 -58L0 -95L54 -58Z', color)
    path(c, 'M-68 -57L0 -103L68 -57L63 -49L0 -87L-63 -49Z', '#943946', ink, 3)
    line(c, -66, -58, 0, -103, '#ffbb70', 4)
    box(c, -10, -37, 20, 37, 2, ink)
    for (const u of [-34, 0, 34]) {
      const v = u === 0 ? -70 : -38
      box(c, u - 9, v, 18, 19, 2, night > 0.3 ? gold : '#78bec9', ink, 3)
      line(c, u, v, u, v + 18, ink, 2)
      if (night > 0.3) halo(c, u, v + 10, 28, '#ffb33894')
    }
  })
}
export function person(c: Brush, x: number, y: number, s: number, wave: number, color: string, step = 0) {
  at(c, x, y, s, () => {
    for (const i of [-1, 1]) line(c, 5 * i, -24, i * (6 + step * 7), 0, '#392d47', 8)
    box(c, -13, -51, 26, 32, 9, color, ink, 2)
    line(c, -10, -45, -22, -28, ink, 10)
    line(c, -10, -45, -22, -28, color, 7)
    const hand = -28 - 36 * wave
    line(c, 10, -45, 24, hand, ink, 10)
    line(c, 10, -45, 24, hand, color, 7)
    oval(c, 24, hand, 5, 5, '#ffbe84', ink, 1)
    oval(c, 0, -60, 16, 16, '#ffbe84', ink, 2)
    path(c, 'M-17 -56Q-21 -82 4 -78Q19 -76 16 -63Q7 -61 -3 -69Q-7 -56 -17 -56', ink)
    for (const u of [-4, 9]) oval(c, u, -59, 1.7, 2.4, ink)
    oval(c, -9, -54, 4, 2, '#ff7167')
    path(c, 'M0 -54Q3 -49 7 -54', 'transparent', ink, 1.5)
    box(c, -21, -73, 42, 6, 3, gold, ink, 2)
    box(c, -13, -83, 26, 11, 5, color, ink, 2)
  })
}
export function meadow(c: Brush, w: number, y: number, d: number, top: string, bottom: string) {
  box(c, 0, y, w, 810 - y, 0, gradient(c, 0, y, 0, 180, top, bottom))
  const rand = random(562)
  for (let i = 0; i < w * 0.32; i++) {
    const x = ((rand() * (w + 80) + w + 80 - d * 0.13) % (w + 80)) - 40
    const v = y + rand() * (800 - y)
    const s = 1 + (v - y) * 0.012
    oval(c, x, v, 6 * s, s, i % 3 ? '#3b314025' : '#fff8a842')
    if (i % 4 === 0) {
      line(c, x, v, x - 2, v - 5 * s, '#425837', s)
      oval(c, x - 2, v - 5 * s, 1.6 * s, 1.3 * s, i % 8 ? cream : gold)
    }
  }
}
