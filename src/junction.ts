import { type Brush, box, gradient, halo, line, oval, path, tau } from './paint'
import { circuit } from './tunnel'
import { smooth } from './weather'
import { spacing } from './fleet'

// Both switches sit at existing bridge towers. The second is beyond the tunnel.
const forks = [1630, 9310]
const tunnelExit = 7390
const length = 2880
const nose = 452
export type Route = 'mountain' | 'sea'
const direction = (route: Route) => (route === 'mountain' ? -1 : 1)
function rise(x: number) {
  return x <= 0 || x >= length ? 0 : 67 * (1 - Math.cos((tau * x) / length))
}

export class Junctions {
  private routes: Route[] = ['mountain', 'sea']
  private distance = 0
  private pointer = -1
  approach = 0
  call = 0
  lookAhead = 0
  scenery = 0
  progress = 0
  route: Route = 'mountain'
  get choice() {
    return this.routes[this.approach]
  }
  choose(index: number, route: Route) {
    if (index !== this.approach || index < 0 || route === this.choice) return false
    this.routes[index] = route
    return true
  }
  update(distance: number, dt: number, horn: boolean) {
    this.distance = distance % circuit
    const front = this.distance + nose
    // Lock before the first axle, even if the lever is still being dragged.
    const index =
      front < forks[0] || this.distance >= forks[1] + length
        ? 0
        : this.distance >= tunnelExit && front < forks[1]
          ? 1
          : -1
    if (index >= 0) {
      const target = direction(this.routes[index])
      this.pointer =
        this.approach === index ? this.pointer + (target - this.pointer) * (1 - Math.exp(-dt * 17)) : target
    }
    this.approach = index
    const current = this.distance >= tunnelExit ? 1 : 0
    // Ease the following camera back as the signal comes into view.
    const untilSwitch = forks[current] - front
    this.lookAhead = smooth((1150 - untilSwitch) / 900) * smooth((untilSwitch + 1250) / 1150)
    this.route = this.routes[current]
    this.progress = (this.distance + 210 - forks[current]) / length
    this.scenery = smooth((this.progress + 0.06) / 0.23) * smooth((1 - this.progress) / 0.21)
    this.call = horn && this.scenery > 0.1 ? 1 : Math.max(0, this.call - dt / 1.65)
  }
  // All cars sample the same track, including the tail across the lap boundary.
  height(x: number) {
    const at = (this.distance + x + circuit) % circuit
    const i = at >= forks[1] ? 1 : 0
    return direction(this.routes[i]) * rise(at - forks[i])
  }
  align(c: Brush, x: number) {
    const origin = Math.min(0, Math.floor(x / spacing)) * spacing
    const mid = origin + (origin === 0 ? 211 : 165)
    const radius = origin === 0 ? 128 : 110
    const back = this.height(mid - radius),
      front = this.height(mid + radius)
    if (!back && !front) return
    c.translate(mid, (front + back) / 2)
    c.rotate(Math.atan2(front - back, 2 * radius))
    c.translate(-mid, 0)
  }
  // Called once per bridge span. Each fork replaces exactly three suspension spans.
  bridge(c: Brush, x: number, depth: number, t: number) {
    const at = Math.round(this.distance + x + circuit) % circuit
    const i = at >= forks[1] ? 1 : 0
    const dx = at - forks[i]
    if (dx < 0 || dx >= length) return false
    c.save()
    c.translate(x, 0)
    const sign = direction(this.routes[i])
    const base = rise(dx),
      end = rise(dx + 960)
    c.beginPath()
    c.moveTo(0, base + 260)
    c.bezierCurveTo(80, base - 31, 880, end - 31, 960, end + 260)
    c.lineWidth = 18
    c.strokeStyle = '#502635'
    c.stroke()
    if (base) {
      box(c, -12, -base + 22, 24, 2 * base, 2, '#563049')
      box(c, 3, -base + 22, 6, 2 * base, 2, '#ab5547')
      for (const side of [-1, 1]) line(c, 0, base - 54, side * 116, -base + 26, '#563049', 10)
    }
    deck(c, dx, -sign, false, t)
    deck(c, dx, sign, true, t)
    const y = base
    box(c, -17, y + 22, 34, Math.max(depth, 500), 2, '#472942')
    box(c, 5, y + 34, 6, Math.max(depth, 500), 2, '#a75850')
    box(c, -30, y + 24, 60, 18, 4, '#713747', '#39203a', 4)
    if (!dx) {
      // A moving switch blade meets the lit rail. Snap it home before the wheels arrive.
      const pointer = this.approach === i ? this.pointer : sign
      c.beginPath()
      for (let z = 0; z <= 336; z += 12) c.lineTo(z, 8 + pointer * rise(z))
      c.strokeStyle = '#452435'
      c.lineWidth = 13
      c.stroke()
      c.strokeStyle = pointer < 0 ? '#94eaff' : '#ffce54'
      c.lineWidth = 7
      c.stroke()
      oval(c, 0, 8, 11, 11, '#ffd571', '#452435', 4)
      signal(c, pointer, t)
    }
    c.restore()
    return true
  }
}

function deck(c: Brush, dx: number, sign: number, active: boolean, t: number) {
  const rail = (x: number) => sign * rise(x + dx)
  c.save()
  if (!active) c.globalAlpha = 0.54
  const steel = active ? '#382137' : '#653f59'
  const light = sign < 0 ? '#94eaff' : '#ffcb56'
  c.lineJoin = 'round'
  c.beginPath()
  for (let x = 0; x <= 960; x += 12) c.lineTo(x, rail(x) + 17)
  c.lineWidth = 34
  c.strokeStyle = steel
  c.stroke()
  for (let x = 0; x < 960; x += 48) {
    const y = rail(x),
      yy = rail(x + 24)
    line(c, x, y + 28, x + 24, yy + 11, '#ab5146', 5)
    line(c, x + 24, yy + 11, x + 48, rail(x + 48) + 28, '#ab5146', 5)
    for (const u of [x, x + 24]) line(c, u, rail(u) + 5, u + 16, rail(u + 16) + 5, '#c37548', 4)
  }
  for (const offset of [1, 32]) {
    c.beginPath()
    for (let x = 0; x <= 960; x += 12) c.lineTo(x, rail(x) + offset)
    c.lineWidth = offset === 1 ? 3 : 2
    c.strokeStyle = offset === 1 ? light : '#b45846'
    c.stroke()
  }
  if (active)
    for (let x = 72; x < 960; x += 144) {
      const y = rail(x) + 18
      const on = (1 + Math.cos((x + dx) / 96 - t * 4)) / 2
      oval(c, x, y, 8, 8, steel, '#db8b42', 2)
      halo(c, x, y, 12 + on * 24, light + 'cc')
      oval(c, x, y, 4 + 2 * on, 4 + 2 * on, light)
    }
  c.restore()
}
function signal(c: Brush, position: number, t: number) {
  const ink = '#422136'
  box(c, -10, -190, 20, 190, 4, ink)
  for (let i = 0; i < 5; i++) path(c, 'M-6 ' + (-18 - i * 26) + ' l12 -6 v12 l-12 6Z', '#ffbf55')
  c.translate(0, -198)
  oval(c, 0, 0, 54, 54, gradient(c, 0, -54, 0, 108, '#fff2a2', '#ed9748', '#9e4932'), ink, 5)
  oval(c, 0, 0, 43, 43, '#29213b', ink, 3)
  c.rotate(position * 0.62)
  const color = position < 0 ? '#9cefff' : '#ffdb66'
  halo(c, 0, 0, 57 + 7 * Math.sin(t * 4), color + 'a8')
  path(c, 'M-30 -9 H2 V-23 L33 0 L2 23 V9 H-30Z', color, '#fff8db', 3)
}
