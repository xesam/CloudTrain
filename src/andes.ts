import { box, gradient, line, oval, path, type Brush } from './paint'
import { at, cottage, cream, gold, ink, meadow, person, sunset } from './countryside'
import type { Landscape } from './excursions'
import { smooth } from './weather'

function alpaca(c: Brush, x: number, y: number, s: number, t: number, wave: number) {
  at(c, x, y, s, () => {
    const fleece = '#fff2cc'
    oval(c, 0, 2, 67, 9, '#55313955')
    for (const u of [-42, -22, 22, 38]) {
      box(c, u, -48, 12, 50, 6, fleece, ink, 3)
      box(c, u, -8, 12, 9, 3, ink)
    }
    oval(c, -55, -60, 14, 17, fleece, ink, 3)
    box(c, -53, -82, 106, 59, 25, fleece, ink, 3)
    for (let i = 0; i < 7; i++) oval(c, -35 + i * 12, -31 + Math.cos(i * 5) * 3, 12, 10, fleece)
    box(c, -36, -85, 51, 41, 5, '#dd354e', ink, 3)
    for (let i = 0; i < 3; i++) line(c, -30, -77 + 12 * i, 9, -77 + 12 * i, i % 2 ? gold : '#5dd4ba', 5)
    c.translate(37, -77)
    c.rotate(0.06 * Math.sin(2 * t) - wave * 0.15)
    box(c, -16, -45, 34, 63, 14, fleece, ink, 3)
    box(c, -20, -13, 42, 12, 4, '#38bca7', ink, 3)
    for (const u of [-15, 0, 15]) oval(c, u, 1, 5, 6, gold, ink, 1.5)
    for (const sign of [-1, 1]) {
      at(c, sign * 16, -56, 1, () => {
        c.rotate(sign * (0.23 + wave * 0.3 + 0.09 * Math.sin(4 * t)))
        oval(c, 0, -13, 8, 22, fleece, ink, 3)
        oval(c, 0, -14, 3, 16, '#ef8c82')
      })
    }
    oval(c, 0, -44, 29, 26, fleece, ink, 3)
    for (let i = 0; i < 4; i++) oval(c, i * 12 - 18, -64 + 3 * Math.cos(i * 2), 11, 9, fleece)
    for (const u of [-14, 14]) {
      oval(c, u, -46, 3, 4, ink)
      oval(c, u, -38, 5, 3, '#ff9381')
    }
    oval(c, 0, -34, 11, 9, '#f0be91')
    oval(c, 0, -37, 4, 3, ink)
    path(c, 'M-6 -33Q-3 -29 0 -34Q3 -29 6 -33', 'transparent', ink, 2)
  })
}
function cloth(c: Brush, x: number, y: number, s: number, h: number) {
  at(c, x, y, s, () => {
    c.save()
    c.beginPath()
    c.rect(-48, 0, 96, h)
    c.clip()
    box(c, -46, 0, 92, 112, 0, '#ce2441', ink, 3)
    for (let j = 0; j < 4; j++) {
      for (let i = 0; i < 3; i++) line(c, -44, 3 + i * 5, 44, 3 + i * 5, [gold, '#069e9b', cream][i], 3)
      for (let u = -32; u <= 32; u += 16)
        at(c, u, 22, 1, () => {
          path(c, 'M-8 0L0 -7L8 0L0 7Z', gold)
          oval(c, 0, 0, 3, 3, '#532c64')
        })
      c.translate(0, 29)
    }
    c.restore()
    for (let i = -40; i <= 40; i += 8) line(c, i, h, i, h + 7, cream, 2)
    box(c, -49, h - 6, 98, 9, 4, '#ef6942', ink, 2)
  })
}
function terraces(c: Brush, x: number, y: number, s: number) {
  at(c, x, y, s, () => {
    for (let i = 0; i < 12; i++) {
      const r = 83 + 25 * i
      oval(c, 0, 11 + 25 * i, r, 27, '#784144')
      oval(
        c,
        0,
        25 * i,
        r,
        25,
        gradient(c, 0, 25 * i - 15, 0, 45, '#84913a', i % 3 ? '#bed357' : '#ffc349', '#6b803e'),
        '#583b46',
        1.5,
      )
    }
  })
}
export const andes: Landscape = {
  caption: '梯田与羊驼',
  card(c) {
    sunset(c)
    terraces(c, 64, 90, 0.5)
    alpaca(c, 83, 205, 0.92, 1, 0)
  },
  background({ c, w, d, night }) {
    const x = w * 0.49 + (5800 - d) * 0.036
    for (let i = -Math.ceil(w / 270); i < w / 270; i++) {
      at(c, x + i * 270, 308 + 26 * Math.sin(i * 2), 1, () => {
        path(
          c,
          'M-271 52L-127 -66L-77 -156L-11 -194L33 -162L71 -102L110 -127L240 52Z',
          gradient(c, 0, -191, 0, 243, '#7e5781', '#554771', '#e68457'),
        )
        path(c, 'M-11 -194L33 -162L71 -102L113 -127L182 -18L85 -78L20 -40L-12 -88L-65 -39Z', '#944c64')
        path(c, 'M-83 -142L-77 -156L-11 -194L33 -162L49 -136L6 -151L-9 -142L-19 -164Z', '#ffdbb4')
      })
    }
    meadow(c, w, 355, d, '#d5b543', '#a45a3e')
    for (let i = -Math.ceil(w / 400); i <= w / 400; i++) {
      const u = x + i * 453
      terraces(c, u, 250 - 39 * Math.sin(2 * i), 0.96)
      for (const j of [-1, 0, 1])
        cottage(
          c,
          u + j * 55,
          248 - 39 * Math.sin(2 * i) + j * j * 11,
          0.46,
          night,
          j ? '#ffe3af' : '#e48c5b',
        )
    }
  },
  foreground({ c, w, d, t, view, wave }) {
    c.globalAlpha *= 1 - view.close
    meadow(c, w, 650, d, '#f5ac5a', '#913f42')
    const s = Math.min(w / 735, 1) * (1 - 0.23 * (1 - view.far))
    at(c, w * 0.45 + (5800 - d) * 0.096 * s, 661, s, () => {
      alpaca(c, -132, 0, 0.92, t, wave)
      for (const u of [0, 240]) box(c, u, -122, 9, 122, 2, '#8a4233', ink, 2)
      for (let i = 0; i < 8; i++) {
        const x = i * 32 - 5
        box(c, x, -137, 32, 24, 4, i % 2 ? gold : '#ed513a', ink, 2)
      }
      for (let j = 0; j < 2; j++) {
        const x = 62 + 123 * j
        person(c, x, -21, 1.06, wave, j ? '#df3a48' : '#079591')
        const p = (t + j * 3) % 6
        cloth(c, x, -78, 0.87, 13 + 71 * smooth(p / 2) * smooth((6 - p) / 1.6))
      }
      const edge = Math.min(480, -40 + (4600 - d) * 0.38)
      for (let i = 0; i < 4; i++)
        for (let j = 0; j < 14; j++) {
          box(
            c,
            edge - 69 * j - 34 * (i % 2) - 68,
            -118 + i * 32,
            68,
            32,
            6,
            i % 2 ? '#a36a65' : '#c28065',
            ink,
            2,
          )
          line(
            c,
            edge - 69 * j - 34 * (i % 2) - 61,
            -113 + i * 32,
            edge - 69 * j - 34 * (i % 2) - 6,
            -113 + i * 32,
            '#f1b377',
            3,
          )
        }
    })
  },
}
