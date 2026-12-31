import { fjord } from './fjord'
import { andes } from './andes'
import { savanna } from './savanna'
import { canal } from './canal'
import { wall } from './wall'
import { alps } from './alps'
import type { Brush } from './paint'
import type { Daylight } from './day'
import type { Framing } from './camera'
import type { RailwaySound } from './sound'
import { smooth } from './weather'
import { riverSlope } from './track'

export const excursions = {
  阿尔卑斯山: alps,
  长城脚下: wall,
  荷兰海边: canal,
  东非草原: savanna,
  安第斯高原: andes,
  挪威峡湾: fjord,
}
export type Place = keyof typeof excursions
export interface Landscape {
  caption: string
  card(c: Brush): void
  background(frame: Scene): void
  foreground?(frame: Scene): void
  sound?(sound: RailwaySound, frame: Scene, dt: number): void
}
export interface Scene {
  c: Brush
  w: number
  d: number
  // The sky and running water move during the descent. Dockside events begin on the flat.
  clock: number
  t: number
  wave: number
  night: number
  view: Framing
}

// Draw one opaque backdrop before fading the whole valley in over the clouds.
export class Excursion {
  private canvas = document.createElement('canvas')
  private time = 0
  private age = Infinity
  private frame?: Scene
  private landscape?: Landscape
  draw(
    place: Place,
    target: Brush,
    width: number,
    height: number,
    d: number,
    time: number,
    opacity: number,
    day: Daylight,
    view: Framing,
    dt: number,
    horn: boolean,
    sound: RailwaySound,
  ) {
    if (!opacity) return
    const landscape: Landscape = excursions[place]
    this.landscape = landscape
    this.time = d < riverSlope ? 0 : this.time + dt
    this.age = horn ? 0 : this.age + dt
    const w = (width * 800) / height
    const canvas = this.canvas
    if (canvas.width !== target.canvas.width || canvas.height !== target.canvas.height) {
      canvas.width = target.canvas.width
      canvas.height = target.canvas.height
    }
    const c = canvas.getContext('2d')!
    c.setTransform(canvas.width / w, 0, 0, canvas.height / 800, 0, 0)
    c.lineJoin = c.lineCap = 'round'
    day.sky(c, w, 640, time, view.clouds)
    day.constellation(c, w, 800, time)
    const wave = smooth(this.age / 0.24) * smooth((2.3 - this.age) / 0.5)
    const frame = (this.frame = { c, w, d, clock: time, t: this.time, night: day.night, wave, view })
    c.save()
    landscape.background(frame)
    c.restore()
    c.save()
    c.globalAlpha = day.night * 0.43
    c.fillStyle = '#251948'
    c.fillRect(0, 0, w, 800)
    c.restore()
    if (!document.hidden) landscape.sound?.(sound, frame, dt)
    target.save()
    target.globalAlpha = opacity
    target.drawImage(canvas, 0, 0, width, height)
    target.restore()
  }
  foreground(c: Brush, height: number, opacity: number) {
    if (!opacity || !this.frame || !this.landscape?.foreground) return
    c.save()
    c.scale(height / 800, height / 800)
    c.globalAlpha = opacity
    c.lineJoin = c.lineCap = 'round'
    this.landscape.foreground({ ...this.frame, c })
    c.restore()
  }
}
