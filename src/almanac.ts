export const seasons = ['春天', '夏天', '秋天', '冬天'] as const
export type Season = (typeof seasons)[number]
export const skies = ['自然', '晴天', '下雨', '起雾', '下雪'] as const
export type Sky = (typeof skies)[number]
export type Almanac = { season: Season; sky: Sky; cycle: boolean }

export function nextVisit(book: Almanac) {
  if (!book.cycle) return
  book.season = seasons[(seasons.indexOf(book.season) + 1) % seasons.length]
  book.sky = '自然'
}
