import { box, oval, gradient, tau, type Brush } from './paint'

const pitch = 16
const radius = (12 * pitch) / tau
const edge = '#43253c'
export function pinion(c: Brush, distance: number) {
  c.save()
  c.translate(0, -radius)
  c.rotate(distance / radius)
  for (let i = 0; i < 12; i++) {
    c.rotate(tau / 12)
    box(c, -4, 22, 8, 12, 2, '#ffd268', edge, 1.8)
  }
  oval(c, 0, 0, 27, 27, gradient(c, -20, -20, 48, 44, '#fff9b0', '#ffb72b', '#b14e25'), edge, 2)
  for (let i = 0; i < 6; i++) {
    c.rotate(tau / 6)
    oval(c, 0, 17, 5, 5, edge)
  }
  oval(c, 0, 0, 9, 9, '#ec5337', edge, 2)
  oval(c, -2, -2, 3, 3, '#fffaca')
  c.restore()
}
export function rackRail(
  c: Brush,
  distance: number,
  left: number,
  right: number,
  height: (x: number) => number,
) {
  const phase = ((distance % pitch) + pitch) % pitch
  c.beginPath()
  for (let x = 8 - phase + pitch * Math.floor(left / pitch); x <= right + pitch; x += pitch) {
    const y = height(x)
    c.rect(x - 3, y - 5, 6, 10)
  }
  c.fillStyle = '#f9bf55'
  c.fill()
  c.strokeStyle = edge
  c.lineWidth = 1.5
  c.stroke()
}
