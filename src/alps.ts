import { box, gradient, line, oval, path, random, type Brush } from './paint'
import { at, cottage, cream, gold, ink, meadow, person, pine, sunset } from './countryside'
import type { Landscape } from './excursions'
import { smooth } from './weather'

function peak(c: Brush, x: number, y: number, s: number) {
  at(c, x, y, s, () => {
    path(
      c,
      'M-260 246L-155 141L-128 129L-78 55L-56 61L0 0L41 38L63 31L108 122L140 126L252 246Z',
      gradient(c, 0, 30, 0, 200, '#a790ba', '#666699', '#c192a5'),
    )
    path(c, 'M0 0L41 38L63 31L109 121L144 129L252 246H105L48 152L70 170L24 83L4 112Z', '#544f83')
    path(
      c,
      'M-156 142L-128 129L-78 55L-56 61L0 0L41 38L63 31L108 122L72 87L79 111L37 71L27 99L0 55L-31 101L-29 74L-92 143L-73 94Z',
      '#fff5e5',
    )
    path(c, 'M0 0L41 38L63 31L108 122L72 87L79 111L37 71L27 99L0 55Z', '#b8ccf1')
    path(c, 'M-98 87L-78 55L-56 61L0 0L-14 31L-55 74L-74 64Z', '#ffcf77')
    path(c, 'M-179 212L-107 162L-67 117L-82 157L-47 135L-90 191L-71 187L-96 222Z', '#f3b3a8')
  })
}
function cow(c: Brush, x: number, y: number, s: number, t: number, wave: number) {
  at(c, x, y, s, () => {
    oval(c, 0, 0, 73, 8, '#48304043')
    for (const u of [-42, -24, 17, 36]) box(c, u, -38, 11, 40, 5, cream, ink, 3)
    line(c, -50, -55, -68, -24 + 6 * Math.sin(t * 4), ink, 5)
    oval(c, 0, -49, 58, 34, cream, ink, 3)
    oval(c, -26, -56, 20, 21, '#994735')
    oval(c, 6, -35, 12, 13, '#994735')
    c.translate(45, -64 - 13 * wave + 4 * Math.sin(t * 2))
    c.rotate(0.13 * Math.sin(t * 3))
    for (const u of [-1, 1]) {
      oval(c, u * 31, -11, 16, 9, '#a14a38', ink, 3)
      oval(c, u * 16, -26, 6, 12, cream, ink, 2)
    }
    box(c, -24, 14, 48, 13, 5, '#e34932', ink, 2)
    path(c, 'M-6 25H6L12 42H-12Z', gold, ink, 3)
    oval(c, 0, 44, 4, 4, ink)
    oval(c, 0, -3, 29, 29, cream, ink, 3)
    oval(c, 11, -5, 12, 17, '#ad573c')
    for (const u of [-10, 10]) oval(c, u, -6, 3, 5, ink)
    oval(c, 0, 13, 23, 12, '#ffab99', ink, 2)
    for (const u of [-9, 9]) oval(c, u, 12, 3, 3, ink)
  })
}
function clouds(c: Brush, w: number, offset: number) {
  const rand = random(27)
  for (let i = 0; i < 80; i++) {
    const x = rand() * (w + 400) - 200 + offset
    const y = rand() * 500 + 255
    oval(c, x, y, 120, 62, gradient(c, 0, y - 60, 0, 110, '#fffdebe0', '#f6bdd5a6'))
  }
}
export const alps: Landscape = {
  caption: '雪峰与牛铃',
  card(c) {
    sunset(c)
    peak(c, 86, 37, 0.62)
    meadow(c, 200, 154, 0, '#cddf62', '#448974')
    pine(c, 22, 174, 0.76)
    cow(c, 85, 206, 0.74, 0, 0)
  },
  background({ c, w, d, t, night }) {
    const x = w * 0.48 + (5800 - d) * 0.033
    for (let i = -Math.ceil(w / 350); i <= Math.ceil(w / 350); i++)
      peak(c, x + i * 344, 154 + 31 * Math.sin(5 * i), 1.05)
    peak(c, x, 105, 1.02)
    const high = smooth((d - 7360) / 1650)
    c.save()
    c.globalAlpha = 1 - high
    meadow(c, w, 329, d, '#dce670', '#4f9564')
    for (let i = -3; i < w / 73 + 6; i++) {
      const u = i * 73 - ((d * 0.058) % 73)
      pine(c, u, 351, 0.54 + 0.27 * Math.cos(i * 8))
    }
    for (let i = -2; i <= 2; i++) cottage(c, x - 260 + i * 126, 367, 0.65, night, '#eda15d')
    cow(c, x + 157, 375, 0.58, t, 0)
    cow(c, x + 260, 368, 0.47, t + 1, 0)
    c.restore()
    c.globalAlpha = high
    clouds(c, w, 20 * Math.sin(t))
  },
  foreground({ c, w, d, t, view, wave, night }) {
    const fog = smooth((d - 7320) / 1000) * smooth((10700 - d) / 1500)
    c.save()
    c.globalAlpha *= fog * (1 - view.close)
    c.beginPath()
    c.rect(-20, 0, w * smooth((10500 - d) / 2000) + 20, 800)
    c.clip()
    clouds(c, w, 44 * Math.sin(t))
    c.restore()
    c.globalAlpha *= (1 - view.close) * (1 - smooth((d - 7010) / 1100))
    meadow(c, w, 646, d, '#bad953', '#38755b')
    const s = Math.min(w / 760, 1 - 0.25 * (1 - view.far))
    at(c, w * 0.46 + (5800 - d) * 0.12 * s, 657, s, () => {
      cottage(c, -224, 0, 1.18, night, '#ee9853')
      pine(c, -311, 0, 1.49)
      for (const x of [-180, -99]) oval(c, x, -12, 15, 15, ink, gold, 3)
      box(c, -202, -48, 128, 26, 4, '#b25631', ink, 3)
      const phase = t % 4
      const lift = smooth(phase / 2)
      person(c, -52, 0, 1.12, wave, '#da4040')
      c.save()
      c.globalAlpha *= smooth(phase / 0.4) * smooth((4 - phase) / 0.65)
      const bx = -53 - 86 * lift,
        by = -55 - 13 * lift - 30 * Math.sin(lift * Math.PI)
      line(c, -62, -44, bx + 17, by + 11, ink, 10)
      line(c, -62, -44, bx + 17, by + 11, '#da4040', 6)
      box(c, bx - 34, by - 20, 68, 40, 10, gold, ink, 3)
      for (const u of [-16, 16]) line(c, bx + u, by - 19, bx + u, by + 19, '#a4492c', 4)
      for (let i = 0; i < 6; i++) line(c, bx - 29, by - 13 + i * 5, bx - 22, by - 17 + i * 5, '#c1712c', 2)
      c.restore()
      cow(c, 107, 1, 1.1, t, wave)
      pine(c, 357, 8, 1.42)
      pine(c, 298, 6, 0.95)
    })
    c.globalAlpha *= night * 0.38
    box(c, 0, 646, w, 160, 0, '#241840')
  },
  sound(sound, { t, d }, dt) {
    if (d < 7700 && t > 0 && t % 2.1 < dt) sound.cowbell()
  },
}
