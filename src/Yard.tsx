import { useCallback, useEffect, useRef, useState, type PointerEvent } from 'react'
import { ArrowRight, RotateCcw, Minus, X } from 'lucide-react'
import type { Controls } from './drive'
import { capacity, spacing, type Vehicle } from './fleet'
import { cargoKeys, freight, payload, type Cargo } from './cargo'
import { locomotive, wagon } from './train'
import { roundhouse } from './Garage'
import { box, halo, line, oval, path, tau, type Brush } from './paint'
import './yard.css'

export function YardButton({ open }: { open: () => void }) {
  return (
    <button className="garage-key yard-key" aria-haspopup="dialog" aria-label="今天拉什么货物" onClick={open}>
      <svg
        viewBox="0 0 48 48"
        fill="#ffb438"
        stroke="#612f34"
        strokeWidth="3"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <rect x="7" y="7" width="34" height="25" rx="3" />
        <path d="M9 9L39 30M39 9L9 30" stroke="#99502c" />
        <rect x="3" y="27" width="42" height="9" rx="2" fill="#e55034" />
        <circle cx="12" cy="39" r="5" fill="#65768a" />
        <circle cx="36" cy="39" r="5" fill="#65768a" />
      </svg>
    </button>
  )
}
function Picture({ item }: { item: Cargo }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const c = ref.current!.getContext('2d')!
    c.clearRect(0, 0, 660, 340)
    c.save()
    c.scale(2, 2)
    c.translate(0, 248)
    payload(c, item, 0)
    c.restore()
  }, [item])
  return <canvas width={660} height={340} aria-hidden="true" ref={ref} />
}
function coupling(c: Brush, offset: number, age: number, attached: boolean) {
  const ink = '#44253b',
    gold = '#ffd664'
  c.save()
  c.translate(458, 262)
  for (const side of [-1, 1]) {
    const x = side === 1 ? 0 : -offset
    line(c, x + side * 30, 0, x + side * 4, 0, ink, 14)
    line(c, x + side * 30, -2, x + side * 4, -2, '#f7c083', 6)
    box(c, x + (side === 1 ? 0 : -11), -16, 11, 32, 3, gold, ink, 3)
  }
  if (!attached) {
    for (const x of [-61, -40]) {
      c.save()
      c.translate(x, -40)
      path(c, 'M-12 -17L9 0L-12 17L-12 6L-4 0L-12 -6Z', '#fffbc6', ink, 3)
      c.restore()
    }
  } else if (!offset) {
    const t = Math.min(1, age / 0.68)
    box(c, -8, -13 - 19 * (1 - Math.min(1, age * 9)), 16, 27, 6, '#229278', ink, 2)
    oval(c, 0, 0, 4, 4, '#fff5a9')
    if (t < 1) {
      halo(c, 0, 0, 83, '#ffed52c4')
      for (let i = 0; i < 9; i++) {
        c.save()
        c.rotate((i * tau) / 9)
        c.translate(0, -25 - 83 * t)
        c.scale(1 - t, 1 - t)
        path(c, 'M0 -21L6 -6L20 0L6 6L0 21L-6 6L-20 0L-6 -6Z', gold, '#fffdd8', 3)
        c.restore()
      }
    }
  }
  c.restore()
}
function Dock({
  vehicle,
  load,
  stroke,
  click,
}: {
  vehicle: Vehicle
  load: Cargo | undefined
  stroke: number
  click: () => void
}) {
  const bg = useRef<HTMLCanvasElement>(null),
    scene = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const c = bg.current!.getContext('2d')!
    c.setTransform(2, 0, 0, 2, 0, -70)
    roundhouse(c)
  }, [])
  useEffect(() => {
    const c = scene.current!.getContext('2d')!
    let frame = 0,
      start = -1,
      clicked = false
    function draw(now: number) {
      if (start < 0) start = now
      const moving = Boolean(stroke && load)
      const time = moving ? (now - start) / 1000 : 2
      const progress = Math.min(1, time / 0.38)
      const offset = load ? 94 * (1 - progress * progress) : 74
      const age = time - 0.38
      if (moving && age >= 0 && !clicked) {
        clicked = true
        click()
      }
      c.setTransform(2, 0, 0, 2, 0, 0)
      c.clearRect(0, 0, 1000, 350)
      c.save()
      c.translate(469, 314)
      c.scale(1.1, 1.1)
      locomotive(c, vehicle, 39, true, 0.22, 0)
      c.translate(-spacing - offset / 1.1, 0)
      wagon(c, vehicle, 39 - offset / 1.1, load, age > 0 ? Math.max(0, 1 - age * 1.8) : 0)
      c.restore()
      coupling(c, offset, age, Boolean(load))
      if (time < 1.1) frame = requestAnimationFrame(draw)
    }
    frame = requestAnimationFrame(draw)
    return () => cancelAnimationFrame(frame)
  }, [vehicle, load, stroke, click])
  return (
    <div className="roundhouse dock" aria-hidden="true">
      <canvas width={2000} height={700} ref={bg} />
      <canvas width={2000} height={700} ref={scene} />
    </div>
  )
}

export function Yard({ state, leave }: { state: Controls; leave: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const pending = useRef(false)
  const click = useCallback(() => {
    if (pending.current) state.sound.couple()
    pending.current = false
  }, [state])
  const [loads, setLoads] = useState(state.loads)
  const [stroke, roll] = useState(0)
  const drag = useRef<{ id: number; x: number; y: number } | null>(null)
  const [ghost, moveGhost] = useState<{ item: Cargo; x: number; y: number } | null>(null)
  useEffect(() => {
    const el = dialog.current!
    el.showModal()
    return () => el.close()
  }, [])
  function add(item: Cargo) {
    state.sound.enable()
    pending.current = true
    setLoads((list) => [item, ...list].slice(0, capacity))
    roll((turn) => turn + 1)
  }
  function unload(index?: number) {
    setLoads((list) => (index === undefined ? [] : list.filter((_, i) => i !== index)))
    pending.current = false
    roll(0)
  }
  function start(e: PointerEvent<HTMLButtonElement>) {
    if (e.button !== 0 || drag.current) return
    drag.current = { id: e.pointerId, x: e.clientX, y: e.clientY }
    e.currentTarget.setPointerCapture(e.pointerId)
  }
  function move(e: PointerEvent<HTMLButtonElement>, item: Cargo) {
    const p = drag.current
    if (p?.id !== e.pointerId) return
    if (Math.hypot(e.clientX - p.x, e.clientY - p.y) > 9) moveGhost({ item, x: e.clientX, y: e.clientY })
  }
  function release(e: PointerEvent<HTMLButtonElement>, item: Cargo) {
    const p = drag.current
    if (p?.id !== e.pointerId) return
    drag.current = null
    moveGhost(null)
    // Accept taps or a generous upward drag without requiring precise alignment with the hook.
    if (e.type === 'pointerup' && (Math.hypot(e.clientX - p.x, e.clientY - p.y) < 16 || e.clientY < p.y - 16))
      add(item)
  }
  return (
    <dialog
      className="garage yard"
      ref={dialog}
      aria-labelledby="yard-title"
      onCancel={(e) => {
        e.preventDefault()
        leave()
      }}
    >
      <header>
        <h2 id="yard-title">今天拉什么货物？</h2>
        <button aria-label="取消装货" className="garage-close" onClick={leave}>
          <X />
        </button>
      </header>
      <Dock vehicle={state.vehicle} load={loads[0]} stroke={stroke} click={click} />
      <div className="formation" role="group" aria-label="已挂车厢" aria-live="polite">
        {Array.from({ length: capacity }, (_, i) => capacity - 1 - i).map((i) => {
          const item = loads[i]
          return item ? (
            <button
              key={i}
              aria-label={'卸下第' + (i + 1) + '节' + freight[item].name}
              onClick={() => unload(i)}
            >
              <Picture item={item} />
              <Minus />
            </button>
          ) : (
            <span key={i} aria-hidden="true"></span>
          )
        })}
        <svg
          viewBox="0 0 90 48"
          aria-hidden="true"
          fill="#ffdb80"
          stroke="#4b2335"
          strokeWidth="3"
          strokeLinejoin="round"
        >
          <path d="M4 37V7H35V18H55V3H68V18H74V31L84 37Z" />
          <rect x="1" y="3" width="37" height="6" rx="3" />
          <rect x="11" y="14" width="15" height="11" rx="2" fill="#97473a" />
          <circle cx="23" cy="37" r="9" />
          <circle cx="47" cy="37" r="9" />
          <circle cx="68" cy="39" r="7" />
        </svg>
      </div>
      <div className="freight-list" role="group" aria-label="选择货物">
        {cargoKeys.map((item) => (
          <button
            key={item}
            onPointerDown={start}
            onPointerMove={(e) => move(e, item)}
            onPointerUp={(e) => release(e, item)}
            onPointerCancel={(e) => release(e, item)}
            onLostPointerCapture={(e) => release(e, item)}
            onClick={(e) => {
              if (e.detail === 0) add(item)
            }}
          >
            <Picture item={item} />
            <span>{freight[item].name}</span>
          </button>
        ))}
      </div>
      <footer>
        <button
          className="try-whistle"
          disabled={!loads.length}
          aria-label="恢复原车厢"
          onClick={() => unload()}
        >
          <RotateCcw />
        </button>
        <button
          className="depart"
          onClick={() => {
            click()
            state.loads = loads
            leave()
          }}
        >
          出发 <ArrowRight />
        </button>
      </footer>
      {ghost && (
        <div className="held-load" style={{ left: ghost.x, top: ghost.y }}>
          <Picture item={ghost.item} />
        </div>
      )}
    </dialog>
  )
}
