import { capacity, spacing } from './fleet'

// Each step on the camera dial spans roughly one doubling of apparent size.
export const clampView = (n: number) => Math.max(-1, Math.min(2, n))
export const nearestView = (n: number) => Math.round(clampView(n))
export const nextView = (n: number) => (nearestView(n) === 2 ? -1 : nearestView(n) + 1)

const cabCenter = 189
const trainCenter = (452 - capacity * spacing) / 2
const sceneryScale = 0.42 * 0.92
const cloudsScale = 0.42 * 0.32

// Blend the selected views directly. Jumping from follow to clouds should not
// swing the cab right through the scenery framing on the way to the left.
export class Camera {
  private close = 0
  private far = 0
  private clouds = 0

  update(view: number, dt: number) {
    const ease = 1 - Math.exp(-dt * 6.5)
    this.close += (Math.max(0, view - 1) - this.close) * ease
    this.far += (Math.min(1, Math.max(0, 1 - view)) - this.far) * ease
    this.clouds += (Math.max(0, -view) - this.clouds) * ease
  }

  frame(w: number, h: number, lookAhead: number, river = 0) {
    const { close, far, clouds } = this
    const scenery = far - clouds
    const follow = 1 - far - close
    const base = Math.min(w / 1140, h / 770)
    const nearScale = Math.min(w / 435, h / 315)
    const reveal = Math.max(lookAhead, river * 0.46) * follow
    const zoom = sceneryScale ** scenery * cloudsScale ** clouds * (nearScale / base) ** close
    const scale = base * zoom * (1 - 0.26 * reveal)
    // Place the whole train at one third in clouds and slightly left in scenery.
    // Keep the tail clear of the whistle on the steepest climb.
    const rail = h * ((0.63 + river * 0.096) * follow + 0.655 * close + 0.6 * scenery + 0.637 * clouds)
    const center = w * (0.53 * follow + 0.43 * close + 0.45 * scenery + clouds / 3 - 0.14 * reveal)
    const cab = center + (cabCenter - trainCenter) * base * (sceneryScale * scenery + cloudsScale * clouds)
    return { scale, rail, x: cab - cabCenter * scale, close, far, clouds, scenery }
  }
}

export type Framing = ReturnType<Camera['frame']>

// Listen only on the scenery. Two hands operating the horn and lever never zoom.
export function cameraGestures(
  canvas: HTMLCanvasElement,
  change: (fn: (view: number) => number) => void,
  onTrain: (x: number, y: number) => boolean,
) {
  const pointers = new Map<number, PointerEvent>()
  let tap: PointerEvent | undefined
  let previousGap = 0
  function gap() {
    const [a, b] = pointers.values()
    return Math.max(20, Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY))
  }
  function start(e: PointerEvent) {
    if (e.button !== 0 || pointers.size >= 2) return
    canvas.setPointerCapture(e.pointerId)
    pointers.set(e.pointerId, e)
    tap = pointers.size === 1 ? e : undefined
    if (pointers.size === 2) previousGap = gap()
  }
  function move(e: PointerEvent) {
    if (!pointers.has(e.pointerId)) return
    if (tap && Math.hypot(e.clientX - tap.clientX, e.clientY - tap.clientY) > 12) tap = undefined
    pointers.set(e.pointerId, e)
    if (pointers.size === 2) {
      const current = gap()
      const delta = Math.log2(current / previousGap)
      previousGap = current
      change((n) => clampView(n + delta))
    }
  }
  function end(e: PointerEvent) {
    if (!pointers.delete(e.pointerId)) return
    if (tap && e.type === 'pointerup' && onTrain(e.clientX, e.clientY)) change(nextView)
    tap = undefined
  }
  function wheel(e: WheelEvent) {
    e.preventDefault()
    const delta = e.deltaY * (e.deltaMode === 0 ? 0.004 : 0.08)
    change((n) => clampView(n - delta))
  }
  canvas.addEventListener('pointerdown', start)
  canvas.addEventListener('pointermove', move)
  canvas.addEventListener('pointerup', end)
  canvas.addEventListener('pointercancel', end)
  canvas.addEventListener('lostpointercapture', end)
  canvas.addEventListener('wheel', wheel, { passive: false })
  return () => {
    canvas.removeEventListener('pointerdown', start)
    canvas.removeEventListener('pointermove', move)
    canvas.removeEventListener('pointerup', end)
    canvas.removeEventListener('pointercancel', end)
    canvas.removeEventListener('lostpointercapture', end)
    canvas.removeEventListener('wheel', wheel)
  }
}
