import { rackRail } from './rack'
import { Excursion } from './excursions'
import { Nile } from './nile'
import { Lake } from './fuji'
import { riverHeight, riverSlope } from './track'
import { type Almanac, nextVisit } from './almanac'
import { Jiangnan, riverside } from './jiangnan'
import { Junctions } from './junction'
import { cargoRoofs, type Cargo } from './cargo'
import { fleet, capacity, spacing } from './fleet'
import { Daylight } from './day'
import { halo, oval, random, type Brush } from './paint'
import { bridge, makeSky } from './sky'
import { Camera, cameraGestures } from './camera'
import { train, trainLengthBehindCab } from './train'
import { RailwaySound } from './sound'
import { tunnel, tunnelAt, tunnelLight } from './tunnel'
import { SnowCountry } from './snow'
import { rainCurtain, smooth, splashes, Weather } from './weather'
import { DinosaurIsland } from './dinosaur'
import { FoxPilot } from './pilot'
import { CloudWhale } from './whale'
import { Visitor, visitorTrack } from './visitor'

export function controls() {
  return {
    vehicle: fleet[0],
    loads: [] as Cargo[],
    points: new Junctions(),
    almanac: { season: '春天', sky: '自然', cycle: true } as Almanac,
    paused: false,
    distance: 0,
    view: 1,
    speed: 0.45,
    horn: false,
    burst: 0,
    light: true,
    sound: new RailwaySound(),
  }
}
export type Controls = ReturnType<typeof controls>

function steam(c: Brush, time: number, speed: number, clouds: number) {
  const rand = random(358)
  const opacity = c.globalAlpha
  const drift = (110 + speed * 770) * (1 + 1.35 * clouds)
  for (let i = 35; i >= 0; i--) {
    const age = ((i + time * 14) % 36) / 36
    const x = 359 - age * drift + Math.sin(age * 13 + time) * age * 18
    const y = -210 - 148 * Math.sqrt(age + 0.012) - 33 * age * Math.cos(time + age * 10)
    const r = (8 + age * (62 + clouds * 23)) * (0.84 + rand() * 0.3)
    c.globalAlpha = opacity * 0.9 * (1 - age ** 1.4)
    oval(c, x, y, r * 1.22, r, '#ffcfb8')
    for (let j = 0; j < 4; j++)
      oval(c, x + (rand() - 0.45) * 1.85 * r, y - r * rand(), r * 0.78, r * 0.73, '#fff4d7')
  }
  c.globalAlpha = opacity * 0.9
  for (let j = 0; j <= 10; j++) {
    const age = j * 0.003
    oval(c, 359 - age * drift, -212 - 148 * Math.sqrt(age + 0.012), 8 + j * 0.28, 9, '#fff3da')
  }
}
function whistleSteam(c: Brush, blast: number, time: number) {
  if (blast > 0) {
    c.globalAlpha = blast
    for (let j = 0; j < 9; j++) {
      const y = (j + time * 21) % 9
      oval(c, 171 + Math.sin(y * 3) * y, -215 - y * 13, 5 + y * 1.5, 8 + y, '#fff9da')
    }
  }
  c.globalAlpha = 1
}
export function drive(
  canvas: HTMLCanvasElement,
  state: Controls,
  select: (fn: (view: number) => number) => void,
  approach: (index: number) => void,
) {
  const c = canvas.getContext('2d', { alpha: false })!
  const { points } = state
  const excursion = new Excursion()
  const nile = new Nile()
  const lake = new Lake(state.sound)
  const river = new Jiangnan(state.sound)
  const whale = new CloudWhale()
  const pilot = new FoxPilot()
  const island = new DinosaurIsland()
  const weather = new Weather()
  const winter = new SnowCountry()
  const daylight = new Daylight()
  const sky = makeSky(whale, pilot, island, weather, winter, daylight, points)
  const thunder = () => state.sound.thunder()
  const coo = () => state.sound.coo()
  const swoop = () => state.sound.swoop()
  const breathe = () => state.sound.spout()
  const visitor = new Visitor()
  const reply = () => state.sound.reply()
  const camera = new Camera()
  let frame = 0,
    previous = 0,
    time = 0,
    cloudTime = 0,
    v = state.speed,
    blast = 0
  let w = 0,
    h = 0,
    dpr = 1
  const resize = () => {
    w = canvas.clientWidth
    h = canvas.clientHeight
    dpr = Math.min(devicePixelRatio, 2, 2400 / Math.max(1, w, h))
    canvas.width = Math.round(w * dpr)
    canvas.height = Math.round(h * dpr)
  }
  const silenceHiddenTrain = () => {
    if (document.hidden) {
      state.sound.stopWheels()
      state.sound.setRain(0)
    }
  }
  document.addEventListener('visibilitychange', silenceHiddenTrain)
  const observer = new ResizeObserver(resize)
  observer.observe(canvas)
  resize()
  let engineTop = 0,
    engineBottom = 0,
    engineEnd = 0
  let engineStart = 0,
    shiftX = 0,
    shiftY = 0,
    unit = 1
  const detach = cameraGestures(canvas, select, (x, y) => {
    const dy = shiftY + points.height((x - shiftX) / unit) * unit
    return x >= engineStart && x <= engineEnd && y - dy >= engineTop && y - dy <= engineBottom
  })
  let roofs = state.vehicle.roofs,
    roofEngine = state.vehicle,
    roofLoads = state.loads
  function draw(now: number) {
    frame = requestAnimationFrame(draw)
    if (!w || !h) return
    const dt = Math.min(0.05, (now - previous) / 1000)
    previous = now
    if (state.paused) return
    const vehicle = state.vehicle
    time += dt
    v += Math.sign(state.speed - v) * Math.min(Math.abs(state.speed - v), dt * vehicle.acceleration)
    // Keep the lower half of the lever precise. Full throttle covers 1.75 times the old distance.
    const speed = v + Math.max(0, v - 0.5) * 1.5
    state.distance += speed * 390 * dt
    const distance = state.distance
    const newBlast = Boolean(state.burst)
    const last = points.approach
    const wasOnRiver = points.onRiver
    const loop = points.update(distance, dt, newBlast)
    if (wasOnRiver && !points.onRiver) nextVisit(state.almanac)
    if (last !== points.approach) approach(points.approach)
    const branchView = points.branchView
    const trackSection = tunnelAt(loop)
    const { openTrack, clearance } = trackSection
    const start = points.viaTunnel ? points.tunnelStart : trackSection.start
    const inside = points.viaTunnel ? tunnelLight(start) : trackSection.inside
    state.sound.setTunnel(inside)
    const falls = points.excursion === '挪威峡湾' ? smooth(1 - Math.abs(points.scenicAt - 4020) / 3900) : 0
    state.sound.waterfall(document.hidden ? 0 : falls * (1 - 0.94 * inside))
    if (!document.hidden) {
      state.sound.roll(speed, dt)
      state.sound.diesel(vehicle.type === 'diesel', v)
    }
    blast = state.horn || state.burst ? 1 : Math.max(0, blast - dt * 2.3)
    camera.update(state.view, dt)
    const view = camera.frame(w, h, points.lookAhead, branchView)
    const { close, clouds, rail, x, scale } = view
    // In scenery view, follow both ends of the train over the crest.
    const cab = points.height(210)
    const tail = points.height(165 - trainLengthBehindCab)
    const level = rail - (cab + (tail - cab) * view.scenery * 0.5) * scale
    const track = visitorTrack(w, h, rail, scale, close)
    track.visibility *= clearance
    const horn = Boolean(state.horn || state.burst)
    if (points.onRiver) river.update(points, dt, newBlast, state.almanac, v)
    else if (!points.onBranch) {
      cloudTime += dt
      const departed = visitor.update(
        dt,
        cloudTime,
        v,
        openTrack &&
          !whale.reserved &&
          !pilot.reserved &&
          !island.reserved &&
          !weather.reserved &&
          !winter.reserved,
        horn,
        track,
        reply,
      )
      if (departed) whale.afterMeeting()
      // At high speed, fit each encounter into the same stretch of open track.
      // The look-ahead checks use distance per second of scene time.
      const sceneDt = dt * Math.max(1, speed)
      const sceneSpeed = Math.min(1, speed)
      if (whale.update(sceneDt, openTrack, clearance, close, newBlast, breathe)) pilot.afterWhale()
      if (pilot.update(sceneDt, sceneSpeed, trackSection, close, newBlast, swoop)) island.afterFlight()
      if (island.update(sceneDt, sceneSpeed, trackSection, close, newBlast, coo)) weather.afterIsland()
      if (weather.update(sceneDt, sceneSpeed, loop, trackSection, thunder)) winter.afterRainbow()
      winter.update(sceneDt, sceneSpeed, trackSection, newBlast)
    }
    const rain = weather.rain * (1 - branchView) + (points.onRiver ? river.rain * branchView : 0)
    state.sound.setRain(document.hidden ? 0 : rain)
    daylight.update(time, newBlast, inside)
    state.burst = 0
    shiftX = x
    shiftY = level - rail
    unit = scale
    engineStart = x - trainLengthBehindCab * scale - 10
    const height = vehicle.type === 'electric' ? 264 : 226
    const margin = Math.max(0, (48 - height * scale) / 2)
    engineTop = rail - height * scale - margin
    engineEnd = x + (452 - vehicle.shorter) * scale + 10
    engineBottom = rail + margin
    const left = -x / scale,
      right = (w - x) / scale
    c.setTransform(dpr, 0, 0, dpr, 0, 0)
    if (branchView < 1) {
      sky(c, w, h, time, distance, view, false)
      winter.hills(c, w, h, loop, view)
      weather.backdrop(c, w, h, loop, view)
      visitor.draw(c, track, loop, cloudTime)
    }
    if (points.onRiver) river.draw(c, w, h, points.branchAt, time, daylight, view, branchView)
    if (points.excursion)
      excursion.draw(
        points.excursion,
        c,
        w,
        h,
        points.scenicAt,
        time,
        branchView,
        daylight,
        view,
        dt,
        newBlast,
        state.sound,
      )
    if (points.onNile) nile.draw(c, w, h, points.scenicAt, time, branchView, daylight, view, dt, newBlast)
    if (points.onLake) lake.draw(c, w, h, points.scenicAt, time, branchView, daylight, view, dt, newBlast)
    rainCurtain(c, w, h, time, distance, v, rain, false)
    c.save()
    c.translate(x, level)
    c.scale(scale, scale)
    bridge(c, distance, left, right, (h - level) / scale, points, time)
    if (vehicle.id === 'rack' && points.excursion === '阿尔卑斯山') {
      c.save()
      c.globalAlpha = branchView
      c.translate(211, 0)
      rackRail(c, distance, left - 211, right - 211, (x) => points.height(x + 211))
      c.restore()
    }
    if (!points.onRiver) {
      const floor = points.viaTunnel ? riverHeight(riverSlope) : 0
      c.save()
      c.translate(0, floor)
      tunnel(c, start, left, right, (h - level) / scale - floor, time, blast, !points.viaTunnel)
      c.restore()
    }
    c.save()
    // Let the exhaust trail back horizontally to keep visitors in sight.
    const passing = Math.max(
      visitor.presence * track.visibility,
      whale.visibility,
      pilot.visibility,
      island.visibility,
      weather.rainbow * 0.85,
      winter.snow,
      points.scenery,
      branchView,
      daylight.night * 0.75,
      daylight.glow,
    )
    points.align(c, 0)
    c.translate(0, -228)
    c.scale(1, 1 - 0.68 * passing)
    c.translate(0, 228)
    c.globalAlpha = (1 - inside * 0.6) * (1 - 0.86 * passing)
    if (vehicle.type === 'steam') {
      c.translate(-vehicle.shorter, 0)
      steam(c, time, v, clouds)
    }
    c.restore()
    c.save()
    points.align(c, 0)
    if (vehicle.type === 'steam') whistleSteam(c, blast, time)
    c.restore()
    const snowfall = points.viaTunnel ? null : points.onRiver ? river.winter : winter
    train(
      c,
      distance,
      state.light,
      -left,
      Math.max(rain, snowfall?.snow ?? 0, daylight.night),
      vehicle,
      blast,
      state.loads,
      points,
      time,
    )
    if (roofEngine !== vehicle || roofLoads !== state.loads) {
      roofEngine = vehicle
      roofLoads = state.loads
      roofs = cargoRoofs(vehicle, state.loads)
    }
    snowfall?.roofs(c, -left, roofs, points)
    if (points.onRiver || points.onNile) {
      c.save()
      points.align(c, 0)
      if (points.onNile) nile.cab(c, vehicle, branchView)
      else river.cab(c, vehicle)
      c.restore()
    }
    splashes(c, distance, time, v, rain, vehicle.axles, roofs, points)
    if (inside > 0) {
      c.save()
      c.globalAlpha = inside * (1 - clouds * 0.8)
      c.fillStyle = '#30245435'
      c.fillRect(left, -level / scale, right - left, h / scale)
      c.globalAlpha = inside
      c.globalCompositeOperation = 'screen'
      for (let i = 1 + state.loads.length; i <= capacity; i++) {
        c.save()
        points.align(c, -spacing * i)
        halo(c, 164 - spacing * i, -120, 182, '#ff952b70')
        c.restore()
      }
      if (state.light) halo(c, 440 - vehicle.shorter, vehicle.lampHeight, 188, '#ffda5db5')
      halo(c, 80, -165, 88, '#ffa34d81')
      c.restore()
    }
    if (blast > 0 && close > 0.4)
      halo(
        c,
        285 - vehicle.shorter,
        -123,
        135,
        '#ffbd39' +
          Math.round(blast * 100)
            .toString(16)
            .padStart(2, '0'),
      )
    c.restore()
    if (points.excursion) excursion.foreground(c, h, branchView)
    if (points.onNile) nile.foreground(c, w, h, points.scenicAt, time, view, branchView, daylight.night)
    if (points.onLake) lake.foreground(c, w, h, points.scenicAt, time, view, branchView, daylight.night)
    if (points.onRiver)
      riverside(c, w, h, points.branchAt, time, branchView * (1 - close), state.almanac.season)
    sky(c, w, h, time, distance, view, true)
    rainCurtain(c, w, h, time, distance, v, rain, true)
    snowfall?.flurry(c, w, h, points.onRiver ? distance : loop)
  }
  frame = requestAnimationFrame(draw)
  return () => {
    detach()
    document.removeEventListener('visibilitychange', silenceHiddenTrain)
    observer.disconnect()
    cancelAnimationFrame(frame)
    state.sound.dispose()
  }
}
