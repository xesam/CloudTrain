// Each step on the camera dial spans roughly one doubling of apparent size.
export const clampView = (n: number) => Math.max(-1, Math.min(2, n))
export const nearestView = (n: number) => Math.round(clampView(n))
export const nextView = (n: number) => (nearestView(n) === 2 ? -1 : nearestView(n) + 1)

export function framing(w: number, h: number, camera: number, loaded = false) {
  const close = Math.max(0, camera - 1)
  const far = Math.min(1, Math.max(0, 1 - camera))
  const clouds = Math.max(0, -camera)
  const base = Math.min(w / 1140, h / 770)
  const nearScale = Math.min(w / 435, h / 315)
  // Let the driver count all five wagons in scenery view. Blend back to the usual framing at either end.
  const overview = loaded ? far * (1 - clouds) : 0
  const scale = base * 0.42 ** far * 0.32 ** clouds * (nearScale / base) ** close * (1 - overview * 0.08)
  const rail = h * (0.63 + far * 0.025 + close * 0.025 - clouds * 0.018)
  const normal = w * (0.53 + far * 0.04 - close * 0.1 + clouds * 0.018) - scale * 189
  const x = normal + (w * 0.5 + scale * 652 - normal) * overview
  return { scale, rail, x, close, far, clouds, overview }
}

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
