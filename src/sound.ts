import { fleet, type Vehicle } from './fleet'
// A soft steam whistle and wheel sounds, synthesized locally on first touch.
export class RailwaySound {
  private ctx?: AudioContext
  private master?: GainNode
  private tones: OscillatorNode[] = []
  private pipe?: GainNode
  private noise?: AudioBuffer
  private echo?: GainNode
  private rain?: GainNode
  private rainFilter?: BiquadFilterNode
  private falls?: GainNode
  private fallsLevel = 0
  private rainLevel = 0
  private inside = 0
  private wheels?: Wheels
  private motor?: AudioBufferSourceNode
  private engineGain?: GainNode
  private motorSpeed = -1
  private held = false
  muted = false
  enable() {
    if (!window.AudioContext) return
    if (!this.ctx) {
      const ctx = (this.ctx = new AudioContext())
      const master = (this.master = ctx.createGain())
      master.gain.value = this.muted ? 0 : 0.38
      master.connect(ctx.destination)
      const pipe = (this.pipe = ctx.createGain())
      pipe.gain.value = 0
      pipe.connect(master)
      // Three progressively quieter reflections. Only the whistle enters the delay line.
      const echo = (this.echo = ctx.createGain())
      echo.gain.value = this.inside
      const wall = ctx.createBiquadFilter()
      wall.frequency.value = 1050
      pipe.connect(echo).connect(wall)
      for (const [seconds, level] of [
        [0.32, 0.39],
        [0.63, 0.19],
        [0.93, 0.09],
      ]) {
        const delay = ctx.createDelay(1),
          reflection = ctx.createGain()
        delay.delayTime.value = seconds
        reflection.gain.value = level
        wall.connect(delay).connect(reflection).connect(master)
      }
      for (const [i, volume] of [0.19, 0.085, 0.07, 0.017].entries()) {
        const osc = ctx.createOscillator(),
          amp = ctx.createGain()
        amp.gain.value = volume
        osc.frequency.value = fleet[0].pitches[i]
        this.tones.push(osc)
        osc.connect(amp).connect(pipe)
        osc.start()
      }
      const buf = (this.noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate))
      const data = buf.getChannelData(0)
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
    }
    if (this.ctx.state !== 'running') void this.ctx.resume()
  }
  setRain(level: number) {
    const ctx = this.ctx
    if (!ctx || !this.master || level === this.rainLevel) return
    if (!this.rain) {
      // A bed of filtered rain with scattered soft impacts on the metal roof.
      const buffer = ctx.createBuffer(1, ctx.sampleRate * 4, ctx.sampleRate)
      const data = buffer.getChannelData(0)
      for (let i = 0; i < data.length; i++) data[i] = (Math.random() - 0.5) * 0.26
      for (let i = 0; i < 104; i++) {
        const start = Math.floor(Math.random() * data.length)
        const hz = 550 + Math.random() * 1900
        for (let j = 0; j < ctx.sampleRate * 0.045; j++) {
          const t = j / ctx.sampleRate
          data[(start + j) % data.length] += 0.32 * Math.sin(t * hz * 2 * Math.PI) * Math.exp(-t * 130)
        }
      }
      const src = ctx.createBufferSource()
      src.buffer = buffer
      src.loop = true
      const filter = (this.rainFilter = ctx.createBiquadFilter())
      this.rain = ctx.createGain()
      this.rain.gain.value = 0
      src.connect(filter).connect(this.rain).connect(this.master)
      src.start()
    }
    this.rainLevel = level
    this.rainFilter?.frequency.setTargetAtTime(1600 + 2100 * level, ctx.currentTime, 0.12)
    this.rain.gain.setTargetAtTime(level * 0.44, ctx.currentTime, 0.065)
  }
  waterfall(level: number) {
    const ctx = this.ctx
    if (!ctx || !this.noise || !this.master || level === this.fallsLevel) return
    if (!this.falls) {
      const source = ctx.createBufferSource()
      source.buffer = this.noise
      source.loop = true
      const filter = ctx.createBiquadFilter()
      filter.type = 'lowpass'
      filter.frequency.value = 1680
      this.falls = ctx.createGain()
      this.falls.gain.value = 0
      source.connect(filter).connect(this.falls).connect(this.master)
      source.start()
    }
    this.fallsLevel = level
    this.falls.gain.setTargetAtTime(level * 0.23, ctx.currentTime, 0.1)
  }
  cowbell() {
    const ctx = this.ctx
    if (!ctx || this.muted || !this.master) return
    const t = ctx.currentTime
    for (const [hz, level] of [
      [542, 0.071],
      [827, 0.041],
      [1417, 0.025],
      [2210, 0.012],
    ]) {
      const tone = ctx.createOscillator(),
        amp = ctx.createGain()
      tone.frequency.value = hz
      amp.gain.setValueAtTime(level, t)
      amp.gain.exponentialRampToValueAtTime(0.0001, t + 0.76)
      tone.connect(amp).connect(this.master)
      tone.start(t)
      tone.stop(t + 0.78)
    }
  }
  row() {
    if (!this.ctx || this.muted || document.hidden) return
    this.puff(this.ctx.currentTime, 640, 0.094, 0.36)
    this.puff(this.ctx.currentTime + 0.14, 1050, 0.038, 0.42)
  }
  diesel(active: boolean, speed: number) {
    const ctx = this.ctx
    if (!ctx || !this.master) return
    if (!active || this.muted) {
      if (this.motor) {
        this.engineGain!.gain.setTargetAtTime(0, ctx.currentTime, 0.028)
        this.motor.stop(ctx.currentTime + 0.16)
        this.motor = undefined
        this.motorSpeed = -1
      }
      return
    }
    if (this.motorSpeed === speed) return
    this.motorSpeed = speed
    if (!this.motor) {
      const motor = (this.motor = ctx.createBufferSource())
      const buffer = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate)
      const data = buffer.getChannelData(0)
      for (let i = 0; i < data.length; i++) {
        const phase = (2 * Math.PI * i) / ctx.sampleRate
        const pulse = 0.62 + 0.31 * Math.sin(phase * 9) + 0.07 * Math.sin(phase * 18)
        data[i] =
          pulse * (0.58 * Math.sin(phase * 72) + 0.28 * Math.sin(phase * 108) + 0.14 * Math.sin(phase * 171))
      }
      motor.buffer = buffer
      motor.loop = true
      this.engineGain = ctx.createGain()
      this.engineGain.gain.value = 0
      motor.connect(this.engineGain).connect(this.master)
      motor.start()
    }
    this.motor.playbackRate.setTargetAtTime(1 + speed * 0.56, ctx.currentTime, 0.16)
    this.engineGain!.gain.setTargetAtTime(0.082 + speed * 0.027, ctx.currentTime, 0.08)
  }
  thunder() {
    const ctx = this.ctx
    if (!ctx || !this.rain || !this.noise || this.muted) return
    // Roll off the high end as the rumble recedes. Route it through the rain
    // so it fades with the shower at a portal, even if the driver speeds up.
    const t = ctx.currentTime
    const src = ctx.createBufferSource()
    src.buffer = this.noise
    src.loop = true
    src.playbackRate.setValueAtTime(0.65, t)
    src.playbackRate.linearRampToValueAtTime(0.42, t + 2.8)
    const low = ctx.createBiquadFilter()
    low.frequency.setValueAtTime(340, t)
    low.frequency.exponentialRampToValueAtTime(115, t + 2.8)
    const high = ctx.createBiquadFilter()
    high.type = 'highpass'
    high.frequency.value = 52
    const level = ctx.createGain()
    level.gain.setValueAtTime(0, t)
    level.gain.linearRampToValueAtTime(0.72, t + 0.22)
    level.gain.linearRampToValueAtTime(0.36, t + 0.52)
    level.gain.linearRampToValueAtTime(0.53, t + 0.82)
    level.gain.exponentialRampToValueAtTime(0.001, t + 2.8)
    src.connect(low).connect(high).connect(level).connect(this.rain)
    src.start(t)
    src.stop(t + 2.8)
  }
  setTunnel(inside: number) {
    if (this.inside === inside) return
    this.inside = inside
    if (this.ctx) this.echo?.gain.setTargetAtTime(inside, this.ctx.currentTime, 0.055)
  }
  mute(off: boolean) {
    this.muted = off
    if (off) this.stopWheels()
    if (this.ctx) this.master?.gain.setTargetAtTime(off ? 0 : 0.38, this.ctx.currentTime, 0.025)
  }
  private tune(vehicle: Vehicle) {
    this.tones.forEach((tone, i) => (tone.frequency.value = vehicle.pitches[i]))
  }
  preview(vehicle: Vehicle) {
    if (!this.ctx || !this.pipe || this.muted) return
    this.tune(vehicle)
    const t = this.ctx.currentTime
    const g = this.pipe.gain
    g.cancelScheduledValues(t)
    g.setTargetAtTime(0.74, t, 0.045)
    g.setTargetAtTime(0, t + 0.23, 0.07)
  }
  whistle(on: boolean, vehicle = fleet[0]) {
    if (!this.ctx || !this.pipe || this.held === on) return
    this.held = on
    const t = this.ctx.currentTime,
      g = this.pipe.gain
    g.cancelScheduledValues(t)
    if (on) {
      this.tune(vehicle)
      g.setTargetAtTime(1, t, 0.045)
      this.puff(t, 1400, 0.25, 0.24)
    } else {
      g.setTargetAtTime(Math.max(0.48, g.value), t, 0.025)
      g.setTargetAtTime(0, t + 0.09, 0.075)
    }
  }
  reply() {
    const ctx = this.ctx
    if (!ctx || !this.master || this.muted) return
    const t = ctx.currentTime
    // A single distant, lower steam whistle with a softly falling pitch.
    for (const [pitch, level] of [
      [283, 0.14],
      [426, 0.052],
      [568, 0.025],
    ]) {
      const osc = ctx.createOscillator(),
        volume = ctx.createGain()
      osc.frequency.setValueAtTime(pitch * 0.96, t)
      osc.frequency.linearRampToValueAtTime(pitch, t + 0.08)
      osc.frequency.linearRampToValueAtTime(pitch * 0.98, t + 0.42)
      volume.gain.setValueAtTime(0, t)
      volume.gain.linearRampToValueAtTime(level, t + 0.065)
      volume.gain.setTargetAtTime(0, t + 0.27, 0.064)
      osc.connect(volume).connect(this.master)
      osc.start(t)
      osc.stop(t + 0.72)
    }
    this.puff(t, 1050, 0.12, 0.42)
  }
  coo() {
    const ctx = this.ctx
    if (!ctx || !this.master || this.muted) return
    // A low, rounded call, then a much smaller squeak on the baby's hop.
    for (const [delay, pitch, length, level] of [
      [0.16, 162, 0.56, 0.18],
      [0.73, 327, 0.35, 0.095],
    ]) {
      const t = ctx.currentTime + delay
      const voice = ctx.createOscillator()
      const gain = ctx.createGain()
      voice.type = 'triangle'
      voice.frequency.setValueAtTime(pitch, t)
      voice.frequency.exponentialRampToValueAtTime(pitch * 1.46, t + length * 0.41)
      voice.frequency.exponentialRampToValueAtTime(pitch * 0.85, t + length)
      gain.gain.setValueAtTime(0, t)
      gain.gain.linearRampToValueAtTime(level, t + 0.08)
      gain.gain.exponentialRampToValueAtTime(0.0001, t + length)
      voice.connect(gain).connect(this.master)
      voice.start(t)
      voice.stop(t + length)
    }
  }
  swoop() {
    if (!this.ctx || this.muted) return
    const t = this.ctx.currentTime
    for (let i = 0; i < 10; i++) {
      const lift = Math.sin((i * Math.PI) / 9)
      this.puff(t + 0.085 * i, 490 + lift * 940, 0.018 + lift * 0.052, 0.41)
    }
  }
  spout() {
    if (!this.ctx || this.muted) return
    const t = this.ctx.currentTime
    this.puff(t, 640, 0.26, 0.87)
    this.puff(t + 0.18, 2200, 0.13, 0.75)
  }
  couple() {
    if (!this.ctx || this.muted) return
    const t = this.ctx.currentTime
    this.puff(t, 750, 0.41, 0.096)
    this.puff(t + 0.092, 2300, 0.23, 0.075)
    this.puff(t + 0.105, 420, 0.26, 0.14)
  }
  private lastTool = -1
  service(tool: 'oil' | 'water' | 'coal' | 'wash') {
    if (!this.ctx || this.muted) return
    const t = this.ctx.currentTime
    if (t - this.lastTool < 0.28) return
    this.lastTool = t
    if (tool === 'oil') this.puff(t, 950, 0.18, 0.16)
    else if (tool === 'coal') {
      for (let i = 0; i < 4; i++) this.puff(t + 0.085 * i, 410 + 95 * i, 0.21, 0.12)
    } else if (tool === 'water') this.spout()
    else {
      for (let i = 0; i < 3; i++) this.puff(t + 0.25 * i, 1800, 0.085, 0.32)
    }
  }
  private puff(t: number, hz: number, volume: number, seconds: number) {
    const ctx = this.ctx!,
      src = ctx.createBufferSource(),
      filter = ctx.createBiquadFilter(),
      amp = ctx.createGain()
    src.buffer = this.noise!
    filter.type = 'lowpass'
    filter.frequency.value = hz
    amp.gain.setValueAtTime(0, t)
    amp.gain.linearRampToValueAtTime(volume, t + 0.009)
    amp.gain.exponentialRampToValueAtTime(0.0001, t + seconds)
    src.connect(filter).connect(amp).connect(this.master!)
    src.start(t)
    src.stop(t + seconds)
  }
  roll(speed: number, dt: number) {
    if (!this.ctx || !this.master || !this.noise || this.muted) return
    if (!speed && !this.wheels) return
    this.wheels ??= new Wheels(this.ctx, this.master, this.noise)
    this.wheels.roll(speed, dt)
  }
  stopWheels() {
    this.waterfall(0)
    this.diesel(false, 0)
    this.wheels?.roll(0, 0)
  }
  dispose() {
    void this.ctx?.close()
  }
}

// Heard through the carriage floor: a low body resonance, a muffled contact
// and a little more rail tone on the lighter, trailing axle.
function impact(ctx: AudioContext, trailing: boolean) {
  const buffer = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * 0.34), ctx.sampleRate)
  const samples = buffer.getChannelData(0)
  const pole = (hz: number) => 1 - Math.exp((-2 * Math.PI * hz) / ctx.sampleRate)
  const contact = pole(1350), floor = pole(270)
  let mid = 0, low = 0
  for (let i = 0; i < samples.length; i++) {
    const t = i / ctx.sampleRate
    const noise = Math.random() * 2 - 1
    mid += (noise - mid) * contact
    low += (mid - low) * floor
    const a = t * Math.PI * 2
    const body = (1.25 * low + 0.16 * Math.sin(a * 104) + 0.09 * Math.sin(a * 183)) * Math.exp(-t * 24)
    const tap = (mid - low) * Math.exp(-t * 65)
    const rail = (0.048 * Math.sin(a * 437) + 0.023 * Math.sin(a * 739)) * Math.exp(-t * 27)
    const strike = trailing ? 0.5 * body + 0.36 * tap + rail : body + 0.42 * tap + 0.55 * rail
    samples[i] = (1 - Math.exp(-t * 420)) * strike
  }
  return buffer
}

class Wheels {
  private hits: AudioBuffer[]
  private rumble: GainNode
  private filter: BiquadFilterNode
  private level: GainNode
  private speed = 0
  private phase = 0.85

  constructor(private ctx: AudioContext, master: GainNode, noise: AudioBuffer) {
    this.hits = [impact(ctx, false), impact(ctx, true)]
    this.level = ctx.createGain()
    this.level.gain.value = 0
    this.level.connect(master)
    this.rumble = ctx.createGain()
    this.rumble.gain.value = 0
    this.filter = ctx.createBiquadFilter()
    this.filter.type = 'lowpass'
    this.filter.frequency.value = 145
    const bed = ctx.createBufferSource()
    bed.buffer = noise
    bed.loop = true
    bed.connect(this.filter).connect(this.rumble).connect(this.level)
    bed.start()
  }

  roll(speed: number, dt: number) {
    const now = this.ctx.currentTime
    if (speed !== this.speed) {
      this.speed = speed
      this.filter.frequency.setTargetAtTime(155 + 125 * speed, now, 0.08)
      this.rumble.gain.setTargetAtTime(0.105 + speed * 0.055, now, 0.08)
      this.level.gain.setTargetAtTime(Math.min(0.62, Math.sqrt(speed) * 0.74), now, 0.025)
    }
    if (!speed || this.ctx.state !== 'running') return
    // Integrate the cadence so moving the lever never jumps across a beat.
    // Each pair takes 0.96 s at cruise and 0.51 s at full speed.
    const period = 0.36 + 0.27 / speed
    const next = this.phase + dt / period
    const trailing = this.phase < 0.25
    const crossing = trailing ? 0.25 : 1
    this.phase = next % 1
    if (next < crossing) return
    const hit = this.ctx.createBufferSource()
    hit.buffer = this.hits[trailing ? 1 : 0]
    hit.playbackRate.value = 0.99 + Math.random() * 0.02
    hit.connect(this.level)
    // Use a fixed one-frame allowance (drive caps dt at 50 ms).
    hit.start(now + 0.05 - (next - crossing) * period)
  }
}
