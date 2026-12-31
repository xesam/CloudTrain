import { useEffect, useRef, useState } from 'react'
import { X, ArrowRight, Megaphone, Check } from 'lucide-react'
import type { Controls } from './drive'
import { fleet, type Vehicle } from './fleet'
import { locomotive } from './train'
import { box, gradient, halo, line, oval, path, type Brush } from './paint'
import './garage.css'
import { Picker } from './Picker'

// The roundhouse backdrop stays still while the engine runs on the rollers.
export function roundhouse(c: Brush) {
  const ink = '#452538'
  c.fillStyle = gradient(c, 0, 0, 0, 400, '#683541', '#ad5850', '#66303e')
  c.fillRect(0, 0, 1000, 400)
  for (let i = 0; i < 8; i++) {
    const x = 125 * i
    box(c, x, 0, 124, 390, 0, i % 2 ? '#702c3523' : '#ffa67212')
    line(c, x, 0, x, 400, ink, 3)
    line(c, x + 3, 0, x + 3, 400, '#f5986b', 1.2)
  }
  for (const x of [0, 500, 1000]) {
    c.save()
    c.translate(x, 0)
    const arch = new Path2D('M-218 355V146C-218 -12 218 -12 218 146V355Z')
    for (const [color, width] of [
      [ink, 37],
      ['#f0a94d', 26],
      ['#873e36', 21],
      [ink, 9],
    ] as const) {
      c.strokeStyle = color
      c.lineWidth = width
      c.stroke(arch)
    }
    c.clip(arch)
    c.fillStyle = gradient(c, 0, 0, 0, 350, '#796395', '#fb997a', '#ffdf8e', '#ffd494')
    c.fillRect(-225, 0, 450, 360)
    halo(c, 116, 147, 172, '#fff298')
    oval(c, 116, 147, 41, 41, '#fffbd0')
    for (let j = 0; j < 3; j++) {
      for (let k = -7; k <= 7; k++) {
        const y = 218 + Math.cos(k * 1.3 + j * 5) * 23 + j * 59
        oval(c, k * 38, y, 58, 59, ['#fff7c9', '#ffcf80', '#ee8c66'][j])
        oval(c, k * 38, y + 10, 59, 61, ['#ffe7a3', '#ffb069', '#e06c59'][j])
      }
    }
    for (const u of [-148, -74, 0, 74, 148]) line(c, u, 0, u, 360, '#77334980', 6)
    for (const y of [108, 256]) line(c, -225, y, 225, y, '#71354985', 7)
    c.restore()
  }
  for (const x of [250, 750]) {
    box(c, x - 18, 0, 36, 360, 4, gradient(c, x - 18, 0, 36, 0, '#6e3a45', '#b85f44', '#5e3540'), ink, 4)
    for (const y of [26, 275, 326]) {
      box(c, x - 22, y, 44, 22, 4, gradient(c, 0, y, 0, 22, '#ffe485', '#d28449', '#9b4b30'), ink, 3)
      for (const a of [-12, 12]) oval(c, x + a, y + 10, 3, 3, ink)
    }
    line(c, x, 0, x, 79, ink, 6)
    oval(c, x, 97, 18, 21, '#fffad8', ink, 3)
    path(c, 'M' + (x - 33) + ' 91q33 -51 66 0Z', '#22706c', ink, 4)
    line(c, x - 35, 91, x + 35, 91, '#ffcc65', 6)
    halo(c, x, 104, 74, '#ffdd7fda')
  }
  // Tiny pennants, hung in two arcs across the outer windows.
  for (const side of [-1, 1]) {
    c.save()
    c.translate(side === 1 ? 0 : 1000, 0)
    c.scale(side, 1)
    const sag = (x: number) => 10 + 48 * Math.sin((x / 250) * Math.PI)
    for (let i = 0; i < 10; i++) {
      const x = i * 25,
        y = sag(x),
        next = sag(x + 25)
      path(
        c,
        'M' + x + ' ' + y + 'L' + (x + 13) + ' ' + (y + 31) + ' L' + (x + 25) + ' ' + next + ' Z',
        ['#e64443', '#ffcf56', '#39ae9c', '#fff5cd'][i % 4],
        ink,
        1.6,
      )
      line(c, x, y, x + 25, next, ink, 3)
    }
    c.restore()
  }
  box(c, 0, 347, 1000, 53, 0, gradient(c, 0, 347, 0, 53, '#faac58', '#8e4031', '#5c2932'))
  for (let x = -40; x < 1050; x += 39) box(c, x, 351, 30, 39, 3, '#914630', ink, 3)
  box(c, -2, 350, 1004, 17, 3, gradient(c, 0, 350, 0, 17, '#ffefaf', '#865762', '#422334'), ink, 3)
  for (let x = 12; x < 1000; x += 39) oval(c, x, 373, 3, 3, '#eba356', ink, 2)
}

function Thumbnail({ vehicle }: { vehicle: Vehicle }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const c = ref.current!.getContext('2d')!
    c.clearRect(0, 0, 480, 270)
    c.save()
    c.translate(19 + vehicle.shorter / 2, 244)
    line(c, -15, 4, 456, 4, '#67303a', 10)
    if (vehicle.type === 'electric') {
      c.translate(21, 0)
      c.scale(0.905, 0.905)
    }
    locomotive(c, vehicle, 53, false, 0, 0)
    c.restore()
  }, [vehicle])
  return <canvas aria-hidden="true" width={480} height={270} ref={ref} />
}

function Turntable({ vehicle, signal }: { vehicle: Vehicle; signal: number }) {
  const started = useRef<number | null>(null)
  const background = useRef<HTMLCanvasElement>(null)
  const engine = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const c = background.current!.getContext('2d')!
    c.setTransform(2, 0, 0, 2, 0, 0)
    roundhouse(c)
  }, [])
  useEffect(() => {
    const c = engine.current!.getContext('2d')!
    let frame = 0,
      start = -1
    function render(t: number) {
      if (start < 0) start = t
      started.current ??= t
      const running = (t - started.current) / 1000
      const age = (t - start) / 1000
      const blast = signal ? Math.max(0, Math.min(1, (1.1 - age) * 2, age * 8)) : 0
      c.setTransform(2, 0, 0, 2, 0, 0)
      c.clearRect(0, 0, 1000, 400)
      c.save()
      c.translate(224 + vehicle.shorter * 0.615, 349)
      c.scale(1.23, 1.23)
      if (vehicle.type === 'steam') {
        for (let i = 0; i < 9; i++) {
          const k = (i / 9 + running * 0.59) % 1
          c.globalAlpha = 1 - k
          oval(c, 359 - vehicle.shorter - 52 * k, -230 - 53 * k, 7 + k * 19, 7 + 14 * k, '#fffbda')
          if (blast > 0)
            oval(c, 171 + 7 * Math.sin(i + age * 7), -211 - 62 * k * blast, 4 + k * 8, 7 + k * 8, '#fffae2')
        }
        c.globalAlpha = 1
      }
      locomotive(c, vehicle, running * 96, true, 0.22, blast)
      c.restore()
      if (blast) {
        c.globalAlpha = blast
        for (const x of [164, 827]) {
          c.save()
          c.translate(x, 235 - 85 * age)
          c.scale(1 + age * 0.55, 1 + age * 0.55)
          halo(c, 0, 0, 57, '#ffc437')
          path(c, 'M0 -28L8 -9L29 -8L14 6L17 26L0 16L-17 26L-14 6L-29 -8L-8 -9Z', '#ffbf35', '#fffce2', 4)
          c.restore()
        }
        c.globalAlpha = 1
      }
      frame = requestAnimationFrame(render)
    }
    frame = requestAnimationFrame(render)
    return () => cancelAnimationFrame(frame)
  }, [vehicle, signal])
  return (
    <div className="roundhouse" aria-hidden="true">
      <canvas ref={background} width={2000} height={800} />
      <canvas ref={engine} width={2000} height={800} />
    </div>
  )
}

export function GarageButton({ open }: { open: () => void }) {
  return (
    <button type="button" aria-label="火车库" className="garage-key" aria-haspopup="dialog" onClick={open}>
      <svg
        viewBox="0 0 48 48"
        fill="none"
        stroke="#682e32"
        strokeWidth="3.2"
        strokeLinejoin="round"
        strokeLinecap="round"
        aria-hidden="true"
      >
        <path d="M5 40V16L24 4L43 16V40" fill="#ffc65f" />
        <path d="M2 17L24 3L46 17" strokeWidth="5" />
        <path d="M10 40V26A14 14 0 0 1 38 26V40" fill="#543042" />
        <path d="M18 35L14 43M30 35L34 43" stroke="#fff6cf" />
        <rect x="14" y="16" width="20" height="21" rx="6" fill="#e84931" stroke="#ffefaa" strokeWidth="1.8" />
        <path d="M19 23H29" strokeWidth="5" stroke="#fff3c5" />
        <path d="M19 31H19.1M29 31H29.1" stroke="#fffcc2" strokeWidth="4" />
      </svg>
    </button>
  )
}

export function Garage({ state, leave }: { state: Controls; leave: (v: Vehicle) => void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [selected, choose] = useState(state.vehicle)
  const [signal, blow] = useState(0)
  useEffect(() => {
    const panel = dialog.current!
    panel.showModal()
    return () => panel.close()
  }, [])
  function tryEngine(v: Vehicle) {
    choose(v)
    blow((n) => n + 1)
    state.sound.enable()
    state.sound.preview(v)
  }
  return (
    <dialog
      className="garage"
      aria-labelledby="garage-title"
      ref={dialog}
      onCancel={(e) => {
        e.preventDefault()
        leave(state.vehicle)
      }}
    >
      <header>
        <h2 id="garage-title">知乐的火车库</h2>
        <button className="garage-close" aria-label="返回原车" onClick={() => leave(state.vehicle)}>
          <X />
        </button>
      </header>
      <Turntable vehicle={selected} signal={signal} />
      <div className="engine-name" aria-live="polite">
        <span>{selected.number}</span>
        {selected.name}
        {selected.type === 'electric' && <small>电力机车</small>}
      </div>
      <Picker
        label="选择火车"
        items={fleet}
        selected={selected}
        name={(v) => v.name}
        pick={tryEngine}
        render={(v) => (
          <>
            <Thumbnail vehicle={v} />
            {selected === v && <Check />}
          </>
        )}
      />
      <footer>
        <button className="try-whistle" aria-label="试鸣" onClick={() => tryEngine(selected)}>
          <Megaphone />
        </button>
        <button className="depart" onClick={() => leave(selected)}>
          出发 <ArrowRight />
        </button>
      </footer>
    </dialog>
  )
}
