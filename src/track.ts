// The track repeats at bridge towers. Extend both forks without shortening the
// flat approaches where the driver can choose a route.
export const span = 960
export const bridgeOffset = 290
export const forkLength = 4 * span
const first = 2 * span - bridgeOffset
export const entrance = first + forkLength
export const tunnelLength = 3 * span
export const tunnelExit = entrance + tunnelLength
const second = tunnelExit + 2 * span
export const forks = [first, second]
export const circuit = second + forkLength + span + bridgeOffset

// Optional excursion. Both ends meet a tower on the level part of the main line.
export const riverEntry = circuit - bridgeOffset
export const riverLength = 12 * span
export const riverSlope = 3 * span
export function riverHeight(at: number) {
  const u = Math.min(at, riverLength - at) / riverSlope
  return u <= 0 ? 0 : u >= 1 ? 480 : 240 * (1 - Math.cos(Math.PI * u))
}
