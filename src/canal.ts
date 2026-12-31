import { box, gradient, line, oval, path, random, type Brush } from './paint'
import { at, cottage, cream, gold, ink, sunset } from './countryside'
import { water, bicycle } from './waterside'
import type { Landscape } from './excursions'
import { smooth } from './weather'

function mill(c: Brush, x: number, y: number, s: number, t: number) {
  at(c, x, y, s, () => {
    path(c, 'M-44 0L-25 -117H25L44 0Z', gradient(c, -36, 0, 70, 0, '#ffc771', '#cb6649', '#844352'), ink, 3)
    path(c, 'M-39 -106Q-39 -140 0 -153Q39 -140 39 -106Z', '#28465d', ink, 3)
    box(c, -52, -65, 104, 7, 2, cream, ink, 2)
    for (let j = -4; j <= 4; j++) line(c, j * 11, -64, j * 11, -79, cream, 3)
    line(c, -47, -79, 47, -79, cream, 3)
    box(c, -10, -32, 20, 32, 5, ink)
    c.translate(0, -113)
    c.rotate(t * 0.46 + 0.56)
    for (let i = 0; i < 4; i++) {
      c.rotate(Math.PI / 2)
      box(c, -5, -98, 21, 76, 2, cream, ink, 3)
      line(c, -4, -98, -4, 0, ink, 5)
      for (let j = 0; j < 6; j++) line(c, 0, -32 - j * 12, 15, -32 - j * 12, '#b46948', 1.5)
    }
    oval(c, 0, 0, 11, 11, gold, ink, 3)
  })
}
function tulip(c: Brush, x: number, y: number, s: number, color: string) {
  at(c, x, y, s, () => {
    line(c, 0, 0, 0, -14, '#26644c', 3)
    path(c, 'M0 0Q-10 0 -10 -10Q-2 -8 0 0Q3 -9 9 -8Q8 -1 0 0', '#499241')
    path(c, 'M-7 -23L-2 -19L1 -25L5 -19L8 -23Q9 -10 0 -11Q-8 -11 -7 -23', color, '#923f46', 1)
  })
}
const colors = ['#ff5358', '#ffb6cb', '#ffdf52', '#ea3155', '#ad69b9']
export const canal: Landscape = {
  caption: '花田与升降桥',
  card(c) {
    sunset(c)
    box(c, 0, 150, 200, 90, 0, '#5f994c')
    mill(c, 91, 171, 0.71, 0)
    for (let j = 0; j < 3; j++) for (let i = 0; i < 10; i++) tulip(c, i * 23, 183 + 26 * j, 1.6, colors[j])
  },
  background({ c, w, d, t, night }) {
    water(c, w, 269, d, t)
    const x = w * 0.46 + (5800 - d) * 0.033
    for (let i = -5; i <= 6; i++) {
      cottage(c, x + i * 122, 278, 0.52, night, i % 2 ? '#fbc875' : '#e78957')
    }
    mill(c, x - 160, 279, 0.84, t)
    mill(c, x + 220, 276, 0.61, t + 3)
    const rand = random(15)
    for (let j = 0; j < 5; j++) {
      const y = 284 + j * 21
      box(c, 0, y, w, 25, 0, gradient(c, 0, y, 0, 25, colors[j], '#427651'))
      for (let i = 0; i < w / 8 + 2; i++) {
        const u = i * 8 - ((d * (0.05 + j * 0.011)) % 8)
        oval(c, u, y + rand() * 9, 5, 6, colors[j])
        oval(c, u - 1, y, 3, 2, '#fff6b974')
      }
    }
  },
  foreground({ c, w, t, d, wave, view }) {
    c.globalAlpha *= 1 - view.close
    const s = Math.min(1, w / 750) * (1 - 0.18 * (1 - view.far))
    const x = w * 0.48 + (5800 - d) * 0.066 * s
    const p = t % 12
    const lift = smooth((p - 1.6) / 1.35) * smooth((7.5 - p) / 1.3)
    const pass = smooth((p - 2.9) / 3.3)
    const bike = -436 + 247 * smooth(p / 1.55) + 655 * smooth((p - 7.55) / 4.45)
    at(c, x, 652, s, () => {
      const edge = w / s + 650
      for (const i of [-1, 1]) {
        const a = i === 1 ? 120 : -edge
        box(c, a, -27, edge - 120, 64, 2, '#ad5346', ink, 3)
        for (let j = 0; j < 3; j++) line(c, a, 10 * j, a + edge - 120, 10 * j, '#ed8657', 2)
        box(c, a, -35, edge - 120, 13, 2, cream, ink, 3)
        box(c, i * 123 - 7, -158, 14, 207, 3, '#29676a', ink, 3)
        oval(c, i * 123, -153, 12, 12, gold, ink, 3)
        line(c, i * 123, -148, i * 123, -31 - lift * 106, cream, 3)
        oval(c, i * 151, -48, 9, 9, lift ? '#ff4237' : '#64efaf', ink, 3)
      }
      const y = -35 - lift * 106
      box(c, -123, y, 246, 24, 4, '#15818a', ink, 4)
      for (let i = -108; i < 110; i += 36) {
        line(c, i - 16, y + 20, i, y + 4, cream, 3)
        line(c, i, y + 4, i + 16, y + 20, cream, 3)
      }
      box(c, -126, y - 4, 252, 6, 2, gold, ink, 2)
      bicycle(c, bike, -36, bike / 15, wave)
      c.save()
      c.globalAlpha *= smooth((p - 2.2) / 0.8) * smooth((6.8 - p) / 0.9)
      at(c, 0, -19 + pass * 96, 0.56 + 0.63 * pass, () => {
        line(c, 0, -99, 0, 0, ink, 4)
        path(c, 'M-4 -93L-54 -20H-4Z M4 -84Q59 -46 51 -20H4Z', cream, ink, 3)
        path(c, 'M1 -100L34 -93L1 -83Z', '#fa4741', ink, 2)
        path(c, 'M-59 -14H59L38 8H-36Z', '#c93834', ink, 3)
        line(c, -56, -11, 56, -11, gold, 4)
        for (const u of [-24, 0, 24]) oval(c, u, 0, 3, 3, cream)
        oval(c, 0, 12, 53, 3, '#fffac3b4')
      })
      c.restore()
      for (let j = 0; j < 2; j++)
        for (let i = 0; i < 10; i++)
          tulip(c, (j ? 1 : -1) * (190 + i * 21), 46 + 5 * Math.sin(i), 1.4, colors[i % 4])
    })
  },
}
