import { box, gradient, halo, line, oval, path, random, type Brush } from './paint'
import { at, cream, ink, gold, pine, cottage, sunset } from './countryside'
import { bicycle, water } from './waterside'
import type { Landscape } from './excursions'
import { smooth } from './weather'

function cliff(c: Brush, x: number, y: number, s: number, t: number, waterfall: boolean) {
  at(c, x, y, s, () => {
    path(
      c,
      'M-900 0V-188L-252 -205L-149 -233L-104 -225L-77 -248L-12 -236L43 -246L84 -221L93 -130L113 -100L126 -53L188 0Z',
      gradient(c, 0, -240, 0, 245, '#a47791', '#53496e', '#284765'),
    )
    path(
      c,
      'M-115 -220L-79 -240L-24 -232L-84 -174L-120 -20L-119 -149L-190 -64Z M44 -243L83 -220L93 -130L112 -100L126 -52L90 -86L53 -190Z',
      '#ffb47780',
    )
    path(
      c,
      'M-267 -199L-152 -238L-106 -230L-78 -253L-15 -241L45 -251L85 -223L50 -230L24 -210L-13 -228L-90 -213L-144 -221Z',
      '#ffdfb3',
    )
    const rand = random(23)
    for (let i = 0; i < 32; i++) pine(c, -rand() * 270 - 25, -rand() * 31, 0.27 + rand() * 0.57)
    if (!waterfall) return
    path(
      c,
      'M-23 -238Q-3 -214 -14 -167T-38 0H33Q11 -112 21 -167Q33 -214 16 -240Z',
      gradient(c, 0, -238, 0, 235, '#f9ffff', '#7ddbe9', '#fffdec'),
    )
    for (let i = 0; i < 34; i++) {
      const u = (rand() * 234 + Math.pow((t * 1.09 + i * 0.27) % 1, 2) * 230) % 235
      const v = rand() * 23 - 10 + 6 * Math.cos(u * 0.023)
      line(c, v, u - 235, v - 3, Math.min(0, u - 209), i % 2 ? '#fafdfc' : '#bdf8f7', 3)
    }
    for (let i = 0; i < 28; i++) {
      const u = (i / 28 + t * 0.84) % 1
      const v = Math.sin(i * 21) * u * 60
      oval(c, v, -95 * u * (1 - u), 12 - u * 10, 12 - u * 9, '#eafffeba')
    }
  })
}
function ferry(c: Brush, y: number, p: number, wave: number, night: number) {
  const travel = smooth(p / 3) * smooth((13 - p) / 3)
  const unload = smooth((p - 3.7) / 4.9)
  const ship = -525 + travel * 396
  at(c, ship, y, 1, () => {
    path(c, 'M-132 -9H140L114 26H-103Z', '#d63d37', ink, 3)
    box(c, -126, -18, 260, 17, 5, cream, ink, 3)
    box(c, -91, -71, 111, 53, 6, '#fffcce', ink, 3)
    box(c, -105, -81, 143, 13, 3, '#dd4937', ink, 3)
    box(c, -79, -109, 22, 27, 3, ink)
    line(c, -79, -99, -56, -99, cream, 5)
    line(c, -19, -82, -19, -122, ink, 3)
    path(c, 'M-18 -122L23 -115L-18 -105Z', '#e54334', ink, 1.5)
    for (let i = 0; i < 3; i++) box(c, -80 + i * 34, -61, 26, 23, 3, night > 0.3 ? gold : '#3785a0', ink, 3)
    for (const u of [-95, -40, 15, 70]) oval(c, u, 3, 11, 11, ink, cream, 3)
    if (night > 0.2) halo(c, 19, -61, 46, '#ffd34fbe')
    oval(c, 0, 26, 113, 3, '#fff6cbb8')
  })
  c.save()
  c.globalAlpha *= smooth((13 - p) / 1.2)
  // Once ashore, the passenger keeps walking while the ferry backs away.
  const passenger = p < 9 ? ship + 87 + 401 * unload : 359 + (p - 9) * 81
  bicycle(c, passenger, y - 19, unload * 25, wave, true)
  c.restore()
}
export const fjord: Landscape = {
  caption: '瀑布与渡船',
  card(c) {
    sunset(c)
    water(c, 200, 159, 0, 0)
    cliff(c, 63, 163, 0.49, 1, true)
    at(c, 138, 188, 0.36, () => ferry(c, 0, 4, 1, 0))
  },
  background({ c, w, clock: t, d, night }) {
    const x = w * 0.31 + (4020 - d) * 0.077
    const s = Math.min(1, w / 740)
    box(c, 0, 237, w, 140, 0, gradient(c, 0, 237, 0, 140, '#edba9a00', '#967d96'))
    at(c, w * 0.55, 306, 1, () => {
      path(c, 'M-580 0L-205 -82L-111 -70L5 -126L30 -117L54 -142L172 -37L270 -92L601 0Z', '#8a779c')
      path(c, 'M-70 -89L5 -126L30 -117L54 -142L110 -93L47 -116L29 -102L11 -114Z', '#ffe5be')
    })
    water(c, w, 289, d, t)
    c.save()
    c.translate(w * 0.83 + (4020 - d) * 0.024, 293)
    c.scale(-1, 1)
    cliff(c, 0, 0, s * 0.67, t, false)
    c.restore()
    for (let i = 0; i < 6; i++)
      cottage(c, w * 0.66 + i * 60 + (4020 - d) * 0.037, 317, 0.45, night, i % 2 ? '#eb553c' : '#fac168')
    cliff(c, x, 345, s, t, true)
    for (let i = 0; i < 6; i++) {
      const k = (i / 6 + t * 0.59) % 1
      oval(c, x, 347 + 21 * k, 15 + 100 * k, 2 + 7 * k, 'transparent', '#e4fcf8a4', 2)
    }
  },
  foreground({ c, w, d, t, view, wave, night }) {
    c.globalAlpha *= (1 - view.close) * smooth((6400 - d) / 1000)
    const s = Math.min(1, w / 810) * (1 - 0.17 * (1 - view.far))
    const p = t % 13
    at(c, w * 0.52 + (4020 - d) * 0.094 * s, 648, s, () => {
      const edge = w / s + 550
      box(c, 6, -18, edge, 34, 3, '#a4543a', ink, 3)
      for (let i = 0; i < edge; i += 74) box(c, 11 + i, -21, 16, 110, 3, '#63303b', ink, 2)
      line(c, 7, -14, edge, -14, '#ffcb75', 6)
      cottage(c, 322, -19, 0.98, night, '#ce3e33')
      pine(c, 417, -20, 1.24)
      ferry(c, 0, p, wave, night)
    })
  },
}
