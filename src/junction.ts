import { type Brush, box, gradient, halo, line, oval, path, tau } from './paint'
import {
  circuit,
  forkLength as length,
  forks,
  span,
  tunnelExit,
  tunnelLength,
  riverSlope,
  riverEntry,
  riverLength,
  riverHeight,
} from './track'
import { smooth } from './weather'
import type { Place } from './excursions'
import { spacing } from './fleet'

const elevation = 336
const nose = 452
export type Route = 'mountain' | 'sea'
const direction = (route: Route) => (route === 'mountain' ? -1 : 1)
function rise(x: number) {
  return x <= 0 || x >= length ? 0 : (elevation / 2) * (1 - Math.cos((tau * x) / length))
}

export type Station = Place | '云海' | '江南' | '富士山' | '尼罗河'
export const viaTunnel = (station: Station) => station !== '云海' && station !== '江南'

export class Junctions {
  private routes: Route[] = ['mountain', 'sea']
  private distance = 0
  private extra = 0
  private branchStart = Infinity
  private branchLength = riverLength
  private connected = false
  private station: Station = '云海'
  private booked: Station = '云海'
  private siding: Station = '江南'
  branchAt = -Infinity
  get onBranch() {
    return this.branchAt >= -nose && this.branchAt < this.branchLength
  }
  get onRiver() {
    return this.onBranch && this.station === '江南'
  }
  get onLake() {
    return this.onBranch && this.station === '富士山'
  }
  get onNile() {
    return this.onBranch && this.station === '尼罗河'
  }
  get excursion() {
    const s = this.station
    return this.onBranch && s !== '江南' && s !== '云海' && s !== '富士山' && s !== '尼罗河' ? s : undefined
  }
  get viaTunnel() {
    return this.onBranch && viaTunnel(this.station)
  }
  // The middle nine spans are level on every tunnel branch.
  get tunnelStart() {
    const entry =
      this.excursion === '长城脚下' ? 5 * span : this.excursion === '挪威峡湾' ? 9 * span : riverSlope
    return entry - this.branchAt
  }
  get scenicAt() {
    return this.branchAt - tunnelLength
  }
  get branchView() {
    const exit = this.onRiver ? riverLength - nose : this.branchLength
    const entry = this.viaTunnel ? (this.scenicAt + 1800) / 1800 : (this.branchAt + nose) / 2000
    return smooth(entry) * smooth((exit - this.branchAt) / 2100)
  }
  get connecting() {
    return this.onRiver && this.branchAt + nose < riverLength
  }
  get destination() {
    return this.connecting && this.siding === '江南' ? '富士山' : this.siding
  }
  get ticket() {
    return this.booked
  }
  reserve(station: Station) {
    this.booked = station
    this.siding = viaTunnel(station) ? station : '江南'
  }
  private get takingBranch() {
    return this.approach === 2 && this.booked !== '云海'
  }
  private pointer = -1
  approach = 0
  call = 0
  lookAhead = 0
  scenery = 0
  progress = 0
  route: Route = 'mountain'
  get right() {
    return this.approach >= 2 ? this.booked !== '云海' : this.routes[this.approach] === 'sea'
  }
  choose(index: number, right: boolean) {
    if (index !== this.approach || index < 0 || right === this.right) return false
    if (index >= 2) this.booked = right ? this.destination : '云海'
    else this.routes[index] = right ? 'sea' : 'mountain'
    return true
  }
  update(distance: number, dt: number, horn: boolean) {
    // The odometer and wheels never reset. Only the original loop pauses during a detour.
    const main = (distance - this.extra) % circuit
    const joining =
      this.connecting && viaTunnel(this.booked) && distance + nose >= this.branchStart + riverLength
    if (joining || (this.takingBranch && main + nose >= riverEntry && main < riverEntry)) {
      this.connected = joining
      this.branchStart = joining ? this.branchStart + riverLength : distance - main + riverEntry
      this.station = this.booked
      this.booked = '云海'
      this.siding = '江南'
      this.branchLength = riverLength + (viaTunnel(this.station) ? tunnelLength : 0)
      this.extra += this.branchLength
    }
    this.branchAt = distance - this.branchStart
    const loop = this.onBranch ? this.branchStart - this.extra + this.branchLength : distance - this.extra
    this.distance = loop % circuit
    const front = this.distance + nose
    const index = this.onBranch
      ? this.connecting && this.branchAt >= riverLength - 3 * span
        ? 3
        : -1
      : this.distance >= forks[1] + length - 1350 && front < riverEntry
        ? 2
        : front < forks[0] || front >= riverEntry
          ? 0
          : this.distance >= tunnelExit && front < forks[1]
            ? 1
            : -1
    if (index >= 0) {
      const target = index >= 2 ? (this.booked !== '云海' ? 1 : -1) : direction(this.routes[index])
      this.pointer =
        this.approach === index ? this.pointer + (target - this.pointer) * (1 - Math.exp(-dt * 17)) : target
    }
    if (this.approach >= 2 && index !== this.approach) this.siding = '江南'
    this.approach = index
    const current = this.distance >= tunnelExit ? 1 : 0
    // Ease the following camera back as the signal comes into view.
    const reveal = (ahead: number) => smooth((1150 - ahead) / 900) * smooth((ahead + 1250) / 1150)
    const entry = riverEntry - front
    this.lookAhead =
      index === 3
        ? reveal(riverLength - this.branchAt - nose)
        : this.onBranch
          ? reveal(-nose - this.branchAt) * smooth(-this.branchAt / nose)
          : Math.max(reveal(forks[current] - front), reveal(entry) * smooth((entry + nose) / nose))
    this.route = this.routes[current]
    this.progress = (this.distance + 210 - forks[current]) / length
    this.scenery = smooth((this.progress + 0.06) / 0.23) * smooth((1 - this.progress) / 0.21)
    this.call = horn && this.scenery > 0.1 ? 1 : Math.max(0, this.call - dt / 1.65)
    return loop
  }
  // All cars sample the same track, including the tail across the lap boundary.
  private position(x: number, snap = false) {
    // Before locking the switch, preview the downhill spans beyond the signal.
    const relative = this.takingBranch ? this.distance - riverEntry + x : this.branchAt + x
    const along = snap ? Math.round(relative) : relative
    // Extra flat spans under the branch tunnel. Keep the previous climb under the rear cars.
    const tunnel = viaTunnel(this.takingBranch ? this.booked : this.station)
    const size = tunnel ? riverLength + tunnelLength : riverLength
    if (along >= 0 && along < size) {
      const at = tunnel && along >= riverSlope ? Math.max(riverSlope, along - tunnelLength) : along
      return { river: true, at }
    }
    if (this.onRiver && along >= size && viaTunnel(this.booked) && this.connecting)
      return { river: true, at: Math.min(along - size, riverSlope) }
    if (this.viaTunnel && this.connected && along < 0 && along >= -riverLength)
      return { river: true, at: riverLength + along }
    const main = this.onBranch ? riverEntry + along - (along >= size ? size : 0) : this.distance + x
    return { river: false, at: ((snap ? Math.round(main) : main) + circuit) % circuit }
  }
  height(x: number) {
    const { river, at } = this.position(x)
    if (river) return riverHeight(at)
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
  // Called once per bridge span. Each fork replaces whole suspension spans.
  bridge(c: Brush, x: number, depth: number, t: number) {
    const { river, at } = this.position(x, true)
    if (
      river ||
      (at === riverEntry && Math.round(this.branchAt + x) !== this.branchLength) ||
      (this.onRiver && at === riverEntry && this.connecting)
    ) {
      c.save()
      c.translate(x, 0)
      const start = river ? at : 0
      const down = river || this.takingBranch
      const y = riverHeight(start)
      const end = riverHeight(start + span)
      c.beginPath()
      c.moveTo(0, y + 395)
      c.bezierCurveTo(88, y - 60, span - 88, end - 60, span, end + 395)
      c.strokeStyle = '#43273f'
      c.lineWidth = 24
      c.stroke()
      box(c, -19, y + 20, 38, Math.max(500, depth), 3, '#38253d')
      box(c, 6, y + 20, 7, Math.max(500, depth), 2, '#995248')
      box(c, -32, y + 28, 64, 18, 3, '#814449', '#342337', 4)
      if (!start) deck(c, 0, down ? -1 : 1, false, t, down ? () => 0 : riverHeight)
      deck(c, start, down ? 1 : -1, true, t, down ? riverHeight : () => 0)
      if (!start) {
        const pointer = this.approach >= 2 ? this.pointer : down ? 1 : -1
        c.beginPath()
        for (let z = 0; z <= 480; z += 12) c.lineTo(z, 8 + ((pointer + 1) * riverHeight(z)) / 2)
        c.strokeStyle = pointer < 0 ? '#94eaff' : '#ffce54'
        c.lineWidth = 7
        c.stroke()
        oval(c, 0, 8, 11, 11, '#ffd571', '#452435', 4)
        signal(c, pointer, t)
      }
      c.restore()
      return true
    }
    const i = at >= forks[1] ? 1 : 0
    const dx = at - forks[i]
    if (dx < 0 || dx >= length) return false
    c.save()
    c.translate(x, 0)
    const sign = direction(this.routes[i])
    const base = rise(dx),
      end = rise(dx + span)
    c.beginPath()
    c.moveTo(0, base + 260)
    c.bezierCurveTo(80, base - 31, span - 80, end - 31, span, end + 260)
    c.lineWidth = 18
    c.strokeStyle = '#502635'
    c.stroke()
    if (base) {
      box(c, -12, -base + 22, 24, 2 * base, 2, '#563049')
      box(c, 3, -base + 22, 6, 2 * base, 2, '#ab5547')
      for (const brace of [-116, 116]) line(c, 0, base - 54, brace, 26 - rise(dx + brace), '#563049', 10)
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

function deck(
  c: Brush,
  dx: number,
  sign: number,
  active: boolean,
  t: number,
  profile = (x: number) => sign * rise(x),
) {
  const rail = (x: number) => profile(x + dx)
  c.save()
  if (!active) c.globalAlpha = 0.54
  const steel = active ? '#382137' : '#653f59'
  const light = sign < 0 ? '#94eaff' : '#ffcb56'
  c.lineJoin = 'round'
  c.beginPath()
  for (let x = 0; x <= span; x += 12) c.lineTo(x, rail(x) + 17)
  c.lineWidth = 34
  c.strokeStyle = steel
  c.stroke()
  for (let x = 0; x < span; x += 48) {
    const y = rail(x),
      yy = rail(x + 24)
    line(c, x, y + 28, x + 24, yy + 11, '#ab5146', 5)
    line(c, x + 24, yy + 11, x + 48, rail(x + 48) + 28, '#ab5146', 5)
    for (const u of [x, x + 24]) line(c, u, rail(u) + 5, u + 16, rail(u + 16) + 5, '#c37548', 4)
  }
  for (const offset of [1, 32]) {
    c.beginPath()
    for (let x = 0; x <= span; x += 12) c.lineTo(x, rail(x) + offset)
    c.lineWidth = offset === 1 ? 3 : 2
    c.strokeStyle = offset === 1 ? light : '#b45846'
    c.stroke()
  }
  if (active)
    for (let x = 72; x < span; x += 144) {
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
