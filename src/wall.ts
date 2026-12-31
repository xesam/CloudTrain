import { box, line, oval, path, gradient, random, type Brush } from './paint'
import { at, gold, ink, meadow, person, sunset } from './countryside'
import type { Landscape } from './excursions'
import { smooth } from './weather'

function beacon(c: Brush, x: number, y: number, s: number, night: number) {
  at(c, x, y, s, () => {
    path(c, 'M-47 14L-38 -67H38L47 14Z', gradient(c, -40, 0, 80, 0, '#c9805c', '#ffcc8a', '#aa5250'), ink, 3)
    for (let u = -36; u <= 36; u += 18) box(c, u - 6, -85, 12, 19, 1, '#ffc687', ink, 2)
    box(c, -48, -70, 96, 12, 2, '#ab5d47', ink, 3)
    for (let j = 0; j < 6; j++) {
      line(c, -39, -49 + j * 11, 39, -49 + j * 11, '#89484c80', 1.5)
      for (let i = -2; i < 2; i++)
        line(c, i * 18 + 5 * (j % 2), -49 + j * 11, i * 18 + 5 * (j % 2), -39 + j * 11, '#89484c80', 1.3)
    }
    for (const u of [-24, 0, 24]) box(c, u - 6, -47, 12, 21, 5, night > 0.3 ? gold : ink, ink, 2)
    path(c, 'M-12 14V-8A12 12 0 0 1 12 -8V14Z', ink)
  })
}
function roof(c: Brush, x: number, y: number, s: number, night: number) {
  at(c, x, y, s, () => {
    box(c, -82, -84, 164, 84, 4, '#ffcf93', ink, 3)
    path(c, 'M-106 -83Q-67 -85 -56 -122H56Q68 -85 106 -83Q0 -65 -106 -83Z', '#433954', ink, 4)
    for (let u = -9; u <= 9; u++) line(c, u * 6, -120, u * 9, -79, '#8c7590', 3)
    line(c, -65, -123, 65, -123, '#56435a', 8)
    box(c, -22, -62, 44, 62, 2, '#b23e36', ink, 3)
    line(c, 0, -62, 0, 0, ink, 3)
    for (const u of [-55, 55]) {
      box(c, u - 16, -53, 32, 33, 2, night > 0.3 ? gold : '#82423c', ink, 3)
      for (let i = -1; i <= 1; i++) line(c, u + 8 * i, -53, u + 8 * i, -20, '#edaa68', 2)
      line(c, u - 16, -37, u + 16, -37, '#edaa68', 2)
    }
  })
}
function corn(c: Brush, x: number, y: number, t: number) {
  at(c, x, y, 1, () => {
    c.rotate(0.12 * Math.sin(t * 2 + x))
    line(c, 0, 0, 0, 76, ink, 3)
    for (let j = 0; j < 5; j++) {
      c.translate(0, 12)
      for (const sign of [-1, 1]) {
        c.save()
        c.rotate(-sign * 0.61)
        oval(c, 0, 13, 6, 14, '#ffa620', ink, 1.4)
        for (let k = 0; k < 4; k++) line(c, -3, 6 + k * 5, 2, 6 + k * 5, '#ffec60', 2.7)
        c.restore()
      }
    }
  })
}
export const wall: Landscape = {
  caption: '烽火台与玉米',
  card(c) {
    sunset(c)
    path(c, 'M-15 184Q103 28 207 142V240H0Z', '#a84341')
    path(c, 'M-10 202L108 110L223 185V213L103 136L-10 240Z', '#ffbf70', ink, 5)
    beacon(c, 99, 125, 0.94, 0)
    corn(c, 51, 124, 2)
  },
  background({ c, w, d, t, night }) {
    const x = w * (0.62 + (2600 - d) * 0.000115)
    const crest = (u: number) => 201 + 46 * (1 - Math.cos(u / 70)) + 16 * Math.sin(u / 41)
    for (let i = 0; i < 2; i++) {
      c.beginPath()
      for (let u = -12; u <= w + 12; u += 8) {
        const z = u + d * (0.009 + i * 0.014)
        c.lineTo(u, 232 + i * 39 + 43 * Math.sin(z / 74) + 24 * Math.cos(z / 48) + 7 * Math.cos(z / 15))
      }
      c.lineTo(w, 800)
      c.lineTo(0, 800)
      c.fillStyle = i ? '#a56076' : '#c88080'
      c.fill()
    }
    c.beginPath()
    for (let u = -8; u <= w + 8; u += 8) c.lineTo(u, crest(u - x))
    c.lineTo(w, 800)
    c.lineTo(0, 800)
    c.fillStyle = gradient(c, 0, 210, 0, 430, '#ba4846', '#ec8d43', '#913948', '#43243a')
    c.fill()
    const rand = random(76)
    for (let i = 0; i < 360; i++) {
      const u = rand() * (w + 100) - 50 - ((d * 0.018) % 46)
      const v = crest(u - x) + 26 + rand() * 440
      oval(c, u, v, 12 + rand() * 21, 10 + rand() * 13, ['#ef974e', '#cc4939', '#f6b447', '#84374b'][i % 4])
    }
    c.save()
    c.translate(x, 0)
    for (let i = 0; i < 3; i++) {
      c.beginPath()
      for (let u = -x - 12; u < w - x + 20; u += 6) c.lineTo(u, crest(u) - i * 5)
      c.lineWidth = [37, 30, 7][i]
      c.strokeStyle = [ink, '#d89069', '#ffdb95'][i]
      c.stroke()
    }
    for (let i = Math.floor(-x / 15); i < (w - x) / 15; i++)
      box(c, i * 15, crest(i * 15) - 24, 10, 13, 1, '#ffc073', ink, 1.5)
    for (let i = Math.floor(-x / 440); i <= (w - x) / 440; i++)
      beacon(c, i * 440, crest(i * 440), i === 0 ? 1.09 : 0.61, night)
    c.restore()
    const s = Math.min(1, w / 700)
    for (let i = -1; i <= 8; i++)
      roof(c, (i * 163 - ((d * 0.049) % 163)) * s, 388 + 10 * Math.sin(i), 0.55 * s, night)
  },
  foreground({ c, w, d, t, wave, view, night }) {
    c.globalAlpha *= (1 - view.close) * smooth((d - 4200) / 760)
    meadow(c, w, 654, d, '#ffba59', '#9c413c')
    const s = Math.min(1, w / 750) * (1 - 0.19 * (1 - view.far))
    at(c, w * 0.46 + (5800 - d) * 0.114 * s, 660, s, () => {
      roof(c, -168, 0, 1.06, night)
      for (const u of [-63, 243]) box(c, u, -129, 9, 128, 3, '#773e36', ink, 2)
      path(c, 'M-60 -116Q84 -92 248 -116', 'transparent', ink, 4)
      for (let i = 0; i < 6; i++) corn(c, 37 + i * 36, -104 - i * i * 0.42, t)
      person(c, -10, -2, 1.23, wave, '#168d93')
      for (let i = 0; i < 10; i++)
        oval(c, -76 + (i % 5) * 12, -10 - 12 * Math.floor(i / 5), 8, 10, '#ff941c', ink, 1)
      box(c, -89, -17, 74, 17, 4, '#bb653b', ink, 2)
    })
  },
}
