// Advance the production requestAnimationFrame loop in deterministic 50 ms ticks.
export async function animationClock(page) {
  await page.addInitScript(() => {
    const queue = new Map()
    let id = 0,
      now = 0
    window.requestAnimationFrame = (fn) => {
      queue.set(++id, fn)
      return id
    }
    window.cancelAnimationFrame = (key) => queue.delete(key)
    window.step = (n) => {
      for (let i = 0; i < n; i++) {
        now += 50
        const batch = [...queue.values()]
        queue.clear()
        for (const fn of batch) fn(now)
      }
    }
  })
  return async (n) => {
    await page.waitForTimeout(40)
    await page.evaluate((n) => window.step(n), n)
  }
}
