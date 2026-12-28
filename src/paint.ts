export type Brush = CanvasRenderingContext2D
export type Ink = string | CanvasGradient
export const tau = Math.PI * 2
export function gradient(c: Brush, x: number, y: number, dx: number, dy: number, ...colors: string[]) {
  const g = c.createLinearGradient(x, y, x + dx, y + dy)
  colors.forEach((color, i) => g.addColorStop(i / (colors.length - 1), color))
  return g
}
export function halo(c: Brush, x: number, y: number, r: number, color: string) {
  const g = c.createRadialGradient(x, y, 0, x, y, r)
  g.addColorStop(0, color)
  g.addColorStop(1, color.slice(0, 7) + '00')
  oval(c, x, y, r, r, g)
}
export function fill(c: Brush, ink: Ink, edge?: Ink, width = 1) {
  c.fillStyle = ink
  c.fill()
  if (edge) {
    c.strokeStyle = edge
    c.lineWidth = width
    c.stroke()
  }
}
export function oval(
  c: Brush,
  x: number,
  y: number,
  rx: number,
  ry: number,
  ink: Ink,
  edge?: Ink,
  width = 1,
) {
  c.beginPath()
  c.ellipse(x, y, rx, ry, 0, 0, tau)
  fill(c, ink, edge, width)
}
export function box(
  c: Brush,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
  ink: Ink,
  edge?: Ink,
  width = 1,
) {
  c.beginPath()
  c.roundRect(x, y, w, h, r)
  fill(c, ink, edge, width)
}
export function path(c: Brush, d: string, ink: Ink, edge?: Ink, width = 1) {
  const p = new Path2D(d)
  c.fillStyle = ink
  c.fill(p)
  if (edge) {
    c.strokeStyle = edge
    c.lineWidth = width
    c.stroke(p)
  }
}
export function line(c: Brush, x: number, y: number, x2: number, y2: number, ink: Ink, width: number) {
  c.beginPath()
  c.moveTo(x, y)
  c.lineTo(x2, y2)
  c.strokeStyle = ink
  c.lineWidth = width
  c.stroke()
}
export function random(seed: number) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
}
