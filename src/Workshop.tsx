import { useEffect, useRef, useState, type PointerEvent } from 'react'
import { Pause, Play, Rabbit, Turtle, ZoomIn, ZoomOut, X, Wrench } from 'lucide-react'
import { roundhouse } from './Garage'
import type { Controls } from './drive'
import { illustrate, panel, wheelLayout, type Tool, type Scrub } from './mechanism'
import './workshop.css'

export function WorkshopButton({ open }: { open: () => void }) {
  return (
    <button
      className="garage-key workshop-key"
      aria-label="小小机械工程师"
      aria-haspopup="dialog"
      onClick={open}
    >
      <Wrench fill="#4fb5ab" stroke="#58303a" />
    </button>
  )
}
const tools = { oil: '上油', water: '加水', coal: '添煤', wash: '洗车' }
function ToolIcon({ tool }: { tool: Tool }) {
  return (
    <svg
      viewBox="0 0 72 64"
      stroke="#532e37"
      strokeWidth="3.3"
      strokeLinejoin="round"
      strokeLinecap="round"
      aria-hidden="true"
    >
      {tool === 'oil' && (
        <>
          <path d="M19 32Q2 24 6 44L20 52M29 23V13M20 13H37" fill="none" />
          <path d="M14 56V31L21 23H37L44 32L63 12L68 16L45 48V56Z" fill="#ec4630" />
          <path d="M15 38H44V46H15Z" fill="#ffca49" />
          <path d="M60 32Q45 53 60 54Q75 53 60 32" fill="#ffac19" />
        </>
      )}
      {tool === 'water' && (
        <>
          <path d="M12 27Q15 -12 49 20" fill="none" />
          <path d="M10 22H53L47 56H17Z" fill="#338ce1" />
          <path d="M8 20H55V28H8Z" fill="#a3f5ff" />
          <path d="M53 25Q30 57 53 58Q76 57 53 25" fill="#47daff" />
          <path d="M48 47L50 43" stroke="white" />
        </>
      )}
      {tool === 'coal' && (
        <>
          <path d="M33 41L56 16M54 7L65 16Q49 32 54 7" fill="#f99639" strokeWidth="6" />
          <path d="M7 41L33 25L51 42L31 58Q7 63 7 41" fill="#8099b6" />
          <path d="M10 42L7 29L21 22L28 30L34 27L43 41L26 52Z" fill="#383049" />
          <path d="M14 31L20 28M29 36L34 34" stroke="#bdb5d0" />
        </>
      )}
      {tool === 'wash' && (
        <>
          <rect x="6" y="27" width="54" height="31" rx="8" fill="#ffa32d" />
          <path d="M8 37H58" stroke="#ffeb79" strokeWidth="6" />
          {[17, 38, 57].map((x, i) => (
            <circle key={x} cx={x} cy={[25, 17, 29][i]} r={i === 1 ? 14 : 10} fill="#79e9ff" />
          ))}
          <path d="M33 14L37 11M14 22H15M54 26H55" stroke="white" />
        </>
      )}
    </svg>
  )
}
export function Workshop({ state, leave }: { state: Controls; leave: () => void }) {
  const v = state.vehicle,
    steam = v.type === 'steam'
  const dialog = useRef<HTMLDialogElement>(null),
    background = useRef<HTMLCanvasElement>(null),
    drawing = useRef<HTMLCanvasElement>(null)
  const [detail, zoom] = useState(true),
    [slow, setSlow] = useState(true),
    [running, play] = useState(true)
  const motion = useRef({
    angle: state.distance / v.radius,
    reverse: false,
    effect: null as Tool | null,
    age: 0,
  })
  const scrub = useRef<Scrub | null>(null)
  const drag = useRef<{ id: number; x: number; y: number; center: number | null; travel: number } | null>(
    null,
  )
  useEffect(() => {
    const el = dialog.current!
    el.showModal()
    return () => el.close()
  }, [])
  useEffect(() => {
    const c = background.current!.getContext('2d')!
    c.setTransform(2, 0, 0, 2, 0, 0)
    if (detail) panel(c)
    else roundhouse(c)
  }, [detail])
  useEffect(() => {
    const c = drawing.current!.getContext('2d')!
    c.setTransform(2, 0, 0, 2, 0, 0)
    let frame = 0,
      last = 0,
      previous = NaN
    function draw(now: number) {
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 0
      last = now
      const m = motion.current
      if (running && !drag.current) {
        m.angle += dt * (slow ? 0.76 : 3.15)
        m.reverse = false
      }
      if (m.angle !== previous || m.effect) {
        c.clearRect(0, 0, 1000, 400)
        illustrate(c, v, m.angle, m.reverse, detail, m.effect, m.age, scrub.current)
        previous = m.angle
        m.age += dt
        if (!scrub.current && m.age > 2.7) m.effect = null
      }
      frame = requestAnimationFrame(draw)
    }
    frame = requestAnimationFrame(draw)
    return () => cancelAnimationFrame(frame)
  }, [detail, running, slow, v])
  function service(tool: Tool) {
    scrub.current = null
    zoom(tool === 'oil')
    motion.current.effect = tool
    motion.current.age = 0
    state.sound.enable()
    state.sound.service(tool)
  }
  function point(e: PointerEvent<HTMLCanvasElement>) {
    const rect = e.currentTarget.getBoundingClientRect()
    return {
      x: (1000 * (e.clientX - rect.left)) / rect.width,
      y: (400 * (e.clientY - rect.top)) / rect.height,
    }
  }
  function start(e: PointerEvent<HTMLCanvasElement>) {
    if (drag.current || e.button !== 0) return
    const { x, y } = point(e)
    const { centers } = wheelLayout(v)
    const center = detail ? (centers.find((u) => Math.abs(x - u) < 155) ?? null) : null
    drag.current = { id: e.pointerId, x, y, center, travel: 0 }
    e.currentTarget.setPointerCapture(e.pointerId)
  }
  function move(e: PointerEvent<HTMLCanvasElement>) {
    const p = drag.current
    if (!p || e.pointerId !== p.id) return
    const { x, y } = point(e)
    const mid = 355 - wheelLayout(v).radius
    p.travel += Math.hypot(x - p.x, y - p.y)
    if (!detail) {
      if (p.travel >= 10) {
        if (!scrub.current) service('wash')
        scrub.current = { x, y }
      }
      p.x = x
      p.y = y
      return
    }
    let delta = (x - p.x) / 125
    if (p.center !== null) {
      const u = p.center
      if (Math.hypot(x - u, y - mid) > 32 && Math.hypot(p.x - u, p.y - mid) > 32) {
        const a = Math.atan2(y - mid, x - u) - Math.atan2(p.y - mid, p.x - u)
        delta = Math.atan2(Math.sin(a), Math.cos(a))
      }
    }
    p.x = x
    p.y = y
    motion.current.angle += delta
    if (delta) motion.current.reverse = delta < 0
  }
  function release(e: PointerEvent<HTMLCanvasElement>) {
    const p = drag.current
    if (!p || e.pointerId !== p.id) return
    drag.current = null
    if (scrub.current) {
      scrub.current = null
      motion.current.age = 1.65
    }
    if (e.type === 'pointerup' && p.travel < 10) play((on) => !on)
  }
  return (
    <dialog
      className="garage workshop"
      aria-labelledby="work-title"
      ref={dialog}
      onCancel={(e) => {
        e.preventDefault()
        leave()
      }}
    >
      <header>
        <span className="vehicle-badge">{v.name}</span>
        <h2 id="work-title">小小机械工程师</h2>
        <button className="garage-close" aria-label="返回驾驶" onClick={leave}>
          <X />
        </button>
      </header>
      <div className="roundhouse">
        <canvas width={2000} height={800} ref={background} aria-hidden="true" />
        <canvas
          width={2000}
          height={800}
          ref={drawing}
          aria-label={detail ? (steam ? '透明汽缸与车轮' : '放大的轮组') : v.name + '全车'}
          onPointerDown={start}
          onPointerMove={move}
          onPointerUp={release}
          onPointerCancel={release}
          onLostPointerCapture={release}
        />
      </div>
      <footer>
        <div className="work-motion" role="group" aria-label="观察车轮">
          <button aria-label={running ? '暂停车轮' : '转动车轮'} onClick={() => play(!running)}>
            {running ? <Pause fill="currentColor" /> : <Play fill="currentColor" />}
          </button>
          <button aria-label="慢动作" aria-pressed={slow} onClick={() => setSlow(!slow)}>
            {slow ? <Turtle /> : <Rabbit />}
          </button>
          <button
            aria-label={detail ? '看整辆车' : '放大车轮'}
            onClick={() => {
              scrub.current = null
              motion.current.effect = null
              zoom(!detail)
            }}
          >
            {detail ? <ZoomOut /> : <ZoomIn />}
          </button>
        </div>
        <div className="work-tools" role="group" aria-label="保养火车">
          {(Object.keys(tools) as Tool[])
            .filter((tool) => steam || tool === 'wash' || tool === 'oil')
            .map((tool) => (
              <button key={tool} onClick={() => service(tool)}>
                <ToolIcon tool={tool} />
                <span>{tools[tool]}</span>
              </button>
            ))}
        </div>
      </footer>
    </dialog>
  )
}
