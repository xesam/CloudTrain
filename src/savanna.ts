import { box, gradient, line, oval, path, random, type Brush } from './paint'
import { at, cream, ink, meadow, sunset } from './countryside'
import type { Landscape } from './excursions'
import { smooth } from './weather'

function acacia(c: Brush, x: number, y: number, s: number) {
  at(c, x, y, s, () => {
    path(
      c,
      'M-17 0Q2 -30 -11 -79L-67 -119L-14 -95L-32 -126L-1 -99L55 -144L12 -94L77 -118L9 -79Q-4 -36 17 0Z',
      '#563241',
    )
    for (let j = 0; j < 12; j++) {
      const u = j * 17 - 94,
        v = -146 + (u * u) / 204 + 9 * Math.sin(j * 13)
      oval(c, u, v, 30, 19, '#44463b')
      oval(c, u, v - 9, 29, 13, j % 2 ? '#899039' : '#717c38')
      oval(c, u - 3, v - 14, 19, 7, '#d1b847')
    }
  })
}
function elephant(
  c: Brush,
  x: number,
  y: number,
  s: number,
  step: number,
  probe: number,
  wave: number,
  calf = false,
) {
  at(c, x, y, s, () => {
    const skin = gradient(c, 0, -129, 0, 132, calf ? '#c7bdd5' : '#a9a6c5', '#827eaa', '#605b86')
    oval(c, 0, 0, 83, 9, '#35204142')
    line(c, -68, -87, -86, -44 + 6 * Math.cos(step), ink, 4)
    oval(c, -86, -42 + 6 * Math.cos(step), 4, 8, ink)
    for (const u of [-52, 35, -38, 49]) {
      const swing = step + (u === -52 || u === 49 ? 0 : Math.PI)
      const dx = Math.sin(swing) * 12,
        dy = -Math.max(0, Math.sin(swing)) * 16
      at(c, u, -49, 1, () => {
        c.rotate(-dx / 51)
        box(c, -13, -8, 26, 58 + dy, 8, u === -52 || u === 35 ? '#625977' : '#9693b4', ink, 3)
        for (let i = -1; i <= 1; i++) oval(c, i * 7, 45 + dy, 3.5, 4, '#e1ced1')
      })
    }
    oval(c, -4, -79, 68, 49, skin, ink, 3)
    c.translate(53, -98 + Math.sin(step * 2) * 2)
    line(c, 3, -8, 25, -12, ink, 4)
    oval(c, 6, -3, 40, 41, skin, ink, 3)
    c.save()
    c.translate(-13, -16)
    c.rotate(wave * 0.35 + 0.09 * Math.sin(step))
    path(c, 'M7 -14C-29 -50 -65 -11 -33 33Q-17 56 -1 25Q-11 4 7 -14Z', '#9893ba', ink, 3)
    path(c, 'M-1 -12C-29 -34 -50 -12 -30 26Q-20 44 -10 27Q-17 0 -1 -12', '#da99a9')
    c.restore()
    const end = 51 + 46 * probe - 43 * wave
    const trunk = 'M35 10Q35 61 67 ' + end
    path(c, trunk, 'transparent', ink, 26)
    path(c, trunk, 'transparent', '#948db1', 20)
    for (let i = 0; i < 3; i++) line(c, 31 + i * 2, 20 + i * 7, 41 + i * 2, 17 + i * 7, '#6d5d8a', 2)
    if (!calf) path(c, 'M12 25Q22 55 59 32Q29 41 25 22Z', cream, ink, 2)
    oval(c, 16, -9, 6, 8, ink)
    oval(c, 18, -12, 2, 2, 'white')
    oval(c, 8, 4, 8, 4, '#ed9893')
    path(c, 'M9 13Q16 20 23 14', 'transparent', ink, 2)
  })
}
function pond(c: Brush, x: number, y: number, s: number, t: number) {
  at(c, x, y, s, () => {
    oval(c, 0, 0, 143, 24, '#fff1aa')
    oval(c, 0, 1, 141, 21, gradient(c, 0, -22, 0, 44, '#648d9b', '#a5e0cc', '#4993a4'))
    for (let i = 0; i < 11; i++) {
      const u = Math.cos(i * 8) * 88 + 5 * Math.sin(t * 2 + i)
      line(c, u, 12 * Math.sin(i), u + 25, 12 * Math.sin(i), cream, 1.6)
    }
  })
}
export const savanna: Landscape = {
  caption: '小象与水塘',
  card(c) {
    sunset(c)
    meadow(c, 200, 136, 0, '#ffda65', '#dd772f')
    acacia(c, 48, 149, 0.54)
    pond(c, 120, 193, 0.65, 0)
    elephant(c, 78, 191, 0.77, 0, 0, 0, true)
  },
  background({ c, w, d, t }) {
    box(c, 0, 0, w, 282, 0, gradient(c, 0, 0, 0, 290, '#ff9e6900', '#ff995f75', '#ffce75'))
    const x = w * 0.52 + (5800 - d) * 0.042
    at(c, x, 295, 1, () => {
      path(
        c,
        'M-600 10L-330 -66L-212 -81L-80 -135L70 -134L150 -82L256 -63L535 0Z',
        gradient(c, 0, -140, 0, 150, '#956781', '#ec9b5d'),
      )
      path(c, 'M-137 -111L-80 -135L70 -134L110 -107L41 -117L9 -110L-48 -124Z', '#ffe3af')
    })
    meadow(c, w, 281, d, '#fac854', '#d57938')
    acacia(c, x - 288, 332, 1.03)
    acacia(c, x - 166, 309, 0.5)
    acacia(c, x + 307, 330, 0.76)
    for (let i = -1; i <= 5; i++) pond(c, x - 375 + i * 198, 356 + 13 * Math.cos(i), 0.56, t)
    for (let i = 0; i < 5; i++) {
      const u = ((x - 182 + 75 * i + t * 7) % (w + 260)) - 70
      elephant(c, u, 334 + Math.sin(i) * 8, i % 2 ? 0.28 : 0.41, t * 3 + i, 0, 0, i % 2 === 1)
    }
  },
  foreground({ c, w, d, t, view, wave }) {
    c.globalAlpha *= 1 - view.close
    meadow(c, w, 640, d, '#ffcc57', '#a54432')
    const s = Math.min(1, w / 790) * (1 - 0.26 * (1 - view.far))
    const p = t % 15
    const probe = smooth((p - 2.1) / 1.1) * smooth((4.6 - p) / 0.88)
    const walk = smooth((p - 4.65) / 10.35)
    const child = -412 + 255 * smooth(p / 2) + 696 * walk
    at(c, w * 0.45 + (5800 - d) * 0.048 * s, 661, s, () => {
      pond(c, 37, 0, 1.02, t)
      const rand = random(87)
      for (let i = 0; i < 44; i++) {
        const u = (i % 2 ? 1 : -1) * (173 + rand() * 280)
        line(c, u, 11, u - 9 + Math.sin(t + i) * 6, -rand() * 38, i % 3 ? '#ac6232' : '#ffdd64', 4)
      }
      c.save()
      c.globalAlpha *= smooth(p / 0.8) * smooth((15 - p) / 2)
      const adult = child + 186 + 29 * Math.sin(walk * Math.PI)
      elephant(c, adult, -7, 0.95, (child + 157) * 0.055, 0, wave)
      elephant(c, child, 2, 0.67, (child + 157) * 0.077, probe, wave, true)
      if (probe > 0.8 && wave < 0.3)
        oval(c, child + 81, 3, 11 + Math.sin(11 * t) * 5, 4, 'transparent', cream, 2)
      for (const u of [adult, child]) {
        if (Math.abs(u - 37) < 130) oval(c, u, 0, 44, 4, '#86dbcf9c', cream, 1.5)
      }
      c.restore()
      acacia(c, -378, 16, 1.12)
    })
  },
}
